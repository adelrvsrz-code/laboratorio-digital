/* Comprueba «Hace cuánto» sin navegador: las cuentas contra casos con solución exacta, cada fecha del catálogo contra
   la cifra de su fuente vuelta a teclear aquí, las cifras que dicen los textos recalculadas, y que los textos de todos
   los idiomas tengan las mismas claves y las mismas cifras.
   Uso: node tiempo-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures, lowScale } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { bad++; console.log('ERROR:', ...a); };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol;
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));

const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('tiempo-mat.js') + '\n' + read('tiempo-data.js') + '\nthis.X = { TMP, VISTAS, HOY, REINOS, CERTEZAS, SUCESOS, PERIODOS, EJE, VIDA, ORIGENES, UNIDADES, NOTAS, RECORRIDO, PRIMOS, ABUELOS, CO2, OTRAS };', ctx);
const A_LA_VEZ = lang => new Function(require('../mientras/mientras-partes.js').aLaVez(lang) + 'return A_LA_VEZ;')();      /* lo que da «Mientras tanto» al ensamblar */
const LUZ_HOY = () => new Function(require('../mirada/mirada-partes.js').luzHoy() + 'return LUZ_HOY;')();                  /* y «Qué verían hoy de nosotros» */
const { TMP, VISTAS, HOY, REINOS, CERTEZAS, SUCESOS, PERIODOS, EJE, VIDA, ORIGENES, UNIDADES, NOTAS, RECORRIDO, PRIMOS, ABUELOS, CO2, OTRAS } = ctx.X;
const { DIA, TOTAL } = TMP;
const sig = (x, n) => Number(x.toPrecision(n)), r1 = x => Math.round(x * 10) / 10;

/* ---------- 1. cuentas: fechas ---------- */
/* el año con decimales: mitad del año, mediodía del día, bisiestos y el salto del año cero que no hubo */
if (!igual(TMP.anoDecimal([2000]), 2000.5)) fail('anoDecimal: un año sin día debe ser su mitad');
if (!igual(TMP.anoDecimal([2001, 1, 1]), 2001 + .5 / 365)) fail('anoDecimal: el 1 de enero es medio día después del comienzo');
if (!igual(TMP.anoDecimal([2001, 12, 31]), 2002 - .5 / 365)) fail('anoDecimal: el 31 de diciembre es medio día antes del final');
if (!igual(TMP.anoDecimal([2001, 7, 2]), 2001.5)) fail('anoDecimal: el 2 de julio de un año normal es su mitad');
if (!igual(TMP.anoDecimal([2000, 3, 1]) - TMP.anoDecimal([2000, 2, 28]), 2 / 366)) fail('anoDecimal: 2000 fue bisiesto');
if (!igual(TMP.anoDecimal([1900, 3, 1]) - TMP.anoDecimal([1900, 2, 28]), 1 / 365)) fail('anoDecimal: 1900 no fue bisiesto');
if (!igual(TMP.anoDecimal([1]) - TMP.anoDecimal([-1]), 1)) fail('anoDecimal: del 1 a. C. al 1 d. C. va un año, no dos');
if (!igual(TMP.anoDecimal([-3300]), -3298.5)) fail('anoDecimal: el 3300 a. C. es el −3299 de los astrónomos');
/* cada forma de dar una fecha, contra la cuenta hecha a mano */
const H = 2026.5;
const forma = (s, t, viejo, joven, centro) => { const r = TMP.aAnos(s, H); if (!rel(r.t, t) || !rel(r.viejo, viejo) || !rel(r.joven, joven) || r.centro !== centro) fail('aAnos', JSON.stringify(s), 'da', JSON.stringify(r)); };
forma({ ma: 66.052, e: .043 }, 66.052e6, 66.095e6, 66.009e6, true);
forma({ ma: 1047, mas: 13, menos: 17 }, 1047e6, 1060e6, 1030e6, true);
forma({ ma: [4510, 4350] }, 4430e6, 4510e6, 4350e6, false);
forma({ ka: 315, e: 34 }, 315000, 349000, 281000, true);
forma({ bp: [41030, 39260] }, 40221.5, 41106.5, 39336.5, false);
forma({ b2k: 11700, e: 99 }, 11726.5, 11825.5, 11627.5, true);
forma({ ano: 1455, e: 1 }, 571, 572, 570, true);
forma({ ano: [-3350, -3200] }, 5300, 5375, 5225, false);
forma({ fecha: [1969, 7, 2] }, 57, 57, 57, true);
try { TMP.aAnos({ id: 'x' }, H); fail('aAnos debe rechazar un suceso sin fecha'); } catch (e) {}

/* ---------- 2. cuentas: comprimir ---------- */
/* regla de tres: el origen cae al principio, la mitad a la mitad, y lo reciente no pierde cifras (nada se resta) */
if (TMP.comprimir(100, 100, TOTAL.ano) !== TOTAL.ano || TMP.comprimir(50, 100, TOTAL.dia) !== TOTAL.dia / 2 || TMP.comprimir(0, 100, 3600) !== 0) fail('comprimir no es una regla de tres');
if (!rel(TMP.comprimir(1e-9, 13787e6, TOTAL.ano), 1e-9 / 13787e6 * TOTAL.ano, 1e-15)) fail('comprimir pierde cifras en lo reciente');
const P = (r, u) => TMP.partes(r, u), esP = (p, o) => Object.keys(o).every(k => p[k] === o[k]);
const casosP = [
  [TOTAL.ano, 'ano', { mes: 0, dia: 1, h: 0, min: 0, s: 0 }], [0, 'ano', { mes: 11, dia: 31, h: 23, min: 59, s: 59 }],
  [DIA, 'ano', { mes: 11, dia: 31, h: 0, min: 0, s: 0 }], [DIA + 1, 'ano', { mes: 11, dia: 30, h: 23, min: 59, s: 59 }],
  [TOTAL.ano - 31 * DIA, 'ano', { mes: 1, dia: 1, h: 0 }], [TOTAL.ano - 59 * DIA, 'ano', { mes: 2, dia: 1, h: 0 }],   /* febrero tiene 28 días */
  [TOTAL.ano - 181 * DIA - 12 * 3600, 'ano', { mes: 6, dia: 1, h: 12, min: 0, s: 0 }],
  [DIA, 'dia', { h: 0, min: 0, s: 0 }], [DIA / 2, 'dia', { h: 12, min: 0, s: 0 }], [21 * 60, 'dia', { h: 23, min: 39, s: 0 }], [.5, 'dia', { h: 23, min: 59, s: 59 }],
  [3600, 'hora', { min: 0, s: 0 }], [90, 'hora', { min: 58, s: 30 }], [0, 'hora', { min: 59, s: 59 }],
];
for (const [r, u, o] of casosP) if (!esP(P(r, u), o)) fail('partes', r, u, 'da', JSON.stringify(P(r, u)), 'y debería dar', JSON.stringify(o));
if (!same(Object.keys(P(1, 'hora')).sort(), ['min', 'resto', 's']) || P(7, 'dia').resto !== 7) fail('partes no devuelve lo que dice');
if (TMP.MESES.reduce((a, b) => a + b, 0) !== 365 || TOTAL.ano !== 365 * DIA) fail('el año comprimido debe tener 365 días');
/* las tiras: cada una es el último trozo de la anterior */
if (TMP.niveles('ano').map(n => n.id).join() !== 'ano,dia,hora,min,s' || TMP.niveles('dia').length !== 4 || TMP.niveles('hora').map(n => n.L).join() !== '3600,60,1') fail('niveles no da las tiras esperadas');
for (const u of UNIDADES) { const n = TMP.niveles(u); if (n[0].L !== TOTAL[u]) fail('la primera tira de', u, 'no es la unidad entera'); for (let i = 1; i < n.length; i++) if (n[i].L >= n[i - 1].L) fail('las tiras de', u, 'no van de mayor a menor'); }
{ const n = TMP.niveles('ano'); if (TMP.nivelDe(TOTAL.ano + 1, n) !== -1 || TMP.nivelDe(TOTAL.ano, n) !== 0 || TMP.nivelDe(DIA, n) !== 1 || TMP.nivelDe(DIA + 1, n) !== 0 || TMP.nivelDe(59, n) !== 3 || TMP.nivelDe(.2, n) !== 4) fail('nivelDe no elige la tira más fina'); }
/* el reparto de rótulos: nunca se pisan, respeta la preferencia y deja fuera lo que no cabe */
{ const c = TMP.colocar([{ id: 'a', a: 0, b: 10 }, { id: 'b', a: 5, b: 15 }, { id: 'c', a: 12, b: 20 }, { id: 'd', a: 6, b: 9 }], 2, 1);
  if (c.a !== 0 || c.b !== 1 || c.c !== 0 || c.d !== -1) fail('colocar no reparte como debe:', JSON.stringify(c));
  if (TMP.colocar([{ id: 'a', a: 0, b: 1 }], 0).a !== -1) fail('colocar sin carriles no debe colocar nada');
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, cosas = Array.from({ length: 200 }, (x, i) => { const a = rnd() * 1000; return { id: 'k' + i, a, b: a + 20 + rnd() * 80 }; }), d = TMP.colocar(cosas, 6, 4);
  for (let i = 0; i < cosas.length; i++) for (let j = 0; j < i; j++) if (d[cosas[i].id] >= 0 && d[cosas[i].id] === d[cosas[j].id] && cosas[i].a < cosas[j].b + 4 && cosas[i].b > cosas[j].a - 4) { fail('colocar deja dos rótulos pisándose'); i = 1e9; break; }
}
/* la vista de la línea, dentro de sus topes */
{ const lo = Math.log10(EJE.min), hi = Math.log10(EJE.max), todo = TMP.limitar(0, 99, EJE);
  if (!rel(todo.z * (1 - 2 * EJE.aire), hi - lo) || !rel(todo.c, (lo + hi) / 2)) fail('limitar: la vista entera no es el eje con su aire');
  if (TMP.limitar(5, 0, EJE).z !== EJE.zMin) fail('limitar: se acerca más de zMin');
  for (const c of [-9, 0, 3, 9.9, 20]) for (const z of [.3, 1, 4, 9]) { const v = TMP.limitar(c, z, EJE); if (v.c - v.z / 2 < lo - v.z * EJE.aire - 1e-9 || v.c + v.z / 2 > hi + v.z * EJE.aire + 1e-9) fail('limitar: la vista', c, z, 'se sale del eje'); }
}

