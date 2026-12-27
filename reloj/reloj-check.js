/* Comprueba «El reloj que adelanta» sin navegador: la física contra los valores publicados y contra una integración
   numérica, el modelo de la sala 2 contra casos con solución exacta, los datos, los textos de cada idioma, la
   plantilla y que cada texto traducido diga las mismas cifras que el original.
   Uso: node reloj-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('reloj-fis.js') + '\n' + read('reloj-data.js')
  + '\nthis.X = { FIS, VISTAS, ORBITAS, ALTURA, GRAFICA, SIM, SISTEMA, TIEMPO, TIEMPOS, RECEPTORES, SATELITES, MOVIL, LUPA, FABRICA, CERTEZAS, NOTAS, RECORRIDO };', ctx);
const { FIS, VISTAS, ORBITAS, ALTURA, GRAFICA, SIM, SISTEMA, TIEMPO, TIEMPOS, RECEPTORES, SATELITES, MOVIL, LUPA, FABRICA, CERTEZAS, NOTAS, RECORRIDO } = ctx.X;
const { C, GM, LG, RE, OMEGA, J2, DIA_SID } = FIS;
const DIA = 86400, DEG = Math.PI / 180, TAU = 2 * Math.PI;
const usDia = x => x * DIA * 1e6;                 /* de ritmo a microsegundos al día */
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, sig = (x, n) => Number(x.toPrecision(n));

/* ---------- 1. física ---------- */
/* constantes: la luz es exacta; el día sidéreo sale del giro; LG, la constante de definición de la UAI, debe salir
   también de sus componentes: el potencial de la gravedad en el ecuador (con el achatamiento) y el del giro */
if (C !== 299792458) fail('la velocidad de la luz no es la de la definición del metro');
if (!igual(DIA_SID, 86164.0989, 1e-3)) fail('el día sidéreo no sale de OMEGA:', DIA_SID);
const lgComp = GM / (RE * C * C) * (1 + J2 / 2) + (OMEGA * RE) ** 2 / (2 * C * C);
if (!rel(LG, lgComp, 5e-6)) fail('LG no cuadra con el potencial del geoide calculado con GM, RE, J2 y OMEGA:', LG, lgComp);
if (FIS.LEJOS !== LG) fail('el ritmo de un reloj muy lejos de la Tierra debe ser LG');

/* órbitas circulares: v² = GM/a, la tercera ley de Kepler y la inversa del periodo */
for (const a of [RE + 2e5, 9.5e6, 2.656e7, 4.2e7, 1e9]) {
  if (!rel(FIS.velocidad(a) ** 2 * a, GM)) fail('velocidad() no cumple v² = GM/a en', a);
  if (!rel((TAU / FIS.periodo(a)) ** 2 * a ** 3, GM)) fail('periodo() no cumple la tercera ley de Kepler en', a);
  if (!rel(FIS.radioDe(FIS.periodo(a)), a)) fail('radioDe() no es la inversa de periodo() en', a);
  /* el ritmo: la suma de sus dos partes y la fórmula cerrada de la órbita circular */
  const r = FIS.ritmo(a);
  if (r.grav + r.vel !== r.neto || !(r.vel < 0)) fail('ritmo(): neto no es grav + vel, o la velocidad no atrasa, en', a);
  if (!igual(r.neto, LG - 1.5 * GM / (a * C * C), 1e-22)) fail('ritmo() no da LG − 3GM/(2ac²) en', a);
  if (!igual(r.grav, LG - GM / (a * C * C), 1e-22) || !igual(FIS.ritmoEn(a, 0).neto, r.grav, 1e-22)) fail('la parte de la gravedad no es LG − GM/(ac²) en', a);
}
if (!igual(FIS.ritmo(FIS.CRUCE).neto, 0, 1e-22) || !(FIS.ritmo(FIS.CRUCE * .9).neto < 0 && FIS.ritmo(FIS.CRUCE * 1.1).neto > 0)) fail('CRUCE no es el radio en el que el ritmo cambia de signo');
if (!igual(FIS.ritmo(1e16).neto, LG, 1e-16)) fail('muy lejos de la Tierra el ritmo debe tender a LG');

/* las órbitas con nombre: radio (m), altura (km) y ritmo de cada una, como los deduce reloj-app.js */
const radio = o => o.h != null ? RE + o.h * 1e3 : o.cruce ? FIS.CRUCE : FIS.radioDe(DIA_SID * o.dias / o.vueltas);
const ORB = Object.fromEntries(ORBITAS.map(o => { const a = radio(o); return [o.id, { a, h: (a - RE) / 1e3, v: FIS.velocidad(a), per: FIS.periodo(a), r: FIS.ritmo(a) }]; }));
const gps = ORB.gps, iss = ORB.iss, cruce = ORB.cruce, geo = ORB.geo, NETO = gps ? gps.r.neto : NaN;
if (!gps || !iss || !cruce || !geo) fail('ORBITAS debe tener gps, iss, cruce y geo');
/* contra lo publicado. Ashby (Living Reviews in Relativity 6, 2003) e IS-GPS-200 dan 4,4647 × 10⁻¹⁰ para GPS; el
   segundo, además, la frecuencia de fábrica, 10,2299999954326 MHz; Ashby, el equilibrio en a ≈ 9545 km, los 23 ns de
   una órbita con excentricidad 0,01 y los 207,4 ns del efecto Sagnac alrededor del ecuador; la constante F de
   IS-GPS-200 (20.3.3.3.3.1) es −4,442807633 × 10⁻¹⁰ s/√m: lleva signo menos porque la corrección F·e·√A·sen E se
   resta de la hora que emite el satélite, y aquí se usa su valor absoluto, que es la amplitud del vaivén; está
   calculada con el GM de 1984 (3,986005 × 10¹⁴), que difiere del de aquí en la séptima cifra */
