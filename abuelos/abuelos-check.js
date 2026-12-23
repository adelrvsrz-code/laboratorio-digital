/* Comprueba «El árbol que no cabe» sin navegador: las cuentas contra casos con solución exacta, contra la fuerza bruta
   y contra los valores publicados; cada cifra de las fuentes contra una segunda copia tecleada aquí; las cifras que
   dicen los textos fijos, recalculadas una a una; y que los textos de todos los idiomas tengan las mismas claves y
   las mismas cifras.
   Uso: node abuelos-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const partes = require('./abuelos-partes.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { bad++; console.log('ERROR:', ...a); };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const lanza = (f, que) => { try { f(); fail(que); } catch (e) {} };
const sig = (x, n) => Number(x.toPrecision(n));
const j = x => JSON.stringify(x);

const NOMBRES = ['ABU', 'VISTAS', 'HOY', 'CERTEZAS', 'NACE', 'ANOS', 'G', 'EJE', 'Y', 'CENSO', 'ONU', 'ONU_1950', 'NACIDOS', 'DURA', 'MUNDO', 'MUNDO_TOPE', 'REAL', 'PUEBLO', 'CHANG', 'MAPA', 'HERENCIA', 'COOP', 'MEDIA', 'FUENTES', 'EUROPA', 'CITAS', 'NOTAS', 'RECORRIDO'];
const ctx = {}; vm.createContext(ctx);
vm.runInContext(['../base/base-azar.js', 'abuelos-mat.js', 'abuelos-data.js'].map(read).join('\n;') + '\nthis.X = { ' + NOMBRES.join(', ') + ' };', ctx);
const { ABU, VISTAS, HOY, CERTEZAS, NACE, ANOS, G, EJE, Y, CENSO, ONU, ONU_1950, NACIDOS, DURA, MUNDO, MUNDO_TOPE, REAL, PUEBLO, CHANG, MAPA, HERENCIA, COOP, MEDIA, FUENTES, EUROPA, CITAS, NOTAS, RECORRIDO } = ctx.X;
const idOk = id => /^[a-z][a-z0-9]*$/.test(id);

/* ---------- 1. la cuenta: los puestos, el calendario y la población ---------- */
for (let g = 0; g <= 300; g++) {
  const b = 2n ** BigInt(g);
  if (ABU.puestos(g) !== Number(b)) fail('puestos(' + g + ') no es 2 elevado a ' + g);
  if (ABU.exacto(g) !== b.toString()) fail('exacto(' + g + ') no escribe 2 elevado a ' + g + ' con todos sus dígitos');
}
if (ABU.exacto(29) !== '536870912' || ABU.exacto(40) !== '1099511627776' || ABU.exacto(64) !== '18446744073709551616') fail('exacto no da las potencias de dos conocidas');
if (ABU.astro(-200) !== -199 || ABU.astro(-1) !== 0 || ABU.astro(1) !== 1 || ABU.astro(1950) !== 1950) fail('astro: el 200 a. C. es el −199 y el 1 a. C., el 0; después de Cristo no cambia');
if (ABU.ano(2000, 30, 29) !== 1130 || ABU.ano(1940, 35, 1) !== 1905 || ABU.ano(2000, 30, 0) !== 2000) fail('ano no resta las generaciones al año de nacimiento');

/* la tabla del Censo y la serie de Naciones Unidas, en una segunda copia: [año, la más baja, la más alta], en millones */
const CENSO2 = [[-10000, 1, 10], [-8000, 5, 5], [-6500, 5, 10], [-5000, 5, 20], [-4000, 7, 7], [-3000, 14, 14], [-2000, 27, 27], [-1000, 50, 50], [-500, 100, 100], [-400, 162, 162],
  [-200, 150, 231], [1, 170, 400], [200, 190, 256], [400, 190, 206], [500, 190, 206], [600, 200, 206], [700, 207, 210], [800, 220, 224], [900, 226, 240], [1000, 254, 345],
  [1100, 301, 320], [1200, 360, 450], [1250, 400, 416], [1300, 360, 432], [1340, 443, 443], [1400, 350, 374], [1500, 425, 540], [1600, 545, 579], [1650, 470, 545], [1700, 600, 679],
  [1750, 629, 961], [1800, 813, 1125], [1850, 1128, 1402], [1900, 1550, 1762], [1910, 1750, 1750], [1920, 1860, 1860], [1930, 2070, 2070], [1940, 2300, 2300], [1950, 2400, 2558]];
const ONU2 = [[1955, 2740213796], [1960, 3015470889], [1965, 3334533710], [1970, 3694683794], [1975, 4070735279], [1980, 4447606240], [1985, 4868943457], [1990, 5327803106],
  [1995, 5758878977], [2000, 6171702992], [2005, 6586970132], [2010, 7021732143], [2015, 7470491876], [2020, 7887001289], [2023, 8091734933]];
if (j(CENSO.map(r => [r.a, r.lo, r.hi])) !== j(CENSO2)) fail('la tabla de población histórica no coincide con su segunda copia');
if (j(ONU) !== j(ONU2) || ONU_1950 !== 2493092852) fail('la serie de Naciones Unidas no coincide con su segunda copia');
for (const r of CENSO) if (!(r.lo > 0 && r.hi >= r.lo) || !Number.isInteger(r.a) || r.a === 0) fail('la tabla de población tiene una fila que no vale:', j(r));
{ const u = CENSO[CENSO.length - 1]; if (u.a !== 1950 || !(ONU_1950 >= u.lo * 1e6 && ONU_1950 <= u.hi * 1e6) || !(ONU[0][0] > u.a)) fail('la serie de Naciones Unidas no empalma con la tabla histórica en 1950'); }
if (j(NACIDOS) !== j({ n: 117020448575, hasta: 2022, desde: -190000 })) fail('la estimación de los nacidos no coincide con su segunda copia');
const TAB = ABU.tabla(CENSO, ONU);
if (TAB.length !== CENSO.length + ONU.length || TAB.some((r, i) => i && !(r.y > TAB[i - 1].y)) || TAB[0].y !== -9999 || TAB[11].y !== 1 || TAB[10].y !== -199) fail('tabla no pone los años en la cuenta de los astrónomos y en orden');
lanza(() => ABU.tabla([{ a: 1, lo: 1, hi: 1 }, { a: 1, lo: 1, hi: 1 }], []), 'tabla debe rechazar años que no van en orden');
{
  const p = (y, lo, hi) => { const q = ABU.poblacion(TAB, y); if (!q || !rel(q.lo, lo, 1e-12) || !rel(q.hi, hi, 1e-12)) fail('poblacion(' + y + ') no da', lo, 'y', hi, '· da', j(q)); };
  p(1100, 301e6, 320e6); p(1, 170e6, 400e6); p(-199, 150e6, 231e6); p(-9999, 1e6, 10e6); p(2023, 8091734933, 8091734933); p(1950, 2400e6, 2558e6);
  /* entre dos años de la tabla, crecimiento a ritmo constante: a medio camino, la media geométrica */
  p(1150, Math.sqrt(301 * 360) * 1e6, Math.sqrt(320 * 450) * 1e6); p(1952.5, Math.sqrt(2400e6 * 2740213796), Math.sqrt(2558e6 * 2740213796));
  p(1125, 301e6 * (360 / 301) ** .25, 320e6 * (450 / 320) ** .25);
  if (ABU.poblacion(TAB, -10000) !== null || ABU.poblacion(TAB, 2024) !== null) fail('poblacion debe dar null fuera de la tabla');
  for (let y = -9999; y <= 2023; y += 7) { const q = ABU.poblacion(TAB, y), a = TAB[q.i], b = TAB[q.i + 1]; if (!(y >= a.y && y <= b.y) || q.lo < Math.min(a.lo, b.lo) * (1 - 1e-12) || q.hi > Math.max(a.hi, b.hi) * (1 + 1e-12) || q.lo > q.hi * (1 + 1e-12) && a.lo <= a.hi && b.lo <= b.hi) fail('poblacion(' + y + ') se sale de su tramo'); }
}
if (ABU.veredicto(1, { lo: 2, hi: 3 }) !== -1 || ABU.veredicto(2.5, { lo: 2, hi: 3 }) !== 0 || ABU.veredicto(4, { lo: 2, hi: 3 }) !== 1 || ABU.veredicto(2, { lo: 2, hi: 3 }) !== 0 || ABU.veredicto(3, { lo: 2, hi: 3 }) !== 0) fail('veredicto: caben por debajo de la más baja, no caben por encima de la más alta');
/* el cruce, con cada año de nacimiento y cada duración de la generación que dejan los mandos */
const CR = ABU.cruce(TAB, NACE.def, ANOS.def, G.max), cruces = {};
for (let n = NACE.min; n <= NACE.max; n += NACE.paso) for (let a = ANOS.min; a <= ANOS.max; a += ANOS.paso) {
  const c = ABU.cruce(TAB, n, a, G.max); cruces[c.caben + '-' + c.nocaben] = (cruces[c.caben + '-' + c.nocaben] || 0) + 1;
  if (c.nocaben !== 29 || !(c.caben === 27 || c.caben === 28)) fail('naciendo en', n, 'y con', a, 'años por generación el árbol deja de caber entre la', c.caben, 'y la', c.nocaben, '(los textos dicen que la primera que no cabe es la 29)');
  /* fuerza bruta: la primera generación con más puestos que la estimación más alta */
  let g = 1; while (!(2 ** g > ABU.poblacion(TAB, n - g * a).hi)) g++;
  if (g !== c.nocaben) fail('cruce no coincide con la fuerza bruta naciendo en', n, 'con', a, 'años');
}
if (CR.caben !== 28 || CR.nocaben !== 29) fail('con lo de entrada el árbol debe caber hasta la generación 28 y no caber desde la 29:', j(CR));
if (!(NACE.def >= NACE.min && NACE.def <= NACE.max && (NACE.def - NACE.min) % NACE.paso === 0 && (NACE.max - NACE.min) % NACE.paso === 0) || !(ANOS.def >= ANOS.min && ANOS.def <= ANOS.max && ANOS.paso === 1)) fail('los mandos de la sala 1 no tienen un valor de entrada que valga');
if (G.def !== CR.nocaben) fail('la sala 1 debe abrirse en la primera generación en que el árbol ya no cabe:', CR.nocaben, 'y no', G.def);
if (!(G.min === 1 && G.max > G.def) || ABU.poblacion(TAB, ABU.ano(NACE.min, ANOS.max, G.max)) === null) fail('la generación más lejana que deja elegir la sala 1 debe caer dentro de la tabla de población');
if (!(EJE.min < EJE.cerca && EJE.cerca < EJE.lejos && EJE.aire > 0 && NACE.max + EJE.aire - EJE.lejos > TAB[0].y)) fail('el eje del tiempo se sale de la tabla de población');
if (!(NACE.def - CR.nocaben * ANOS.def > NACE.def + EJE.aire - EJE.cerca)) fail('la vista de entrada no enseña el cruce');
for (const m of MUNDO) for (const n of [NACE.min, NACE.max]) if (!(ABU.astro(m.iguales) > n + EJE.aire - EJE.lejos && m.iguales < m.comun)) fail('al alejarse no se ven las dos fechas del modelo del mundo', m.id);
if (j(MUNDO) !== j([{ id: 'poca', comun: -1415, iguales: -5353 }, { id: 'mas', comun: 55, iguales: -2158 }]) || MUNDO_TOPE !== 55e6) fail('las fechas del modelo del mundo no coinciden con su segunda copia');
if (!(Y.min === 0 && 10 ** Y.max > TAB[TAB.length - 1].hi && 10 ** Y.max > NACIDOS.n)) fail('el eje de las cantidades no llega a la población de hoy ni a los nacidos');
const G_NACIDOS = (() => { let g = 1; while (!(2 ** g > NACIDOS.n)) g++; return g; })();
if (j(DURA) !== j({ quebec: { todo: 31.7, madre: 28.9, padre: 34.5 }, islandia: { madre: [28.12, 28.72], padre: [31.13, 31.93] }, largo: { v: 26.9, e: 3.4, anos: 250000 } })) fail('la duración de la generación no coincide con su segunda copia');
if (!(ANOS.min <= Math.floor(DURA.largo.v) && ANOS.max >= Math.ceil(DURA.quebec.padre))) fail('el mando de la duración de la generación no abarca lo que dan los estudios');