/* acercar y alejar con un botón, desde vistas de toda la línea: nunca se quedan sin sucesos ni pierden de vista el elegido, y
   alejar deshace lo que hizo acercar. Un hueco de verdad (de hace 170 000 a hace 87 000 años) sí se ve vacío */
{
  const lg = Math.log10, ev = SUCESOS.map(s => ({ id: s.id, ...TMP.aAnos(s, TMP.anoDecimal(HOY)) })).map(e => ({ id: e.id, lv: lg(e.viejo), lj: lg(e.joven) })), se = (e, v) => TMP.aLaVista(e, v), hay = v => ev.some(e => se(e, v));
  if (hay({ c: 5.088, z: .3 })) fail('aLaVista: en el hueco de hace 170 000 a hace 87 000 años no hay ningún suceso');
  for (const [c, ve] of [[5, true], [4.4, true], [4.37, false], [5.5, true], [5.53, false]]) if (se({ lv: 5, lj: 4.9 }, { c, z: 1 }) !== ve) fail('aLaVista: con la vista centrada en', c, 'debería', ve ? 'asomar' : 'no verse');
  let malas = 0, n = 0;
  for (let c0 = 0; c0 <= 10.2; c0 += .17) for (const z0 of [.3, .5, 1, 2.2, 5, 99]) {
    const v0 = TMP.limitar(c0, z0, EJE); if (!hay(v0)) continue;
    for (const id of [null, ...ev.filter(e => se(e, v0)).map(e => e.id)]) {
      let v = v0; for (let k = 0; k < 10; k++) { const w = TMP.acercar(v, 1 / 1.6, ev, id, EJE); n++; if (!hay(w) || (id && !se(ev.find(e => e.id === id), w))) malas++; if (w.z > EJE.zMin && v.z < 9) { const x = TMP.acercar(w, 1.6, ev, id, EJE); if (!igual(x.c, v.c, 1e-9) || !igual(x.z, v.z, 1e-9)) malas++; } v = w; }
      if (v.z !== EJE.zMin) malas++;
    }
  }
  if (malas) fail('acercar deja', malas, 'veces de', n, 'la línea sin sucesos, pierde el elegido o no se deshace');
}

/* ---------- 3. datos ---------- */
const hoy = TMP.anoDecimal(HOY), ids = SUCESOS.map(s => s.id), idOk = id => /^[a-z0-9]+$/.test(id);
const EV = Object.fromEntries(SUCESOS.map(s => [s.id, Object.assign({}, s, TMP.aAnos(s, hoy))]));
if (new Set(ids).size !== ids.length) fail('hay sucesos con el id repetido');
if (!same(VISTAS, ['linea', 'ano'])) fail('las vistas han cambiado: revisar la plantilla y el enlace');
for (let i = 1; i < REINOS.length; i++) if (REINOS[i].desde >= REINOS[i - 1].desde) fail('los reinos deben ir del más antiguo al más reciente');
if (REINOS[0].desde < EJE.max) fail('el primer reino debe cubrir el eje entero');
const reinoDe = t => { let r = REINOS[0]; for (const x of REINOS) if (t <= x.desde) r = x; return r.id; };
for (const s of SUCESOS) {
  const e = EV[s.id];
  if (!idOk(s.id)) fail('id no válido:', s.id);
  if (!CERTEZAS.includes(s.z) || s.z === 'calc') fail(s.id, 'tiene un nivel de certeza que no vale:', s.z);
  if (![1, 2, 3, 4, 5].includes(s.prio)) fail(s.id, 'no tiene prioridad de 1 a 5');
  if (reinoDe(e.t) !== s.reino) fail(s.id, 'dice estar en', s.reino, 'y por su fecha cae en', reinoDe(e.t));
  if (!(e.viejo >= e.t && e.t >= e.joven && e.joven > 0)) fail(s.id, 'tiene los extremos de su fecha desordenados');
  if (e.viejo > EJE.max || e.joven < EJE.min) fail(s.id, 'se sale del eje');
  if ((s.fecha != null) !== (s.z === 'doc')) fail(s.id, 'solo las fechas con día son «documentadas», y todas ellas lo son');
  if (s.red && !(s.e > 0)) fail(s.id, 'dice ser una cifra redonda y no da el margen de su redondeo');
  if (s.min && !Array.isArray(s.ka || s.ma || s.bp)) fail(s.id, 'es una edad mínima y debe dar un intervalo');
}
/* la fecha de cada suceso datado, como la da su fuente (vuelta a teclear; ver tiempo-NOTAS.md). [valor, margen] o
   [valor, más, menos] en la unidad de la fuente, o [antiguo, reciente] entre comillas de intervalo */