if (!igual(NETO, 4.4647e-10, 5e-15)) fail('el ritmo del reloj de GPS no es el publicado (4,4647e-10):', NETO);
if (!igual(FABRICA * (1 - NETO), 10229999.9954326, 2e-6)) fail('la frecuencia de fábrica no es la de IS-GPS-200:', FABRICA * (1 - NETO));
if (!igual(FIS.CRUCE, 9.545e6, 1e3)) fail('el equilibrio no está donde dice Ashby (a ≈ 9545 km):', FIS.CRUCE);
if (!igual(FIS.excentrica(gps.a, .01), 23e-9, .5e-9)) fail('la excentricidad 0,01 no da los 23 ns de Ashby:', FIS.excentrica(gps.a, .01));
if (!igual(FIS.excentrica(1, 1), 4.442807633e-10, 1e-16) || !igual(2 * Math.sqrt(3.986005e14) / (C * C), 4.442807633e-10, 1e-19)) fail('excentrica() no lleva la constante F de IS-GPS-200:', FIS.excentrica(1, 1));
if (!igual(FIS.sagnac(Math.PI * RE * RE), 207.4e-9, .05e-9)) fail('el efecto Sagnac alrededor del ecuador no da los 207,4 ns de Ashby:', FIS.sagnac(Math.PI * RE * RE));
if (!rel(geo.per, DIA_SID) || !igual(geo.h, 35786, 1)) fail('la órbita geoestacionaria no está a 35 786 km:', geo.h);
if (!igual(gps.per, DIA_SID / 2, 1e-6)) fail('GPS debe dar dos vueltas por día sidéreo');
/* y esa órbita es la que usa Ashby para GPS: a = 2,656175 × 10⁷ m */
if (!igual(gps.a, 2.656175e7, 50)) fail('la órbita de GPS no es la de Ashby (26 561,75 km):', gps.a);

/* las órbitas de navegación, contra lo que publica cada sistema (contrastado el 11 de diciembre de 2026). Sus
   documentos dan el ciclo con el que se repite el recorrido sobre el suelo, que es lo que hay en ORBITAS, y además un
   periodo, un semieje o una altura, que aquí no se teclean en los datos y deben salir del ciclo:
   - GLONASS, documento de interfaz, edición 5.1 (2008), 5.2: periodo de 11 h 15 min 44 s; el recorrido se repite cada
     17 periodos, 7 d 23 h 27 min 28 s; inclinación de 64,8°; altura nominal, 19 100 km;
   - GPS, IS-GPS-200N, 30.3.3.1.3: semieje de referencia, 26 559 710 m, y giro de referencia del plano de la órbita,
     −2,6 × 10⁻⁹ semicírculos por segundo;
   - BeiDou, BDS-OS-PS-1.0 (2013), 4.1: 13 vueltas en 7 días; 21 528 km de altura;
   - Galileo, OS SDD, versión 1.3 (2023), 1.6.1 y tabla 1: 17 vueltas en unos 10 días sidéreos; semieje de 29 599 801 m.
   La órbita de aquí es de Kepler y su periodo, esa fracción exacta del día sidéreo. La de verdad va 1 o 2 km más baja
   y su ciclo dura algo menos (10 s el de GPS, alrededor de un minuto los otros), porque el plano de la órbita gira
   despacio y el recorrido se repite respecto a ese plano, no respecto a las estrellas. En el ritmo del reloj eso no
   llega a 0,002 µs al día (0,03 con la altura nominal de GLONASS, que es una cifra redonda): el decimal que enseña la
   exposición debe salir igual con la órbita publicada */
