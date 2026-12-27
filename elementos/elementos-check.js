/* Comprueba «Dónde se forjó cada elemento» sin navegador: las cuentas contra casos con solución conocida, los datos
   contra lo que dicen sus fuentes (tecleado aquí por segunda vez) y contra una segunda tabla publicada, los textos de
   cada idioma, la plantilla y que cada texto traducido diga las mismas cifras que el original.
   Uso: node elementos-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const suma = a => a.reduce((s, x) => s + x, 0);

const NOMBRES = 'MAT, VISTAS, FRAGUAS, SIMBOLOS, PESOS, LIGEROS, HELIO, SRP, REGLA, OTRO, SEGUNDA, FUENTES, SIN, NIVELES, NIVEL, APUNTES, VIDAS, SOLAR, COSAS, MODOS, CAPAS, INICIO, MOSAICO, CERTEZAS, NOTAS, RECORRIDO';
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('elementos-mat.js') + '\n' + read('elementos-data.js') + '\nthis.X = { ' + NOMBRES + ' };', ctx);
const X = ctx.X, { MAT, VISTAS, FRAGUAS, SIMBOLOS, PESOS, LIGEROS, HELIO, SRP, REGLA, OTRO, SEGUNDA, FUENTES, SIN, NIVELES, NIVEL, APUNTES, VIDAS, SOLAR, COSAS, MODOS, CAPAS, INICIO, MOSAICO, CERTEZAS, NOTAS, RECORRIDO } = X;
const fIds = FRAGUAS.map(f => f.id), Z = s => SIMBOLOS.indexOf(s) + 1;
const r5 = x => Math.round(x / 5) * 5;

/* ---------- 1. las cuentas ---------- */
/* la tabla: 118 casillas distintas, cada periodo con su largo y cada elemento conocido en su sitio */
{
  const pos = SIMBOLOS.map((s, i) => MAT.posicion(i + 1)), claves = new Set(pos.map(p => p.col + ',' + p.fila));
  if (claves.size !== 118) fail('la tabla debería tener 118 casillas distintas y tiene', claves.size);
  if (pos.some(p => !(p.col >= 0 && p.col < 18 && p.fila >= 0 && p.fila < 9))) fail('hay casillas fuera de la tabla de 18 columnas y 9 filas');
  const porFila = f => pos.filter(p => p.fila === f).length;
  if (!same([0, 1, 2, 3, 4, 5, 6, 7, 8].map(porFila).map(String), ['2', '8', '8', '18', '18', '17', '17', '15', '15']) || [0, 1, 2, 3, 4, 5, 6, 7, 8].map(porFila).join() !== '2,8,8,18,18,17,17,15,15') fail('las filas de la tabla no tienen el largo debido:', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(porFila).join());
  const en = (s, col, fila) => { const p = MAT.posicion(Z(s)); if (p.col !== col || p.fila !== fila) fail('el elemento', s, 'debería ir en la columna', col, 'y la fila', fila, 'y va en', p.col, p.fila); };
  for (const [i, s] of ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'].entries()) en(s, 17, i);          /* gases nobles */
  for (const [i, s] of ['H', 'Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'].entries()) en(s, 0, i);             /* la primera columna */
  for (const [i, s] of ['C', 'Si', 'Ge', 'Sn', 'Pb', 'Fl'].entries()) en(s, 13, i + 1);             /* el grupo del carbono */
  en('Fe', 7, 3); en('Au', 10, 5); en('Hf', 3, 5); en('Rf', 3, 6); en('La', 2, 7); en('Lu', 16, 7); en('Ac', 2, 8); en('U', 5, 8); en('Lr', 16, 8);
  if (SIMBOLOS.some((s, i) => i && (() => { const a = MAT.posicion(i), b = MAT.posicion(i + 1); return a.fila === b.fila && b.col <= a.col; })())) fail('dentro de una fila, los elementos deben ir de izquierda a derecha');
}
/* el redondeo: múltiplos del paso que suman 100, a menos de un paso de lo exacto, y casos sabidos */
{
  const casos = [[{ a: .058, b: .942 }, { a: 5, b: 95 }], [{ a: .5, b: .5 }, { a: 50, b: 50 }], [{ a: .497, b: .275, c: .228 }, { a: 50, b: 25, c: 25 }], [{ a: 1, b: 0 }, { a: 100 }], [{ a: .011, b: .989 }, { b: 100 }], [{ a: 1, b: 1, c: 1 }, { a: 35, b: 35, c: 30 }]];
  for (const [partes, debe] of casos) { const r = MAT.redondear(partes, 5); if (JSON.stringify(r) !== JSON.stringify(debe)) fail('redondear', JSON.stringify(partes), 'da', JSON.stringify(r), 'y debería dar', JSON.stringify(debe)); }
  let s = 12345; const azar = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 400; i++) {
    const n = 2 + Math.floor(azar() * 4), partes = {}; for (let k = 0; k < n; k++) partes['k' + k] = azar() < .2 ? 0 : azar();
    const total = suma(Object.values(partes)); if (!total) continue;
    for (const paso of [5, 10, 1]) {
      const r = MAT.redondear(partes, paso);
      if (suma(Object.values(r)) !== 100 || Object.values(r).some(v => v % paso || v <= 0)) fail('redondear no da múltiplos de', paso, 'que sumen 100:', JSON.stringify(r));
      for (const k of Object.keys(partes)) if (Math.abs((r[k] || 0) - partes[k] / total * 100) >= paso) fail('redondear se aleja un paso o más de lo exacto en', JSON.stringify(partes));
    }
  }
}
/* fórmulas y composiciones */
{
  const f = MAT.formula('BO3H3'); if (f.B !== 1 || f.O !== 3 || f.H !== 3 || Object.keys(f).length !== 3) fail('formula no entiende BO3H3');
  const g = MAT.formula('Fe'); if (g.Fe !== 1) fail('formula no entiende un elemento solo');
  for (const malo of ['h2o', 'H2O!', '', '2H']) { let ok = false; try { MAT.formula(malo); } catch (e) { ok = true; } if (!ok) fail('formula debería rechazar', JSON.stringify(malo)); }
  const agua = MAT.masas({ unidad: 'masa', receta: [['H2O', 18]] }, X), at = MAT.atomos(agua, PESOS);
  if (!igual(agua.H, 2 * PESOS.H / (2 * PESOS.H + PESOS.O), 1e-12) || !igual(at.H, 2 / 3, 1e-12)) fail('el agua debería tener dos átomos de hidrógeno de cada tres y', (2 * PESOS.H / (2 * PESOS.H + PESOS.O) * 100).toFixed(2), '% de su masa en hidrógeno');
  const gas = MAT.atomos(MAT.masas({ unidad: 'moles', receta: [['N2', 3], ['O2', 1]] }, X), PESOS);
  if (!igual(gas.N, .75, 1e-12)) fail('una mezcla de tres moléculas de N2 por una de O2 debería tener tres cuartos de sus átomos de nitrógeno');
  const cu = MAT.cuenta({ H: .5, C: .5 }, s => ({ H: { bb: 100 }, C: { peq: 50, gra: 50 } }[s]));
  if (!igual(cu.bb, .5) || !igual(cu.peq, .25) || !igual(cu.gra, .25)) fail('cuenta no reparte bien un caso sencillo');
}
/* lo que da otro estudio, en un mundo de tres elementos: A lo hace entero una fragua; B, dos; C, dos y por igual */
{
  const D = { FRAGUAS: [{ id: 'u' }, { id: 'l' }, { id: 'r' }], LIGEROS: { A: { l: 100 }, B: { u: 40, l: 60 }, C: { l: 50, r: 50 }, N: { u: 100 } }, SRP: { P: [.3, .7, 0], Q: [.7, .3, 0] },
    REGLA: { s: 'l', r: 'r', p: 'u', debil: [0, 0], sDebil: 'u', paso: 5 }, OTRO: { A: ['l', 62.4, 'x'], B: ['l', [33, 72], 'y'], W: ['l', 50, 'x'] }, SEGUNDA: { C: .3, P: .62, Q: .42 }, FUENTES: ['x', 'y', 'z'] };
  const dan = { A: { f: 'l', v: 60, de: 'x' }, B: { f: 'l', v: [33, 72], de: 'y' }, C: { f: 'l', v: 70, de: 'z' }, P: { f: 'r', v: 60, de: 'z' }, Q: { f: 'l', v: 60, de: 'z' }, N: null, W: null, Z: null };
  for (const e of Object.keys(dan)) if (JSON.stringify(MAT.otro(e, 40, D)) !== JSON.stringify(dan[e])) fail('otro da para', e, JSON.stringify(MAT.otro(e, 40, D)), 'y debería dar', JSON.stringify(dan[e]));
  if (MAT.mayor({ r: 50, l: 50 }, D) !== 'l' || MAT.mayor({ u: 5, r: 95 }, D) !== 'r') fail('la fragua que más pone es la de la parte mayor y, a partes iguales, la que va antes');
  const p = { A: .5, B: .3, N: .2 }, rd = e => D.LIGEROS[e], od = e => MAT.otro(e, 40, D), casos = { l: [.5 * .6 + .3 * .33, .5 * .6 + .3 * .72], u: [.3 * .28 + .2, .3 * .67 + .2], r: [0, 0] };
  for (const f of Object.keys(casos)) { const c = MAT.cuentaOtra(p, rd, od, f); if (!igual(c[0], casos[f][0]) || !igual(c[1], casos[f][1])) fail('cuentaOtra da para', f, c.join(' a '), 'y debería dar', casos[f].join(' a ')); }
  const c = MAT.cuentaOtra(p, rd, () => null, 'l'), d = MAT.cuenta(p, rd).l; if (!igual(c[0], d) || !igual(c[1], d)) fail('cuentaOtra sin otros estudios debería dar lo mismo que cuenta');
}
/* el mosaico: cada tesela con su área, todas dentro del rectángulo y sin pisarse */
function mosaicoBien(items, w, h, que) {
  const r = MAT.mosaico(items, 10, 20, w, h), total = suma(items.map(o => o.v)), ids = Object.keys(r);
  if (ids.length !== items.length) { fail(que, 'el mosaico no coloca todas las teselas'); return 0; }
  let peor = 0;
  for (const o of items) {
    const q = r[o.id], area = o.v / total * w * h;
    if (!igual(q.w * q.h, area, 1e-6 * w * h)) fail(que, 'la tesela', o.id, 'no tiene el área que le toca');
    if (q.x < 10 - 1e-6 || q.y < 20 - 1e-6 || q.x + q.w > 10 + w + 1e-6 || q.y + q.h > 20 + h + 1e-6) fail(que, 'la tesela', o.id, 'se sale del rectángulo');
    peor = Math.max(peor, Math.max(q.w / q.h, q.h / q.w));
  }
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    const a = r[ids[i]], b = r[ids[j]];
    if (Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1e-6 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1e-6) fail(que, 'las teselas', ids[i], 'y', ids[j], 'se pisan');
  }
  return peor;
}
{
  const cuatro = [{ id: 'a', v: 1 }, { id: 'b', v: 1 }, { id: 'c', v: 1 }, { id: 'd', v: 1 }], r = MAT.mosaico(cuatro, 0, 0, 100, 100);
  if (Object.values(r).some(q => !igual(q.w, 50, 1e-9) || !igual(q.h, 50, 1e-9))) fail('cuatro partes iguales en un cuadrado deberían ser cuatro cuadrados');
  if (mosaicoBien([{ id: 'a', v: 6 }, { id: 'b', v: 6 }, { id: 'c', v: 4 }, { id: 'd', v: 3 }, { id: 'e', v: 2 }, { id: 'f', v: 2 }, { id: 'g', v: 1 }], 600, 400, 'el ejemplo de siete:') > 3) fail('el mosaico del ejemplo de siete sale demasiado alargado');
  if (Object.keys(MAT.mosaico([], 0, 0, 10, 10)).length || Object.keys(MAT.mosaico(cuatro, 0, 0, 0, 10)).length) fail('sin elementos o sin sitio, el mosaico debería salir vacío');
}