const FUENTE = {
  bigbang: ['ma', 13787, 20], sol: ['ma', 4567.3, .16], circon: ['ma', 4404, 8], roca: ['ma', 4031, 3], alga: ['ma', 1047, 13, 17],
  ediacara: ['ma', 574.17, .66], cambrico: ['ma', 538.8, .6], ordovicico: ['ma', 443.1, .9], devonico: ['ma', 372.15, .46], permico: ['ma', 251.902, .024],
  dinosaurios: ['ma', 233.23, .73], triasico: ['ma', 201.4, .2], kpg: ['ma', 66.052, .043], sapiens: ['ka', 315, 34], holoceno: ['b2k', 11700, 99],
};
const INTERVALO = { luna: ['ma', 4510, 4350], vida: ['ma', 4100, 3480], oxigeno: ['ma', 2460, 2426], sahel: ['ma', 7.2, 6.8], homo: ['ma', 2.8, 2.75], neandertal: ['bp', 41030, 39260], escritura: ['ano', -3350, -3200], piramide: ['ano', -2691, -2625], pintura: ['ka', 53.5 + 2.3, 53.5 - 2.3] };
/* las cifras redondas, con los decimales con los que las escribe su fuente: [unidad, valor, decimales] */
const REDONDA = { herramientas: ['ma', 3.3, 1], fuego: ['ma', 1, 1], mamut: ['ka', 4, 0] };
/* el final del Cretácico en la tabla de la ICS (v2026/06): 66,00 Ma, sin margen. No se dibuja: se dibuja la datación directa */
const TABLA_KPG = ['ma', 66, 2];
/* cómo se escriben, en cada idioma, las fechas de más de mil millones de años. El inglés tiene ahí otro escalón, «billion» */
const ESCRITA = {
  es: { bigbang: '13 787', galaxias: '13 490', sol: '4 567,30', luna: '4 510–4 350', circon: '4 404', roca: '4 031', vida: '4 100–3 480', oxigeno: '2 460–2 426', alga: '1 047' },
  en: { bigbang: '13.787', galaxias: '13.49', sol: '4.56730', luna: '4.51–4.35', circon: '4.404', roca: '4.031', vida: '4.10–3.48', oxigeno: '2.460–2.426', alga: '1.047' },
};
/* lo que otros estudios dicen de algunos sucesos y sus fichas cuentan, vuelto a teclear: las otras dos fechas del sistema
   solar (Desch y otros, 2023; Piralla y otros, 2023), las rocas de Quebec (Sole y otros, 2025), los fósiles de Lantian y su
   margen (Yang y otros, 2022), lo que tardan en aparecer los grupos de animales (Zhang y Shu, 2021) y hasta cuándo va y
   viene el oxígeno (Gumsley y otros, 2017; Poulton y otros, 2021) */