const PUBLICADO = {
  glonass: { vueltas: 17, dias: 8, per: 11 * 3600 + 15 * 60 + 44, ciclo: 7 * DIA + 23 * 3600 + 27 * 60 + 28, inc: 64.8, nominal: 19100 },
  gps: { vueltas: 2, dias: 1, a: 26559710, nodo: 2.6e-9 * Math.PI },
  beidou: { vueltas: 13, dias: 7, h: 21528 },
  galileo: { vueltas: 17, dias: 10, a: 29599801 },
};
for (const [id, p] of Object.entries(PUBLICADO)) {
  const o = ORBITAS.find(x => x.id === id), q = ORB[id];
  if (!o || !q) { fail('falta la órbita', id, 'que la comprobación contrasta con lo publicado'); continue; }
  if (o.vueltas !== p.vueltas || o.dias !== p.dias) fail('la órbita', id, 'no tiene el ciclo que publica su sistema:', o.vueltas, 'vueltas cada', o.dias, 'días');
  /* la órbita publicada, por su semieje, por su periodo o por su altura; la de aquí queda por encima, a menos de
     2,5 km. `corto` es lo que le falta al ciclo publicado para durar sus días sidéreos */
  const aPub = p.a != null ? p.a : p.per != null ? FIS.radioDe(p.per) : RE + p.h * 1e3, sid = o.dias * DIA_SID, corto = sid - (p.ciclo != null ? p.ciclo : o.vueltas * FIS.periodo(aPub));
  if (!(q.a - aPub > 0 && q.a - aPub < 2.5e3)) fail('la órbita', id, 'debería quedar menos de 2,5 km por encima de la publicada y queda', (q.a - aPub) / 1e3, 'km');
  if (!(corto > 0 && corto < 90)) fail('el ciclo publicado de', id, 'debería durar menos de minuto y medio menos que sus', o.dias, 'días sidéreos:', corto, 's');
  if (p.ciclo != null && p.ciclo !== o.vueltas * p.per) fail('el ciclo publicado de', id, 'no es', o.vueltas, 'veces su periodo');
  for (const a of [aPub].concat(p.nominal != null ? [RE + p.nominal * 1e3] : [])) {
    const dif = Math.abs(usDia(q.r.neto) - usDia(FIS.ritmo(a).neto));
    if (r1(usDia(FIS.ritmo(a).neto)) !== r1(usDia(q.r.neto)) || dif > (a === aPub ? .002 : .03)) fail('el ritmo de', id, 'cambia con la órbita publicada:', usDia(q.r.neto), usDia(FIS.ritmo(a).neto));
  }
  /* lo que falta sale del giro del plano de la órbita: la Tierra tarda ese poco menos en volver a ponerse igual
     respecto a él. GPS publica el giro: 9,7 s frente a 10,0. GLONASS publica el ciclo y la inclinación, y el giro
     que da el achatamiento de la Tierra, 1,5·n·J2·(RE/a)²·cos i, explica 63 s de sus 65 */
  const nodo = p.nodo != null ? p.nodo : p.inc != null ? 1.5 * (TAU / p.per) * J2 * (RE / aPub) ** 2 * Math.cos(p.inc * DEG) : null;
  if (nodo != null && !igual(nodo * (sid - corto) / OMEGA, corto, Math.max(1, .05 * corto))) fail('lo que se acorta el ciclo de', id, 'no es lo que da el giro del plano de su órbita:', corto, nodo * (sid - corto) / OMEGA);
}

/* una órbita ovalada, integrada paso a paso con la ecuación de Kepler: el ritmo medio es el de la órbita circular
   del mismo semieje y lo que el reloj se aparta de él es −excentrica(a, e)·sen E, con E la anomalía excéntrica */
let peorMedia = 0, peorVaiven = 0;
for (const e of [.01, .02, .3]) {
  const a = gps.a, n = Math.sqrt(GM / a ** 3), N = 40000, medio = FIS.ritmo(a).neto;
  const en = E => { const r = a * (1 - e * Math.cos(E)), v = Math.sqrt(GM * (2 / r - 1 / a)); return { t: (E - e * Math.sin(E)) / n, x: FIS.ritmoEn(r, v).neto }; };
  let ac = 0, prev = en(0), total = 0;
  for (let i = 1; i <= N; i++) {
    const E = TAU * i / N, q = en(E), dt = q.t - prev.t;
    total += (q.x + prev.x) / 2 * dt; ac += ((q.x + prev.x) / 2 - medio) * dt;
    peorVaiven = Math.max(peorVaiven, Math.abs(ac + FIS.excentrica(a, e) * Math.sin(E)) / FIS.excentrica(a, e));
    prev = q;
  }
  peorMedia = Math.max(peorMedia, Math.abs(total / prev.t - medio) / medio);
}
if (peorMedia > 1e-7) fail('el ritmo medio de una órbita ovalada no es el de la circular del mismo semieje: se aparta', peorMedia);
if (peorVaiven > 1e-6) fail('el vaivén de una órbita ovalada no es excentrica(a, e)·sen E: se aparta', peorVaiven);

/* ---------- 2. la posición: el modelo de la sala 2 ---------- */
const SATS = SATELITES.map(o => ({ fi: o.fi * DEG, s: o.s }));
const errDe = (m, f) => Math.hypot(f.p[0] - m.P[0], f.p[1] - m.P[1]);
const sala2 = (t, real, lista = SATS) => { const dt = NETO * t, m = FIS.medir(gps.a, lista, dt), f = FIS.fijar(m.sats, m.rhos, real, m.P); return { dt, m, f, err: errDe(m, f) }; };
{
  /* con los relojes en hora, el receptor acierta de las dos maneras, y también si empieza a buscar lejos */
  const m = FIS.medir(gps.a, SATS, 0);
  for (const real of [false, true]) for (const ini of [m.P, [m.P[0] + 3000, m.P[1] - 2000], [m.P[0] - 5e4, m.P[1] + 8e4]]) {
    const f = FIS.fijar(m.sats, m.rhos, real, ini);
    if (errDe(m, f) > 1e-6 || Math.abs(f.b) > 1e-14 || f.res > 1e-6 || f.it >= 60) fail('con los relojes en hora el receptor no acierta', real ? '(real)' : '(reloj perfecto)', 'desde', ini.join(', '), '→', errDe(m, f));
  }
  if (m.verdad.some((q, i) => !rel(Math.hypot(...q), gps.a) || !igual(m.rhos[i], Math.hypot(q[0] - m.P[0], q[1] - m.P[1]), 1e-6))) fail('medir() no pone los satélites en la órbita o no mide bien sin adelanto');
  /* caso con solución exacta: si todos los satélites giran en el mismo sentido, creerlos donde estarán dt después es
     girar el dibujo entero, y el receptor real se sitúa girado ese ángulo, con su reloj dt atrasado */
  for (const t of [60, DIA, 7 * DIA]) for (const s of [1, -1]) {
    const lista = SATS.map(o => ({ fi: o.fi, s })), dt = NETO * t, w = s * gps.v / gps.a * dt, q = FIS.medir(gps.a, lista, dt), f = FIS.fijar(q.sats, q.rhos, true, q.P);
    const exacto = [RE * Math.sin(w), RE * Math.cos(w)];
    if (Math.hypot(f.p[0] - exacto[0], f.p[1] - exacto[1]) > 2e-6 || !igual(f.b, -dt, 1e-14) || f.res > 1e-6) fail('el receptor real no da la solución exacta del giro con t =', t, 's =', s, ':', f.p, f.b);
  }
}
/* lo que la exposición afirma del modelo, en todos los tiempos con nombre: con un reloj perfecto el error es del
   orden de lo que se acorta cada distancia, casi todo hacia arriba, y cabe en la lupa (reloj-app.js cuenta con que
   los arcos se cruzan como mucho a 2,1 veces esa distancia); el receptor real acierta mucho mejor y carga el adelanto
   a su reloj */