/* ---------- 2. datos ---------- */
if (!same(VISTAS, ['tabla', 'balanza'])) fail('VISTAS debe tener tabla y balanza');
const idOk = id => /^[a-z0-9-]+$/.test(id);
const css = read('elementos-styles.css'), tinte = (css.match(/--tint:(#[0-9a-f]{6});/) || [])[1];
if (FRAGUAS.length !== 6 || new Set(fIds).size !== 6 || fIds.some(id => !idOk(id))) fail('FRAGUAS debe tener seis fraguas con ids distintos');
{
  const colores = FRAGUAS.map(f => f.color).concat([tinte]);
  if (colores.some(c => !/^#[0-9a-f]{6}$/.test(c)) || new Set(colores).size !== colores.length) fail('cada fragua y el acento (--tint, en elementos-styles.css) necesitan un color distinto, #rrggbb');
  if (css.split('--tint:').length !== 2 || read('elementos-app.js').includes('--tint')) fail('el acento es el de lo elegido y no cambia: se declara una vez, en elementos-styles.css');
  if (FRAGUAS.filter(f => f.lugar === false).length !== 1 || FRAGUAS.find(f => f.lugar === false).id !== REGLA.r) fail('la única fragua de lugar en debate debe ser la de las capturas rápidas');
}
if (SIMBOLOS.length !== 118 || new Set(SIMBOLOS).size !== 118 || SIMBOLOS.some(s => !/^[A-Z][a-z]?$/.test(s))) fail('SIMBOLOS debe tener 118 símbolos distintos');
for (const [s, z] of [['H', 1], ['C', 6], ['O', 8], ['Fe', 26], ['Ge', 32], ['As', 33], ['Rb', 37], ['Sr', 38], ['Tc', 43], ['Pm', 61], ['Au', 79], ['Bi', 83], ['Th', 90], ['U', 92], ['Og', 118]]) if (Z(s) !== z) fail('el elemento', s, 'debería tener el número atómico', z);

/* el reparto: los 83 que lo tienen, cada uno con lo suyo */
const rep = {}; SIMBOLOS.forEach((s, i) => { rep[s] = MAT.reparto(s, i + 1, X); });
const con = SIMBOLOS.filter(s => rep[s]), sinRep = SIMBOLOS.filter(s => !rep[s]);
if (con.length !== 83 || sinRep.length !== 35) fail('debería haber 83 elementos con reparto y 35 sin él; hay', con.length, 'y', sinRep.length);
if (!same(con, SIMBOLOS.filter((s, i) => (i + 1 <= 83 && i + 1 !== 43 && i + 1 !== 61) || i + 1 === 90 || i + 1 === 92))) fail('los elementos con reparto deben ser del 1 al 83 salvo el 43 y el 61, más el 90 y el 92');
if (!same(Object.keys(PESOS), con)) fail('PESOS debe tener justo los elementos con reparto');
for (const s of con) { const q = PESOS[s] / Z(s); if (!(q >= 1 && q <= 2.65)) fail('la masa atómica de', s, 'no parece la suya:', PESOS[s]); }
if (con.some((s, i) => i && PESOS[s] < PESOS[con[i - 1]] && !['K', 'Ni', 'I'].includes(s))) fail('las masas atómicas deben crecer con el número atómico, salvo en K, Ni e I');
for (const s of con) {
  const r = rep[s], ks = Object.keys(r);
  if (suma(Object.values(r)) !== 100 || Object.values(r).some(v => !(v > 0) || v % REGLA.paso) || ks.some(k => !fIds.includes(k))) fail('el reparto de', s, 'debe sumar 100 en múltiplos de', REGLA.paso, 'entre fraguas conocidas:', JSON.stringify(r));
}
if (!same(Object.keys(LIGEROS), SIMBOLOS.slice(0, 32)) || Object.keys(SRP).some(s => Z(s) < 33 || LIGEROS[s])) fail('LIGEROS debe cubrir del hidrógeno al germanio, y SRP, del arsénico en adelante');
if (!(REGLA.debil[0] === 33 && REGLA.debil[1] === 37 && REGLA.s === 'peq' && REGLA.sDebil === 'gra' && REGLA.r === 'rap' && REGLA.p === 'gra' && REGLA.paso === 5)) fail('REGLA no es la que cuentan las NOTAS');
/* Lo que dicen las fuentes de los ligeros, tecleado otra vez: % de cada elemento que el modelo de Kobayashi, Karakas
   y Lugaro 2020 atribuye a estrellas pequeñas (C, N, F) y a enanas blancas (Si, S, Ar, Ca, Fe), y las partes del
   litio y del boro según Prantzos 2012 (el boro-11 es el 80 % del boro, y de él los rayos cósmicos hacen el 70 %) */
{
  const K20 = { peq: { C: 49, N: 74, F: 51 }, ena: { Si: 22, S: 29, Ar: 34, Ca: 39, Fe: 60 } };
  for (const f of Object.keys(K20)) for (const s of Object.keys(K20[f])) if (LIGEROS[s][f] !== r5(K20[f][s])) fail('LIGEROS.' + s, 'debería dar a', f, 'el', r5(K20[f][s]), '% que sale de redondear el', K20[f][s], '% de la fuente');
  for (const s of ['Cr', 'Mn', 'Ni']) if (JSON.stringify(LIGEROS[s]) !== JSON.stringify(LIGEROS.Fe)) fail(s, 'debe llevar el reparto del hierro');
  if (LIGEROS.Li.bb !== r5(12) || LIGEROS.Li.rc !== r5(20) || !(LIGEROS.Li.peq >= 50 && LIGEROS.Li.peq <= 70)) fail('el litio no lleva las partes de Prantzos 2012');
  if (LIGEROS.B.rc !== r5((.2 + .8 * .7) * 100)) fail('el boro debería tener de rayos cósmicos el', r5(76), '%');
  if (LIGEROS.He.bb !== r5(HELIO.primordial / SOLAR.Y * 100)) fail('la parte del helio que es del Big Bang debería ser', r5(HELIO.primordial / SOLAR.Y * 100), '%: helio primordial entre helio protosolar');
  if (JSON.stringify(LIGEROS.H) !== '{"bb":100}' || JSON.stringify(LIGEROS.Be) !== '{"rc":100}' || JSON.stringify(LIGEROS.O) !== '{"gra":100}') fail('H, Be y O deben venir de una sola fragua');
}
/* Los pesados: cada fila de la tabla de Prantzos suma 1 (con el margen de sus tres decimales) y el reparto sale de
   ella con la regla. Y una segunda opinión: la descomposición de Simmerer et al. 2004 (tabla 10), [r, s], hecha con
   otros modelos dieciséis años antes. No tienen por qué coincidir (por eso el reparto es una estimación), pero sí
   parecerse: se mide cuánto se separan y en qué elementos cambia el proceso que domina. */
const SIMMERER = {
  Ga: [.431, .569], Ge: [.516, .484],
  As: [.785, .215], Se: [.655, .345], Br: [.833, .167], Kr: [.437, .563], Rb: [.499, .501], Sr: [.110, .890], Y: [.281, .719], Zr: [.191, .809],
  Nb: [.324, .676], Mo: [.323, .677], Ru: [.610, .390], Rh: [.839, .161], Pd: [.555, .445], Ag: [.788, .212], Cd: [.499, .501], In: [.678, .322],
  Sn: [.225, .775], Sb: [.839, .161], Te: [.803, .197], I: [.944, .056], Xe: [.796, .204], Cs: [.850, .150], Ba: [.147, .853], La: [.246, .754],
  Ce: [.186, .814], Pr: [.508, .492], Nd: [.421, .579], Sm: [.669, .331], Eu: [.973, .027], Gd: [.819, .181], Tb: [.933, .067], Dy: [.879, .121],
  Ho: [.936, .064], Er: [.832, .168], Tm: [.829, .171], Yb: [.682, .318], Lu: [.796, .204], Hf: [.510, .490], Ta: [.588, .412], W: [.462, .538],
  Re: [.911, .089], Os: [.916, .084], Ir: [.988, .012], Pt: [.949, .051], Au: [.944, .056], Hg: [.420, .580], Tl: [.341, .659], Pb: [.214, .786],
  Bi: [.647, .353], Th: [1, 0], U: [1, 0],
};
const pesados = Object.keys(SRP);
let srpPeor = 0, simPeor = ['', 0], simMedia = 0; const simCambia = [];
{
  if (!same(pesados, con.filter(s => Z(s) >= 33))) fail('SRP debe tener justo los elementos con reparto desde el arsénico');
  if (!same(Object.keys(SIMMERER), pesados.concat('Ga', 'Ge'))) fail('la segunda tabla debe tener los mismos elementos que SRP, el galio y el germanio');
  for (const s of pesados) {
    const q = SRP[s], t = suma(q); srpPeor = Math.max(srpPeor, Math.abs(t - 1));
    if (q.length !== 3 || q.some(v => !(v >= 0 && v <= 1)) || Math.abs(t - 1) > .0025) fail('la fila de', s, 'en SRP no suma 1:', t.toFixed(3));
    const debil = Z(s) >= REGLA.debil[0] && Z(s) <= REGLA.debil[1], exacto = { [debil ? 'gra' : 'peq']: 0, rap: 0, gra: 0 };
    exacto[debil ? 'gra' : 'peq'] += q[0] / t * 100; exacto.rap += q[1] / t * 100; exacto.gra += q[2] / t * 100;
    for (const f of Object.keys(exacto)) if (Math.abs((rep[s][f] || 0) - exacto[f]) >= REGLA.paso) fail('el reparto de', s, 'se aleja de su fila más de un paso en', f);
    const sim = SIMMERER[s], d = Math.abs(q[1] / t - sim[0]); simMedia += d / pesados.length;
    if (!igual(sim[0] + sim[1], 1, 1e-9)) fail('la fila de', s, 'en la segunda tabla no suma 1');
    if (d > simPeor[1]) simPeor = [s, d];
    if ((q[1] / t > .5) !== (sim[0] > .5)) simCambia.push(s);
  }
  if (simPeor[1] > .4 || simMedia > .1) fail('las dos tablas se separan más de lo que cuentan las NOTAS: como mucho', simPeor[1].toFixed(2), 'en', simPeor[0] + ', y de media', simMedia.toFixed(3));
  if (!same(simCambia, ['As', 'Kr', 'Pr', 'Hf', 'Ta'])) fail('las dos tablas no discrepan sobre el proceso que domina donde dicen las NOTAS, sino en:', simCambia.join(' '));
  for (const s of ['Eu', 'Ir', 'Pt', 'Au', 'Th', 'U']) if (!(rep[s].rap >= 90)) fail(s, 'debería venir casi todo de capturas rápidas');
  for (const s of ['Sr', 'Ba', 'Pb']) if (!(rep[s].peq >= 85)) fail(s, 'debería venir casi todo de estrellas pequeñas');
}
/* Lo que da otro estudio, al lado de cada reparto que no está establecido. Hasta el zinc, tecleado otra vez con las cifras de
   cada fuente, y con la cuenta que las lleva a un tanto por ciento de la fragua que más pone:
     He    helio primordial de Pitrou et al. 2018 entre el protosolar
     Li    lo que en Prantzos 2012 queda para las estrellas de poca masa en sus dos modelos
     B     lo que daba el cociente que se venía citando para los rayos cósmicos, boro-11 entre boro-10 = 2,5, con el 4,02 de los meteoritos
     C N F estrellas de poca masa e intermedia en el modelo de Prantzos et al. 2018
     Fe    lo que atribuyen a las enanas blancas Timmes et al. 1995 (un tercio) y Matteucci y Greggio 1986
     P     el cociente entre lo retardado y lo inmediato de Weinberg et al. 2019; S V Co, la parte de las supernovas de colapso con metales solares
           de Weinberg et al. 2022 (tabla 4); los demás, la de Griffith et al. 2022 (tabla 1), y en Cr, Mn y Ni, lo que le falta para 1 */
{
  const colapso = { galah: { Na: .53, Al: .91, Si: .73, K: .66, Ca: .60, Sc: .63, Ti: .78, Cr: .50, Mn: .37, Ni: .53, Cu: .60, Zn: .73 }, apogee22: { S: .923, V: .735, Co: .672 }, apogee19: { P: 1 / (1 + 1.6) } };
  const deben = { He: ['bb', .24709 / SOLAR.Y * 100, 'pitrou'], Li: ['peq', [50, 70], 'prantzos12'], B: ['rc', (1 + 2.5) / (1 + 4.02) * 100, 'antes'], C: ['peq', 100 / 3, 'prantzos18'], N: ['peq', 45, 'prantzos18'], F: ['peq', 100 / 3, 'prantzos18'], Fe: ['ena', [100 / 3, 70], 'hierro'] };
  for (const de of Object.keys(colapso)) for (const e of Object.keys(colapso[de])) { const f = MAT.mayor(rep[e], X); deben[e] = [f, (f === 'ena' ? 1 - colapso[de][e] : colapso[de][e]) * 100, de]; }
  if (!same(Object.keys(OTRO), Object.keys(deben))) fail('OTRO no tiene los elementos que debe');
  for (const e of Object.keys(OTRO)) {
    const a = OTRO[e], b = deben[e] || [], l = q => [].concat(q[1] == null ? [] : q[1]);
    if (a[0] !== b[0] || a[2] !== b[2] || l(a).length !== l(b).length || l(a).some((v, i) => Math.abs(v - l(b)[i]) > .5)) fail('OTRO.' + e, 'dice', JSON.stringify(a), 'y su fuente,', JSON.stringify(b));
    if (Array.isArray(a[1]) && !(a[1][0] < a[1][1])) fail('OTRO.' + e, 'debe ir de menos a más');
  }
  if (!same(Object.keys(SEGUNDA), con.filter(e => Z(e) >= 31 && Z(e) <= 83)) || Object.keys(SEGUNDA).some(e => SEGUNDA[e] !== SIMMERER[e][0])) fail('SEGUNDA no es la fracción de capturas rápidas de la segunda tabla, del galio al bismuto');
  if (!same(FUENTES, [...new Set(Object.values(OTRO).map(q => q[2]))].concat(FUENTES[FUENTES.length - 1])) || Object.values(OTRO).some(q => q[2] === FUENTES[FUENTES.length - 1])) fail('FUENTES debe nombrar a quienes se citan en OTRO y, la última, a la de SEGUNDA');
}
/* los que no tienen reparto, y por qué */
{
  const todos = SIN.cadena.concat(SIN.lab);
  if (new Set(todos).size !== todos.length || !same(todos.map(z => SIMBOLOS[z - 1]), sinRep)) fail('SIN debe decir, una sola vez, por qué no tiene reparto cada elemento que no lo tiene');
  if (!same(SIN.cadena, [84, 85, 86, 87, 88, 89, 91])) fail('SIN.cadena debe ser del polonio al actinio y el protactinio');
}
/* cuánto se sabe */
const nivelDe = s => !rep[s] ? null : NIVEL.ref.includes(s) ? 'ref' : NIVEL.deb.includes(s) ? 'deb' : 'est';
const CUANTOS = { ref: con.filter(s => nivelDe(s) === 'ref').length, est: con.filter(s => nivelDe(s) === 'est').length, deb: con.filter(s => nivelDe(s) === 'deb').length };
{
  if (!same(NIVELES, ['ref', 'est', 'deb']) || !same(Object.keys(NIVEL), ['ref', 'deb'])) fail('NIVELES o NIVEL mal definidos');
  const lista = NIVEL.ref.concat(NIVEL.deb);
  if (new Set(lista).size !== lista.length || lista.some(s => !rep[s])) fail('NIVEL nombra un elemento dos veces o uno sin reparto');
  for (const s of NIVEL.ref) if (Object.keys(rep[s]).length !== 1) fail('un origen establecido debe ser de una sola fragua, y', s, 'tiene', JSON.stringify(rep[s]));
  if (!same(NIVEL.deb, ['Li', 'F'].concat(SIMBOLOS.slice(30, 40)))) fail('en debate deben estar el litio, el flúor y del galio al circonio');
}
/* las estadísticas de esas segundas cifras, que dicen la nota «Lo que da otro estudio», la parada de la certeza y la lectura */
const otros = con.filter(s => nivelDe(s) !== 'ref').map(s => ({ s, Z: Z(s), niv: nivelDe(s), o: MAT.otro(s, Z(s), X) })), OT = {};
{
  if (NIVEL.ref.some(s => MAT.otro(s, Z(s), X))) fail('un origen establecido no lleva la cifra de otro estudio');
  if (!same(otros.filter(q => !q.o).map(q => q.s), ['Cl', 'Ar'])) fail('solo deberían quedarse sin otro estudio el cloro y el argón, y se quedan', otros.filter(q => !q.o).map(q => q.s).join(' '));
  for (const { s, o } of otros) if (o && (o.f !== MAT.mayor(rep[s], X) || !FUENTES.includes(o.de) || [].concat(o.v).some(v => !(v > 0 && v <= 100)) || !Array.isArray(o.v) && o.v % REGLA.paso)) fail('lo que da otro estudio para', s, 'no es una parte válida de la fragua que más pone:', JSON.stringify(o));
  const una = otros.filter(q => q.o && !Array.isArray(q.o.v)).map(q => Object.assign(q, { d: Math.abs(q.o.v - rep[q.s][q.o.f]) })), media = f => { const l = una.filter(f); return Math.round(suma(l.map(q => q.d)) / l.length); };
  Object.assign(OT, { total: otros.length, con: otros.filter(q => q.o).length, media: media(() => true), ligeros: media(q => q.Z <= 30), pesados: media(q => q.Z >= 41), est: media(q => q.niv === 'est'), menos: una.filter(q => q.o.v < 50).map(q => q.s) });
  if (una.slice().sort((a, b) => b.d - a.d)[0].s !== 'P' || rep.P.gra !== 100 || !(MAT.otro('P', 15, X).v < 50)) fail('el apunte del fósforo dice que es donde más se separan los estudios, del todo a menos de la mitad');
  if (!OT.menos.includes('C') || !OT.menos.includes('N')) fail('la nota «Lo que da otro estudio» nombra el carbono y el nitrógeno entre los que bajan de la mitad');
}
for (const s of Object.keys(APUNTES)) if (!SIMBOLOS.includes(s) || !idOk(APUNTES[s])) fail('APUNTES nombra un elemento que no existe o un id no válido:', s);
const apunteIds = [...new Set(Object.values(APUNTES))];
/* lo que queda del uranio y del torio que había al formarse el sistema solar */
const queda = v => 2 ** (-VIDAS.sistema / v);
if (!(Math.abs(queda(VIDAS.U238) - .5) < .02) || !(Math.abs(1 - queda(VIDAS.Th232) - .2) < .01)) fail('del uranio-238 debería quedar la mitad y del torio haberse gastado una quinta parte');

/* el sistema solar */
const present = { X: 0.7438, Y: 0.2423, ZX: 0.0187 };      /* la fotosfera de hoy, de la misma tabla 4: para comprobar lo tecleado */
{
  if (!igual(SOLAR.X + SOLAR.Y + SOLAR.Z, 1, 1e-9)) fail('X, Y y Z del sistema solar deben sumar 1');
  if (!same(Object.keys(SOLAR.logeps), con)) fail('SOLAR.logeps debe tener justo los elementos con reparto');
  if (SOLAR.logeps.H[0] !== 12 || Object.values(SOLAR.logeps).some(q => q.length !== 2 || q[1] == null)) fail('SOLAR.logeps: el hidrógeno vale 12 y todos tienen valor en meteoritos');
  const foto = s => SOLAR.logeps[s][0] == null ? SOLAR.logeps[s][1] : SOLAR.logeps[s][0], n = s => 10 ** (foto(s) - 12) * PESOS[s] / PESOS.H;
  const yx = n('He'), zx = suma(con.filter(s => s !== 'H' && s !== 'He').map(n));
  if (Math.abs(yx - present.Y / present.X) > .002) fail('el helio de la fotosfera no da la razón Y/X de la tabla:', yx.toFixed(4), 'frente a', (present.Y / present.X).toFixed(4));
  if (Math.abs(zx - present.ZX) > .0003) fail('las abundancias de la fotosfera no dan la razón Z/X de la tabla:', zx.toFixed(4), 'frente a', present.ZX);
  if (!same(SOLAR.meteoritos, ['Li']) || MAT.logeps('Li', SOLAR) !== SOLAR.logeps.Li[1] || MAT.logeps('Fe', SOLAR) !== SOLAR.logeps.Fe[0] || MAT.logeps('Au', SOLAR) !== SOLAR.logeps.Au[0] || MAT.logeps('U', SOLAR) !== SOLAR.logeps.U[1]) fail('la abundancia que se toma no es la de la regla: fotosfera si la hay, salvo el litio');
}
/* las cosas: cada una, pesada y contada */
const cIds = COSAS.map(c => c.id), CO = {};
if (!same(cIds, ['solar', 'tierra', 'mar', 'aire', 'cuerpo', 'anillo']) || cIds[0] !== 'solar') fail('COSAS debe tener las seis cosas, de la mayor a la menor');
for (const c of COSAS) {
  if (!c.solar && (!['masa', 'moles'].includes(c.unidad) || !Array.isArray(c.receta) || !c.receta.length || c.receta.some(q => q.length !== 2 || !(q[1] > 0)))) { fail('la cosa', c.id, 'no tiene una receta válida'); continue; }
  const m = MAT.masas(c, X), n = MAT.atomos(m, PESOS), propio = c.origen || {}, repDe = s => rep[propio[s] || s];
  for (const s of Object.keys(propio)) if (!m[s] || !rep[propio[s]]) fail('el origen propio de', s, 'en', c.id, 'no vale');
  if (!igual(suma(Object.values(m)), 1, 1e-9) || !igual(suma(Object.values(n)), 1, 1e-9)) fail('las partes de', c.id, 'no suman 1');
  if (Object.keys(m).some(s => !rep[s])) fail('la cosa', c.id, 'lleva un elemento sin reparto');
  const cm = MAT.cuenta(m, repDe), cn = MAT.cuenta(n, repDe);
  if (!igual(suma(Object.values(cm)), 1, 1e-9) || !igual(suma(Object.values(cn)), 1, 1e-9)) fail('la cuenta por fraguas de', c.id, 'no suma 1');
  const lista = p => Object.keys(p).map(s => ({ id: s, v: p[s] })).sort((a, b) => b.v - a.v);
  CO[c.id] = { masa: { p: m, cuenta: cm, lista: lista(m) }, atomos: { p: n, cuenta: cn, lista: lista(n) } };
  /* la cuenta con los otros estudios, por otro camino: se rehace el reparto de cada elemento con la segunda cifra (con la primera y con la
     última de las que dan varios modelos) y se cuenta como siempre. La fragua que más pone solo cambia en el aire, como dicen las NOTAS */
  for (const modo of MODOS) {
    const q = CO[c.id][modo], otroDe = s => { const de = propio[s] || s; return nivelDe(de) === 'ref' ? null : MAT.otro(de, Z(de), X); }, varios = Object.keys(q.p).filter(s => otroDe(s) && Array.isArray(otroDe(s).v));
    const rehecho = cual => s => { const r = repDe(s), o = otroDe(s); if (!o) return r; const v = [].concat(o.v)[varios.includes(s) ? cual[varios.indexOf(s)] : 0], resto = 100 - r[o.f]; return Object.fromEntries(Object.keys(r).map(f => [f, f === o.f ? v : r[f] * (100 - v) / resto])); };
    const cuentas = Array.from({ length: 2 ** varios.length }, (_, i) => MAT.cuenta(q.p, rehecho(varios.map((s, k) => i >> k & 1))));
    const orden = fIds.filter(f => q.cuenta[f]).sort((a, b) => q.cuenta[b] - q.cuenta[a]), otras = Object.fromEntries(orden.map(f => [f, MAT.cuentaOtra(q.p, repDe, otroDe, f)]));
    for (const f of orden) if (!igual(otras[f][0], Math.min(...cuentas.map(k => k[f]))) || !igual(otras[f][1], Math.max(...cuentas.map(k => k[f])))) fail('la cuenta de', c.id, modo, 'con los otros estudios no sale igual por otro camino en', f);
    q.otra = otras[orden[0]];
    if ((c.id !== 'aire') !== orden.slice(1).every(f => otras[f][1] < q.otra[0])) fail('con los otros estudios, la fragua que más pone debería cambiar en el aire y en ninguna más:', c.id, modo);
  }
  for (const modo of MODOS) for (const [w, h] of [[1180, 460], [366, 300], [500, 190]]) {
    const items = CO[c.id][modo].lista.filter(o => o.v * w * h >= .6);
    mosaicoBien(items, w, h, `${c.id} ${modo} ${w}×${h}:`);
  }
}
const receta = id => Object.fromEntries((COSAS.find(c => c.id === id) || { receta: [] }).receta);
{
  const t = receta('tierra'), mar = receta('mar'), aire = receta('aire'), cuerpo = receta('cuerpo'), anillo = receta('anillo');
  if (Math.abs(suma(Object.values(t)) - 100) > .1) fail('la receta de la Tierra debería sumar 100 %:', suma(Object.values(t)).toFixed(3));
  const sales = suma(Object.values(mar)) - mar.H2O;
  if (!igual(sales, 35.16504, 1e-6) || !igual(suma(Object.values(mar)), 1000, 1e-6)) fail('las sales del agua de mar deberían sumar la salinidad de referencia, 35,165 04 g/kg, y con el agua, 1 000 g:', sales.toFixed(5));
  if (Math.abs(suma(Object.values(aire)) - 100) > .01 || !(aire.Ar > .9 && aire.Ar < 1)) fail('la receta del aire debería sumar 100 % y tener casi un 1 % de argón');
  const aireCosa = COSAS.find(c => c.id === 'aire');
  if (JSON.stringify(aireCosa.origen) !== '{"Ar":"K"}') fail('el argón del aire debe llevar el origen del potasio');
  if (Math.abs(suma(Object.values(cuerpo)) - 70000) > 100 || cuerpo.H !== 7000 || !(cuerpo.Fe < 5)) fail('la receta del cuerpo debería sumar unos 70 kg, con 7 de hidrógeno y menos de 5 g de hierro');
  if (anillo.Au !== 18 / 24 * 100 || suma(Object.values(anillo)) !== 100 || anillo.Ag !== anillo.Cu) fail('el anillo debería tener 18 partes de oro de 24, y el resto a medias');
  if (CO.solar && (CO.solar.masa.lista[2].id !== 'O' || CO.solar.atomos.lista[2].id !== 'O')) fail('el oxígeno debería ser el tercer elemento del sistema solar, en masa y en número');
}
if (!same(MODOS, ['masa', 'atomos']) || !same(CAPAS, ['origen', 'certeza']) || !cIds.includes(INICIO.cosa) || !MODOS.includes(INICIO.modo) || INICIO.capa !== CAPAS[0]) fail('MODOS, CAPAS o INICIO mal definidos');
if (!(MOSAICO.ms > 0 && MOSAICO.min >= 2)) fail('MOSAICO mal definido');

/* cómo escribe la aplicación un tanto por ciento, y un «1 de cada» */
const pcNum = x => { const p = x * 100, d = p >= 9.95 ? 0 : p >= .995 ? 1 : Math.min(8, Math.ceil(-Math.log10(p) - 1e-9)); return Number(p.toFixed(d)); };
const unoDe = x => Number((1 / x).toPrecision(1));
const cu = (id, modo, f) => (CO[id] ? CO[id][modo].cuenta[f] || 0 : 0), parte = (id, modo, s) => (CO[id] ? CO[id][modo].p[s] || 0 : 0);

const notaIds = new Set(), pasoIds = new Set();
for (const o of NOTAS) {
  if (!idOk(o.id) || notaIds.has(o.id)) fail('id de nota repetido o no válido:', o.id); notaIds.add(o.id);
  if (!CERTEZAS.includes(o.z)) fail('certeza desconocida en la nota', o.id);
  if (!Array.isArray(o.cifras) || !o.cifras.length || o.cifras.some(c => typeof c !== 'number')) fail('la nota', o.id, 'debe declarar sus cifras');
}
/* las cifras de las notas que salen de los datos, redondeadas como las dice el texto */
const cifrasDe = id => (NOTAS.find(o => o.id === id) || { cifras: [] }).cifras;
const exige = (id, lista) => { for (const c of lista) if (!cifrasDe(id).some(x => igual(x, c, 1e-9 * Math.max(1, Math.abs(c))))) fail('la nota', id, 'debería declarar la cifra', c, 'y declara', cifrasDe(id).join(' ')); };
exige('reparto', [REGLA.paso]);
exige('otros', [OT.total, OT.con, 2004, OT.media, OT.ligeros, OT.pesados, OT.menos.length, pcNum(cu('cuerpo', 'masa', 'gra')), pcNum(CO.cuerpo.masa.otra[1]), pcNum(cu('aire', 'masa', 'peq')), pcNum(CO.aire.masa.otra[1])]);
exige('helio', [HELIO.primordial * 100, SOLAR.Y * 100, LIGEROS.He.bb]);
exige('cuerpo', [1975, Math.round(suma(Object.values(receta('cuerpo'))) / 1e4) * 10, receta('cuerpo').H / 1e3, pcNum(parte('cuerpo', 'masa', 'H')), pcNum(parte('cuerpo', 'atomos', 'H'))]);
exige('argon', [Math.round(receta('aire').Ar)]);
exige('anillo', [18, 24, receta('anillo').Au, pcNum(parte('anillo', 'atomos', 'Au'))]);
exige('nombres', [SIMBOLOS.length, con.length, sinRep.length]);
exige('tecnecio', [1952, 4e6]);
exige('kilonova', [2017, 17, 130e6, 2019, 2025, 2004, 1, 10]);   /* las de 2025: Patel y otros, ApJL 984, L29 */
/* y lo que notas, apuntes y paradas afirman con palabras */
if (Math.round(PESOS.Au / PESOS.Cu) !== 3) fail('un átomo de oro debería pesar unas tres veces lo que uno de cobre');
if (LIGEROS.N.peq !== 75 || LIGEROS.C.peq !== 50 || LIGEROS.B.rc !== 75 || LIGEROS.F.peq !== 50) fail('los textos dicen «tres cuartas partes» del nitrógeno y del boro y «la mitad» del carbono y del flúor');
for (const s of ['Cr', 'Mn', 'Ni']) if (JSON.stringify(LIGEROS[s]) !== JSON.stringify(LIGEROS.Fe)) fail('la nota «De dónde sale el reparto» dice que el', s, 'lleva la cifra del hierro');
{ const s = SIMBOLOS.slice(SIMBOLOS.indexOf('O'), SIMBOLOS.indexOf('Zn') + 1), n = s.filter(e => (LIGEROS[e].gra || 0) > 50).length; if (!(n > s.length / 2 && n < s.length)) fail('entre el oxígeno y el zinc, las estrellas grandes deberían poner «la mayor parte» y no todo: mandan en', n, 'de', s.length); }
{ const n = con.filter(e => Object.keys(rep[e]).length > 1).length; if (!(n > con.length / 2 && n < con.length)) fail('la parada «Un mapa de procedencias» dice que la mayoría de los elementos sale de más de una fragua, y son', n, 'de', con.length); }
if (!(LIGEROS.Fe.ena > 50) || !(cu('cuerpo', 'masa', 'ena') < .01)) fail('más de la mitad del hierro debería venir de enanas blancas, y en el cuerpo ser muy poco');
if (!(rep.Au.rap >= 90 && rep.Sr.peq >= 85 && rep.Ba.peq >= 85)) fail('el oro debería venir casi todo de capturas rápidas, y el estroncio y el bario, de estrellas pequeñas');
if (!(cu('aire', 'masa', 'peq') > .5)) fail('más de la mitad del aire, a peso, debería venir de estrellas pequeñas');

for (const p of RECORRIDO) {
  if (!idOk(p.id) || pasoIds.has(p.id)) fail('parada repetida o con id no válido:', p.id); pasoIds.add(p.id);
  if (!VISTAS.includes(p.vista)) fail('vista desconocida en la parada', p.id);
  if (p.e != null && !SIMBOLOS.includes(p.e)) fail('elemento desconocido en la parada', p.id);
  if (p.f != null && !fIds.includes(p.f)) fail('fragua desconocida en la parada', p.id);
  if (p.capa != null && !CAPAS.includes(p.capa)) fail('capa desconocida en la parada', p.id);
  if (p.vista === 'tabla' && (p.c != null || p.m != null)) fail('la parada', p.id, 'de la sala 1 no debe fijar cosa ni modo');
  if (p.vista === 'balanza' && !(cIds.includes(p.c) && MODOS.includes(p.m) && p.capa == null)) fail('la parada', p.id, 'de la sala 2 debe fijar la cosa y el modo');
  if (p.f && p.e && !(rep[p.e] && rep[p.e][p.f])) fail('en la parada', p.id, 'el elemento no viene de la fragua elegida');
  for (const k of Object.keys(p)) if (!['id', 'vista', 'e', 'f', 'capa', 'c', 'm'].includes(k)) fail('la parada', p.id, 'tiene un campo desconocido:', k);
}

/* ---------- 3. plantilla y lógica: qué textos piden ---------- */
const tpl = read('elementos-template.html'), app = read('elementos-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'MAT', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:cuerpo']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (tpl.indexOf('{{BASE}}') > tpl.indexOf('{{TEXTOS}}') || tpl.indexOf('{{TEXTOS}}') > tpl.indexOf('{{MAT}}') || tpl.indexOf('{{MAT}}') > tpl.indexOf('{{DATA}}') || tpl.indexOf('{{DATA}}') > tpl.indexOf('{{APP}}')) fail('la plantilla debe cargar BASE, TEXTOS, MAT, DATA y APP en ese orden');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
for (const v of MODOS.concat(CAPAS)) if (!tpl.includes('data-v="' + v + '"')) fail('la plantilla debe tener el botón', v);
if (!tpl.includes('body data-vista="' + VISTAS[0] + '"')) fail('la plantilla debe arrancar en la primera vista');
if (!/<p class="lee">[^\n]*\{\{EXPO:cuerpo\}\}/.test(tpl) || !app.includes("$$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent")) fail('el enlace de la ayuda con «El censo de tu cuerpo» va en un párrafo .lee, y la lógica no debe reescribirlo: lo dejaría sin enlace');
/* Orca guarda si un nodo tiene texto, y cuando el foco llega al último botón mira el de al lado, que es la región viva y suele estar vacía:
   lo que se escribe en ella poco después se lo calla. Sin aria-atomic lee lo que ha entrado, y no el nodo entero, y no le pasa */
if (!/<div id="live" class="sr" role="status" aria-live="polite" aria-atomic="false"><\/div>/.test(tpl)) fail('la región viva debe llevar aria-atomic="false", o Orca se calla lo que cambian los botones de al lado');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que elementos-app.js pide con la clave escrita entera, T.ui['clave'], y las frases, T.f.nombre */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('elementos-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const [nombre, src] of [['elementos-app.js', app], ['elementos-mat.js', read('elementos-mat.js')], ['elementos-data.js', read('elementos-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en elementos-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
if (!app.includes("CLAVE = 'elementos:estado'")) fail('la clave de localStorage debe ser elementos:estado');
/* el lienzo solo se dibuja cuando algo cambia: si no se entera de que ha llegado una tipografía, se queda con la de reserva */
if (!/document\.fonts\.addEventListener\('loadingdone'/.test(app)) fail('elementos-app.js debe volver a dibujar cuando termina de cargarse una tipografía (loadingdone), no solo con fonts.ready');

/* ---------- 4. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^elementos-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta elementos-textos.es.js');
/* cifras que ciertos textos deben decir porque salen de los datos o de las cuentas, redondeadas como en la aplicación */
const paso = id => RECORRIDO.find(p => p.id === id) || {};
const DEBE = {
  'ui «descripcion»': [pcNum(parte('cuerpo', 'atomos', 'H')), 100],
  'ui «ayuda.tabla»': [1, REGLA.paso],
  'ui «ayuda.balanza»': [2],
  'ui «ayuda.rigor»': [REGLA.paso, 2],
  'cosas.cuerpo.d': [Math.round(suma(Object.values(receta('cuerpo'))) / 1e4) * 10],
  'cosas.anillo.d': [18],
  'apuntes.he': [LIGEROS.He.bb / 10, 10],
  'apuntes.b': [LIGEROS.B.rc / 25, 11],
  'apuntes.ar': [40],
  'apuntes.fe': [LIGEROS.Fe.ena],
  'apuntes.tc': [4e6, 1952],
  'apuntes.au': [2017],
  'apuntes.u': [238],
  'pasos.mapa.d': [FRAGUAS.length, SIMBOLOS.length, con.length],
  'pasos.bigbang.d': [LIGEROS.He.bb / 10, 10],
  'pasos.grandes.d': [8],
  'pasos.pequenas.d': [LIGEROS.N.peq / 25],
  'pasos.enanas.d': [LIGEROS.Fe.ena],
  'pasos.rapidas.d': [2017, 130e6, 2025],
  'pasos.sin.d': [sinRep.length, 1952],
  'pasos.certeza.d': [CUANTOS.ref, OT.est, CUANTOS.deb],
  'pasos.solar.d': [Math.round((SOLAR.X + SOLAR.Y) * 1000) / 10, pcNum(cu('solar', 'masa', 'bb')), 1, unoDe(cu('solar', 'masa', 'rap'))],
  'pasos.cuerpo.d': [pcNum(cu('cuerpo', 'masa', 'gra')), pcNum(cu('cuerpo', 'masa', 'peq')), pcNum(cu('cuerpo', 'masa', 'bb')), 5],
  'pasos.atomos.d': [pcNum(cu('cuerpo', 'atomos', 'bb')), 100, 13.8e9, pcNum(cu('cuerpo', 'atomos', 'gra')), Math.round(cu('cuerpo', 'atomos', 'peq') * 100)],
  'pasos.anillo.d': [18, 3, pcNum(cu('anillo', 'masa', 'rap')), pcNum(parte('anillo', 'atomos', 'Au'))],
};
for (const o of NOTAS) DEBE['notas.' + o.id + '.d'] = o.cifras;
{
  const p = id => paso(id), es = (id, o) => Object.keys(o).every(k => p(id)[k] === o[k]);
  if (!es('solar', { c: 'solar', m: 'masa' }) || !es('cuerpo', { c: 'cuerpo', m: 'masa' }) || !es('atomos', { c: 'cuerpo', m: 'atomos' }) || !es('anillo', { c: 'anillo', m: 'masa' })) fail('las paradas de la sala 2 no están en la cosa y el modo de los que hablan');
  if (!es('bigbang', { f: 'bb' }) || !es('grandes', { f: 'gra' }) || !es('pequenas', { f: 'peq' }) || !es('enanas', { f: 'ena', e: 'Fe' }) || !es('rapidas', { f: 'rap', e: 'Au' }) || !es('rayos', { f: 'rc' }) || !es('sin', { e: 'Tc' }) || !es('certeza', { capa: 'certeza' })) fail('las paradas de la sala 1 no enseñan aquello de lo que hablan');
}
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, T) => {
  const lista = T.f.lista ? T.f.lista([`${F.pct(.95, 0)} x`, `${F.pct(.05, 0)} y`]) : '';
  return {
    paso: [[3, 13]], mayus: [['x']], lista: [[['a']], [['a', 'b']], [['a', 'b', 'c']]],
    parteDe: [[F.pct(.95, 0), 'x']], cvParte: [[F.pct(.95, 0), 'x']], cvCosa: [['x', 'y']], cvCuantos: [['x', '7']],
    quien: [['x', 'Au', '79']], fichaSub: [['Au', '79']], fichaFragua: [['38', '21']], fichaMayor: [['O, Ne']], fichaAlgo: [['C, N']],
    lecTabla: [['118', '83']], lecDuran: [['35']], lecFragua: [['x', '38', '21']], lecElemento: [['x', F.pct(.95, 0) + ' y']], lecResto: [[lista]], lecSin: [['x']],
    lecCerteza: [['7', '64', '12']], lecCertezaBreve: [['7', '64', '12']], lecOtros: [['35']], lecMedia: [['10']], lecCuenta: [['x', 'y', F.pct(.76, 0) + ' z']],
    deMasa: [['x']], deAtomos: [['x']], lecParte: [['x', F.pct(.61, 0), 'y']],
    lecRazonMasa: Object.values(T.cosas).map(c => ['x', F.fmtCount(4e6), c.de]), lecRazonAtomos: Object.values(T.cosas).map(c => ['x', F.fmtCount(1e11), c.de]), lecNada: [['x', 'y']],
    lecOrigen: [[lista]], lecAusente: [['x', 'y']], lecAusenteBreve: [['x']], lecFraguaBreve: [['x', '38', '21']],
    fichaOtro: [[F.pct(.35, 0), 'x', 'y']], fichaIgual: [[F.pct(.95, 0), 'x', 'y']], fichaEntre: [['50', F.pct(.7, 0), 'x', 'y']],
    cerOtro: [['x', F.pct(.35, 0)]], cerIgual: [['x']], cerEntre: [['x', '50', F.pct(.7, 0)]], cerSolo: [['x']], cerCuenta: [['x', F.pct(.79, 0)]], cerCuentaIgual: [['x']], cerCuentaEntre: [['x', '71', F.pct(.83, 0)]],
    parteCer: [['x', 'Y']], masNiveles: [['x', 'y']], masParte: [[F.pct(.61, 0), 'x']], masDibujo: [[lista]],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'elementos-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('elementos-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('elementos-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  /* los grupos que van con los datos */
  const grupo = (g, ids, campos) => {
    if (!same(Object.keys(T[g] || {}), ids)) { err(g, 'no coincide con los datos:', ids.filter(i => !(i in (T[g] || {}))).concat(Object.keys(T[g] || {}).filter(i => !ids.includes(i))).join(', ')); return; }
    for (const id of ids) {
      const t = T[g][id];
      if (!campos) { str(t, g + '.' + id, 2); continue; }
      for (const [k, min] of campos) str(t[k], `${g}.${id}.${k}`, min);
      for (const k of Object.keys(t)) if (!campos.some(c => c[0] === k)) err(`${g}.${id}`, 'tiene un campo desconocido:', k);
    }
  };
  grupo('fraguas', fIds, [['n', 2], ['corto', 2], ['de', 4], ['deCorto', 4], ['d', 40]]);
  grupo('fuentes', FUENTES);
  grupo('sin', Object.keys(SIN), [['n', 2], ['d', 40]]);
  grupo('cosas', cIds, [['n', 2], ['de', 4], ['d', 10]]);
  grupo('elementos', SIMBOLOS);
  grupo('apuntes', apunteIds);
  grupo('notas', [...notaIds], [['n', 2], ['d', 40]]);
  grupo('pasos', [...pasoIds], [['n', 2], ['d', 40]]);
  for (const [g, ids] of [['niveles', NIVELES], ['cert', CERTEZAS]]) {
    if (!same(Object.keys(T[g] || {}), ids)) { err(g, 'no coincide con los datos'); continue; }
    for (const [k, v] of Object.entries(T[g])) { if (!Array.isArray(v) || v.length !== 2) err(g + '.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], g + '.' + k); str(v[1], g + '.' + k, 20); } }
  }
  if (T.elementos) {
    const nombres = Object.values(T.elementos);
    if (new Set(nombres).size !== nombres.length) err('hay dos elementos con el mismo nombre');
    if (nombres.some(n => typeof n === 'string' && n !== n.toLowerCase())) err('los nombres de los elementos van en minúscula');
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const g of ['fraguas', 'sin', 'cosas', 'notas', 'pasos']) for (const id of Object.keys(T[g] || {})) for (const k of Object.keys(T[g][id])) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  for (const g of ['elementos', 'fuentes', 'apuntes']) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const g of ['niveles', 'cert']) for (const k of Object.keys(T[g] || {})) if (Array.isArray(T[g][k])) todos.push([g + '.' + k, T[g][k].join(' | ')]);
  const args = ARGS(F, T);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('elementos-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s);
      if (lang === 'es' && /ill(ón|ones) (?!del? )\p{L}/u.test(s)) err('f.' + k, 'un millón de algo lleva su «de»:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
    /* cada frase dice todo lo que recibe: el dato que no sale es una cifra, una fuente o un nivel que se pierde. Y un «del … al …» va de menos a más */
    const a = args[k][0], dicho = T.f[k](...a);
    a.forEach((v, j) => { if (typeof v === 'string' && T.f[k](...a.map((w, i) => i === j ? w + 'q' : w)) === dicho) err('f.' + k, 'no dice uno de los datos que recibe, el', j + 1); });
    if (/Entre$/.test(k)) { const [menos, mas] = a.filter(v => /^\d/.test(v)).map(v => dicho.indexOf(v)); if (!(menos >= 0 && menos < mas)) err('f.' + k, 'debe ir de menos a más, y dice', dicho); }
  }
  T.todos = Object.fromEntries(todos);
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
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.elementos || {}).length} elementos, ${Object.keys(T.apuntes || {}).length} apuntes, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const pct = x => (x * 100).toPrecision(3).replace(/\.?0+$/, m => /\./.test(m) ? '' : m) + ' %';
console.log(`reparto: ${con.length} elementos con origen y ${sinRep.length} sin él; establecido en ${CUANTOS.ref}, estimación en ${CUANTOS.est}, en debate en ${CUANTOS.deb}`);
console.log('fraguas (algo; más de la mitad): ' + FRAGUAS.map(f => `${f.id} ${con.filter(s => rep[s][f.id]).length}; ${con.filter(s => rep[s][f.id] > 50).length}`).join(' · '));
console.log(`pesados: ${pesados.length} filas de s, r y p, que suman 1 con un error de hasta ${srpPeor.toFixed(3)}; frente a la segunda tabla, la parte r cambia ${simMedia.toFixed(3)} de media y ${simPeor[1].toFixed(3)} como mucho (${simPeor[0]}); el proceso que domina cambia en ${simCambia.join(', ')}`);
console.log(`otro estudio: en ${OT.con} de ${OT.total}; se aparta ${OT.media} puntos de media (${OT.ligeros} hasta el zinc, ${OT.pesados} desde el niobio, ${OT.est} en las estimaciones) y da menos de la mitad en ${OT.menos.join(', ')}`);
for (const c of COSAS) if (CO[c.id]) console.log(`${c.id}: ` + MODOS.map(m => `${m}: ` + FRAGUAS.filter(f => CO[c.id][m].cuenta[f.id] >= 5e-4).map(f => `${f.id} ${pct(CO[c.id][m].cuenta[f.id])}`).join(', ') + ` (la mayor, con los otros estudios, ${[...new Set(CO[c.id][m].otra.map(pct))].join(' a ')})`).join(' | '));
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