const OTROS = { sol: [4568.36, 4568.7], quebec: 4160, lantian: [602, 7], animales: 20, oxigeno: [2250, 2220] };
if (Object.keys(OTRAS).join() !== 'sol' || OTRAS.sol.join() !== OTROS.sol.join()) fail('las otras fechas de un suceso no son las de sus fuentes');
/* las fechas documentadas, cotejadas una a una con su fuente (tiempo-NOTAS.md dice cuál) */
const FECHA = {
  america: [1492, 10, 12], copernico: [1543], galileo: [1610], principia: [1687, 7, 5], vapor: [1769], vacuna: [1796, 5, 14], origen: [1859, 11, 24],
  tabla: [1869], vuelo: [1903, 12, 17], relatividad: [1915, 11, 25], penicilina: [1928], trinity: [1945, 7, 16], adn: [1953, 4, 25], sputnik: [1957, 10, 4],
  luna69: [1969, 7, 20], web: [1989], genoma: [2003], ondasg: [2015, 9, 14], agujero: [2019, 4, 10],
};
for (const [id, [u, v, mas, menos = mas]] of Object.entries(FUENTE)) { const s = SUCESOS.find(x => x.id === id); if (!s || s[u] !== v || (s.mas != null ? s.mas : s.e) !== mas || (s.menos != null ? s.menos : s.e) !== menos) fail('la fecha de', id, 'no es la de su fuente'); }
for (const [id, [u, a, b]] of Object.entries(INTERVALO)) { const s = SUCESOS.find(x => x.id === id); if (!s || !Array.isArray(s[u]) || !igual(s[u][0], a) || !igual(s[u][1], b)) fail('el intervalo de', id, 'no es el de su fuente'); }
/* una cifra redonda lleva de margen medio paso de su última cifra, y sus cifras son las de la fuente */
for (const s of SUCESOS.filter(x => x.red)) {
  const v = s.ma != null ? s.ma : s.ka, dec = (String(v).split('.')[1] || '').length, d = s.dec != null ? s.dec : dec, r = REDONDA[s.id];
  if (!igual(s.e, .5 * 10 ** -d)) fail(s.id, 'no lleva de margen el de su redondeo');
  if (!r || s[r[0]] !== r[1] || d !== r[2]) fail('la cifra redonda de', s.id, 'no es la de su fuente, con sus decimales');
}
for (const id of Object.keys(REDONDA)) if (!(SUCESOS.find(x => x.id === id) || {}).red) fail(id, 'debería ser una cifra redonda');
for (const s of SUCESOS.filter(x => x.fecha)) if (!FECHA[s.id] || FECHA[s.id].join() !== s.fecha.join()) fail('la fecha de', s.id, 'no es la cotejada con su fuente');
for (const id of Object.keys(FECHA)) if (!(SUCESOS.find(x => x.id === id) || {}).fecha) fail(id, 'debería tener una fecha documentada');
/* los enlaces con «Todos somos primos»: cada uno sale de un suceso del catálogo y lleva a un encuentro que aquella
   exposición entiende, con un antepasado común que no es posterior al suceso */
{
  const N = require('../notas/notas-lib.js'), P = N.datos().EXPOS.primos, x = N.expo('primos'), A = x.PRI.arbol(x.SERES, x.CRUCES);
  if (!Object.keys(PRIMOS).length) fail('PRIMOS está vacío: la ficha ya no enlaza con «Todos somos primos»');
  for (const [id, h] of Object.entries(PRIMOS)) {
    if (!EV[id]) { fail('PRIMOS enlaza un suceso que no existe:', id); continue; }
    if (!/^encuentro&a=\w+&b=\w+$/.test(h) || !P.vale(x, h)) { fail('el enlace de', id, 'con «Todos somos primos» no es un encuentro que aquella exposición entienda:', h); continue; }
    const [a, b] = h.split('&').slice(1).map(kv => kv.slice(2)), f = A.fecha(A.comun(a, b));
    if (f.v * 1e6 < EV[id].t) fail('el antepasado común al que enlaza', id, 'es posterior al suceso');
  }
}
/* los enlaces con «El árbol que no cabe»: cada uno sale de un suceso del catálogo y lleva a la generación de aquella
   exposición que, contada como allí se cuenta al entrar, cae más cerca de la fecha del suceso */
{
  const N = require('../notas/notas-lib.js'), A = N.datos().EXPOS.abuelos, x = N.expo('abuelos'), hoy = TMP.anoDecimal(HOY);
  if (!Object.keys(ABUELOS).length) fail('ABUELOS está vacío: la ficha ya no enlaza con «El árbol que no cabe»');
  for (const [id, g] of Object.entries(ABUELOS)) {
    if (!EV[id]) { fail('ABUELOS enlaza un suceso que no existe:', id); continue; }
    if (!Number.isInteger(g) || g < 1 || !A.vale(x, 'cuenta&g=' + g)) { fail('el enlace de', id, 'con «El árbol que no cabe» no es una generación que aquella exposición entienda:', g); continue; }
    const cuando = hoy - EV[id].t, cae = x.ABU.ano(x.NACE.def, x.ANOS.def, g);
    if (!(Math.abs(cae - cuando) <= x.ANOS.def / 2)) fail('la generación', g, 'de «El árbol que no cabe» cae en', cae, 'y no es la más cercana a', id, '(' + cuando.toFixed(1) + ')');
  }
}
/* los enlaces con «Cuánto tarda en irse el CO₂»: cada uno sale de un suceso del catálogo y lleva al momento de aquel mando
   que queda igual de lejos hacia delante; y desde allí se vuelve al mismo suceso (el más cercano de los que están a menos
   de un 7 %, que es la regla de co2-app.js) */
{
  const N = require('../notas/notas-lib.js'), C = N.datos().EXPOS.co2, x = N.expo('co2'), { lista } = require('../co2/co2-partes.js').lista('es');
  const lejos = (a, b) => Math.abs(Math.log(a / b));
  if (!Object.keys(CO2).length) fail('CO2 está vacío: la ficha ya no enlaza con «Cuánto tarda en irse el CO₂»');
  for (const [id, t] of Object.entries(CO2)) {
    if (!EV[id]) { fail('CO2 enlaza un suceso que no existe:', id); continue; }
    if (!C.vale(x, 'pulso&t=' + t)) { fail('el enlace de', id, 'con «Cuánto tarda en irse el CO₂» no es un momento que aquella exposición entienda:', t); continue; }
    if (x.TIEMPOS.some(u => u && lejos(u, EV[id].t) < lejos(t, EV[id].t))) fail('el momento', t, 'de «Cuánto tarda en irse el CO₂» no es el más cercano a', id, '(hace ' + EV[id].t.toFixed(1) + ' años)');
    const vuelve = lista.filter(h => t >= h.j * .93 && t <= h.v * 1.07).sort((a, b) => lejos(t, a.t) - lejos(t, b.t))[0];
    if (!vuelve || vuelve.id !== id) fail('desde', id, 'se va a los', t, 'años de «Cuánto tarda en irse el CO₂», y desde allí no se vuelve a él sino a', vuelve ? vuelve.id : 'ninguno');
  }
}
/* los enlaces con «Mientras tanto»: uno por suceso de historia escrita y ninguno más, a un año y a un suceso que aquella
   exposición entiende. Qué dice de ese año lo comprueba mientras-check.js */
{
  const N = require('../notas/notas-lib.js'), M = N.datos().EXPOS.mientras, x = N.expo('mientras'), v = A_LA_VEZ('es'), de = SUCESOS.filter(s => s.reino === 'historia').map(s => s.id);
  if (!same(Object.keys(v), de)) fail('«Mientras tanto» no da quién había a la vez que cada suceso de historia escrita:', Object.keys(v).join(' '));
  for (const id of de) if (v[id] && !M.vale(x, v[id].y + '&e=' + id)) fail('el enlace de', id, 'con «Mientras tanto» no es un año que aquella exposición entienda:', v[id].y);
}
/* los enlaces con «Qué verían hoy de nosotros»: uno por suceso de desde que hay sistema solar, que son los que aquella enseña,
   y ninguno más; cada uno lleva a un suceso cuya luz aquella exposición sabe seguir, y ninguno de los demás valdría */
{
  const N = require('../notas/notas-lib.js'), M = N.datos().EXPOS.mirada, x = N.expo('mirada'), v = LUZ_HOY(), hoy = TMP.anoDecimal(HOY), sol = SUCESOS.find(s => s.id === x.SUCESOS_CLAVE.sol);
  const de = sol ? SUCESOS.filter(s => TMP.aAnos(s, hoy).t <= TMP.aAnos(sol, hoy).viejo).map(s => s.id) : [];
  if (!sol || v.length < 40 || !same(v, de)) fail('«Qué verían hoy de nosotros» no da los sucesos de desde que hay sistema solar, que son los que enseña:', v.join(' '));
  for (const s of SUCESOS) if (M.vale(x, 'luz&suceso=' + s.id) !== v.includes(s.id)) fail('el enlace de', s.id, 'con «Qué verían hoy de nosotros»', v.includes(s.id) ? 'no es un suceso que aquella exposición sepa seguir' : 'valdría, y su ficha no lo lleva');
  if (v.length === SUCESOS.length) fail('la ficha de los sucesos anteriores al sistema solar no debería enlazar con «Qué verían hoy de nosotros»: de entonces no hay luz de aquí');
}
/* galaxias ya formadas: 300 millones de años después del Big Bang (resta propia, dicha en las NOTAS) */
if (EV.galaxias.ma !== EV.bigbang.ma - 297) fail('la fecha de las primeras galaxias no sale de la del Big Bang');
const perIds = PERIODOS.map(p => p.id);
for (const p of PERIODOS) {
  if (p.ma ? !(p.ma[0] > p.ma[1]) : !EV[p.de] || (p.a && !EV[p.a]) || (p.a && EV[p.a].t >= EV[p.de].t)) fail('el periodo', p.id, 'no tiene un comienzo y un final válidos');
}
if (PERIODOS.find(p => p.id === 'carbonifero').ma.join() !== '358.86,298.9') fail('el Carbonífero no es el de la tabla de la ICS');
for (const id of ORIGENES) if (!EV[id]) fail('el principio', id, 'no es un suceso');
for (let i = 1; i < ORIGENES.length; i++) if (EV[ORIGENES[i]].t >= EV[ORIGENES[i - 1]].t) fail('los principios deben ir del más antiguo al más reciente');
if (!same(UNIDADES, Object.keys(TOTAL))) fail('las unidades no son las de tiempo-mat.js');
if (!(EJE.min > 0 && EJE.max >= EV.bigbang.viejo && EJE.zMin > 0 && EJE.aire >= 0 && EJE.aire < .2)) fail('el eje de la línea no vale');
const notaIds = NOTAS.map(o => o.id), pasoIds = RECORRIDO.map(o => o.id);
for (const o of NOTAS) if (!idOk(o.id) || !CERTEZAS.includes(o.z) || !Array.isArray(o.cifras)) fail('la nota', o.id, 'no está bien declarada');
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista)) fail('la parada', p.id, 'no dice la sala');
  if (p.sel && !EV[p.sel]) fail('la parada', p.id, 'elige un suceso que no existe');
  if (p.vista === 'ano' && (!EV[p.o] || !UNIDADES.includes(p.u) || (p.sel && EV[p.sel].t > EV[p.o].t))) fail('la parada', p.id, 'no fija un principio y una unidad que valgan');
  if (p.vista === 'linea' && !p.todo && !(EV[p.sel] && p.z >= EJE.zMin)) fail('la parada', p.id, 'no fija una vista de la línea');
}
if (new Set(notaIds).size !== notaIds.length || new Set(pasoIds).size !== pasoIds.length) fail('hay notas o paradas repetidas');