const MODELO = {};
for (const o of TIEMPOS) {
  const A = sala2(o.s, false), B = sala2(o.s, true), d = C * A.dt;
  MODELO[o.id] = { dt: A.dt, d, A: A.err, B: B.err, b: B.f.b };
  if (!(A.err > d && A.err < 2.1 * d)) fail('con reloj perfecto el error debería estar entre 1 y 2,1 veces lo que se acorta cada distancia en', o.id, ':', A.err / d);
  if (!(A.f.p[1] - A.m.P[1] > .99 * A.err)) fail('con reloj perfecto el error debería ser casi todo hacia arriba en', o.id);
  if (!(B.err < A.err / 1000)) fail('el receptor real debería acertar mucho mejor que el de reloj perfecto en', o.id, ':', B.err, A.err);
  if (!rel(B.f.b, -A.dt, 1e-3)) fail('el receptor real debería cargar el adelanto a su reloj en', o.id, ':', B.f.b, A.dt);
  if (A.f.it >= 60 || B.f.it >= 60) fail('el cálculo de la posición no converge en', o.id);
}
const elev = FIS.medir(gps.a, SATS, 0).verdad.map(q => FIS.elevacion(q) / DEG);

/* ---------- 3. datos ---------- */
if (!same(VISTAS, ['relojes', 'posicion'])) fail('VISTAS debe tener relojes y posicion');
const idOk = id => /^[a-z0-9-]+$/.test(id);
const orbIds = ORBITAS.map(o => o.id), tIds = TIEMPOS.map(o => o.id);
if (new Set(orbIds).size !== orbIds.length || orbIds.some(id => !idOk(id))) fail('ORBITAS tiene ids repetidos o no válidos');
for (const o of ORBITAS) {
  const modos = (o.h != null) + !!o.cruce + (o.vueltas != null || o.dias != null);
  if (modos !== 1) fail('la órbita', o.id, 'debe definirse de una sola manera: h, cruce o vueltas y dias');
  if (o.vueltas != null && !(Number.isInteger(o.vueltas) && Number.isInteger(o.dias) && o.vueltas > 0 && o.dias > 0)) fail('la órbita', o.id, 'debe dar un número entero de vueltas en un número entero de días');
  const q = ORB[o.id]; if (!(q.h >= ALTURA.min && q.h <= ALTURA.max)) fail('la órbita', o.id, 'queda fuera del mando de altura:', q.h);
}
if (ORBITAS.some((o, i) => i && !(ORB[o.id].h > ORB[ORBITAS[i - 1].id].h + ALTURA.paso))) fail('ORBITAS debe ir de la más baja a la más alta, sin dos a la misma altura del mando');
if (!orbIds.includes(ALTURA.inicial) || !orbIds.includes(SISTEMA) || SISTEMA !== 'gps') fail('ALTURA.inicial y SISTEMA deben ser órbitas con nombre, y el sistema de la sala 2, GPS');
if (!(ALTURA.min > 0 && ALTURA.min < ALTURA.max && ALTURA.paso > 0 && ALTURA.tecla >= ALTURA.paso)) fail('ALTURA mal definida');
/* la gráfica: caben las tres curvas y el techo, y todas las órbitas con nombre tienen su turno para el rótulo */
{
  const bajo = FIS.ritmo(RE), alto = FIS.ritmo(RE + ALTURA.max * 1e3);
  if (!(GRAFICA.yMin < usDia(bajo.vel) && GRAFICA.yMin < usDia(bajo.neto) && GRAFICA.yMax > usDia(LG) && usDia(alto.grav) < usDia(LG))) fail('las curvas no caben en la gráfica');
  if (GRAFICA.marcasY.some(v => v <= GRAFICA.yMin || v >= GRAFICA.yMax) || !GRAFICA.marcasY.includes(0)) fail('GRAFICA.marcasY debe caber en la gráfica e incluir el cero');
  if (GRAFICA.marcasX.some(v => v < 0 || v > ALTURA.max)) fail('GRAFICA.marcasX debe caber en el mando de altura');
  if (!same(GRAFICA.rotulos, orbIds)) fail('GRAFICA.rotulos debe nombrar todas las órbitas, por orden de preferencia');
}
if (!(SIM.dia > 0)) fail('SIM.dia mal definido');
if (new Set(tIds).size !== tIds.length || tIds.some(id => !idOk(id))) fail('TIEMPOS tiene ids repetidos o no válidos');
if (TIEMPOS.some((o, i) => !(o.s >= TIEMPO.min && o.s <= TIEMPO.max) || (i && !(o.s > TIEMPOS[i - 1].s)))) fail('TIEMPOS debe ir de menor a mayor y caber en el mando');
if (!tIds.includes(TIEMPO.inicial) || !(TIEMPO.min > 0 && TIEMPO.pasos >= 100) || TIEMPO.max !== 31557600) fail('TIEMPO mal definido (el máximo es un año juliano)');
if (!same(RECEPTORES, ['perfecto', 'real']) || RECEPTORES[0] !== 'perfecto') fail('RECEPTORES debe ser perfecto y real, en ese orden');
/* los satélites del corte: tantos como incógnitas tiene el receptor real, a los dos lados de la vertical, bien por
   encima del horizonte y sin girar todos en el mismo sentido (así el caso no es el del giro exacto de arriba) */