/* ---------- 2. el pueblo ---------- */
{
  const a = ABU.azar(7), b = ABU.azar(7), c = ABU.azar(8); let igual = true, distinto = false, s = 0;
  for (let i = 0; i < 20000; i++) { const x = a(), y = b(), z = c(); if (x !== y) igual = false; if (x !== z) distinto = true; if (!(x >= 0 && x < 1)) fail('azar da un número fuera de [0, 1)'); s += x; }
  if (!igual || !distinto) fail('azar debe repetir la serie con la misma semilla y cambiarla con otra');
  if (Math.abs(s / 20000 - .5) > .01) fail('azar no reparte por igual:', s / 20000);
}
lanza(() => ABU.pueblo(11, 1, 3, 1), 'pueblo debe rechazar un número impar de personas');
lanza(() => ABU.pueblo(2, 1, 3, 1), 'pueblo debe rechazar un pueblo de menos de 4');
const dist = (a, b, n) => { const d = Math.abs(a - b); return Math.min(d, n - d); };
for (const n of PUEBLO.tam.concat(12)) for (const al of PUEBLO.alcance.map(a => a.v).concat(.34)) {
  const P = ABU.pueblo(n, al, 12, 5), P2 = ABU.pueblo(n, al, 12, 5), P3 = ABU.pueblo(n, al, 12, 6);
  if (P.n !== n || P.G !== 12 || P.madre.length !== 12 || P.padre.length !== 12 || P.w !== Math.max(1, Math.round(al * n / 2)) || P.todo !== (2 * P.w + 1 >= n)) fail('pueblo(' + n + ', ' + al + ') no tiene la forma que debe');
  if (j(P.madre.map(x => [...x])) !== j(P2.madre.map(x => [...x])) || j(P.padre.map(x => [...x])) !== j(P2.padre.map(x => [...x])) || j(P.madre.map(x => [...x])) === j(P3.madre.map(x => [...x]))) fail('pueblo debe repetirse con la misma semilla y cambiar con otra');
  for (let g = 0; g < 12; g++) for (let i = 0; i < n; i++) {
    const m = P.madre[g][i], f = P.padre[g][i];
    if (!(m < n && f < n) || m % 2 !== 0 || f % 2 !== 1) fail('pueblo(' + n + ', ' + al + '): la madre debe ocupar un sitio par y el padre uno impar');
    if (!P.todo && (dist(i, m, n) > P.w || dist(i, f, n) > P.w)) fail('pueblo(' + n + ', ' + al + '): alguien tiene un padre más lejos de lo que deja el alcance');
  }
}
if (ABU.pueblo(100, 1, 2, 1).todo !== true || ABU.pueblo(100, .2, 2, 1).w !== 10 || ABU.pueblo(100, .1, 2, 1).w !== 5 || ABU.pueblo(100, .1, 2, 1).todo) fail('el alcance no se traduce en sitios como se espera');
/* con el alcance corto, todos los sitios al alcance salen, y más o menos por igual */
{
  const P = ABU.pueblo(20, .3, 4000, 3), veo = { m: {}, f: {} };
  for (let g = 0; g < 4000; g++) { veo.m[P.madre[g][8]] = (veo.m[P.madre[g][8]] || 0) + 1; veo.f[P.padre[g][8]] = (veo.f[P.padre[g][8]] || 0) + 1; }
  if (j(Object.keys(veo.m).map(Number).sort((a, b) => a - b)) !== j([6, 8, 10]) || j(Object.keys(veo.f).map(Number).sort((a, b) => a - b)) !== j([5, 7, 9, 11])) fail('con 3 sitios de alcance, la persona 8 debe sacar a su madre de 6, 8 y 10 y a su padre de 5, 7, 9 y 11:', j(veo));
  for (const k of Object.values(veo.m)) if (Math.abs(k / 4000 - 1 / 3) > .03) fail('las madres al alcance no salen por igual');
  for (const k of Object.values(veo.f)) if (Math.abs(k / 4000 - 1 / 4) > .03) fail('los padres al alcance no salen por igual');
  const Q = ABU.pueblo(20, 1, 6000, 3), todas = new Set(); for (let g = 0; g < 6000; g++) todas.add(Q.madre[g][8]);
  if (todas.size !== 10) fail('con todo el pueblo al alcance, cualquier mujer puede ser la madre');
}
/* antepasados, comunes y linajes contra la fuerza bruta, en pueblos pequeños */
for (const [n, al, s] of [[12, 1, 1], [12, 1, 2], [20, .2, 3], [8, 1, 4], [30, .34, 5]]) {
  const Gp = 14, P = ABU.pueblo(n, al, Gp, s), LN = ABU.linajes(P);
  const de = i => { const f = [new Set([i])]; for (let g = 0; g < Gp; g++) { const sig2 = new Set(); for (const x of f[g]) { sig2.add(P.madre[g][x]); sig2.add(P.padre[g][x]); } f.push(sig2); } return f; };
  const bruto = Array.from({ length: n }, (_, i) => de(i)), A = bruto.map((_, i) => ABU.antepasados(P, i));
  for (let i = 0; i < n; i++) for (let g = 0; g <= Gp; g++) {
    if (A[i].cuenta[g] !== bruto[i][g].size || A[i].cuenta[g] > Math.min(2 ** g, n)) fail('antepasados: la cuenta de la generación', g, 'no es la de la fuerza bruta');
    for (let k = 0; k < n; k++) if (!!A[i].filas[g][k] !== bruto[i][g].has(k)) fail('antepasados no marca a los mismos que la fuerza bruta');
  }
  let T = null, U = null;
  for (let g = 0; g <= Gp; g++) {
    let llenos = 0, vacios = 0;
    for (let k = 0; k < n; k++) { let c = 0; for (let i = 0; i < n; i++) if (bruto[i][g].has(k)) c++; if (c !== LN.cuenta[g][k]) fail('linajes: la persona', k, 'de la generación', g, 'no es antepasada de quienes dice'); if (c === n) llenos++; else if (!c) vacios++; }
    if (LN.todos[g] !== llenos) fail('linajes: en la generación', g, 'no cuenta bien a los antepasados de todos');
    if (g && T === null && llenos) T = g; if (g && U === null && llenos + vacios === n) U = g;
    if (U !== null && llenos + vacios !== n) fail('linajes: una vez que cada cual lo es de todos o de nadie, debe seguir así');
  }
  if (LN.T !== T || LN.U !== U || (T !== null && U !== null && T > U)) fail('linajes no da las generaciones clave de la fuerza bruta:', LN.T, LN.U, 'frente a', T, U);
  for (const [a, b] of [[0, 1], [2, 7], [3, n - 1]]) {
    const C = ABU.comunes(A[a], A[b]); let primero = null, iguales = null;
    for (let g = 1; g <= Gp; g++) { const com = [...bruto[a][g]].filter(x => bruto[b][g].has(x)).length; if (C.cuantos[g] !== com) fail('comunes no cuenta bien los antepasados compartidos'); if (primero === null && com) primero = g; if (iguales === null && com === bruto[a][g].size && com === bruto[b][g].size) iguales = g; }
    if (C.primero !== primero || C.iguales !== iguales) fail('comunes no da las generaciones de la fuerza bruta');
  }
}
/* las constantes de Chang, recalculadas, y su segunda copia */
const CH = ABU.chang();
if (j(CHANG) !== j({ iguales: 1.77, nadie: 0.20319 })) fail('las constantes de Chang no coinciden con su segunda copia');
if (!rel(CH.gamma * Math.exp(-CH.gamma), 2 * Math.exp(-2), 1e-12) || !(CH.gamma > 0 && CH.gamma < 1) || Math.abs(CH.nadie - CHANG.nadie) > 5e-6 || Number(CH.iguales.toFixed(2)) !== CHANG.iguales) fail('chang no reproduce las constantes publicadas:', j(CH));
/* la teoría es para pueblos grandes; lo que dice la nota del pueblo de entrada sale de simularlo 200 veces */
const TIRADAS = 200, SIM = (() => { let T = 0, U = 0, nadie = 0; for (let s = 1; s <= TIRADAS; s++) { const L = ABU.linajes(ABU.pueblo(PUEBLO.tamDef, 1, PUEBLO.gen, s)); if (L.T === null || L.U === null) fail('una tirada del pueblo de entrada no llega al final'); T += L.T; U += L.U; nadie += 1 - L.todos[L.U] / PUEBLO.tamDef; } return { T: T / TIRADAS, U: U / TIRADAS, nadie: nadie / TIRADAS }; })();
if (Math.abs(SIM.nadie - CHANG.nadie) > .01) fail('en el pueblo simulado, la parte que no es antepasada de nadie no se parece a la de la teoría:', SIM.nadie);
if (!(SIM.T > Math.log2(PUEBLO.tamDef) && SIM.U > CHANG.iguales * Math.log2(PUEBLO.tamDef))) fail('la nota dice que en un pueblo de 100 tarda «algo más» que en la teoría:', j(SIM));
/* con 1 000 personas, cerca de lo que da el modelo de un solo nodo de Rohde, Olson y Chang (2004, tablas 1 y 2): 10,8 y 20,8 */
const SIM1000 = (() => { let T = 0, U = 0; for (let s = 1; s <= 40; s++) { const L = ABU.linajes(ABU.pueblo(1000, 1, PUEBLO.gen, s)); T += L.T; U += L.U; } return { T: T / 40, U: U / 40 }; })();
if (Math.abs(SIM1000.T - 10.8) > .5 || Math.abs(SIM1000.U - 20.8) > .6) fail('con 1 000 personas el pueblo no se parece al modelo publicado:', j(SIM1000));
if (!(j(PUEBLO.tam) === j([50, 100, 200]) && PUEBLO.tam.includes(PUEBLO.tamDef) && PUEBLO.tam.every(n => n % 2 === 0)) || !(PUEBLO.alcance[0].v === 1 && PUEBLO.alcance.every((a, i) => idOk(a.id) && a.v > 0 && (!i || a.v < PUEBLO.alcance[i - 1].v))) || new Set(PUEBLO.alcance.map(a => a.id)).size !== PUEBLO.alcance.length) fail('los tamaños o los alcances del pueblo no valen');
if (!(PUEBLO.semilla >= 1 && PUEBLO.semilla <= PUEBLO.semillas && HERENCIA.semilla >= 1 && HERENCIA.semilla <= HERENCIA.semillas)) fail('la tirada de entrada no vale');
/* con la tirada de entrada, todos los pueblos que se ofrecen llegan al final dentro de lo que se simula */
const LLEGAN = [];
for (const n of PUEBLO.tam) for (const a of PUEBLO.alcance) { const L = ABU.linajes(ABU.pueblo(n, a.v, PUEBLO.gen, PUEBLO.semilla)); LLEGAN.push(`${n}/${a.id}: ${L.T} y ${L.U}`); if (L.T === null || L.U === null) fail('con la tirada de entrada, el pueblo de', n, 'con alcance', a.id, 'no llega a «todos o nadie» en', PUEBLO.gen, 'generaciones'); }
/* el pueblo de entrada y lo que el recorrido dice de él */
const P1 = ABU.pueblo(PUEBLO.tamDef, 1, PUEBLO.gen, PUEBLO.semilla), LN1 = ABU.linajes(P1);
const repite = A => { for (let g = 1; g < A.cuenta.length; g++) if (A.cuenta[g] < 2 ** g) return g; return null; };