/* ---------- 4. las cifras que dicen los textos, recalculadas ---------- */
const comp = (id, o, u) => TMP.comprimir(EV[id].t, EV[o].t, TOTAL[u]), en = (id, o, u) => TMP.partes(comp(id, o, u), u);
const bb = EV.bigbang, sol = EV.sol, sap = EV.sapiens, kpg = EV.kpg, vida = EV.vida, esc = EV.escritura, pin = EV.pintura;
const porDia = bb.t / 365, porSeg = bb.t / TOTAL.ano;
const sapBB = en('sapiens', 'bigbang', 'ano'), escSap = en('escritura', 'sapiens', 'ano'), lunaSap = en('luna69', 'sapiens', 'ano'), kpgSol = en('kpg', 'sol', 'dia');
const faltanSap = comp('sapiens', 'bigbang', 'ano') / 60, faltanKpg = comp('kpg', 'sol', 'dia') / 60;
const margenSap = (sap.viejo - sap.joven) / 2 / bb.t * TOTAL.ano;                    /* el margen de nuestra especie, en segundos del año */
const escritaSol = esc.viejo / sol.t * TOTAL.dia;                                    /* toda la historia escrita, en segundos del día */
const pctSol = sig((sol.viejo - sol.t) / sol.t * 100, 2), pctSap = Math.round((sap.viejo - sap.t) / sap.t * 100), dinos = Math.round((EV.dinosaurios.t - kpg.t) / 1e6);
const herr = EV.herramientas, pctKpg = sig((kpg.viejo - kpg.t) / kpg.t * 100, 2);
/* la nota «Cifras redondas» dice que la datación directa del final del Cretácico no cabe en el redondeo de la cifra de la tabla */
if (!(kpg.joven > (TABLA_KPG[1] + .5 * 10 ** -TABLA_KPG[2]) * 1e6)) fail('la datación del final del Cretácico ya cabe en el redondeo de la cifra de la tabla: revisar la nota «Cifras redondas» y la decisión de las NOTAS');
if (!(margenSap > 60 && margenSap < 90)) fail('el margen de nuestra especie ya no es «poco más de un minuto» del año:', margenSap);
if (!(escritaSol > .09 && escritaSol < .11)) fail('la historia escrita ya no dura «una décima de segundo» del día:', escritaSol);
if (EV.galaxias.t >= bb.t || lunaSap.mes !== 11 || lunaSap.dia !== 31 || escSap.mes !== 11 || sapBB.mes !== 11 || sapBB.dia !== 31) fail('los ejemplos del recorrido ya no caen donde dice su texto');
const ratio = sig(bb.t / sig(esc.t, 2), 2);
/* la ficha del sistema solar: «en proporción, es la medida con el margen más estrecho de toda la línea» */
for (const s of SUCESOS) if (s.id !== 'sol' && !s.fecha && !((EV[s.id].viejo - EV[s.id].joven) / EV[s.id].t > (sol.viejo - sol.joven) / sol.t)) fail('la ficha del sistema solar dice que su margen es el más estrecho, y el de', s.id, 'lo es más');
/* …y cuánto se apartan las otras dos fechas: en años, en veces su margen (entre 6 y 9) y en proporción */
const lejos = OTRAS.sol.map(m => m * 1e6 - sol.t), vecesSol = [Math.floor(lejos[0] / (sol.e * 1e6)), Math.ceil(lejos[1] / (sol.e * 1e6))], pctLejos = sig(lejos[1] / sol.t * 100, 1);
/* el oxígeno va y viene «unos 200 millones de años»: del centro del intervalo de su llegada al último vaivén que da cada estudio */
if (OTROS.oxigeno.some(m => Math.abs(EV.oxigeno.t / 1e6 - m - 200) > 25)) fail('el oxígeno ya no va y viene «unos 200 millones de años»');
const DEBE = {
  'pasos.linea.d': [SUCESOS.length],
  'pasos.diez.d': [10, 100, 1000],
  'pasos.fino.d': [sol.t, sol.e * 1e6, pctSol],
  'pasos.mancha.d': [vida.viejo, vida.joven, vida.viejo - vida.joven],
  'pasos.kpg.d': [kpg.t, kpg.e * 1e6, pctKpg, dinos * 1e6],
  'pasos.sapiens.d': [sap.t, sap.e * 1e3, pctSap],
  'pasos.exacto.d': [EV.luna69.fecha[2], EV.luna69.fecha[0]],
  'pasos.ano.d': [1, 31, r1(porDia / 1e6) * 1e6, Math.round(porSeg)],
  'pasos.medianoche.d': [sapBB.dia, sapBB.h, sapBB.min, Math.round(faltanSap), sap.e * 1e3],
  'pasos.principio.d': [1, escSap.dia, lunaSap.dia, lunaSap.h - 12],                  /* «pasadas las diez de la noche»: la hora, sin minutos (ver más abajo) */
  'pasos.dia.d': [0, 24, kpgSol.h, kpgSol.min, Math.round(faltanKpg)],
  'notas.log.d': [10, bb.t, sig(esc.t, 2), ratio * 1, 1000],
  'notas.ancho.d': [sol.t, sol.e * 1e6, pctSol, sap.t, sap.e * 1e3, pctSap, ...lejos.map(x => r1(x / 1e6) * 1e6), ...vecesSol, pctLejos, 68, 95],
  'notas.modelo.d': [bb.t, bb.e * 1e6, 13797e6, 23e6],
  'notas.vida.d': [vida.joven, vida.viejo, vida.viejo - vida.joven],
  'notas.luna.d': [EV.luna.viejo, EV.luna.joven, 4420e6],
  'notas.minimo.d': [53500, 2300, Math.round(pin.joven)],
  'notas.presente.d': [TMP.BP, TMP.B2K],
  'notas.redondo.d': [herr.t, herr.e * 1e6, TABLA_KPG[1] * 1e6, kpg.t, kpg.e * 1e6],
  'sucesos.sol.d': lejos.map(x => r1(x / 1e6) * 1e6),
  'sucesos.roca.d': [OTROS.quebec * 1e6],
  'sucesos.oxigeno.d': [200e6],
  'sucesos.ediacara.d': [OTROS.lantian[0] * 1e6, OTROS.lantian[1] * 1e6],
  'sucesos.cambrico.d': [OTROS.animales * 1e6],
  'sucesos.genoma.d': [92, 2022],                                                          /* lo que se dio por terminado, y el año del resto (genome.gov) */
  'sucesos.kpg.d': [32000, TABLA_KPG[1] * 1e6],                                        /* impacto y extinción, a la vez dentro de ese margen (Renne y otros, 2013); la cifra de la tabla */
};
if (pin.ka[1] * 1e3 !== 51200 || !igual(pin.ka[0], 55.8)) fail('la edad mínima de la pintura no es 53,5 − 2,3 miles de años');
/* «Hace» se cuenta desde el día en que se abre la página, pero los textos del recorrido y de las notas son fijos: lo
   que dicen tiene que seguir siendo verdad diez años después de cerrar el catálogo. En el año que empieza con nuestra
   especie, la llegada a la Luna se adelanta 100 segundos por cada año que pasa: por eso su texto no da los minutos. */
{
  const fijas = h => {
    const E = Object.fromEntries(SUCESOS.map(s => [s.id, TMP.aAnos(s, h)])), c = (id, o, u) => TMP.comprimir(E[id].t, E[o].t, TOTAL[u]), p = (id, o, u) => TMP.partes(c(id, o, u), u);
    const a = p('sapiens', 'bigbang', 'ano'), b = p('escritura', 'sapiens', 'ano'), l = p('luna69', 'sapiens', 'ano'), k = p('kpg', 'sol', 'dia'), seg = E.escritura.viejo / E.sol.t * TOTAL.dia;
    return {
      'nuestra especie en el año que empieza con el Big Bang': [a.mes, a.dia, a.h, a.min, Math.round(c('sapiens', 'bigbang', 'ano') / 60)],
      'la escritura en el año que empieza con nuestra especie': [b.mes, b.dia],
      'la llegada a la Luna en ese mismo año': [l.mes, l.dia, l.h],
      'el fin de los dinosaurios en el día que empieza con el sistema solar': [k.h, k.min, Math.round(c('kpg', 'sol', 'dia') / 60)],
      'los años que hace de la primera escritura': [sig(E.escritura.t, 2), sig(E.bigbang.t / sig(E.escritura.t, 2), 2)],
      'la décima de segundo de la historia escrita': [seg > .09 && seg < .11],
    };
  };
  const hoyDia = fijas(hoy), luego = fijas(hoy + 10);
  for (const k of Object.keys(hoyDia)) if (hoyDia[k].join() !== luego[k].join()) fail('lo que dicen los textos de', k, 'dejaría de ser verdad antes de diez años:', hoyDia[k].join(' '), 'frente a', luego[k].join(' '));
}
/* cada nota declara las cifras que dice: las recalculadas aquí deben estar entre ellas */
for (const o of NOTAS) { const d = DEBE['notas.' + o.id + '.d'] || []; for (const c of d) if (!o.cifras.some(x => rel(x, c, 1e-9) || x === c)) fail('la nota', o.id, 'debería declarar la cifra', c, 'y declara', o.cifras.join(' ')); DEBE['notas.' + o.id + '.d'] = o.cifras; }