if (SATELITES.length !== 3 || SATELITES.some(o => Math.abs(o.s) !== 1) || new Set(SATELITES.map(o => o.s)).size !== 2) fail('SATELITES debe tener tres satélites que no giren todos en el mismo sentido');
if (!(Math.min(...SATELITES.map(o => o.fi)) < 0 && Math.max(...SATELITES.map(o => o.fi)) > 0) || elev.some(e => !(e > 15))) fail('los satélites deben quedar a los dos lados y a más de 15° sobre el horizonte:', elev.map(r1).join(' '));
if (MOVIL !== 4.9 || !(LUPA.min > MOVIL && LUPA.holgura >= 1)) fail('MOVIL o LUPA mal definidos: el círculo del móvil debe caber en la lupa más pequeña');
if (FABRICA !== 10.23e6) fail('FABRICA debe ser la frecuencia de referencia de GPS, 10,23 MHz');

const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
/* las cifras de las notas que salen de la física o de los datos, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); };
const gOrb = ORBITAS.find(o => o.id === 'gps') || {}, viaje = gps.h * 1e3 / C;       /* lo menos que tarda la señal: con el satélite en la vertical */
exige('ritmo', [Math.round(gps.h), gOrb.vueltas / gOrb.dias, r2(gps.v / 1e3), r1(usDia(-gps.r.vel)), r1(usDia(gps.r.grav)), r1(usDia(NETO)), Math.round(NETO * 1e14) / 1e4, 1e10]);
exige('once', [r1(C * NETO * DIA / 1e3)]);
exige('prueba', [442.5, r1(NETO * 1e12)]);
exige('fabrica', [FABRICA / 1e6, Math.round(FABRICA * (1 - NETO) * 1e5) / 1e11, r2(FABRICA * NETO * 1e3)]);
exige('cruce', [Math.round(cruce.h), r1(usDia(cruce.r.grav))]);
exige('estacion', [Math.round(iss.h), r2(iss.v / 1e3), r1(usDia(-iss.r.neto)), 6, r1(-iss.r.neto * DIA * 365.25 / 2 * 1e3)]);
exige('excentricidad', [.01, r1(FIS.excentrica(gps.a, .01) * 1e9), r1(C * FIS.excentrica(gps.a, .01))]);
exige('sagnac', [Math.floor(viaje * 1e3), Math.round(OMEGA * RE * viaje), r1(FIS.sagnac(Math.PI * RE * RE) * 1e9)]);
exige('nivel', [Math.round(OMEGA * RE)]);
exige('movil', [MOVIL, Math.ceil(MOVIL / (C * NETO))]);
/* y lo que varias notas y paradas afirman con palabras */
if (!((446.5 - 442.5) / 446.5 < .01)) fail('NTS-2: lo medido y lo predicho deberían diferir en menos de un 1 %');
if (!(C * NETO * 60 > MOVIL)) fail('parada minuto: en un minuto el error de cada distancia debería superar el círculo del móvil');
if (!((RE / iss.a) ** 2 > .85)) fail('nota estacion: a la altura de la Estación la gravedad debería haber cambiado poco');
if (!(iss.r.neto < 0 && gps.r.neto > 0 && geo.r.neto > gps.r.neto && geo.r.neto < LG)) fail('el signo o el orden de los ritmos de las órbitas no es el que cuentan las paradas');
if (!(gps.v * 3.6 < 14000 && gps.v * 3.6 > 13500)) fail('parada velocidad: el satélite GPS debería ir a casi 14 000 km/h');
if (!(MODELO.dia && MODELO.dia.B > .01)) fail('parada real: tras un día al receptor real debería quedarle algún centímetro de error');

for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.orb != null && !orbIds.includes(p.orb)) fail('órbita desconocida en la parada', p.id);
  if (p.t != null && !tIds.includes(p.t)) fail('tiempo desconocido en la parada', p.id);
  if (p.rx != null && !RECEPTORES.includes(p.rx)) fail('receptor desconocido en la parada', p.id);
  if (p.vista === 'relojes' && !(p.orb && p.t == null && p.rx == null)) fail('la parada', p.id, 'de la sala 1 debe fijar la órbita y nada más');
  if (p.vista === 'posicion' && !(p.t && p.rx && p.orb == null)) fail('la parada', p.id, 'de la sala 2 debe fijar el tiempo y el receptor y nada más');
}