/* ---------- 3. el árbol de verdad ---------- */
/* segunda copia: de cada persona, [nace, muere, padre, madre]; las de la quinta generación, sin padres */
const REAL2 = {
  carlos2: [1661, 1700, 'felipe4', 'mariana'], felipe4: [1605, 1665, 'felipe3', 'margarita'], mariana: [1634, 1696, 'fernando3', 'mariaana'],
  felipe3: [1578, 1621, 'felipe2', 'ana1549'], margarita: [1584, 1611, 'carlosestiria', 'mariabav1551'], fernando3: [1608, 1657, 'fernando2', 'mariabav1574'], mariaana: [1606, 1646, 'felipe3', 'margarita'],
  felipe2: [1527, 1598, 'carlos5', 'isabel'], ana1549: [1549, 1580, 'maximiliano2', 'maria'], carlosestiria: [1540, 1590, 'fernando1', 'anabohemia'], mariabav1551: [1551, 1608, 'alberto5', 'ana1528'],
  fernando2: [1578, 1637, 'carlosestiria', 'mariabav1551'], mariabav1574: [1574, 1616, 'guillermo5', 'renata'],
  carlos5: [1500, 1558, 'felipe1', 'juana'], isabel: [1503, 1539, 'manuel1', 'mariaaragon'], maximiliano2: [1527, 1576, 'fernando1', 'anabohemia'], maria: [1528, 1603, 'carlos5', 'isabel'],
  fernando1: [1503, 1564, 'felipe1', 'juana'], anabohemia: [1503, 1547, 'vladislao2', 'anafoix'], alberto5: [1528, 1579, 'guillermo4', 'mariajacoba'], ana1528: [1528, 1590, 'fernando1', 'anabohemia'],
  guillermo5: [1548, 1626, 'alberto5', 'ana1528'], renata: [1544, 1602, 'francisco1', 'cristina'],
  felipe1: [1478, 1506], juana: [1479, 1555], manuel1: [1469, 1521], mariaaragon: [1482, 1517], vladislao2: [1456, 1516], anafoix: [1484, 1506], guillermo4: [1493, 1550], mariajacoba: [1507, 1580], francisco1: [1517, 1545], cristina: [1521, 1590],
};
const PERS = Object.fromEntries(REAL.personas.map(p => [p.id, p])), realIds = REAL.personas.map(p => p.id);
if (new Set(realIds).size !== realIds.length || !realIds.every(idOk) || !same(realIds, Object.keys(REAL2))) fail('las personas del árbol de verdad no son las de su segunda copia');
for (const p of REAL.personas) { const q = REAL2[p.id] || []; if (p.n !== q[0] || p.m !== q[1] || p.p !== q[2] || p.ma !== q[3]) fail('en el árbol de verdad,', p.id, 'no coincide con su segunda copia'); }
const ARB = ABU.arbol(REAL);
{
  /* fuerza bruta: el árbol, puesto a puesto, bajando por los padres */
  const sitios = []; (function baja(id, g, k) { sitios.push({ k, g, id }); if (g < REAL.gen) { baja(PERS[id].p, g + 1, 2 * k); baja(PERS[id].ma, g + 1, 2 * k + 1); } })(REAL.raiz, 0, 1);
  if (j(ARB.sitios.slice().sort((a, b) => a.k - b.k)) !== j(sitios.sort((a, b) => a.k - b.k))) fail('arbol no pone a cada persona en los puestos de la fuerza bruta');
  if (ARB.total !== 2 ** (REAL.gen + 1) - 2 || ARB.total !== sitios.length - 1 || ARB.distintas !== new Set(sitios.filter(s => s.g).map(s => s.id)).size || ARB.distintas !== realIds.length - 1) fail('arbol no cuenta bien los puestos ni las personas');
  for (let g = 0; g <= REAL.gen; g++) { const de = sitios.filter(s => s.g === g); if (ARB.porGen[g].puestos !== 2 ** g || ARB.porGen[g].personas !== new Set(de.map(s => s.id)).size) fail('arbol no cuenta bien la generación', g); }
  if (j(ARB.porGen.map(x => x.personas)) !== j([1, 2, 4, 8, 14, 18])) fail('el árbol de Carlos II debe tener 1, 2, 4, 8, 14 y 18 personas distintas por generación:', j(ARB.porGen));
  if (j(sitios.filter(s => s.id === 'fernando1').map(s => s.k)) !== j([20, 36, 46, 48, 60]) || ARB.veces.fernando1 !== 5) fail('Fernando I debe ocupar los puestos 20, 36, 46, 48 y 60');
  /* cada cual nace después que sus padres y mientras viven (el padre puede haber muerto unos meses antes) */
  for (const p of REAL.personas) {
    if (!(p.m > p.n && p.m - p.n < 90)) fail('en el árbol de verdad,', p.id, 'tiene mal las fechas');
    if (!p.p !== !p.ma) fail('en el árbol de verdad,', p.id, 'lleva un solo progenitor');
    if (p.p) { const a = PERS[p.p], b = PERS[p.ma]; if (!(a.n + 12 <= p.n && b.n + 12 <= p.n && a.m + 1 >= p.n && b.m >= p.n)) fail('en el árbol de verdad,', p.id, 'no encaja con las fechas de sus padres'); }
  }
  const padres = new Set(REAL.personas.map(p => p.p).filter(Boolean)), madres = new Set(REAL.personas.map(p => p.ma).filter(Boolean));
  if ([...padres].some(x => madres.has(x))) fail('en el árbol de verdad alguien es padre de uno y madre de otro');
  if (REAL.personas.filter(p => p.p).length !== CITAS.de || !(CITAS.con <= CITAS.de) || j(CITAS) !== j({ con: 20, de: 23, britannica: 1911 })) fail('las personas con padres en el dibujo no son las que dice CITAS');
  lanza(() => ABU.arbol({ raiz: 'a', gen: 1, personas: [{ id: 'a', p: 'b', ma: 'c' }, { id: 'b' }] }), 'arbol debe rechazar un árbol al que le falta alguien');
}