/* ---------- 5. plantilla y lógica: qué textos piden ---------- */
const tpl = read('tiempo-template.html'), app = read('tiempo-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'MAT', 'DATA', 'A_LA_VEZ', 'LUZ_HOY', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const o = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'A_LA_VEZ', 'LUZ_HOY', 'APP'].map(k => tpl.indexOf('{{' + k + '}}')); if (o.some((x, i) => i && x < o[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, MAT, DATA, A_LA_VEZ, LUZ_HOY y APP en ese orden'); }
if (['primos', 'abuelos', 'co2', 'mientras', 'mirada'].some(v => tpl.split('{{EXPO:' + v + '}}').length !== 2) || !read('tiempo-build.js').includes("vecinas: ['primos', 'abuelos', 'co2', 'mientras', 'mirada']") || !read('tiempo-build.js').includes("A_LA_VEZ: require('../mientras/mientras-partes.js').aLaVez,") || !read('tiempo-build.js').includes("LUZ_HOY: require('../mirada/mirada-partes.js').luzHoy,")) fail('la plantilla debe enlazar una vez con «Todos somos primos», otra con «El árbol que no cabe», otra con «Cuánto tarda en irse el CO₂», otra con «Mientras tanto» y otra con «Qué verían hoy de nosotros», y tiempo-build.js declararlas vecinas y pedir a las dos últimas quién había a la vez y qué sucesos sigue');
if (!/ABUELOS_BASE \+ '#cuenta&g=' \+ g\b/.test(app) || !/hasOwnProperty\.call\(ABUELOS, e\.id\)/.test(app) || !/T\.f\.fichaArbol\(g, F\.fmtCount\(2 \*\* g\)\)/.test(app)) fail('tiempo-app.js ya no compone el enlace con «El árbol que no cabe» a partir de ABUELOS: revisar esta comprobación');
if (!/PRIMOS_BASE \+ '#' \+ p\b/.test(app) || !/hasOwnProperty\.call\(PRIMOS, e\.id\)/.test(app)) fail('tiempo-app.js ya no compone el enlace con «Todos somos primos» a partir de PRIMOS: revisar esta comprobación');
if (!/CO2_BASE \+ '#pulso&t=' \+ c2\b/.test(app) || !/hasOwnProperty\.call\(CO2, e\.id\)/.test(app) || !/T\.f\.fichaCo2\(F\.withWord\(c2, 'y'\)\)/.test(app)) fail('tiempo-app.js ya no compone el enlace con «Cuánto tarda en irse el CO₂» a partir de CO2: revisar esta comprobación');
if (!/MIENTRAS_BASE \+ '#' \+ vez\.y \+ '&e=' \+ e\.id;/.test(app) || !/hasOwnProperty\.call\(A_LA_VEZ, e\.id\)/.test(app) || !/T\.f\.fichaMundo\(vez\.a, vez\.ca\)/.test(app) || !/\$\('#fi-vez-t'\)\.hidden = \$\('#fi-vez'\)\.hidden = \$\('#fi-mundo'\)\.hidden = !vez;/.test(app)) fail('tiempo-app.js ya no compone quién había a la vez, o el enlace con «Mientras tanto», a partir de A_LA_VEZ: revisar esta comprobación');
if (!/MIRADA_BASE \+ '#luz&suceso=' \+ e\.id;/.test(app) || !/const luz = LUZ_HOY\.includes\(e\.id\);/.test(app) || !/\$\('#fi-luz'\)\.hidden = !luz;/.test(app) || !/id="fi-mirada" href="\{\{EXPO:mirada\}\}" title="\{\{t:ficha\.mirada\}\}">\{\{t:ficha\.luz\}\}<\/a>/.test(tpl)) fail('tiempo-app.js ya no compone el enlace con «Qué verían hoy de nosotros» a partir de LUZ_HOY, o la plantilla ya no lo lleva con su texto: revisar esta comprobación');
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"')) fail('la plantilla debe tener la pestaña y la fila de controles de la sala', v);
for (const u of UNIDADES) if (!tpl.includes('data-v="' + u + '"')) fail('la plantilla debe tener el botón de la unidad', u);
for (const m of app.matchAll(/\$\('#([\w-]+)'\)/g)) if (!tpl.includes('id="' + m[1] + '"')) fail('tiempo-app.js busca #' + m[1] + ' y la plantilla no lo tiene');
/* Un toque en el visor se atiende al levantar el dedo. En una pantalla táctil el navegador manda detrás un «mousedown» y un
   «click» al mismo punto, que caerían en la ficha recién abierta o en el pie, que crece al elegir un suceso: el visor los
   anula en el «touchend» y, por si llegan, el click que no cae en él se descarta. Y el visor no escucha el «click», que le
   quitaría al dedo la ayuda del navegador junto a los botones (NOTAS, decisión 16) */
{
  const fin = (/\nfunction finGesto\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/abrirFicha\(\); else elegir\(id\);\s*atendido = performance\.now\(\);/.test(fin)) fail('tiempo-app.js: el toque se atiende al levantar el dedo (finGesto) y debe apuntar la hora en «atendido»');
  if (/stage\.addEventListener\('click'/.test(app)) fail('tiempo-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('tiempo-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás de un toque ya atendido');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('tiempo-app.js: un toque nuevo debe poner «atendido» a cero antes que nada (pointerdown en captura)');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('tiempo-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor');
}
/* La lectura del pie la escribe solo ajustarLectura, que mide y pone la versión más larga que cabe; el toque le dice a
   «tocado» si viene de un dedo o de un puntero que apunta fino; y una ventana no se cierra con cualquier click en el
   propio dialog, sino al pulsar fuera de su caja (NOTAS, decisiones 18, 19 y 21) */
{
  const aj = (/\nfunction ajustarLectura\(\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/for \(const s of LEC\)/.test(aj) || !/txt\(lecT, t\); txt\(lecD, d\);/.test(aj) || (app.match(/txt\(lec[TD],/g) || []).length !== 2 || /txt\((lec|lecturaEl),/.test(app)) fail('tiempo-app.js: la lectura del pie solo la escribe ajustarLectura, que pone la versión más larga que cabe entera');
  if (!/tocado\(e\.clientX, e\.clientY, e\.pointerType !== 'touch'\)/.test(app)) fail('tiempo-app.js: finGesto debe decirle a «tocado» si el puntero es un dedo o apunta fino (ratón, lápiz)');
  if (/if \(e\.target === d\) d\.close\(\)/.test(app)) fail('tiempo-app.js: una ventana se cierra al pulsar fuera de su caja, no con cualquier click en el dialog');
}
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('tiempo-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const [nombre, src] of [['tiempo-app.js', app], ['tiempo-mat.js', read('tiempo-mat.js')], ['tiempo-data.js', read('tiempo-data.js')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en tiempo-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
if (!/try\s*\{[^}]*localStorage\.setItem/.test(app) || !/try\s*\{[^}]*localStorage\.getItem/.test(app)) fail('tiempo-app.js debe usar localStorage dentro de try/catch');

/* ---------- 6. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^tiempo-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta tiempo-textos.es.js');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma */
const ARGS = (F, lang) => {
  const a = x => F.withWord(x, 'y'), n = 'x';
  return {
    paso: [[3, 11]], hace: [[F.num(315000), 'x']], entre: [[F.num(4100), F.num(3480), 'x']], minimo: [['x']], unos: [[F.num(5300)]], cita: [['nombre']],
    cvEntre: [[F.num(4510), F.num(4350), 'x']], cvUno: [[F.num(13787), 'x']], margen: [[a(34000), F.pct(.11)]], margenCorto: [[a(34000)]], redondeo: [[a(5000)]],
    conFecha: [['x', 'y']], fechaLarga: [[20, 'x', 1969]], abarca: [[a(37.8e6)]],
    seVe: [[a(8e6), a(4800), false], [a(170000), a(87000), true]], seVeCorto: [[a(8e6), a(4800), false], [a(170000), a(87000), true]],
    lecVista: [[a(1.5e10), a(1)]], lecVacia: [[a(170000), a(87000)]], lecFuera: [['Un nombre cualquiera', true, a(8e6), a(4800), false], ['Un nombre cualquiera', false, a(170000), a(87000), true]], lecSuceso: [[n, 'la fecha', 'Duda.', 'certeza', 'corto', 'Duda.'], [n, 'la fecha', '', 'certeza', 'corto', '']],
    lecAno: [[n, 'x', a(37.8e6), a(1.57e6), a(437)]], lecDia: [[n, 'x', a(190e6), a(3.2e6), a(52900)]], lecHora: [[n, 'x', a(5250), a(87.5)]],
    lecCae: [[n, 'x', F.fmtTime(720)]], lecCaeMargen: [[n, 'x', F.fmtTime(720), F.fmtTime(78)]], lecCaeMin: [[n, 'cuando', F.fmtTime(120)]], tope: [['x']],
    lecCaeEntre: [[n, 'x', 'y']], lecAntes: [[n]], lecPrincipio: [[n]],
    enAno: [[31, 'x', '23:47'], [1, 'x', '1:05']], enDia: [['23:39'], ['1:05']], enHora: [[59, 59]],
    fichaComp: [[n, 'x', 'y', F.fmtTime(720)]], fichaCompMargen: [[n, 'x', 'y', F.fmtTime(720), F.fmtTime(78)]], fichaCompMin: [[n, 'x', 'y', F.fmtTime(120)]],
    fichaCompEntre: [[n, 'x', 'y', 'z']], fichaAntes: [[n]],
    fichaArbol: Object.values(ABUELOS).map(g => [g, F.fmtCount(2 ** g)]),
    fichaCo2: Object.values(CO2).map(t => [F.withWord(t, 'y')]),
    fichaMundo: Object.values(A_LA_VEZ(lang)).map(v => [v.a, v.ca]),
  };
};
/* Las lecturas del pie (las frases «lec…») dan una lista: la misma frase de más larga a más corta, y tiempo-app.js
   pone la más larga que cabe entera. Lo que avisa de cuánto se sabe no es lo que se quita: SIEMPRE dice qué datos de
   la frase tienen que estar en todas sus versiones (su lugar entre los argumentos): la duda de la fecha de un suceso
   (que en la versión corta llega más breve, y aquí es la misma) y su nivel de certeza, el margen comprimido y el
   momento de una edad mínima, que llega ya con su «o antes». */
const SIEMPRE = { lecSuceso: [2, 3], lecCaeMargen: [3], lecCaeMin: [1] };
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'tiempo-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  /* La fecha en millones de años que da una fuente se escribe entera en el escalón de cada idioma: vuelta a leer, es la misma, con su margen y con
     los decimales que lleva allí. Y las que cambian de escalón, vueltas a teclear */
  for (const s of SUCESOS.filter(x => x.ma != null)) {
    const e = EV[s.id], [k] = F.scaleOf(e.t, 'y'), d = F.decimalsIn(TMP.enMa(s), k / 1e6, s.dec), escribe = t => (t / k).toFixed(d), corto = (e.centro ? [e.t] : [e.viejo, e.joven]).map(t => F.num(escribe(t)).replace(/\u202f/g, ' ')).join('–');
    for (const t of e.centro ? [e.t, e.viejo, e.joven] : [e.viejo, e.joven]) if (!(s.red && t !== e.t) && !rel(Number(escribe(t)) * k, t)) err('la fecha de', s.id, 'pierde cifras: hace', t, 'años se escribe', escribe(t));
    if (s.dec != null && d - Math.log10(k / 1e6) !== s.dec) err('la fecha de', s.id, 'no lleva los', s.dec, 'decimales de su fuente');
    const debe = (ESCRITA[lang] || {})[s.id]; if (debe ? corto !== debe : k > 1e6) err('la fecha de', s.id, 'se escribe', corto, debe ? 'y debería ser ' + debe : 'y no está vuelta a teclear en ESCRITA');
  }
  /* los enlaces con otras exposiciones las nombran como se llaman en ese idioma */
  for (const o of ['primos', 'abuelos', 'co2', 'mirada']) { const otra = loadTexts(path.join(here, '..', o, o + '-textos.' + lang + '.js')).ui.titulo; if (!String(T.ui['ficha.' + o]).includes(otra)) err('«ficha.' + o + '» no nombra a la otra exposición por su título, «' + otra + '»'); }
  /* una parada del recorrido que manda a un botón lo llama por su rótulo: lo que ponga entre comillas es un texto de la interfaz */
  for (const [k, v] of Object.entries(T.pasos || {})) for (const m of String(v.d).matchAll(/[«“]([^»”]*)[»”]/g)) if (!Object.values(T.ui).includes(m[1])) err('pasos.' + k, 'nombra entre comillas «' + m[1] + '», que no es el rótulo de ningún mando');
  for (const k of uiApp) if (!(k in T.ui)) err('tiempo-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('tiempo-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  { const propio = read(file);   /* una frase puede usarla otra frase del mismo archivo (cita) */
    for (const k of Object.keys(T.f)) if (!fApp.includes(k) && !new RegExp('T\\.f\\.' + k + '\\(').test(propio)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k); }
  if (!Array.isArray(T.meses) || T.meses.length !== 12) err('meses debe tener doce nombres'); else T.meses.forEach((m, i) => str(m, 'meses.' + i, 3));
  for (const [grupo, lista] of [['reinos', REINOS.map(r => r.id)], ['periodos', perIds]]) {
    if (!same(Object.keys(T[grupo] || {}), lista)) err(grupo, 'no coincide con los datos'); else for (const id of lista) str(T[grupo][id], grupo + '.' + id);
  }
  if (!T.niveles || !same(Object.keys(T.niveles.todo || {}), UNIDADES) || !same(Object.keys(T.niveles.ultimo || {}), ['dia', 'hora', 'min', 's'])) err('niveles no coincide con las tiras');
  else for (const g of ['todo', 'ultimo']) for (const [k, v] of Object.entries(T.niveles[g])) str(v, 'niveles.' + g + '.' + k);
  if (!same(Object.keys(T.cert), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  if (!same(Object.keys(T.sucesos), ids)) err('sucesos no coincide con los datos:', ids.filter(i => !(i in T.sucesos)).concat(Object.keys(T.sucesos).filter(i => !ids.includes(i))).join(', '));
  for (const s of SUCESOS) {
    const t = T.sucesos[s.id]; if (!t) continue;
    str(t.n, `sucesos.${s.id}.n`); str(t.d, `sucesos.${s.id}.d`, 20);
    if (t.n.length > 38) err(`sucesos.${s.id}.n`, 'es demasiado largo para rotular la línea');
    if (s.z === 'doc' ? t.f != null : typeof t.f !== 'string' || t.f.length < 8) err(`sucesos.${s.id}`, s.z === 'doc' ? 'tiene fecha documentada y no lleva fuente' : 'debe decir su fuente');
    for (const k of Object.keys(t)) if (!['n', 'd', 'f'].includes(k)) err(`sucesos.${s.id}`, 'tiene un campo desconocido:', k);
  }
  for (const [grupo, lista] of [['notas', notaIds], ['pasos', pasoIds]]) {
    if (!same(Object.keys(T[grupo]), lista)) err(grupo, 'no coincide con los datos:', lista.filter(i => !(i in T[grupo])).concat(Object.keys(T[grupo]).filter(i => !lista.includes(i))).join(', '));
    for (const id of lista) { const t = T[grupo][id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); for (const k of Object.keys(t)) if (k !== 'n' && k !== 'd') err(`${grupo}.${id}`, 'tiene un campo desconocido:', k); }
  }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const g of ['reinos', 'periodos']) for (const k of Object.keys(T[g] || {})) todos.push([g + '.' + k, T[g][k]]);
  for (const g of ['todo', 'ultimo']) for (const k of Object.keys((T.niveles || {})[g] || {})) todos.push([`niveles.${g}.${k}`, T.niveles[g][k]]);
  for (const k of Object.keys(T.cert)) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const id of Object.keys(T.sucesos)) for (const k of ['n', 'd']) todos.push([`sucesos.${id}.${k}`, T.sucesos[id][k]]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g])) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F, T.lang);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('tiempo-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => {
      const r = T.f[k](...a), lista = Array.isArray(r), vs = lista ? r : [r];
      if (lista !== /^lec/.test(k)) err('f.' + k, lista ? 'da una lista y no es una lectura del pie' : 'es una lectura del pie y debe dar una lista de versiones');
      if (lista && vs.length < 2) err('f.' + k, 'debe dar al menos dos versiones, de más larga a más corta');
      vs.forEach((s, j) => {
        const cual = 'f.' + k + (lista ? ', versión ' + (j + 1) + ',' : '');
        if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) { err(cual, 'no da un texto válido:', s); return; }
        if (j && !(s.length < vs[j - 1].length)) err(cual, 'no es más corta que la anterior');
        if (lista && (s !== s.trim() || !/\.$/.test(s))) err(cual, 'debe acabar en punto y sin espacios de más');
        if (lista && !/^[^\n]+\.(\n[^\n]+)?$/.test(s)) err(cual, 'debe ser un titular que acaba en punto y, tras un solo salto de renglón, su detalle');
        if (!lista && s.includes('\n')) err(cual, 'lleva un salto de renglón, que solo separa el titular del detalle en las lecturas del pie');
        for (const q of SIEMPRE[k] || []) if (!s.includes(a[q])) err(cual, 'ha perdido lo que no se puede quitar:', a[q]);
        if (k === 'lecFuera' && !s.includes('\n')) err(cual, 'ha perdido el detalle, que es donde se dice que el suceso elegido no está a la vista');
        todos.push([`f.${k} (caso ${i + 1}${lista ? ', versión ' + (j + 1) : ''})`, s]);
      });
    });
  }
  T.todos = Object.fromEntries(todos);
  /* si el elegido queda fuera por antiguo o por reciente, mientras haya sitio para decirlo */
  { const [a, b] = [true, false].map(antes => T.f.lecFuera('x', antes, 'a', 'b', false)); if (a.some((v, i) => i < a.length - 1 && v === b[i])) err('f.lecFuera dice lo mismo de un suceso anterior a lo que se ve que de uno posterior'); }
  /* lo escrito a mano sigue la regla de las fechas: cada una en el escalón de su idioma («13.787 billion», no «13 787 million») y con todos los
     decimales de su fuente (el del sistema solar acaba en cero, y las cifras se comparan por su valor) */
  { const llanos = todos.filter(([, s]) => typeof s === 'string').map(([what, s]) => [what, s.replace(/\s/g, ' ')]), sol = (ESCRITA[lang] || {}).sol || '', corta = sol.replace(/0+$/, '').replace(/[.,]/g, '\\$&');
    for (const [what, s] of llanos) { const baja = lowScale(s, lang); if (baja.length) err(what, 'escribe en millones una fecha de miles de millones:', baja.join(', ')); if (corta && new RegExp('(^|\\D)' + corta + '(?!\\d)').test(s)) err(what, 'debería escribir', sol, 'con todos sus decimales'); } }
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* la cifra de la tabla para el final del Cretácico se escribe con sus decimales: de ellos depende lo que redondea */
  { const tabla = F.fixed(TABLA_KPG[1], TABLA_KPG[2]); for (const what of ['sucesos.kpg.d', 'notas.redondo.d']) if (!new RegExp('(^|\\D)' + tabla.replace(/[.,]/, '\\$&') + '(\\D|$)').test(T.todos[what] || '')) err(what, 'debería escribir la cifra de la tabla con sus decimales:', tabla); }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  /* comillas y apóstrofos tipográficos (« » en español; “ ” y ’ en inglés): ninguno recto en lo que se lee */
  for (const [what, s] of todos.concat(Object.keys(T.sucesos).map(id => [`sucesos.${id}.f`, T.sucesos[id].f]))) if (typeof s === 'string' && /["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
  /* un nombre entre comillas dentro de una frase (cita): ni comillas dobladas ni, dentro, otras de la misma clase */
  for (const id of Object.keys(T.sucesos)) {
    const c = typeof T.f.cita === 'function' ? T.f.cita(T.sucesos[id].n) : '', q = c.slice(0, 1), dentro = c.slice(1, -1);
    if (!'«“'.includes(q) || !q || /^(«|“)\1/.test(c) || /(»|”)\1$/.test(c) || dentro.includes(q) || dentro.includes(q === '«' ? '»' : '”')) err(`sucesos.${id}.n`, 'entre comillas queda mal:', c);
  }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* y cada lectura, las mismas versiones (la comparación de cifras de más abajo va versión a versión) */
    { const de = t => Object.keys(t).filter(k => /^f\./.test(k)), a = de(ref.todos), b = de(T.todos); if (!same(a, b)) err('las frases no dan las mismas versiones que en español:', a.filter(k => !b.includes(k)).concat(b.filter(k => !a.includes(k))).join('; ')); }
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.sucesos).length} sucesos, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const d2 = n => String(n).padStart(2, '0'), hm = p => `${p.h}:${d2(p.min)}:${d2(p.s)}`;
console.log(`catálogo: ${SUCESOS.length} sucesos (${REINOS.map(r => r.id + ' ' + SUCESOS.filter(s => s.reino === r.id).length).join(', ')}); ${Object.keys(FUENTE).length + Object.keys(INTERVALO).length + Object.keys(REDONDA).length + Object.keys(FECHA).length} fechas vueltas a teclear de su fuente`);
console.log(`año desde el Big Bang: un día, ${(porDia / 1e6).toFixed(2)} Ma; un segundo, ${porSeg.toFixed(1)} años; nuestra especie, 31 dic ${hm(sapBB)} (faltan ${faltanSap.toFixed(1)} min; margen ${margenSap.toFixed(0)} s)`);
console.log(`año desde nuestra especie: escritura, ${escSap.dia} dic ${hm(escSap)}; llegada a la Luna, ${lunaSap.dia} dic ${hm(lunaSap)}. Día desde el sistema solar: fin de los dinosaurios, ${hm(kpgSol)}; historia escrita, ${escritaSol.toFixed(3)} s`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