/* ---------- 4. plantilla y lógica: qué textos piden ---------- */
const tpl = read('reloj-template.html'), app = read('reloj-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (tpl.indexOf('{{BASE}}') > tpl.indexOf('{{TEXTOS}}') || tpl.indexOf('{{TEXTOS}}') > tpl.indexOf('{{FIS}}') || tpl.indexOf('{{FIS}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar BASE, TEXTOS, FIS, DATA y APP en ese orden');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
for (const rx of RECEPTORES) if (!tpl.includes('data-v="' + rx + '"')) fail('la plantilla debe tener el botón del receptor', rx);
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que reloj-app.js pide con la clave escrita entera, T.ui['clave']; mayus es una frase que solo se usa
   dentro de otra llamada */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('reloj-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const [nombre, src] of [['reloj-app.js', app], ['reloj-fis.js', read('reloj-fis.js')], ['reloj-data.js', read('reloj-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en reloj-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por «#», no
   cuentan). La cifra que hay junto a un mando es un <output>, que se anuncia solo detrás de la del propio mando: va oculta a la voz.
   Lo que se esconde a la vista (.sr) no se parte en renglones de una palabra. Y la región que habla lleva aria-atomic="false": Orca se
   guarda si un nodo tiene texto, y si la encuentra vacía al llegar a un botón de la sala 2, calla lo que se escribe en ella después */
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !/^([0-9a-f]{3}|[0-9a-f]{6})$/.test(id)), salidas = [...tpl.matchAll(/<output [^>]*>/g)].map(m => m[0]);
  if (ids.length < 30) fail('la comprobación ya no encuentra los ids que busca reloj-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('reloj-app.js busca #' + id + ' y la plantilla no lo tiene');
  if (salidas.length !== 2 || salidas.some(s => !/ aria-hidden="true"/.test(s))) fail('la cifra de cada mando debe llevar aria-hidden="true"');
  if (!/\n\.sr\{[^}]*white-space:nowrap/.test(read('reloj-styles.css'))) fail('lo que va oculto a la vista (.sr) debe llevar white-space:nowrap');
  if (!/<div id="live" class="sr" role="status" aria-live="polite" aria-atomic="false"><\/div>/.test(tpl)) fail('la región viva debe llevar aria-atomic="false", o Orca se calla en la sala 2'); }
/* la memoria, siempre dentro de try/catch. Y un peso de letra que solo usa el dibujo llega cuando ya está pintado: hay que medir y pintar otra vez */
{ const usos = (app.match(/localStorage\./g) || []).length, guardados = (app.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('reloj-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app)) fail('reloj-app.js debe volver a pintar cuando llega una tipografía'); }

/* ---------- 5. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^reloj-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta reloj-textos.es.js');
/* Lo que abre un enlace y la dirección que queda después, con las funciones de la lógica y sin navegador: lo que se sale va al extremo, lo que
   no existe y lo de la otra sala no cuentan, y una sala que no existe no abre nada. Una altura o un tiempo que se lee como uno con nombre es ese,
   exacto, y cada posición de los mandos vuelve a la suya. En la memoria van las dos salas */
for (const lang of langs) {
  const linea = de => (new RegExp('\\nconst ' + de + ' = [^\\n]*').exec(app) || [''])[0], enlace = (/\nfunction estado\(todo\) \{[\s\S]*?(?=\nfunction guardarLuego)/.exec(app) || [''])[0], c = vm.createContext({});
  try {
    vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\n' + read('reloj-fis.js') + '\n' + read('reloj-data.js') + `\nconst F = BASEFMT('${lang}'), S = {};` + ['clamp', 'lapso', 'radioDe', 'ORB', 'ALT', 'SEG', 'DEC', 'aMando', 'deMando'].map(linea).join('') + enlace
      + '\nthis.X = { S, ORB, aMando, deMando, alturaDe, tiempoDe, abre: (h, todo, dice = todo) => { const o = leer(h); if (!o) return null; aplicar(o, todo); return estado(dice); } };', c);
  } catch (e) { fail('reloj-app.js: no se puede ejecutar aquí lo que lee y escribe el enlace:', e.message); break; }
  const { S, ORB: orbitas, aMando, deMando, alturaDe, tiempoDe, abre } = c.X;
  const IGUALES = ['relojes', 'relojes&h=400', 'relojes&h=3167', 'relojes&h=35786', 'relojes&h=12345', 'relojes&h=200', 'relojes&h=37000', 'posicion', 'posicion&rx=real', 'posicion&t=3600&rx=real', 'posicion&t=1', 'posicion&t=2.5', 'posicion&t=7654', 'posicion&t=31557600'];
  const CAMBIAN = { 'relojes&h=20184': 'relojes', 'relojes&h=20183.6': 'relojes', 'relojes&h=3167.372': 'relojes&h=3167', 'relojes&h=99999': 'relojes&h=37000', 'relojes&h=0': 'relojes&h=200', 'relojes&h=-400': 'relojes&h=200', 'relojes&h=alta': 'relojes', 'relojes&h=': 'relojes', 'relojes&h=4e2': 'relojes', 'relojes&h': 'relojes',
    'relojes&t=3600&rx=real': 'relojes', 'relojes&h=400&t=3600': 'relojes&h=400', 'relojes&__proto__=1&constructor=2': 'relojes', 'posicion&h=400': 'posicion', 'posicion&t=86401': 'posicion', 'posicion&t=3601&rx=real': 'posicion&t=3600&rx=real', 'posicion&t=0': 'posicion&t=1', 'posicion&t=999999999': 'posicion&t=31557600',
    'posicion&t=ayer&rx=otro': 'posicion', 'posicion&rx=constructor': 'posicion', 'posicion&rx=real&t=60': 'posicion&t=60&rx=real' };
  for (const [h, da] of IGUALES.map(h => [h, h]).concat(Object.entries(CAMBIAN))) if (abre(h) !== da) fail('el enlace #' + h, 'deja la dirección en', abre(h), 'y debería dejarla en', da);
  for (const h of ['', 'xyz-invalido', 'constructor', '__proto__', '&h=400']) if (abre(h) !== null) fail('el enlace #' + h, 'abre algo y no es de ninguna sala');
  for (const h of ['relojes&h=400&t=3600&rx=real', 'posicion&h=3167&rx=real']) if (abre(h, true) !== h) fail('en la memoria no caben las dos salas:', h, 'vuelve como', abre(h, true));
  /* cada una de las dos por su lado: lo que llega de la otra sala no se queda esperando en ella, y lo que hay en ella no sale en la dirección */
  for (const [h, da] of [['posicion&h=400', 'posicion'], ['relojes&t=60&rx=real', 'relojes']]) if (abre(h, false, true) !== da) fail('el enlace #' + h, 'cambia la otra sala sin que se vea:', abre(h, false, true));
  for (const [h, da] of [['relojes&h=400&t=3600&rx=real', 'relojes&h=400'], ['posicion&h=400&t=3600', 'posicion&t=3600']]) if (abre(h, true, false) !== da) fail('la dirección lleva lo de la otra sala:', abre(h, true, false));
  /* de 20184, de 3167 o de 86401 segundos salen la órbita y el tiempo exactos: así se marcan y se nombran */
  for (const o of orbitas) for (const h of [Math.round(o.h), Math.round(o.h * 1e3) / 1e3]) { abre('relojes&h=' + h); if (S.h !== o.h) fail('#relojes&h=' + h, 'no abre la órbita', o.id, 'sino', S.h); }
  for (const o of TIEMPOS) for (const t of [o.s, Math.round(o.s * 1.00001)]) { abre('posicion&t=' + t); if (S.t !== o.s) fail('#posicion&t=' + t, 'no abre el tiempo', o.id, 'sino', S.t); }
  for (let h = ALTURA.min; h <= ALTURA.max; h += ALTURA.paso) if (Math.round(alturaDe(h)) !== h) { fail('el mando de la altura no puede quedarse en', h); break; }
  for (let u = 0; u <= TIEMPO.pasos; u++) {
    const t = tiempoDe(deMando(u)); abre('posicion&t=' + t);
    if (aMando(t) !== u || S.t !== t) { fail(`el mando del tiempo no puede quedarse en la posición ${u}, o su enlace no vuelve a ella (${lang}): ${t}, ${S.t}`); break; }
  }
}
/* y las notas del sitio aceptan los enlaces que escribe reloj-app.js y ninguno que no valga */
{ const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.reloj, d = NOTASLIB.expo('reloj');
  for (const h of ['relojes', 'posicion', 'relojes&h=400', 'relojes&h=3167', 'relojes&h=37000', 'posicion&rx=real', 'posicion&t=3600&rx=real', 'posicion&t=2.5']) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
  for (const h of ['', 'reloj', 'relojes&h=199', 'relojes&h=99999', 'relojes&h=3167.372', 'relojes&h=', 'relojes&h', 'relojes&h=4e2', 'relojes&t=3600', 'relojes&rx=real', 'posicion&h=400', 'posicion&t=0', 'posicion&t=', 'posicion&rx=otro', 'posicion&rx=constructor', 'posicion&__proto__=1']) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h); }
/* cifras que ciertos textos deben decir porque salen de los datos, de la física o del modelo; se redondean como en
   la aplicación: los microsegundos al día, con un decimal; lo que sale del modelo, con dos cifras */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const orbDe = id => ORB[paso(id).orb] || { r: {} }, modDe = id => MODELO[paso(id).t] || {};
const hm = s => { const m = Math.round(s / 60); return [Math.floor(m / 60), m % 60]; };
const DEBE = {
  'ui «descripcion»': [r1(usDia(NETO)), r1(C * NETO * DIA / 1e3)],
  'ui «ayuda.relojes»': [SIM.dia],
  'ui «ayuda.posicion»': [SATELITES.length, MOVIL],
  'ui «ayuda.rigor»': [SATELITES.length, SATELITES.length + 1],
  'pasos.dos.d': [Math.round(orbDe('dos').h), ...hm(orbDe('dos').per), r1(usDia(orbDe('dos').r.neto))],
  'pasos.velocidad.d': [r2(orbDe('velocidad').v / 1e3), Math.round(orbDe('velocidad').v * 3.6 / 1e3) * 1e3, r1(usDia(-orbDe('velocidad').r.vel)), 0],
  'pasos.altura.d': [Math.round(orbDe('altura').h), Math.round((orbDe('altura').a / RE) ** 2), r1(usDia(orbDe('altura').r.grav)), r1(usDia(orbDe('altura').r.neto))],
  'pasos.estacion.d': [Math.round(orbDe('estacion').h), r2(orbDe('estacion').v / 1e3), r1(usDia(orbDe('estacion').r.grav)), r1(usDia(-orbDe('estacion').r.vel)), r1(usDia(-orbDe('estacion').r.neto))],
  'pasos.cruce.d': [Math.round(orbDe('cruce').h)],
  'pasos.lejos.d': [Math.round(orbDe('lejos').h), r1(usDia(orbDe('lejos').r.neto)), r1(usDia(LG))],
  'pasos.cronometro.d': [Math.round(C * 1e-9 * 100), r1(modDe('cronometro').d * 100)],
  'pasos.minuto.d': [r1(C * NETO * 100), Math.round(modDe('minuto').d), MOVIL, Math.round(C * NETO * 3600)],
  'pasos.dia.d': [r1(modDe('dia').dt * 1e6), r1(modDe('dia').d / 1e3), sig(modDe('dia').A / 1e3, 2)],
  'pasos.real.d': [sig(modDe('real').B * 100, 2), r1(modDe('real').dt * 1e6)],
  'pasos.fabrica.d': [Math.round(NETO * 1e14) / 1e4, 1e10, 1977, 20, 1],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
if (paso('cronometro').t !== 'segundo' || paso('minuto').t !== 'minuto' || paso('dia').t !== 'dia' || paso('real').t !== 'dia') fail('las paradas de la sala 2 no están en el tiempo del que hablan');
if (paso('dia').rx !== 'perfecto' || paso('real').rx !== 'real' || paso('fabrica').rx !== 'real') fail('las paradas de la sala 2 no llevan el receptor del que hablan');
if (paso('cruce').orb !== 'cruce' || paso('estacion').orb !== 'iss' || paso('lejos').orb !== 'geo' || ['dos', 'velocidad', 'altura'].some(id => paso(id).orb !== 'gps')) fail('las paradas de la sala 1 no están en la órbita de la que hablan');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = F => {
  const us = x => F.fmtMicro(x, 1), len = m => F.fmtLen(m), t = s => F.fmtTime(s), corto = F.fmtTimeSym(SIM.dia);
  return {
    paso: [[3, 11]], mayus: [['x']], transcurrido: [['0', '5'], ['3', '11']], cvPaso: [[corto]], cvPasoC: [[corto]], cvAlDia: [[F.fmtMicro(38.6e-6, 1, true, true)]],
    cvFix: [[len(16000)]], cvHora: [[t(38.6e-6)]], altura: [[len(20184e3)]],
    lecGana: [[us(38.6e-6), 'x'], [us(45.3e-6), '']], lecPierde: [[us(24.6e-6), 'x'], [us(3.1e-6), '']], lecIgual: [['x'], ['']],
    lecPartes: [[us(7.2e-6), us(45.8e-6)]], lecPartesIgual: [[us(20.1e-6)]], lecOrbita: [[len(20184e3), F.fmtHM(43082), F.fmtSpeed(3873.8)]],
    lecCorta: [[t(86400), len(11565)]], lecAdelanto: [[t(38.6e-6)]], lecPerfecto: [[len(16000)]], lecReal: [[len(.06)]], lecRealBien: [[]], lecAchaca: [[t(38.6e-6)]],
    masPaso: [[t(SIM.dia)]], masQuieto: [[]], masCurva: [[len(Math.round(cruce.h) * 1e3), us(LG * DIA)]], masMovil: [[len(MOVIL)]], masHora: [[]],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'reloj-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('reloj-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('reloj-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  for (const [grupo, ids] of [['orbitas', orbIds], ['tiempos', tIds]]) {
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
  for (const g of ['orbitas', 'tiempos']) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('reloj-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
  }
  T.todos = Object.fromEntries(todos);
  /* los tiempos con nombre dicen lo que valen */
  for (const o of TIEMPOS) { const figs = figures(T.tiempos[o.id] || '', lang); if (figs.length !== 1 || figs[0] !== 1) err('tiempos.' + o.id, 'debería ser una unidad de tiempo con un 1 delante'); }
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

const us1 = (x, d = 3) => { const t = usDia(x).toFixed(d); return Number(t) > 0 ? '+' + t : Number(t) === 0 ? t.replace('-', '') : t; };
const largo = m => m >= 1e3 ? (m / 1e3).toPrecision(3) + ' km' : m >= 1 ? m.toPrecision(3) + ' m' : m >= .01 ? (m * 100).toPrecision(2) + ' cm' : m >= 1e-3 ? (m * 1e3).toPrecision(2) + ' mm' : (m * 1e6).toPrecision(2) + ' µm';
console.log(`física: reloj de GPS ${us1(NETO)} µs/día (gravedad ${us1(gps.r.grav)}, velocidad ${us1(gps.r.vel)}), ${(NETO * 1e10).toFixed(4)} × 10⁻¹⁰; a ${gps.h.toFixed(1)} km; equilibrio a ${cruce.h.toFixed(1)} km; LG frente a sus componentes, ${(Math.abs(LG - lgComp) / LG).toExponential(1)}; órbita ovalada integrada, ${peorVaiven.toExponential(1)}`);
console.log('órbitas (km, µs/día): ' + ORBITAS.map(o => `${o.id} ${ORB[o.id].h.toFixed(0)} ${us1(ORB[o.id].r.neto, 1)}`).join('; '));
console.log('sala 2 (cada distancia; reloj perfecto; receptor real): ' + TIEMPOS.map(o => { const q = MODELO[o.id]; return `${o.id} ${largo(q.d)}, ${largo(q.A)}, ${largo(q.B)}`; }).join('; ') + `; satélites a ${elev.map(e => e.toFixed(1) + '°').join(', ')}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