/* ---------- 4. la herencia ---------- */
const MAPA2 = {
  h: [195.56, 186.74, 164.52, 144.12, 145.84, 135.30, 133.42, 117.06, 122.04, 127.31, 117.95, 129.16, 99.74, 96.25, 98.22, 99.55, 100.96, 94.65, 91.72, 94.52, 50.35, 61.02],
  m: [327.86, 310.68, 269.18, 256.34, 246.84, 232.37, 218.66, 202.85, 186.33, 203.95, 189.08, 196.13, 150.46, 135.59, 138.64, 150.60, 149.45, 138.22, 115.43, 119.07, 72.58, 76.31],
};
if (j(MAPA) !== j(MAPA2) || MAPA.h.length !== 22 || MAPA.m.length !== 22 || MAPA.h.some((h, c) => !(h > 0 && MAPA.m[c] > h))) fail('el mapa genético no coincide con su segunda copia, o en algún cromosoma el de las mujeres no es más largo');
const LH = MAPA.h.reduce((s, x) => s + x, 0) / 100, LM = MAPA.m.reduce((s, x) => s + x, 0) / 100;
if (j(COOP) !== j({ pares: 22, cruces: 33 }) || COOP.pares !== MAPA.h.length) fail('los números de la cuenta aproximada no coinciden con su segunda copia');
if (!(HERENCIA.min === 1 && HERENCIA.def >= 1 && HERENCIA.def <= HERENCIA.max && HERENCIA.max <= 20 && MEDIA.length === HERENCIA.max + 1)) fail('las generaciones de la sala 3 no valen o no tienen su media');
const H1 = ABU.herencia(MAPA, HERENCIA.max, HERENCIA.semilla);
{
  const H2 = ABU.herencia(MAPA, HERENCIA.max, HERENCIA.semilla), H3 = ABU.herencia(MAPA, 8, HERENCIA.semilla + 1);
  const cara = h => j(h.gens.slice(1, 9).map(g => [[...g.ids], [...g.trozos], g.total]));
  if (cara(H1) !== cara(H2) || cara(H1) === cara(H3)) fail('herencia debe repetirse con la misma semilla y cambiar con otra');
  if (!rel(H1.peso.reduce((s, x) => s + x, 0), .5, 1e-12)) fail('herencia: una copia de cada cromosoma debe pesar la mitad del total');
  const g1 = H1.gens[1];
  if (j([...g1.ids]) !== '[0,1]' || j([...g1.trozos]) !== '[22,22]' || g1.total !== 44 || !rel(g1.parte[0], .5, 1e-12) || !rel(g1.parte[1], .5, 1e-12)) fail('herencia: de cada padre llega una copia entera de cada cromosoma, la mitad justa');
  for (let k = 1; k <= HERENCIA.max; k++) {
    const g = H1.gens[k], ids = [...g.ids];
    if (g.k !== k || g.n !== 2 ** k || ids.some((p, i) => !(p >= 0 && p < g.n) || (i && p <= ids[i - 1])) || g.trozos.length !== ids.length || g.parte.length !== ids.length) fail('herencia: la generación', k, 'no tiene la forma que debe');
    if (!rel([...g.parte].reduce((s, x) => s + x, 0), 1, 1e-9) || [...g.trozos].reduce((s, x) => s + x, 0) !== g.total || [...g.trozos].some(x => x < 1) || [...g.parte].some(x => !(x > 0))) fail('herencia: en la generación', k, 'las partes no suman el genoma entero o los trozos no cuadran');
    let n = 0;
    g.segs.forEach((copia, lado) => copia.forEach((s, c) => {
      if (s.ini[0] !== 0 || s.ini.length !== s.own.length) fail('herencia: un cromosoma no está cubierto desde su principio');
      for (let i = 0; i < s.own.length; i++) {
        n++;
        if (i && !(s.ini[i] > s.ini[i - 1] && s.ini[i] < 1)) fail('herencia: los trozos de un cromosoma no van en orden');
        if (i && s.own[i] === s.own[i - 1]) fail('herencia: dos trozos seguidos del mismo antepasado deberían ser uno');
        if (s.own[i] >>> (k - 1) !== lado) fail('herencia: en la copia del padre hay un trozo de la familia de la madre, o al revés');
        /* cada trozo viene de uno de los padres de quien tenía ese mismo tramo una generación antes */
        if (k > 1) { const a = H1.gens[k - 1].segs[lado][c], x = (s.ini[i] + (i + 1 < s.ini.length ? s.ini[i + 1] : 1)) / 2; let q = 0; while (q + 1 < a.ini.length && a.ini[q + 1] <= x) q++; if (s.own[i] >> 1 !== a.own[q]) fail('herencia: un trozo de la generación', k, 'no viene del padre o la madre de quien lo tenía'); }
      }
    }));
    if (n !== g.total) fail('herencia: los trozos contados no son los que hay');
  }
  /* sin cruces, cada copia pasa entera: 44 trozos en cualquier generación y, como mucho, 44 antepasados */
  const cero = { h: MAPA.h.map(() => 0), m: MAPA.m.map(() => 0) }, Z = ABU.herencia(cero, 9, 3);
  for (let k = 1; k <= 9; k++) if (Z.gens[k].total !== 44 || Z.gens[k].ids.length > 44 || !rel([...Z.gens[k].parte].reduce((s, x) => s + x, 0), 1, 1e-9)) fail('herencia sin cruces debe dejar 44 trozos enteros');
  const EZ = ABU.esperados(cero, 9); if (!(EZ.media < 44 && EZ.media > 40)) fail('esperados sin cruces: 44 trozos caen en algo menos de 44 antepasados distintos de 512:', EZ.media);
  /* y sin cruces la cuenta exacta es sencilla: cada uno de los 2^k recibe cada cromosoma de su lado con probabilidad 1 / 2^(k−1) */
  for (const k of [2, 5, 9]) { const q = 1 / 2 ** (k - 1), exacta = 2 ** k * (1 - (1 - q) ** 22); if (!rel(ABU.esperados(cero, k).media, exacta, 1e-9)) fail('esperados sin cruces no da la cuenta exacta en la generación', k); }
}
/* la media de cuántos dejan ADN: la cuenta exacta, repetida, y contra 300 tiradas */
const ESP = []; for (let k = 1; k <= HERENCIA.max; k++) { const e = ABU.esperados(MAPA, k); ESP[k] = e.media; if (Math.abs(e.media - MEDIA[k]) > .005 + 1e-9) fail('MEDIA[' + k + '] no es lo que da la cuenta exacta:', e.media); if (e.pasa.length !== k || e.pasa.some(p => !(p > 0 && p <= 1)) || !(e.media <= 2 ** k + 1e-9)) fail('esperados(' + k + ') no da probabilidades'); }
{
  const N = 300, K = HERENCIA.def; let s = 0, s2 = 0, tr = 0, tr2 = 0;
  for (let i = 1; i <= N; i++) { const g = ABU.herencia(MAPA, K, 1000 + i).gens[K], x = g.ids.length; s += x; s2 += x * x; tr += g.total; tr2 += g.total * g.total; }
  const m = s / N, ee = Math.sqrt((s2 / N - m * m) / N), mt = tr / N, eet = Math.sqrt((tr2 / N - mt * mt) / N), trozos = 2 * COOP.pares + (LH + LM) * (K - 1);
  if (Math.abs(m - ESP[K]) > 4 * ee) fail('en', N, 'tiradas dejan ADN de media', m.toFixed(2), 'antepasados de la generación', K, 'y la cuenta exacta dice', ESP[K].toFixed(2), '(error típico', ee.toFixed(2) + ')');
  /* los trozos: 44 más, en cada generación, tantos como cruces hacen de media un hombre y una mujer */
  if (Math.abs(mt - trozos) > 4 * eet) fail('en', N, 'tiradas hay de media', mt.toFixed(1), 'trozos en la generación', K, 'y deberían ser', trozos.toFixed(1));
  var RES_HER = `${N} tiradas de la generación ${K}: ${m.toFixed(1)} ± ${ee.toFixed(1)} antepasados con ADN (la cuenta exacta, ${ESP[K].toFixed(2)}; la aproximada, ${ABU.aprox(K, COOP.pares, COOP.cruces).toFixed(1)}) y ${mt.toFixed(0)} trozos (${trozos.toFixed(0)})`;
}
if (!rel(ABU.aprox(1, 22, 33), 2 * (1 - Math.exp(-22)), 1e-12) || !rel(ABU.aprox(10, 22, 33), 1024 * (1 - Math.exp(-(22 + 33 * 9) / 512)), 1e-12)) fail('aprox no es la fórmula de la cuenta aproximada');
for (let k = 1; k <= 13; k++) {
  const c0 = ABU.celda(0, k), vistos = new Set();
  if (c0.cols * c0.filas !== 2 ** k || !(c0.cols === c0.filas || c0.cols === 2 * c0.filas)) fail('celda: la rejilla de la generación', k, 'no tiene una casilla por antepasado');
  for (let p = 0; p < 2 ** k; p++) { const c = ABU.celda(p, k); vistos.add(c.x + ',' + c.y); if (!(c.x >= 0 && c.x < c.cols && c.y >= 0 && c.y < c.filas) || ABU.deCelda(c.x, c.y, k) !== p) fail('celda y deCelda no son inversas'); if ((p < 2 ** (k - 1)) !== (c.x < c.cols / 2)) fail('celda: la familia del padre debe ocupar una mitad de la rejilla'); }
  if (vistos.size !== 2 ** k) fail('celda pone a dos antepasados en la misma casilla');
}
{
  const d = ABU.repartir([{ id: 'a', a: 0, b: 10 }, { id: 'b', a: 5, b: 15 }, { id: 'c', a: 8, b: 20 }, { id: 'd', a: 30, b: 40 }], 2, 2);
  if (j(d) !== j({ a: 0, b: 1, c: -1, d: 0 })) fail('repartir no pone cada rótulo en el primer carril libre:', j(d));
  if (j(ABU.repartir([{ id: 'a', a: 0, b: 10 }, { id: 'b', a: 11, b: 15 }], 1, 2)) !== j({ a: 0, b: -1 })) fail('repartir debe dejar el hueco que se le pide');
}

/* ---------- 5. los datos entre sí ---------- */
if (j(VISTAS) !== j(['cuenta', 'pueblo', 'herencia'])) fail('las salas no son las tres que conoce la comprobación');
if (j(CERTEZAS) !== j(['mat', 'doc', 'med', 'est', 'mod'])) fail('los niveles de certeza no son los que conoce la comprobación');
if (!(HOY.length === 3 && HOY[0] >= 2026 && HOY[1] >= 1 && HOY[1] <= 12 && HOY[2] >= 1 && HOY[2] <= 31)) fail('HOY no es una fecha');
if (j(FUENTES) !== j({ censo: 2025, onu: 2024, prb: 2022, wang: 2023, chang: 1999, rohde: 2004, ralph: 2013, coop: 2013, bherer: 2017 }) || j(EUROPA) !== j({ n: 2257, anos: 1000 })) fail('los años de las fuentes o las cifras de los europeos no coinciden con su segunda copia');
const notaIds = NOTAS.map(n => n.id), pasoIds = RECORRIDO.map(p => p.id);
if (new Set(notaIds).size !== notaIds.length || new Set(pasoIds).size !== pasoIds.length || !notaIds.concat(pasoIds).every(idOk)) fail('hay notas o paradas repetidas o con un id que no vale');
for (const n of NOTAS) if (n.z !== null && !CERTEZAS.includes(n.z)) fail('la nota', n.id, 'tiene un nivel de certeza desconocido');
for (const z of CERTEZAS) if (!NOTAS.some(n => n.z === z)) fail('ninguna nota usa el nivel de certeza', z);
const alcIds = PUEBLO.alcance.map(a => a.id);
for (const p of RECORRIDO) {
  const campos = { cuenta: ['g', 'z'], pueblo: ['modo', 'k', 'alc', 'pa', 'pb'], herencia: ['k', 'primos'] }[p.vista];
  if (!campos) { fail('la parada', p.id, 'no dice la sala'); continue; }
  for (const k of Object.keys(p)) if (!['id', 'vista'].concat(campos).includes(k)) fail('la parada', p.id, 'lleva un campo que su sala no usa:', k);
  if (p.vista === 'cuenta' && (!(p.g >= G.min && p.g <= G.max) || !(p.z === 'cerca' || p.z === 'lejos' || (p.z >= EJE.min && p.z <= EJE.lejos)) || !((p.z === 'cerca' ? EJE.cerca : p.z === 'lejos' ? EJE.lejos : p.z) > EJE.aire + p.g * ANOS.def))) fail('la parada', p.id, 'elige una generación que no se ve');
  if (p.vista === 'pueblo') {
    if (!['real', 'pueblo'].includes(p.modo)) fail('la parada', p.id, 'no dice qué se mira');
    if (p.modo === 'real' ? (p.k !== undefined && !ARB.sitios.some(s => s.k === p.k)) || p.pa !== undefined || p.alc !== undefined : p.k !== undefined) fail('la parada', p.id, 'mezcla el árbol de verdad y el pueblo');
    if (p.alc !== undefined && !alcIds.includes(p.alc)) fail('la parada', p.id, 'pide un alcance desconocido');
    if (p.pa !== undefined && !(p.pa >= 0 && p.pa < PUEBLO.tamDef) || p.pb !== undefined && !(p.pb >= 0 && p.pb < PUEBLO.tamDef && p.pa !== undefined && p.pb !== p.pa)) fail('la parada', p.id, 'elige a alguien que no está en el pueblo');
  }
  if (p.vista === 'herencia' && !(p.k >= HERENCIA.min && p.k <= HERENCIA.max)) fail('la parada', p.id, 'elige una generación que la sala 3 no tiene');
}
if (!VISTAS.every(v => RECORRIDO.some(p => p.vista === v)) || RECORRIDO.filter(p => p.primos).length !== 1 || !RECORRIDO[RECORRIDO.length - 1].primos) fail('el recorrido debe pasar por las tres salas y acabar con el enlace a «Todos somos primos»');

/* ---------- 6. las cifras que dicen los textos fijos, recalculadas ---------- */
const paso = id => RECORRIDO.find(p => p.id === id), M = 1e6;
const anoDe = g => ABU.ano(NACE.def, ANOS.def, g), dec = y => Math.round(y / 10) * 10;                /* la app redondea el año a la decena */
const pob2 = g => { const p = ABU.poblacion(TAB, anoDe(g)); return [sig(p.lo, 2), sig(p.hi, 2)]; };   /* y la gente, a dos cifras */
const pct = x => { const p = x * 100; return Number(p.toFixed(p >= 9.95 ? 0 : p >= .995 ? 1 : 2)); }; /* y los porcentajes, a dos cifras que digan algo */
const A1 = ABU.antepasados(P1, paso('vecina').pa), A2 = ABU.antepasados(P1, paso('dos').pb), C12 = ABU.comunes(A1, A2);
const PC = ABU.pueblo(PUEBLO.tamDef, PUEBLO.alcance.find(a => a.id === paso('calle').alc).v, PUEBLO.gen, PUEBLO.semilla), LNC = ABU.linajes(PC);
const gT = H1.gens[paso('trozos').k], gA = H1.gens[paso('adn').k], gP = H1.gens[paso('polvo').k];
const fer = ARB.sitios.filter(s => s.id === 'fernando1'), kRep = paso('repite').k;
if (paso('doble').g !== 3 || paso('cruce').g !== CR.nocaben || paso('billon').g !== 40 || !(2 ** 40 > 1e12 && 2 ** 39 < 1e12)) fail('las paradas de la sala 1 no eligen las generaciones de las que hablan');
if (!ARB.sitios.some(s => s.k === kRep && s.id === 'fernando1')) fail('la parada «repite» debe elegir un puesto de Fernando I');
if (paso('vecina').pa !== paso('dos').pa || j([A1.cuenta[1], A1.cuenta[2], A1.cuenta[3]]) !== '[2,4,8]') fail('la persona que sigue el recorrido debe tener 2 padres, 4 abuelos y 8 bisabuelos distintos');
if (pob2(40)[0] !== pob2(40)[1] || pob2(29)[0] === pob2(29)[1]) fail('la parada del billón dice «unos» y la del cruce, «entre»: revisar');
if (gT.ids.length !== 8 || gA.total < 600 || gA.total > 700) fail('la tirada de entrada ya no da lo que cuentan las paradas de la sala 3');
if (LN1.todos[LN1.U] + [...LN1.cuenta[LN1.U]].filter(c => !c).length !== PUEBLO.tamDef) fail('en la generación de «todos o nadie» del pueblo de entrada no cuadran unos y otros');
const DEBE = {
  'ui «descripcion»': [CR.nocaben, ARB.total, ARB.distintas],
  'ui «subtitulo»': [2, 4, 8],
  'ui «cv.cromosomas»': [MAPA.h.length],
  'ui «lec.mundo»': [FUENTES.rohde],
  'ui «ayuda.cuenta»': [1, 2, 4, 10],
  'ui «cv.escala»': [10],
  'ui «ayuda.pueblo»': [2],
  'ui «ayuda.herencia»': [3],
  'notas.colapso.n': [], 'notas.colapso.d': [2, CR.nocaben, 2 ** CR.nocaben, 40, 1e12],
  'notas.poblacion.n': [], 'notas.poblacion.d': [1, 1, 170 * M, 400 * M, 1100, 301 * M, 320 * M, ONU[0][0], FUENTES.onu],
  'notas.nacidos.n': [], 'notas.nacidos.d': [1, sig(NACIDOS.n, 3), FUENTES.prb, -NACIDOS.desde, G_NACIDOS],
  'notas.generacion.n': [], 'notas.generacion.d': [1, ANOS.def, ANOS.min, ANOS.max, DURA.quebec.todo, DURA.quebec.madre, DURA.quebec.padre, ...DURA.islandia.madre, ...DURA.islandia.padre, FUENTES.wang, DURA.largo.v, DURA.largo.anos, DURA.largo.e, CR.nocaben],
  'notas.carlos.n': [], 'notas.carlos.d': [2, PERS[REAL.raiz].n, PERS[REAL.raiz].m, REAL.gen, ARB.total, ARB.distintas, REAL.gen, ARB.porGen[REAL.gen].puestos, ARB.porGen[REAL.gen].personas, CITAS.con, CITAS.de, CITAS.britannica],
  'notas.modelo.n': [], 'notas.modelo.d': [2, FUENTES.chang, CHANG.iguales, Math.round(CHANG.nadie * 100), PUEBLO.tamDef, 2, Math.round(SIM.T), Math.round(SIM.U), TIRADAS],
  'notas.mundo.n': [], 'notas.mundo.d': [1, 2 * MUNDO.length, FUENTES.rohde, -MUNDO[0].comun, -MUNDO[0].iguales, MUNDO[1].comun, -MUNDO[1].iguales, MUNDO_TOPE, 9000, 12000],   /* cuándo quedó aislada Tasmania, según Rohde, Olson y Chang */
  'notas.europa.n': [], 'notas.europa.d': [FUENTES.ralph, EUROPA.n, 2, EUROPA.anos],
  'notas.adn.n': [], 'notas.adn.d': [3, 2, FUENTES.bherer, Math.round(LH), Math.round(LM), 2 ** HERENCIA.def, HERENCIA.def, Math.round(MEDIA[HERENCIA.def]), FUENTES.coop, Math.round(ABU.aprox(HERENCIA.def, COOP.pares, COOP.cruces))],
  'notas.faltan.n': [], 'notas.faltan.d': [1000, 1],
  'pasos.doble.n': [], 'pasos.doble.d': [2, 4, 8, NACE.def, ANOS.def, 1000],
  'pasos.cruce.n': [], 'pasos.cruce.d': [CR.caben, dec(anoDe(CR.caben)), sig(2 ** CR.caben, 3), CR.nocaben, dec(anoDe(CR.nocaben)), sig(2 ** CR.nocaben, 3), ...pob2(CR.nocaben)],
  'pasos.billon.n': [1e12], 'pasos.billon.d': [G_NACIDOS, dec(anoDe(G_NACIDOS)), sig(NACIDOS.n, 3), 40, dec(anoDe(40)), 1e12, pob2(40)[0]],
  'pasos.rey.n': [], 'pasos.rey.d': [ARB.total, REAL.gen, ARB.distintas, REAL.gen, ARB.porGen[REAL.gen].puestos, ARB.porGen[REAL.gen].personas],
  'pasos.repite.n': [fer.length], 'pasos.repite.d': [fer.length, ARB.total, fer.filter(s => s.g === 4).length, 4, fer.filter(s => s.g === 5).length, 5, fer.length],
  'pasos.vecina.n': [PUEBLO.tamDef], 'pasos.vecina.d': [PUEBLO.tamDef, paso('vecina').pa + 1, 2, 4, 8, repite(A1), A1.cuenta[repite(A1)], 2 ** repite(A1)],
  'pasos.dos.n': [2], 'pasos.dos.d': [paso('dos').pb + 1, C12.primero, C12.iguales],
  'pasos.todos.n': [], 'pasos.todos.d': [LN1.T, LN1.U, LN1.todos[LN1.U], PUEBLO.tamDef - LN1.todos[LN1.U]],
  'pasos.calle.n': [], 'pasos.calle.d': [PC.w, LNC.T, LN1.T, LNC.U],
  'pasos.mundo.n': [], 'pasos.mundo.d': [FUENTES.rohde, -MUNDO[0].comun, -MUNDO[0].iguales, MUNDO[1].comun, -MUNDO[1].iguales],
  'pasos.trozos.n': [], 'pasos.trozos.d': [gT.n, pct(Math.max(...gT.parte)), pct(Math.min(...gT.parte)), 100 / gT.n],
  'pasos.adn.n': [], 'pasos.adn.d': [gA.k, gA.n, sig(gA.total, 2), gA.ids.length, gA.n - gA.ids.length, Math.round(MEDIA[gA.k]), gA.k * ANOS.def],
  'pasos.polvo.n': [2], 'pasos.polvo.d': [gP.k, gP.n, gP.ids.length, Math.round(gP.n / gP.ids.length)],
};
/* los textos de las notas y de las paradas no pueden decir ninguna cifra más: estos son los que solo «deben decir» */
const SOLO_DEBEN = k => k.startsWith('ui ');

/* ---------- 7. plantilla y lógica: qué textos piden ---------- */
const tpl = read('abuelos-template.html'), app = read('abuelos-app.js'), css = read('abuelos-styles.css');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'MAT', 'DATA', 'HITOS', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA', 'SITIO', 'EXPO:tiempo', 'EXPO:primos', 'EXPO:encuesta']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe llevar el aviso de errores en la ayuda y en el cuaderno');
if (!/<p class="lee">[^\n]*\{\{EXPO:encuesta\}\}/.test(tpl) || !app.includes("$$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent")) fail('el enlace de la ayuda con «Cuánto margen tiene una encuesta» va en un párrafo .lee, y la lógica no debe reescribirlo: lo dejaría sin enlace');
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const o = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'HITOS', 'APP'].map(k => tpl.indexOf('{{' + k + '}}')); if (o.some((x, i) => i && x < o[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, MAT, DATA, HITOS y APP en ese orden'); }
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"') || !css.includes(`body:not([data-vista="${v}"]) #f-${v}`)) fail('la plantilla y los estilos deben tener la pestaña y la fila de controles de la sala', v);
/* cualquier selector por id que escriba la lógica, se lo pase a $() o a otra función */
{ const ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))]; if (ids.length < 30) fail('la comprobación ya no encuentra los ids que busca abuelos-app.js:', ids.length); const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/; for (const m of tpl.matchAll(/ id="([^"]+)"/g)) if (color.test(m[1])) fail('el id', m[1], 'se confunde con un color: esta comprobación no lo vería'); for (const id of ids) if (!color.test(id) && !/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('abuelos-app.js busca #' + id + ' y la plantilla no lo tiene'); }
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* la aplicación pide un texto con su clave escrita o eligiendo entre dos escritas; unas pocas las pide a través de una
   variable (los rótulos de las marcas y la leyenda), y esas se nombran aquí; una sola se compone: la del alcance */
const INDIRECTAS = ['cv.T', 'cv.U', 'cv.repite', 'cv.primero', 'cv.mismos', 'cv.padre', 'cv.padre.corto', 'cv.madre', 'cv.madre.corto', 'cv.comun', 'cv.iguales', 'cv.comun.corto', 'cv.iguales.corto'];
const COMPUESTA = "T.ui['alc.' + a.id]";
if (!app.includes(COMPUESTA)) fail('abuelos-app.js ya no compone la clave del alcance: revisar esta comprobación');
for (const k of INDIRECTAS) if (!app.includes("'" + k + "'")) fail('abuelos-app.js ya no usa el texto «' + k + '»: revisar esta comprobación');
const uiApp = [...new Set([...app.replace(COMPUESTA, '').matchAll(/T\.ui\[((?:[^\[\]]|\[[^\]]*\])+)\]/g)].flatMap(m => { const k = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]); if (!k.length && !/^(clave|q|par\[[01]\])$/.test(m[1])) fail('abuelos-app.js pide un texto con una clave que la comprobación no puede seguir:', m[0]); return k; }))].concat(INDIRECTAS, alcIds.map(id => 'alc.' + id));
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
for (const [nombre, src] of [['abuelos-app.js', app], ['abuelos-mat.js', read('abuelos-mat.js').replace(/throw new Error\([^\n]*?\);/g, '')], ['abuelos-data.js', read('abuelos-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en abuelos-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* la escena de entrada es siempre la misma: el estado va en el enlace y en ningún otro sitio (NOTAS, decisión 31) */
if (/(local|session)Storage|document\.cookie|indexedDB/.test(app)) fail('abuelos-app.js no debe guardar nada en el navegador: la dirección sin hash abre siempre la misma escena');
if (!/\nconst S = \{[^}]*\bvista: VISTAS\[0\],\s*g: G\.def, a: ANOS\.def, n: NACE\.def, z: EJE\.cerca,/.test(app)) fail('abuelos-app.js debe arrancar en la escena de entrada, la que ponen los datos');
/* El enlace, ejecutado tal como está en la lógica: lo que escribe cada sala se lee igual, y de las otras no escribe ni
   arrastra nada; tampoco lo que traiga un enlace viejo, que juntaba los parámetros de todas (NOTAS, decisión 36) */
{
  const trozo = (de, a) => { const i = app.indexOf(de), k = app.indexOf(a, i + 1); if (i < 0 || k < 0) { fail('la comprobación ya no encuentra en abuelos-app.js:', de.trim()); return ''; } return app.slice(i, k); };
  const c = { ...ctx.X }; vm.createContext(c);
  try {
    vm.runInContext('const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), S = {}, A = { on: false };' + trozo('\nconst ALC = ', '\n\n').split('\n').slice(0, 2).join('\n') + trozo('\nconst gVista = ', '\nfunction ') + trozo('\nfunction estado() {', '\nfunction guardarLuego()') + '\nthis.E = { S, estado, leer, aplicar };', c);
    const { S, estado, leer, aplicar } = c.E, AJENOS = { cuenta: '&m=pueblo&k=36&t=200&d=calle&s=7&p=37&q=80&h=16&r=3&x=311', pueblo: '&g=40&a=25&n=1940&z=lejos&h=16&r=3&x=311', herencia: '&g=40&a=25&n=1940&z=lejos&m=pueblo&k=36&t=200&d=calle&s=7&p=37&q=80' };
    for (const h of ['cuenta', 'cuenta&g=40', 'cuenta&g=12&a=25&n=1940&z=600', 'cuenta&g=114&z=lejos', 'pueblo', 'pueblo&k=20', 'pueblo&m=pueblo', 'pueblo&m=pueblo&t=200&d=calle&s=7&p=37&q=80', 'herencia', 'herencia&h=16&r=3&x=311']) {
      aplicar(leer(h)); if (estado() !== h) fail('el enlace #' + h + ' se vuelve a escribir como #' + estado());
      aplicar(leer(h + AJENOS[h.split('&')[0]])); if (estado() !== h) fail('la sala de #' + h + ' escribe en el enlace lo que es de otra: #' + estado());
    }
    /* las tres escenas que enseña el vídeo de esta exposición */
    for (const [h, que] of [['cuenta&g=29', s => s.vista === 'cuenta' && s.g === 29 && s.z === EJE.cerca], ['cuenta&g=40', s => s.vista === 'cuenta' && s.g === 40 && s.z === EJE.cerca], ['pueblo', s => s.vista === 'pueblo' && s.modo === 'real' && !s.k]]) { aplicar(leer(h)); if (!que(S)) fail('el enlace #' + h + ' no abre su escena'); }
  } catch (e) { fail('la comprobación no puede ejecutar el enlace de abuelos-app.js:', e.message); }
  /* la región que oye quien no ve el dibujo: al cambiar la escena, la frase de antes se borra en el acto (NOTAS, decisión 32) */
  try {
    const el = { textContent: '' }, espera = [], v = { el, espera }; vm.createContext(v);
    vm.runInContext('const S = { frase: "", voz: 0 }, $ = () => el, txt = (e, s) => { e.textContent = s; }, clearTimeout = () => { espera.length = 0; }, setTimeout = (f, ms) => { espera.push([f, ms]); return 1; };' + trozo('\nfunction decir(frase) {', '\n}\n') + '\n}\nthis.decir = decir;', v);
    const pasa = () => { const [f] = espera.shift() || [() => fail('decir: no queda nada por decir')]; f(); }, es = (s, cuando) => { if (el.textContent !== s) fail('la frase para lector de pantalla,', cuando + ', dice', j(el.textContent), 'y no', j(s)); };
    v.decir('una'); es('', 'recién cambiada la escena'); pasa(); es('una', 'cuando el cambio se asienta');
    v.decir('otra'); es('', 'al cambiar otra vez, conserva la de antes:'); v.decir('la tercera'); es('', 'con dos cambios seguidos'); if (espera.length !== 1) fail('decir: dos cambios seguidos deben anunciar solo el último');
    pasa(); es('la tercera', 'tras dos cambios seguidos'); pasa(); es('', 'pasado un momento');
  } catch (e) { fail('la comprobación no puede ejecutar decir() de abuelos-app.js:', e.message); }
  if (!app.includes("decir([l.a[0], l.t[0], l.d[0]].filter(Boolean).join(' '));")) fail('abuelos-app.js debe anunciar la lectura entera, la misma que se ve');
}
/* Lo que se pulsa responde en 44 px aunque se dibuje más pequeño (NOTAS, decisión 29): cada botón y cada enlace con forma
   de botón de la plantilla está en la regla de los estilos que pone esa zona; y el mando, que no puede llevarla, los mide */
{
  const zona = ((/\n([^\n{}]+)\{content:"";position:absolute;inset:min\(0px,calc\(\(100% - 44px\)\/2\)\)\}/.exec(css) || [])[1] || '').split(',').map(x => x.replace(/::after$/, '')), botones = [...tpl.matchAll(/<(button|a)\b([^>]*)>/g)];
  if (zona.length < 6 || botones.length < 20) fail('la comprobación ya no encuentra las zonas de 44 px de los estilos o los botones de la plantilla:', zona.length, botones.length);
  for (const [todo, , at] of botones) {
    const cl = ((/class="([^"]*)"/.exec(at) || [])[1] || '').split(' ').filter(Boolean).map(x => '.' + x);
    if (!(/role="tab"/.test(at) ? zona.includes('.salas button') : /data-v=/.test(at) ? zona.includes('.seg button') : cl.some(x => zona.includes(x)))) fail('un control de la plantilla no responde en 44 px:', todo.slice(0, 80));
  }
  if (!/\ninput\[type=range\]\{[^}]*height:44px/.test(css)) fail('los mandos deben medir 44 px de alto');
}
/* lo elegido se marca igual en las pestañas de las salas que en los conmutadores (NOTAS, decisión 30) */
{ const de = q => (css.split('\n' + q + '{')[1] || '').split('}')[0], a = de('.salas button[aria-selected="true"]'), b = de('.seg button[aria-pressed="true"]'); if (!a || a !== b) fail('lo elegido en un conmutador debe marcarse como la sala que se ve:', j(a), j(b)); }
/* ningún texto por debajo de 12 px, ni en la página ni en el dibujo (NOTAS, decisión 39) */
{
  const px = +(/\nconst PX = (\d+);/.exec(app) || [])[1], letras = [...css.matchAll(/font-size:([^;}]+)/g)].map(m => m[1]);
  if (!(px >= 12)) fail('abuelos-app.js: el cuerpo de los rótulos del dibujo (PX) no puede bajar de 12:', px);
  if ((app.match(/\bctx\.font\s*=/g) || []).length !== 1) fail('abuelos-app.js: la letra del dibujo se pone solo en fuente()');
  for (const m of app.matchAll(/\b(?:fuente|elQueCabe|ancho|escribe)\([^;\n]*?\b(\d+(?:\.\d+)?), (?:[4-8]00|peso)\b/g)) if (+m[1] < 12) fail('abuelos-app.js escribe en el dibujo por debajo de 12 px:', m[0]);
  for (const l of letras) if (!/^\d+(\.\d+)?px$/.test(l) || parseFloat(l) < 12) fail('abuelos-styles.css: letra por debajo de 12 px, o que no se puede comprobar:', l);
}
/* El espacio fino de los miles es de una letra propia, porque las de la página no lo traen y su ancho dependía de cada
   equipo (NOTAS, decisión 33): va la primera en las tres listas, solo para ese signo y sin pedir nada a la red */
{
  const cara = (/@font-face\{font-family:"Fino";([^}]*)\}/.exec(css) || [])[1] || '', pila = de => ((new RegExp(de + ':([^;]+);').exec(css) || [])[1] || '').split(','), dib = ((/\nconst FT = '([^']+)'/.exec(app) || [])[1] || '').split(',');
  if (!/^src:url\(data:font\/woff2;base64,[A-Za-z0-9+/=]{300,}\)/.test(cara) || !/unicode-range:U\+202F\b(?!-)/.test(cara)) fail('abuelos-styles.css: la letra «Fino» debe ir incrustada y servir solo para el espacio de los miles');
  for (const [que, p] of [['--f-text', pila('--f-text')], ['--f-display', pila('--f-display')], ['el dibujo', dib]]) if (p[0] !== '"Fino"') fail('«Fino» debe ser la primera letra de', que);
  if (pila('--f-text')[1] !== dib[1]) fail('el dibujo y la página deben usar la misma letra:', dib[1], pila('--f-text')[1]);
}
/* los pasos con que se aprieta la interfaz: cada uno con su clase en los estilos y su medida en las tres salas */
{
  const pasos = JSON.parse(((/\nconst APRIETO = (\[[^\]]*\])/.exec(app) || [])[1] || '[]').replace(/'/g, '"')), min = [...((/, MINIMO = \{([^}]*)\}/.exec(app) || [])[1] || '').matchAll(/(\w+): \[([^\]]*)\]/g)].map(m => [m[1], m[2].split(',').map(Number)]);
  if (pasos.length < 3 || !same(min.map(m => m[0]), VISTAS)) fail('la comprobación ya no encuentra APRIETO y MINIMO en abuelos-app.js');
  for (const p of pasos) if (!css.includes('\n.' + p)) fail('abuelos-styles.css no tiene el paso', p);
  for (const [v, m] of min) if (m.length !== pasos.length || m.some((x, i) => !(x > 0) || (i && x > m[i - 1]))) fail('MINIMO.' + v, 'debe dar una medida por paso, y ninguna mayor que la anterior:', j(m));
}
/* los nombres de los iconos se ven, y el nombre que oye un lector de pantalla los contiene (se mira por idioma, más abajo) */
const ICONOS = [...tpl.matchAll(/<button class="ib"[^>]*aria-label="\{\{t:([^}]+)\}\}"[^\n]*<span aria-hidden="true">\{\{t:([^}]+)\}\}<\/span><\/button>/g)].map(m => [m[1], m[2]]);
if (ICONOS.length !== (tpl.match(/class="ib"/g) || []).length || ICONOS.length < 3) fail('cada icono de la cabecera debe llevar su nombre a la vista:', ICONOS.length);
/* el mando de la generación va como el eje, con lo antiguo al principio, y sus dos cabos lo dicen en ese orden (NOTAS, decisión 7) */
if (!/<div class="carril"><input type="range" id="r-g"[^>]*dir="rtl"><span class="cabo" aria-hidden="true">\{\{t:generacion\.lejos\}\}<\/span><span class="cabo fin" aria-hidden="true">\{\{t:generacion\.cerca\}\}<\/span><\/div>/.test(tpl)) fail('el mando de la generación debe ir de lo antiguo a lo reciente y rotular sus dos cabos');
if (!/const ALC = Object\.assign\(Object\.create\(null\)/.test(app) || !/const SITIO = Object\.assign\(Object\.create\(null\)/.test(app)) fail('abuelos-app.js debe buscar lo que trae un enlace en mapas sin prototipo');
/* El toque en el visor se atiende al levantar el dedo. En una pantalla táctil el navegador manda detrás un «mousedown» y
   un «click» al mismo punto, que caerían en el pie si ha crecido con lo recién elegido: el visor los anula en el
   «touchend» y, por si llegan, el click que no cae en él se descarta. Y el visor, que ocupa toda la ventana, no escucha
   el «click»: con ese listener el navegador deja de corregir el toque que cae junto a un botón (NOTAS, decisión 20). */
{
  const fin = (/\nfunction finGesto\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/else tocarPersona\(personaEn\(x\)\);\s*atendido = performance\.now\(\);\s*$/.test(fin)) fail('abuelos-app.js: el toque se atiende al levantar el dedo (finGesto) y debe apuntar la hora en «atendido»');
  if (!/\nstage\.addEventListener\('pointerup', finGesto\);/.test(app)) fail('abuelos-app.js: el visor debe atender el toque en «pointerup»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#cv'\))\.addEventListener\('click'/.test(app)) fail('abuelos-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('abuelos-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás de un toque ya atendido');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('abuelos-app.js: un toque nuevo debe poner «atendido» a cero antes que nada (pointerdown en captura)');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('abuelos-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor');
}
/* ningún texto nombra una dirección del dibujo que pueda cambiar con la pantalla (la rejilla y los cromosomas se ponen uno al lado del otro o uno sobre otro) */
/* en inglés «left» es casi siempre un verbo («left you DNA»): como dirección solo cuenta con su preposición */
const DIRECCION = { es: /\b(arriba|abajo|encima|debajo|izquierda|derecha|horizontal|vertical)\b/i, en: /\b(above|below|top|bottom|horizontal|vertical|upwards?|downwards?|leftmost|rightmost|left-hand|right-hand)\b|\b(?:on|to|at|from|towards?) (?:the|your) (?:left|right)\b/i };

/* ---------- 8. lo que pone el ensamblado: los sucesos de «Hace cuánto» y los enlaces ---------- */
const hitosDe = lang => { const c = {}; vm.createContext(c); vm.runInContext(partes.hitos(lang) + '\nthis.HITOS = HITOS;', c); return c.HITOS; };
const HITOS_ES = hitosDe('es');
if (HITOS_ES.length < 8) fail('en el eje caen menos sucesos de «Hace cuánto» de los esperados:', HITOS_ES.length);
for (const h of HITOS_ES) if (!idOk(h.id) || typeof h.n !== 'string' || !h.n || !(h.y > TAB[0].y && h.y <= HOY[0]) || ![1, 2, 3, 4, 5].includes(h.prio)) fail('el suceso', h.id, 'no llega bien de «Hace cuánto»:', j(h));
if (!HITOS_ES.some(h => h.y < NACE.def && h.y > NACE.def + EJE.aire - EJE.cerca)) fail('ningún suceso de «Hace cuánto» cae en la vista de entrada');
const NOTASLIB = require('../notas/notas-lib.js'), EXPOS = NOTASLIB.datos().EXPOS, datosDe = id => NOTASLIB.expo(id);
{
  /* el enlace a la línea de «Hace cuánto» (allí, en log₁₀ de años atrás) cae dentro de ella con cualquier generación */
  if (!app.includes("TIEMPO_BASE + '#linea&c=' + (Math.round(L10(AHORA - anoG(S.g)) * 1000) / 1000) + '&z=1.2'")) fail('abuelos-app.js ya no compone el enlace a «Hace cuánto»: revisar esta comprobación');
  const dt = datosDe('tiempo'), hoy = HOY[0] + (HOY[1] - 1) / 12;
  for (const [n, a, g] of [[NACE.def, ANOS.def, 1], [NACE.max, ANOS.min, 1], [NACE.def, ANOS.def, 29], [NACE.min, ANOS.max, G.max], [NACE.def, ANOS.def, 114]]) {
    const h = 'linea&c=' + (Math.round(Math.log10(hoy - ABU.ano(n, a, g)) * 1000) / 1000) + '&z=1.2';
    if (!EXPOS.tiempo.vale(dt, h)) fail('«Hace cuánto» no acepta el enlace de la generación', g, '(' + h + ')');
  }
  const dp = datosDe('primos');
  for (const p of RECORRIDO) if (p.primos && !EXPOS.primos.vale(dp, p.primos)) fail('«Todos somos primos» no acepta el enlace de la parada', p.id);
  /* y los enlaces de esta exposición, como los escribe abuelos-app.js, valen para las notas */
  if (!EXPOS.abuelos) fail('notas-data.js no conoce esta exposición');
  else {
    const da = datosDe('abuelos'), si = ['cuenta', 'cuenta&g=29', 'cuenta&g=114&z=lejos', 'cuenta&g=40&a=25&n=1940', 'cuenta&g=3&z=400', 'pueblo', 'pueblo&k=20', 'pueblo&m=pueblo', 'pueblo&m=pueblo&p=37&q=80', 'pueblo&m=pueblo&t=200&d=calle&s=7', 'herencia', 'herencia&h=16&r=3&x=311', 'herencia&h=3'];
    const no = ['', 'nada', 'cuenta&g=0', 'cuenta&g=251', 'cuenta&a=24', 'cuenta&n=1941', 'cuenta&z=9000', 'pueblo&d=constructor', 'pueblo&m=toString', 'pueblo&t=75', 'pueblo&k=64', 'pueblo&m=pueblo&p=0', 'herencia&h=17', 'herencia&x=-1', 'cuenta&__proto__=1'];
    for (const h of si) if (!EXPOS.abuelos.vale(da, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EXPOS.abuelos.vale(da, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    if (j(EXPOS.abuelos.rutas) !== j({ es: 'el-arbol-que-no-cabe/', en: 'en/the-tree-that-doesnt-fit/' })) fail('las rutas de la exposición en notas-data.js no son las del ensamblado');
  }
}

/* ---------- 9. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^abuelos-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta abuelos-textos.es.js');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma; las lecturas (lec…) dan
   la entrada, el titular y el detalle, cada uno con sus versiones, de más larga a más corta, y se comparan versión a versión */
const ARGS = F => {
  const n = x => F.num(String(x)), p = (x, d) => F.pct(x, d);
  return {
    paso: [[3, 13]], anos: [[30]], ano: [['1130', false], ['1420', true]], hacia: [['1130', false], ['1420', true]], entre: [['320', F.fmtCount(350e6)]], unos: [[F.fmtCount(220e6)]],
    personas: [[F.fmtCount(220e6), true], [n(4900), false]], puestos: [[F.fmtCount(268e6), true], [n(536870912), false]], porPuesto: [[F.fmtCount(220e6), true], [n(12), false]], porPersona: [[F.fmtCount(5.4e26), true], [n(4900), false]],
    caben: [['x']], noCaben: [['x']],
    lecCuenta: [[29, '', 'x', 'z', 'w', 'q', 'c', 'n', 'm'], [3, 'k', 'x', 'z', 'w', 'q', 'c', '', ''], [114, '', 'x', 'z', 'w', 'q', 'c', 'n', '']],
    cvGen: [[29, 'x']], cvGenCorto: [[29, 'x']], cvNacidos: [[F.fmtCount(117e9)]], cvNacidosCorto: [[F.fmtCount(117e9)]], fila: [[5, 32, 18]], filaCorta: [[5, 32, 18]], vida: [['x', 1661, 1700]],
    lecReal: [['x', 'z', 62, 32, 5, 32, 18]], lecPersona: [['x', 'z', 5, 62, 'w'], ['x', 'z', 1, 62, 'w']], lecRaiz: [['x', 'z']],
    lecPueblo: [[100, 7, 14, 80, 20, 40], [100, 7, null, null, null, 40], [100, null, null, null, null, 40]],
    lecUno: [[37, 100, 4, 13, 16, 14, 80, 40], [37, 100, null, null, null, null, null, 40], [37, 100, 4, 13, 16, null, null, 40]],
    lecDos: [[37, 80, 5, 14, 40], [37, 80, 5, null, 40], [37, 80, null, null, 40]],
    lecHerencia: [[10, '', n(1024), n(437), n(587), n(436), p(.0117, 1)], [10, 'k', n(1024), n(437), n(587), n(436), p(.0117, 1)]],
    lecHerenciaTodos: [[3, 'k', n(8), p(.0898, 1), p(.17, 0)], [5, '', n(32), p(.012, 1), p(.062, 1)]], lecHerenciaIgual: [[1, 'k', n(2), p(.5, 0)]],
    lecAnt: [['x', 2, p(.0014, 2)], ['x', 1, p(.0007, 2)]], lecAntNada: [['x']],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'abuelos-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  const campos = (o, what, vale) => { for (const k of Object.keys(o || {})) if (!vale.includes(k)) err(what, 'tiene un campo desconocido:', k); };
  /* los enlaces con las otras dos exposiciones las nombran como se llaman en ese idioma */
  for (const [clave, otra] of [['ver.tiempo', 'tiempo'], ['ver.tiempo.corto', 'tiempo'], ['ver.primos', 'primos']]) { const t = loadTexts(path.join(here, '..', otra, otra + '-textos.' + lang + '.js')).ui.titulo; if (!String(T.ui[clave]).includes(t)) err('«' + clave + '» no nombra a la otra exposición por su título, «' + t + '»'); }
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('abuelos-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('abuelos-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  const faltan = (grupo, lista) => { const o = T[grupo] || {}; if (!same(Object.keys(o), lista.map(String))) err(grupo, 'no coincide con los datos:', lista.filter(i => !(i in o)).concat(Object.keys(o).filter(i => !lista.map(String).includes(i))).join(', ')); };
  faltan('cert', CERTEZAS); faltan('notas', notaIds); faltan('pasos', pasoIds); faltan('real', realIds); faltan('mundo', MUNDO.map(m => m.id)); faltan('gen', [1, 2, 3, 4]);
  for (const [k, v] of Object.entries(T.cert || {})) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  for (const id of realIds) { const t = (T.real || {})[id]; if (!t) continue; str(t.n, `real.${id}.n`); str(t.c, `real.${id}.c`); campos(t, `real.${id}`, ['n', 'c']); if (typeof t.c === 'string' && t.c.length > 20) err(`real.${id}.c`, 'es demasiado largo para rotular su casilla'); }
  if (new Set(realIds.map(id => ((T.real || {})[id] || {}).n)).size !== realIds.length) err('real: dos personas del árbol se llaman igual');
  /* dos personas pueden compartir el nombre corto (Felipe I el Hermoso no; las dos María Ana, sí se distinguen): que no lo compartan */
  if (new Set(realIds.map(id => ((T.real || {})[id] || {}).c)).size !== realIds.length) err('real: dos personas del árbol llevan el mismo rótulo');
  for (const [grupo, lista] of [['notas', notaIds], ['pasos', pasoIds]]) for (const id of lista) { const t = (T[grupo] || {})[id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); campos(t, `${grupo}.${id}`, ['n', 'd']); if (typeof t.n === 'string' && /[.!?]$/.test(t.n)) err(`${grupo}.${id}.n`, 'es un título y no lleva punto'); }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const k of Object.keys(T.cert || {})) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const g of ['gen', 'mundo']) for (const k of Object.keys(T[g] || {})) { str(T[g][k], g + '.' + k); todos.push([g + '.' + k, T[g][k]]); }
  for (const id of Object.keys(T.real || {})) for (const k of ['n', 'c']) todos.push([`real.${id}.${k}`, T.real[id][k]]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g] || {})) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F), versiones = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('abuelos-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => {
      const r = T.f[k](...a), lec = k.startsWith('lec'), partes = !lec ? { '': [r] } : r && typeof r === 'object' && j(Object.keys(r)) === '["a","t","d"]' && Object.values(r).every(v => Array.isArray(v) && v.length) ? r : null;
      if (!partes) return err('f.' + k, 'es una lectura y debe dar { a, t, d }, cada parte con sus versiones');
      for (const [p, lista] of Object.entries(partes)) {
        const nombre = `f.${k}${p && '.' + p} (caso ${i + 1}`;
        versiones[`${k} ${i} ${p}`] = lista.length;
        lista.forEach((s, v) => {
          /* hay titulares que lo dicen todo: su detalle es la cadena vacía */
          if (typeof s !== 'string' || (!s.trim() && !(p === 'd' && s === '' && lista.length === 1)) || s !== s.trim() || / {2}|undefined|NaN|null|\[object/.test(s)) err(nombre + ')', 'no da un texto válido:', j(s));
          if (v && String(s).length > String(lista[v - 1]).length) err(nombre + ')', 'no va de más larga a más corta');
          if (p === 't' && v && sameFigures(lista[0], lang, String(s), lang)) err(nombre + ')', 'pierde la cifra del titular al acortarlo:', j(s));
          todos.push([`${nombre}${lec ? ', versión ' + (v + 1) : ''})`, s]);
        });
      }
    });
  }
  /* en la lectura de la sala 1, por mucho que se acorte, sigue estando la generación, la cifra y si cabe o no */
  if (typeof T.f.lecCuenta === 'function') {
    const r = T.f.lecCuenta(29, '', 'CUANDO', 'PUESTOS', 'GENTE', 'JUICIO', 'CORTO', 'NACIDOS', 'MUNDO');
    if (!r.a.every(s => /\b29\b/.test(s)) || !r.t.every(s => s.includes('PUESTOS')) || !r.d.every(s => /JUICIO|CORTO/.test(s))) err('f.lecCuenta', 'pierde al acortarse la generación, los puestos o si caben');
    if (!/GENTE.*JUICIO.*NACIDOS.*MUNDO/.test(r.d[0])) err('f.lecCuenta', 'la versión entera no lo dice todo');
  }
  /* quien maneja la página con la voz dice lo que lee bajo el icono: tiene que estar en su nombre accesible */
  for (const [largo, corto] of ICONOS) if (!String(T.ui[largo]).toLowerCase().includes(String(T.ui[corto]).toLowerCase())) err('«' + largo + '» no contiene el nombre que se ve bajo su icono, «' + T.ui[corto] + '»');
  T.todos = Object.fromEntries(todos); T.versiones = versiones;
  /* cada texto que cita un dato debe decir su cifra, y las notas y las paradas, ninguna más */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang).filter(x => typeof x === 'number'), cerca = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
    const sobran = figs.slice(), faltanN = [];
    for (const n of nums) { const i = sobran.findIndex(x => cerca(x, n)); if (i < 0) faltanN.push(n); else sobran.splice(i, 1); }
    if (faltanN.length) err(what, 'debería decir', j(faltanN), 'y dice', j(figs));
    else if (sobran.length && !SOLO_DEBEN(what)) err(what, 'dice cifras que la comprobación no recalcula:', j(sobran));
  }
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g] || {})) for (const k of ['n', 'd']) if (!(`${g}.${id}.${k}` in DEBE)) err(`${g}.${id}.${k}`, 'no tiene sus cifras en la comprobación');
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  /* ni una dirección del dibujo */
  for (const [what, s] of todos) if (typeof s === 'string' && DIRECCION[lang] && DIRECCION[lang].test(s)) err(what, 'nombra una dirección del dibujo:', s.match(DIRECCION[lang])[0]);
  if (ref && T !== ref) {
    for (const g of ['ui', 'f', 'gen', 'mundo', 'cert']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    for (const k of Object.keys(ref.versiones)) if (T.versiones[k] !== ref.versiones[k]) err('f.' + k.replace(/ \d+ (\w?)$/, (m, p) => p && '.' + p), 'no da las mismas versiones que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
    /* los sucesos de «Hace cuánto» llegan en este idioma, y son los mismos */
    const h = hitosDe(lang); if (h.map(x => x.id).join() !== HITOS_ES.map(x => x.id).join() || h.some((x, i) => x.y !== HITOS_ES[i].y)) err('los sucesos de «Hace cuánto» no son los mismos que en español');
    if (h.every((x, i) => x.n === HITOS_ES[i].n)) err('los sucesos de «Hace cuánto» no llegan en su idioma');
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.real).length} personas, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

console.log(`cuenta: 301 potencias de dos exactas; ${CENSO.length + ONU.length} filas de población; el árbol deja de caber entre la ${CR.caben} y la ${CR.nocaben} con lo de entrada, y en las ${Object.values(cruces).reduce((a, b) => a + b, 0)} combinaciones de los mandos: ${Object.entries(cruces).map(([k, v]) => `${k.replace('-', ' y ')} (${v})`).join(', ')}`);
console.log(`pueblo: ${TIRADAS} tiradas de ${PUEBLO.tamDef} personas dan ${SIM.T.toFixed(2)} y ${SIM.U.toFixed(2)} generaciones y un ${(SIM.nadie * 100).toFixed(1)} % sin descendencia (teoría: ${Math.log2(PUEBLO.tamDef).toFixed(2)}, ${(CH.iguales * Math.log2(PUEBLO.tamDef)).toFixed(2)} y ${(CH.nadie * 100).toFixed(1)} %); 40 de 1 000, ${SIM1000.T.toFixed(2)} y ${SIM1000.U.toFixed(2)}; con la tirada de entrada, ${LLEGAN.join('; ')}`);
console.log(`árbol de verdad: ${ARB.total} puestos y ${ARB.distintas} personas; por generación, ${ARB.porGen.slice(1).map(x => x.puestos + '/' + x.personas).join(', ')}`);
console.log(`herencia: ${RES_HER}; mapa de ${LH.toFixed(2)} y ${LM.toFixed(2)} morgans`);
console.log(`ensamblado: ${HITOS_ES.length} sucesos de «Hace cuánto» en el eje; ${Object.keys(DEBE).length} textos con sus cifras recalculadas`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
