/* Comprueba «Todos somos primos» sin navegador: las cuentas del árbol contra un árbol pequeño de solución conocida y
   contra la fuerza bruta en el catálogo entero; cada fecha contra la cifra de su fuente vuelta a teclear aquí; la
   coherencia de las fechas a lo largo de cada linaje; las cifras que dicen los textos fijos, recalculadas; y que los
   textos de todos los idiomas tengan las mismas claves y las mismas cifras.
   Uso: node primos-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures, lowScale } = require('../base/base-cifras.js');
const partes = require('./primos-partes.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { bad++; console.log('ERROR:', ...a); };
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const lanza = (f, que) => { try { f(); fail(que); } catch (e) {} };

const NOMBRES = ['PRI', 'VISTAS', 'TOPE', 'EJE', 'GRUPOS', 'SERES', 'FUENTES', 'CERTEZAS', 'CRUCES', 'RED', 'TRIOS', 'INICIO', 'RECORRIDO', 'NOTAS', 'ICONOS'];
const ctx = {}; vm.createContext(ctx);
vm.runInContext(['primos-mat.js', 'primos-data.js', 'primos-iconos.js'].map(read).join('\n;') + '\nthis.X = { ' + NOMBRES.join(', ') + ' };', ctx);
const { PRI, VISTAS, TOPE, EJE, GRUPOS, SERES, FUENTES, CERTEZAS, CRUCES, RED, TRIOS, INICIO, RECORRIDO, NOTAS, ICONOS } = ctx.X;
const lg = Math.log10;

/* ---------- 1. cuentas: un árbol pequeño, de solución conocida ---------- */
/* ((a, b)ab, (c, (d, e)de)cde)raiz, con una fecha de cada clase: con centro e intervalo, solo una cifra, solo intervalo */
const P_SERES = ['a', 'b', 'c', 'd', 'e'].map(id => ({ id }));
const P_CRUCES = (dt = []) => [
  { id: 'ab', h: ['a', 'b'], e: { v: 9, r: [12, 8] } },
  { id: 'de', h: ['d', 'e'], e: { v: 5 } },
  { id: 'cde', h: ['c', 'de'], e: { r: [30, 20] } },
  { id: 'raiz', h: ['ab', 'cde'], e: { r: [100, 60] } },
].map(c => Object.assign(c, { dt: dt.includes(c.id) }));
{
  if (PRI.centro({ v: 5 }) !== 5 || PRI.centro({ r: [30, 20] }) !== 25 || PRI.centro({ v: 9, r: [12, 8] }) !== 9) fail('centro: un cruce se coloca en su valor central o, si no lo tiene, en el centro del intervalo');
  if (PRI.viejo({ v: 5 }) !== 5 || PRI.joven({ v: 5 }) !== 5 || PRI.viejo({ r: [30, 20] }) !== 30 || PRI.joven({ v: 9, r: [12, 8] }) !== 8) fail('viejo y joven no dan los extremos de la estimación');
  const A = PRI.arbol(P_SERES, P_CRUCES()), j = x => JSON.stringify(x);
  if (A.raiz !== 'raiz' || A.hojas('raiz').join() !== 'a,b,c,d,e' || A.hojas('cde').join() !== 'c,d,e' || A.hojas('d').join() !== 'd') fail('arbol: la raíz o las hojas de una rama no son las del árbol');
  if (A.linaje('d').join() !== 'de,cde,raiz' || A.linaje('raiz').length || A.linaje('ab').join() !== 'raiz') fail('linaje no sube hasta la raíz');
  if (A.comun('a', 'b') !== 'ab' || A.comun('a', 'e') !== 'raiz' || A.comun('c', 'e') !== 'cde' || A.comun('e', 'c') !== 'cde' || A.comun('de', 'c') !== 'cde' || A.comun('d', 'de') !== 'de' || A.comun('ab', 'cde') !== 'raiz') fail('comun no da el antepasado común más reciente');
  if (j(A.fecha('de')) !== j({ c: 5, v: 5, j: 5 }) || j(A.fecha('cde')) !== j({ c: 25, v: 30, j: 20 }) || j(A.fecha('ab')) !== j({ c: 9, v: 12, j: 8 })) fail('fecha no da centro y extremos');
  if (A.otra('cde', 'd') !== 'c' || A.otra('raiz', 'a') !== 'cde' || A.otra('de', 'e') !== 'd' || A.otra('raiz', 'de') !== 'ab') fail('otra no da la rama que se une');
  if (j(A.camino('d', 'raiz')) !== j([{ cruce: 'de', rama: 'e', hojas: ['e'] }, { cruce: 'cde', rama: 'c', hojas: ['c'] }])) fail('camino: de d a la raíz se unen e y c');
  if (j(A.camino('d').map(p => p.cruce)) !== j(['de', 'cde', 'raiz']) || A.camino('d')[2].hojas.join() !== 'a,b') fail('camino sin final debe llegar a la raíz, con quien se une en ella');
  if (A.camino('ab', 'raiz').length || j(A.camino('de', 'raiz')) !== j([{ cruce: 'cde', rama: 'c', hojas: ['c'] }]) || A.camino('a', 'ab').length) fail('camino desde un cruce, o hasta el primero, no da lo que debe');
  const t1 = A.trio('d', 'c', 'e'), t2 = A.trio('a', 'd', 'c'), t3 = A.trio('b', 'e', 'a');
  if (t1.par.join() !== 'd,e' || t1.solo !== 'c' || t1.dentro !== 'de' || t1.fuera !== 'cde' || !t1.firme) fail('trio(d, c, e): los parientes son d y e');
  if (t2.par.join() !== 'd,c' || t2.solo !== 'a' || t2.dentro !== 'cde' || t2.fuera !== 'raiz') fail('trio(a, d, c): los parientes son d y c');
  if (t3.par.join() !== 'b,a' || t3.solo !== 'e' || t3.dentro !== 'ab' || t3.fuera !== 'raiz') fail('trio(b, e, a): los parientes son b y a');
  /* firme: basta un grupo sin debate entre el cruce de los dos y el de los tres */
  const D1 = PRI.arbol(P_SERES, P_CRUCES(['cde'])), D2 = PRI.arbol(P_SERES, P_CRUCES(['cde', 'de']));
  if (D1.trio('a', 'd', 'c').firme || !D1.trio('d', 'e', 'c').firme || !D1.trio('d', 'e', 'a').firme || D2.trio('d', 'e', 'a').firme || D2.trio('d', 'e', 'c').firme || !D2.trio('a', 'b', 'c').firme) fail('trio: «firme» no sigue los grupos en debate');
  if (A.incoherencias().length) fail('incoherencias ve problemas en un árbol coherente');
  const mal = P_CRUCES(); mal[2].e = { r: [30, 4] }; mal[0].e = { v: 9, r: [120, 8] };
  const inc = PRI.arbol(P_SERES, mal).incoherencias();
  if (inc.length !== 2 || !inc.some(x => x.rama === 'de' && x.cruce === 'cde' && x.que === 'j') || !inc.some(x => x.rama === 'ab' && x.cruce === 'raiz' && x.que === 'v')) fail('incoherencias no ve un extremo reciente ni uno antiguo que se pasan:', JSON.stringify(inc));
  const mal2 = P_CRUCES(); mal2[1].e = { v: 40 };
  if (JSON.stringify(PRI.arbol(P_SERES, mal2).incoherencias().map(x => x.que)) !== '["c","v","j"]') fail('incoherencias no ve un cruce más antiguo que el siguiente');
  const con = f => { const c = P_CRUCES(); f(c); return () => PRI.arbol(P_SERES, c); };
  lanza(() => PRI.arbol(P_SERES.concat({ id: 'a' }), P_CRUCES()), 'arbol debe rechazar un ser vivo repetido');
  lanza(con(c => c.push(Object.assign({}, c[0]))), 'arbol debe rechazar un cruce repetido');
  lanza(con(c => { c[0].h = ['a']; }), 'arbol debe rechazar un cruce que no junta dos ramas');
  lanza(con(c => { c[0].h = ['a', 'a']; }), 'arbol debe rechazar un cruce que junta una rama consigo misma');
  lanza(con(c => { c[0].h = ['a', 'z']; }), 'arbol debe rechazar una rama que no existe');
  lanza(con(c => { c[2].h = ['a', 'de']; }), 'arbol debe rechazar una rama que se junta dos veces');
  lanza(con(c => { c.pop(); }), 'arbol debe rechazar dos raíces');
  lanza(() => PRI.arbol(P_SERES.concat({ id: 'f' }), P_CRUCES()), 'arbol debe rechazar un ser vivo que no cuelga de la raíz');
  if (PRI.unidos([{ c: 10, hojas: ['x'] }, { c: 50, hojas: ['x', 'y', 'z'] }], 9) !== 0 || PRI.unidos([{ c: 10, hojas: ['x'] }, { c: 50, hojas: ['x', 'y', 'z'] }], 10) !== 1 || PRI.unidos([{ c: 10, hojas: ['x'] }, { c: 50, hojas: ['x', 'y', 'z'] }], 60) !== 4 || PRI.unidos([], 5) !== 0) fail('unidos no cuenta los seres vivos que ya se han unido');
  /* el árbol pequeño de unos cuantos: sus cruces, del más reciente al más antiguo, cada uno con las dos ramas que
     junta (primero la del elegido antes) y el cruce en el que se une él; las filas, sin que ninguna rama cruce a otra */
  const ind = ids => { const a = A.inducido(ids); return a.cruces.map(c => `${c.id}:${c.de.join('+')}>${c.en || ''}`).join(' ') + ' | ' + a.fin + ' | ' + a.filas.join(''); };
  if (ind(['a', 'b']) !== 'ab:a+b> | ab | ab' || ind(['e', 'a']) !== 'raiz:e+a> | raiz | ea') fail('inducido: con dos, un solo cruce, y en el orden en que se eligieron');
  if (ind(['a', 'd', 'c']) !== 'cde:d+c>raiz raiz:a+cde> | raiz | adc' || ind(['c', 'a', 'd']) !== 'cde:c+d>raiz raiz:cde+a> | raiz | cda' || ind(['d', 'a', 'e']) !== 'de:d+e>raiz raiz:de+a> | raiz | dea') fail('inducido: con tres, los dos parientes quedan juntos y el tercero se une después');
  if (ind(['a', 'c', 'b', 'e', 'd']) !== 'de:e+d>cde ab:a+b>raiz cde:c+de>raiz raiz:ab+cde> | raiz | abced') fail('inducido: con todos, el árbol entero:', ind(['a', 'c', 'b', 'e', 'd']));
  if (ind(['e', 'c', 'b']) !== 'cde:e+c>raiz raiz:cde+b> | raiz | ecb' || ind(['d', 'e', 'c']) !== 'de:d+e>cde cde:de+c> | cde | dec') fail('inducido: los cruces que no juntan a ningún elegido no salen');
  if (!A.inducido(['a', 'd', 'c']).cruces.every(c => c.firme) || D1.inducido(['a', 'd', 'c']).cruces.map(c => c.firme).join() !== 'false,true' || D1.inducido(['d', 'e', 'c']).cruces[0].firme !== true || D2.inducido(['d', 'e', 'a']).cruces[0].firme !== false || D2.inducido(['a', 'b', 'c', 'd']).cruces.map(c => c.id + c.firme).join() !== 'abtrue,cdefalse,raiztrue') fail('inducido: «firme» no sigue los grupos en debate');
}
/* la regla: la ventana, dentro de sus topes */
{
  const lo = lg(EJE.min), hi = lg(EJE.max) + EJE.margen, todo = PRI.limitar(0, 99, EJE);
  if (!rel(todo.z, hi - lo) || !rel(todo.c, (lo + hi) / 2)) fail('limitar: la vista entera no es la regla con su margen');
  if (PRI.limitar(2, 0, EJE).z !== EJE.zMin) fail('limitar: se acerca más de zMin');
  for (const c of [-9, 0, 1.3, 3.6, 20]) for (const z of [.1, .3, 1, 2.5, 9]) { const v = PRI.limitar(c, z, EJE); if (v.c - v.z / 2 < lo - 1e-9 || v.c + v.z / 2 > hi + 1e-9 || v.z < EJE.zMin || v.z > hi - lo + 1e-9) fail('limitar: la ventana', c, z, 'se sale de la regla'); }
  let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) {
    const viejo = EJE.min + rnd() * (EJE.max - EJE.min), joven = EJE.min + rnd() * (viejo - EJE.min), v = PRI.encuadre(joven, viejo, EJE), a = v.c - v.z / 2, b = v.c + v.z / 2;
    if (a > lg(joven) + 1e-9 || b < lg(viejo) - 1e-9) { fail('encuadre deja fuera una de las dos fechas:', joven, viejo); break; }
    if (v.z < EJE.zEnc - 1e-9 || a < lo - 1e-9 || b > hi + 1e-9) { fail('encuadre da una ventana menor de zEnc o fuera de la regla:', joven, viejo); break; }
  }
  /* el reparto de rótulos: respeta la preferencia, no deja que se pisen y descarta lo que no cabe */
  const c = PRI.colocar([{ x: 5, w: 10 }, { x: 10, w: 10 }, { x: 16, w: 8 }, { x: 7.5, w: 3 }], 2, 1);
  if (c.join() !== '0,1,0,-1') fail('colocar no reparte como debe:', c.join());
  if (PRI.colocar([{ x: 0, w: 1 }], 0, 0)[0] !== -1) fail('colocar sin carriles no debe colocar nada');
  const cosas = Array.from({ length: 200 }, () => ({ x: rnd() * 1000, w: 20 + rnd() * 80 })), d = PRI.colocar(cosas, 5, 4);
  for (let i = 0; i < cosas.length; i++) for (let k = 0; k < i; k++) if (d[i] >= 0 && d[i] === d[k] && Math.abs(cosas[i].x - cosas[k].x) < (cosas[i].w + cosas[k].w) / 2 + 4 - 1e-9) { fail('colocar deja dos rótulos pisándose'); i = 1e9; break; }
}

/* ---------- 2. datos: el catálogo y el árbol ---------- */
const idOk = id => /^[a-z0-9]+$/.test(id), ids = SERES.map(s => s.id), cruceIds = CRUCES.map(c => c.id), grupoIds = GRUPOS.map(g => g.id);
if (!same(VISTAS, ['encuentro', 'trio'])) fail('las vistas han cambiado: revisar la plantilla y el enlace');
if (!(Number.isInteger(TOPE) && TOPE >= 3 && TOPE <= 10)) fail('TOPE debe ser un entero de 3 a 10: de dos se parte, y el enlace lleva una letra por cada ser vivo');
if (new Set(ids).size !== ids.length || new Set(cruceIds).size !== cruceIds.length || ids.some(id => cruceIds.includes(id))) fail('hay ids repetidos entre seres vivos y cruces');
for (const s of SERES) {
  if (!idOk(s.id)) fail('id no válido:', s.id);
  if (!grupoIds.includes(s.g)) fail(s.id, 'está en un grupo que no existe:', s.g);
  if (!ICONOS[s.ico]) fail(s.id, 'pide un icono que no existe:', s.ico);
  if (typeof s.sci !== 'string' || !/^[A-Z][a-z]+( [a-z]+)?$/.test(s.sci)) fail(s.id, 'no lleva un nombre científico bien escrito:', s.sci);
}
for (const g of GRUPOS) { if (!idOk(g.id) || !/^#[0-9a-f]{6}$/.test(g.tinte)) fail('el grupo', g.id, 'no está bien declarado'); if (!SERES.some(s => s.g === g.id)) fail('el grupo', g.id, 'no tiene ningún ser vivo'); }
for (const [k, o] of Object.entries(ICONOS)) if (!(typeof o.f === 'string' || typeof o.s === 'string')) fail('el icono', k, 'no tiene trazado');
for (const k of Object.keys(ICONOS)) if (!SERES.some(s => s.ico === k)) console.log('aviso: el icono', k, 'no lo usa ningún ser vivo');
if (CRUCES.length !== SERES.length - 1) fail('un árbol binario de', SERES.length, 'seres vivos tiene', SERES.length - 1, 'cruces, y hay', CRUCES.length);
let ARB = null;
try { ARB = PRI.arbol(SERES, CRUCES); } catch (e) { fail('los cruces no forman un árbol:', e.message); }
if (!ARB) { console.log(`PROBLEMAS: ${bad}`); process.exit(1); }
const NODO = Object.fromEntries(CRUCES.map(c => [c.id, c]));

/* la fecha de cada cruce como la da su fuente, vuelta a teclear aquí (primos-NOTAS.md dice dónde se leyó cada una):
   [estudio, lo más antiguo, lo más reciente, valor central]; null donde la fuente no lo da */
const FUENTE = {
  homininos: ['alv22', 9.84, 8.18, 9.07], homininae: ['alv22', 12.35, 10.59, 11.58], euarcontoglires: ['alv22', 71.37, 68.33, 69.81], feliformes: ['alv22', 38.90, 32.75, 35.71],
  caniformes: ['alv22', 48.10, 44.26, 46.18], carnivoros: ['alv22', 53.72, 49.72, 51.73], cetaceos: ['alv22', 35.76, 31.39, 33.58], whippomorfos: ['alv22', 48.98, 47.66, 48.13],
  cetruminantes: ['alv22', 51.66, 50.22, 50.89], ferungulados: ['alv22', 67.65, 65.18, 66.66], escrotiferos: ['alv22', 71.80, 68.24, 70.06], boreoeuterios: ['alv22', 77.44, 73.18, 75.14],
  tetiterios: ['alv22', 62.59, 52.70, 56.76], paenungulados: ['alv22', 66.43, 56.33, 60.33], atlantogenatos: ['alv22', 81.62, 76.27, 78.78], placentarios: ['alv22', 83.33, 77.63, 80.29],
  terios: ['alv22', 166.22, 123.28, 141.84], mamiferos: ['alv22', 250.79, 164.88, 202.34],
  eufalconimorfos: ['stiller24', 63.8, 61.7, 62.6], telurraves: ['stiller24', 65.0, 63.0, 63.8], neognatas: ['stiller24', 93.2, 83.8, 88.4], aves: ['stiller24', 100.9, 85.8, 93.0],
  arcosaurios: ['jones13', 252.8, 247, 248.3], arquelosaurios: ['wang13', 267.9, 248.3, 257.4], lepidosaurios: ['jones13', 249.5, 238.0, 242.0], saurios: ['jones13', 285.2, 259, 271],
  amniotas: ['iri17', 330, 299, 317], batracios: ['iri17', 332, 293, 315], tetrapodos: ['iri17', 351, 333, 346], ripidistios: ['iri17', 419, 408, 412], sarcopterigios: ['iri17', 444, 413, 427],
  osteictios: ['iri17', 462, 431, 449], gnatostomados: ['iri17', 465, 438, 458],
  vertebrados: ['dosreis15', 533.8, 459.3, null], olfactores: ['dosreis15', 600.0, 516.3, null], cordados: ['dosreis15', 635.7, 555.4, null], deuterostomos: ['dosreis15', 662.3, 587.2, null],
  conchiferos: ['dosreis15', 550.3, 538.3, null], anelidosmoluscos: ['dosreis15', 595.1, 552.2, null], abejashormigas: ['peters17', 192, 136, 162], pancrustaceos: ['dosreis15', 522.8, 514, null],
  mandibulados: ['dosreis15', 536.1, 523.4, null], artropodos: ['dosreis15', 560.7, 530.8, null], panartropodos: ['howard22', 616, 562, null], criptovermes: ['howard22', 620, 571, null],
  protostomos: ['dosreis15', 653.1, 578.1, null], bilaterales: ['dosreis15', 688.3, 595.7, null], cnidarios: ['dosreis15', 641.8, 531.5, null], eumetazoos: ['dosreis15', 746.2, 625.9, null],
  animales: ['dosreis15', 833.5, 649.8, null],
  sacaromicetas: ['lutzoni18', null, null, 558], dicarios: ['lutzoni18', null, null, 649], opistocontos: ['betts18', 1707, 1125, null],
  mesangiospermas: ['zeng14', 191, 154, null], acrogimnospermas: ['morris18', 337.2, 308.4, null], espermatofitas: ['morris18', 365, 330.9, null], eufilofitas: ['morris18', 437.6, 402.2, null],
  traqueofitas: ['morris18', 450.8, 431.2, null], embriofitas: ['morris18', 514.8, 473.5, null], viridiplantas: ['morris18', 972.4, 669.9, null],
  arqueplastidos: ['strassert21', 2137, 1807, null], eucariotas: ['strassert21', 2386, 1958, null], asgardeucariotas: ['mah23', 2670, 2190, null], bacterias: ['mah23', 4490, 4050, null],
  luca: ['mah23', 4520, 4320, null],
};
/* las otras estimaciones de un cruce, en su orden */
const OTRAS = {
  homininos: [['kud23', 9, 6.9, null], ['yoo25', 6.3, 5.5, null]], euarcontoglires: [['foley23', 88.3, 75, 80.7]], boreoeuterios: [['foley23', 105.9, 86.5, 96]],
  atlantogenatos: [['foley23', 108.2, 80.5, 94]], placentarios: [['foley23', 114.5, 90.4, 102]], cetaceos: [['mcg20', null, null, 36.72]], whippomorfos: [['mcg20', null, null, 53.92]], aves: [['prum15', 79.45, 66.96, 72.72]],
  mesangiospermas: [['morris18', 180.4, 139.5, null]],
  arqueplastidos: [['betts18', 1667, 1118, null]], eucariotas: [['parfrey11', 1954, 1601, null], ['mah23', 1930, 1840, null], ['betts18', 1842, 1210, null]],
  luca: [['betts18', 4519, 4477, null], ['moody24', 4330, 4090, null]],
};
/* Las cotas: el estudio no fecha ese cruce y su intervalo va del extremo antiguo de un cruce que sí fecha al extremo
   reciente de otro. [estudio, de dónde sale lo más antiguo, de dónde lo más reciente]: un cruce del catálogo, que es
   el anterior o uno de los dos siguientes, o, donde la fecha es de una rama que no está en él, la cifra vuelta a
   teclear: el antepasado de las arqueas, 3950–3370 Ma; y, para lagartos y serpientes, el de los escamosos, 193,0
   (213,2–176,0) Ma en la tabla 3 de Jones y otros, y el de serpientes y anguimorfos, 150,3 (156,8–148) en su tabla 2. */
const COTA = { amorfeos: ['betts18', 'eucariotas', 'opistocontos'], diaforeticos: ['strassert21', 'eucariotas', 'arqueplastidos'], arqueucariotas: ['mah23', 3950, 'asgardeucariotas'], escamosos: ['jones13', 213.2, 148] };
/* la edad mínima que el estudio de cada cruce toma de los fósiles (su calibración) */
const FOSIL = {
  arcosaurios: 247, lepidosaurios: 238, saurios: 255, vertebrados: 457.5, olfactores: 514, cordados: 514, deuterostomos: 515.5, conchiferos: 534, anelidosmoluscos: 534, pancrustaceos: 514,
  mandibulados: 514, artropodos: 514, protostomos: 552.85, bilaterales: 552.85, cnidarios: 529, eumetazoos: 552.85, animales: 552.85,
};
/* la red (Mahendrarajah y otros): el linaje de la mitocondria se separa de las bacterias de las que salió, el antepasado
   común de los eucariotas, y el linaje del cloroplasto se separa de las cianobacterias libres; y la cota de Betts y otros */
const RED_ALFA = [2580, 2120], RED_LECA = [1930, 1840], RED_CLORO = [2140, 1730], RED_BETTS = [2053, 1210];
/* en debate sin otra estimación al lado: su fecha depende de por dónde se enraíce el árbol de las bacterias */
const POR_LA_RAIZ = ['bacterias'];
/* los grupos cuya rama entera está en debate */
const EN_DEBATE = ['ferungulados', 'tetiterios', 'atlantogenatos', 'deuterostomos', 'panartropodos', 'arqueplastidos'];
/* especies del árbol fechado de los mamíferos (primos-mamiferos.js las cuenta en el árbol publicado) */
const ESPECIES_ALV = 4705;
/* nombres propios con los que puede empezar el nombre de un ser vivo */
const PROPIOS = ['Asgard'];

const esEst = (e, [f, a, b, v]) => e && e.f === f && (a == null ? e.r === undefined : Array.isArray(e.r) && e.r[0] === a && e.r[1] === b) && (v == null ? e.v === undefined : e.v === v);
const estDe = (id, f) => [NODO[id].e].concat(NODO[id].o || []).find(e => e.f === f);
for (const c of CRUCES) {
  const e = c.e || {};
  if (!idOk(c.id)) fail('id no válido:', c.id);
  if (!CERTEZAS.includes(c.z)) fail(c.id, 'tiene un nivel de certeza que no vale:', c.z);
  for (const x of [e].concat(c.o || [])) {
    if (!FUENTES[x.f]) fail(c.id, 'cita un estudio que no está en FUENTES:', x.f);
    if (x.r && !(x.r.length === 2 && x.r[0] > x.r[1] && x.r[1] > 0)) fail(c.id, 'tiene un intervalo que no va de lo más antiguo a lo más reciente');
    if (x.r && x.v != null && !(x.v <= x.r[0] && x.v >= x.r[1])) fail(c.id, 'tiene el valor central fuera de su intervalo');
    if (!x.r && !(x.v > 0)) fail(c.id, 'tiene una estimación sin intervalo ni cifra');
    if (PRI.viejo(x) > EJE.max || PRI.joven(x) < EJE.min) fail(c.id, 'se sale de la regla');
    for (const k of Object.keys(x)) if (!['f', 'v', 'r', 't'].includes(k)) fail(c.id, 'tiene un campo desconocido en una estimación:', k);
  }
  for (const k of Object.keys(c)) if (!['id', 'h', 'z', 'e', 'o', 'fos', 'dt'].includes(k)) fail(c.id, 'tiene un campo desconocido:', k);
  /* nivel de certeza y forma de la estimación van juntos */
  if ((c.z === 'cota') !== (e.t === 'cota') || (e.t !== undefined && e.t !== 'cota')) fail(c.id, 'es una cota si y solo si su estimación lo dice');
  if (c.z === 'deb' && !c.o && !POR_LA_RAIZ.includes(c.id)) fail(c.id, 'está en debate y no enseña otra estimación ni depende de la raíz');
  if (c.z !== 'deb' && c.o && !c.o.every(x => PRI.viejo(x) >= PRI.joven(e) && PRI.joven(x) <= PRI.viejo(e))) fail(c.id, 'tiene otra estimación que no solapa con la suya y no dice estar en debate');
  /* la cifra, la de su fuente */
  if (COTA[c.id]) {
    const [f, a, b] = COTA[c.id], viejo = typeof a === 'number' ? a : (estDe(a, f) || { r: [] }).r[0], joven = typeof b === 'number' ? b : (estDe(b, f) || { r: [] }).r[1];
    if (!esEst(e, [f, viejo, joven, null])) fail('la cota de', c.id, 'no va de un cruce fechado por su estudio al otro');
    if ((typeof a === 'string' && ARB.padre[c.id] !== a) || (typeof b === 'string' && !c.h.includes(b))) fail('la cota de', c.id, 'debe salir del cruce anterior y del siguiente');
  } else if (!FUENTE[c.id] || !esEst(e, FUENTE[c.id])) fail('la fecha de', c.id, 'no es la de su fuente');
  const otras = OTRAS[c.id] || [];
  if ((c.o || []).length !== otras.length || otras.some((o, i) => !esEst(c.o[i], o))) fail('las otras estimaciones de', c.id, 'no son las de sus fuentes');
  if ((c.fos === undefined) !== (FOSIL[c.id] === undefined) || (c.fos !== undefined && c.fos !== FOSIL[c.id])) fail('la edad mínima de los fósiles de', c.id, 'no es la de su fuente');
  if (c.fos !== undefined && !(e.r && c.fos <= e.r[1])) fail(c.id, 'tiene una fecha más reciente que la edad mínima de sus fósiles');
  if (!!c.dt !== EN_DEBATE.includes(c.id)) fail(c.id, 'no coincide con la lista de grupos en debate');
}
for (const id of Object.keys(FUENTE).concat(Object.keys(COTA), Object.keys(OTRAS), Object.keys(FOSIL))) if (!NODO[id]) fail('se ha tecleado la fecha de un cruce que no existe:', id);
if (Object.keys(FUENTE).length + Object.keys(COTA).length !== CRUCES.length) fail('no todos los cruces tienen su fecha vuelta a teclear');
for (const [k, f] of Object.entries(FUENTES)) {
  if (typeof f.a !== 'string' || typeof f.rev !== 'string' || !(f.ano > 2000) || !['ic', 'comp'].includes(f.t)) fail('el estudio', k, 'no está bien declarado');
  for (const c of Object.keys(f)) if (!['a', 'rev', 'ano', 't', 'd'].includes(c)) fail('el estudio', k, 'tiene un campo desconocido:', c);
  /* d: con cuántos decimales se escriben sus fechas. Ninguna puede tener más, o se escribiría redondeada */
  if (f.d !== undefined) {
    if (!(Number.isInteger(f.d) && f.d >= 1 && f.d <= 3)) fail('el estudio', k, 'declara un número de decimales que no vale:', f.d);
    for (const c of CRUCES) for (const e of [c.e].concat(c.o || [])) if (e.f === k) for (const v of (e.r || []).concat(e.v != null ? [e.v] : [])) if (Number(v.toFixed(f.d)) !== v) fail('la fecha', v, 'de', c.id, 'tiene más decimales de los que declara su estudio,', k);
  }
  if (!CRUCES.some(c => [c.e].concat(c.o || []).some(e => e.f === k)) && RED.f !== k && !RED.o.some(o => o.f === k) && RED.cloro.f !== k) fail('el estudio', k, 'no lo cita ningún cruce');
}
/* la regla del catálogo: a lo largo de cualquier linaje, ningún cruce sale más reciente que el anterior */
for (const x of ARB.incoherencias()) fail('fechas incoherentes:', x.que === 'c' ? `${x.rama} no es más reciente que ${x.cruce}` : `el extremo ${x.que === 'v' ? 'antiguo' : 'reciente'} de ${x.rama} pasa del de ${x.cruce}`);
if (!(EJE.min > 0 && EJE.max > EJE.min && EJE.margen >= 0 && EJE.margen < .3 && EJE.zMin > 0 && EJE.zEnc >= EJE.zMin && EJE.zEnc < lg(EJE.max / EJE.min) && EJE.aire > 0)) fail('la regla no vale');
if (PRI.viejo(NODO[ARB.raiz].e) > EJE.max) fail('el último antepasado común no cabe en la regla');
/* el árbol, por la fuerza bruta: el antepasado común de dos es el cruce con menos seres vivos que los tiene a los dos */
{
  const hojas = Object.fromEntries(cruceIds.map(id => [id, new Set(ARB.hojas(id))]));
  const bruto = (a, b) => cruceIds.filter(id => hojas[id].has(a) && hojas[id].has(b)).sort((x, y) => hojas[x].size - hojas[y].size)[0];
  let mal = 0, trios = 0, firmes = 0;
  for (let i = 0; i < ids.length; i++) for (let k = i + 1; k < ids.length; k++) {
    if (ARB.comun(ids[i], ids[k]) !== bruto(ids[i], ids[k]) || ARB.comun(ids[k], ids[i]) !== bruto(ids[i], ids[k])) mal++;
    for (let m = k + 1; m < ids.length; m++) {
      const t = ARB.trio(ids[i], ids[k], ids[m]); trios++; if (t.firme) firmes++;
      if (hojas[t.dentro].has(t.solo) || !t.par.every(x => hojas[t.dentro].has(x)) || t.fuera !== bruto(t.par[0], t.solo) || t.fuera !== bruto(t.par[1], t.solo)) mal++;
    }
  }
  if (mal) fail('el árbol no responde como la fuerza bruta en', mal, 'casos');
  var RESUMEN_TRIOS = `${trios} tríos posibles, ${firmes} sin grupos en debate`;
  /* el árbol pequeño de la sala 1, en grupos al azar de 2 a TOPE (y en todos los tríos, contra trio): tiene un cruce
     menos que seres vivos; el antepasado común de cada pareja está entre ellos; cada cruce junta justo a los suyos,
     repartidos en sus dos ramas; es más reciente que el cruce en el que se une; sus seres vivos ocupan filas seguidas,
     con los de la primera rama antes; y la primera fila es el primero que se eligió */
  let s = 7, malos = 0, grupos = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mira = el => {
    const a = ARB.inducido(el), por = Object.fromEntries(a.cruces.map(c => [c.id, c])), suyos = r => ARB.hoja[r] ? [r] : por[r].de.flatMap(suyos); let ok = a.cruces.length === el.length - 1 && same(a.filas, el) && a.filas[0] === el[0] && !por[a.fin].en && a.cruces.filter(c => !c.en).length === 1;
    for (let i = 0; ok && i < el.length; i++) for (let k = i + 1; k < el.length; k++) if (!por[bruto(el[i], el[k])]) ok = false;
    a.cruces.forEach((c, i) => {
      if (!ok) return;
      const l = c.de.map(suyos), todos = l[0].concat(l[1]), pos = todos.map(h => a.filas.indexOf(h));
      if (!same(todos, el.filter(h => hojas[c.id].has(h))) || l.some(x => !x.length) || c.de.some(r => !ARB.hoja[r] && !(por[r] && por[r].en === c.id))) ok = false;
      if (l[0].some(x => l[1].some(y => bruto(x, y) !== c.id))) ok = false;
      if (pos.some((p, j) => j && p !== pos[j - 1] + 1)) ok = false;
      if (c.en && !(a.cruces.findIndex(x => x.id === c.en) > i && ARB.fecha(c.id).c < ARB.fecha(c.en).c)) ok = false;
    });
    if (!ok) malos++; grupos++; return a;
  };
  for (let i = 0; i < 4000; i++) { const el = []; const n = 2 + Math.floor(rnd() * (TOPE - 1)); while (el.length < n) { const id = ids[Math.floor(rnd() * ids.length)]; if (!el.includes(id)) el.push(id); } mira(el); }
  for (let i = 0; i < ids.length; i++) for (let k = i + 1; k < ids.length; k++) for (let m = k + 1; m < ids.length; m++) {
    const el = [ids[i], ids[k], ids[m]], t = ARB.trio(el[0], el[1], el[2]), a = mira(el);
    if (a.cruces[0].id !== t.dentro || !same(a.cruces[0].de, t.par) || a.fin !== t.fuera || a.cruces[0].firme !== t.firme || a.filas.indexOf(t.solo) === 1) malos++;
  }
  if (malos) fail('el árbol pequeño de la sala 1 no sale bien en', malos, 'grupos de', grupos);
  var RESUMEN_GRUPOS = `${grupos} árboles pequeños de 2 a ${TOPE}`;
}
/* la red */
if (RED.r[0] !== RED_ALFA[0] || RED.r[1] !== RED_LECA[1] || RED.f !== 'mah23' || !esEst(estDe('eucariotas', 'mah23'), ['mah23', RED_LECA[0], RED_LECA[1], null])) fail('la cota de la mitocondria no va de la separación de su linaje al antepasado común de los eucariotas');
if (RED.o.length !== 1 || !esEst(RED.o[0], ['betts18', RED_BETTS[0], RED_BETTS[1], null]) || RED_BETTS[1] !== estDe('eucariotas', 'betts18').r[1]) fail('la otra cota de la mitocondria no es la de su fuente');
if (!esEst(RED.cloro, ['mah23', RED_CLORO[0], RED_CLORO[1], null])) fail('la fecha del cloroplasto no es la de su fuente');
if (!ARB.hoja[RED.a] || !ARB.hoja[RED.de] || ARB.comun(RED.a, RED.de) !== ARB.raiz) fail('la red debe unir dos seres vivos de los dos lados de la raíz');
if (!(RED.r[0] < PRI.joven(NODO.bacterias.e)) || !(RED.r[1] >= PRI.joven(NODO.eucariotas.e) - 200)) fail('la cota de la mitocondria no encaja con el árbol');
/* tríos, arranque y recorrido */
const esTrio = t => Array.isArray(t) && t.length === 3 && new Set(t).size === 3 && t.every(id => ARB.hoja[id]);
TRIOS.forEach((t, i) => { if (!esTrio(t)) fail('el trío', i + 1, 'no son tres seres vivos distintos'); else if (!ARB.trio(t[0], t[1], t[2]).firme) fail('el trío', t.join(', '), 'depende de un grupo en debate'); });
if (new Set(TRIOS.map(t => t.slice().sort().join())).size !== TRIOS.length) fail('hay tríos repetidos');
if (!(INICIO.encuentro.length === 2 && INICIO.encuentro.every(id => ARB.hoja[id]) && INICIO.encuentro[0] !== INICIO.encuentro[1]) || !esTrio(INICIO.trio)) fail('lo que se ve al entrar no vale');
const pasoIds = RECORRIDO.map(p => p.id);
if (new Set(pasoIds).size !== pasoIds.length || new Set(NOTAS).size !== NOTAS.length || !pasoIds.concat(NOTAS).every(idOk)) fail('hay paradas o notas repetidas o con un id que no vale');
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista)) fail('la parada', p.id, 'no dice la sala');
  if (p.vista === 'encuentro' ? !(Array.isArray(p.s) && p.s.length === 2 && p.s[0] !== p.s[1] && p.s.every(id => ARB.hoja[id])) : !esTrio(p.s)) fail('la parada', p.id, 'no elige seres vivos que valgan');
  if (p.vista === 'trio' && (!p.ver || !ARB.trio(p.s[0], p.s[1], p.s[2]).firme)) fail('la parada', p.id, 'debe enseñar un trío resuelto y sin grupos en debate');
  if (p.red && !(p.vista === 'encuentro' && p.s.includes(RED.a) && p.s.includes(RED.de))) fail('la parada', p.id, 'dibuja la red y no elige a sus dos seres vivos');
}

/* ---------- 3. las cifras que dicen los textos fijos, recalculadas ---------- */
const M = x => x * 1e6, e = id => NODO[id].e, par = (t, a, b) => { const p = ARB.trio(t[0], t[1], t[2]).par; return p.includes(a) && p.includes(b); };
const propias = CRUCES.filter(c => c.e.f === 'alv22').length, masEstudios = new Set(CRUCES.map(c => c.e.f).filter(f => f !== 'alv22')).size;
const veces = e('gnatostomados').v / e('whippomorfos').v;
if (!(veces > 9 && veces < 10)) fail('juntar al delfín con el tiburón ya no queda «casi diez veces» más atrás:', veces);
if (!par(['delfin', 'tiburon', 'hipopotamo'], 'delfin', 'hipopotamo') || !par(['gallina', 'cocodrilo', 'lagarto'], 'gallina', 'cocodrilo') || !par(['humano', 'champinon', 'roble'], 'humano', 'champinon') || !par(['celacanto', 'rana', 'atun'], 'celacanto', 'rana')) fail('un trío de los que cuentan los textos ya no sale como dicen');
if (ARB.comun('ballena', 'hipopotamo') !== 'whippomorfos' || ARB.comun('gallina', 'cocodrilo') !== 'arcosaurios' || ARB.comun('humano', 'champinon') !== 'opistocontos' || ARB.comun('humano', 'ecoli') !== 'luca' || ARB.comun('humano', 'chimpance') !== 'homininos' || ARB.comun('humano', 'raton') !== 'euarcontoglires') fail('un cruce de los que cuentan los textos ya no es el que dicen');
if (!(PRI.viejo(e('arcosaurios')) <= PRI.viejo(e('saurios')) && e('arcosaurios').v < e('saurios').v)) fail('el antepasado de aves y cocodrilos ya no es posterior al que los une con los lagartos');
const acercan = NODO.homininos.o;
if (!(acercan.length === 2 && acercan[0].r[1] < e('homininos').r[1] && acercan[1].r[0] < acercan[0].r[1] && FUENTES[acercan[1].f].ano > FUENTES[acercan[0].f].ano)) fail('las otras dos estimaciones de humanos y chimpancés ya no acercan la fecha como cuenta la primera parada');
/* la ficha de las bacterias dice de Betts y otros (2018), que no dan intervalo en su texto, que las ponen «hace menos de 3 400 millones de años» */
const BACTERIAS_BETTS = 3400;
if (!(BACTERIAS_BETTS < e('bacterias').r[1])) fail('la otra fecha de las bacterias ya no es posterior a la dibujada');
/* las dos manchas de las que su ficha dice que son estrechas porque las fija el fósil: su extremo reciente es la edad mínima del fósil */
for (const id of ['arcosaurios', 'lepidosaurios']) if (NODO[id].fos !== e(id).r[1] || !(e(id).r[0] - e(id).r[1] < 12)) fail('la mancha de', id, 'ya no es estrecha ni acaba en la edad de su fósil');
if (NODO.eucariotas.z !== 'deb' || NODO.bacterias.z !== 'deb') fail('la nota del orden de las ramas dice que la raíz de eucariotas y bacterias está en debate');
const moody = estDe('luca', 'moody24').r;
/* las fechas que en inglés se dicen en miles de millones, con los decimales de su estudio y vueltas a teclear: cruce → la que se dibuja y, detrás,
   las otras, en el orden de los datos */
const ESCRITA = { en: {
  opistocontos: ['1.707–1.125'], amorfeos: ['1.842–1.125'], arqueplastidos: ['2.137–1.807', '1.667–1.118'], diaforeticos: ['2.386–1.807'], eucariotas: ['2.386–1.958', '1.954–1.601', '1.93–1.84', '1.842–1.210'],
  asgardeucariotas: ['2.67–2.19'], arqueucariotas: ['3.95–2.19'], bacterias: ['4.49–4.05'], luca: ['4.52–4.32', '4.519–4.477', '4.33–4.09'],
} };
const DEBE = {
  'ui «ayuda.encuentro»': [TOPE],
  'ui «lec.anade»': [TOPE],
  'ui «lec.anade.corta»': [TOPE],
  'pasos.cerca.d': [M(e('homininos').r[0]), M(e('homininos').r[1]), ESPECIES_ALV, acercan.length, acercan[0].r[1], M(acercan[1].r[0]), M(acercan[1].r[1])],
  'pasos.aspecto.d': [M(e('whippomorfos').r[0]), M(e('whippomorfos').r[1]), 10, M(e('gnatostomados').r[0]), M(e('gnatostomados').r[1])],
  'pasos.reptiles.d': [M(e('arcosaurios').r[0]), M(e('arcosaurios').r[1])],
  'pasos.hongo.d': [M(e('opistocontos').r[0]), M(e('opistocontos').r[1])],
  'pasos.fondo.d': [M(e('luca').r[0]), M(e('luca').r[1]), M(moody[0]), M(moody[1])],
  'pasos.red.d': [M(RED.r[0]), M(RED.r[1])],
  'cruces.bacterias.d': [2021, 2018, M(BACTERIAS_BETTS)],
  'notas.niveles.n': [CERTEZAS.length],
  'notas.red.d': [M(RED.r[0]), M(RED.r[1]), M(RED.o[0].r[0]), M(RED.o[0].r[1]), M(RED.cloro.r[0]), M(RED.cloro.r[1])],
  'notas.catalogo.n': [SERES.length],
  'notas.catalogo.d': [SERES.length],
  'notas.regla.d': [propias, ESPECIES_ALV, CRUCES.length - propias, masEstudios],
  'cruces.bacterias.d': [2021],                                    /* la raíz de las bacterias: Coleman y otros, 2021 */
};

/* ---------- 4. plantilla y lógica: qué textos piden ---------- */
const tpl = read('primos-template.html'), app = read('primos-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'MAT', 'DATA', 'HITOS', 'APP', 'FOTOS', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:tiempo', 'EXPO:abuelos']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe llevar el aviso de errores en la ayuda y en el cuaderno');
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const o = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'HITOS', 'APP', 'FOTOS'].map(k => tpl.indexOf('{{' + k + '}}')); if (o.some((x, i) => i && x < o[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, MAT, DATA, HITOS, APP y FOTOS en ese orden'); }
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"') || !tpl.includes('id="f-' + v + '"') || !tpl.includes(`body[data-vista="${v}"]`) && !read('primos-styles.css').includes(`body[data-vista="${v}"]`)) fail('la plantilla y los estilos deben tener la pestaña y la fila de controles de la sala', v);
for (const m of app.matchAll(/\$\$?\('#([\w-]*\w)['\s>]/g)) if (!tpl.includes('id="' + m[1] + '"')) fail('primos-app.js busca #' + m[1] + ' y la plantilla no lo tiene');
/* En «El trío», hasta que se responde, los tres van del mismo color (colorDe). Que lo vayan las líneas, los nombres y los botones lo mira una prueba
   en el navegador; el icono, que solo se dibuja mientras no llega la imagen, no lo ve ninguna (NOTAS, decisión 48) */
if (!((/\nfunction dibFigura\([^]*?\n\}\n/.exec(app) || [''])[0].includes('ctx.strokeStyle = colorDe(id)'))) fail('primos-app.js: el icono de un ser vivo se dibuja con colorDe, que en el trío sin responder no dice de qué grupo es');
/* Un toque en el visor se atiende al levantar el dedo. En una pantalla táctil el navegador manda detrás un «mousedown» y un
   «click» al mismo punto, que caerían en la ventana recién abierta: el visor los anula en el «touchend» y, por si llegan,
   el click que no cae en él se descarta. Y el visor no escucha el «click», que le quitaría al dedo la ayuda del navegador
   junto a los botones (NOTAS, decisión 23) */
{
  const fin = (/\nfunction finGesto\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/abrirFicha\(h\.cruce\); else abrirSelector\(h\.ser\);\s*atendido = performance\.now\(\);/.test(fin)) fail('primos-app.js: el toque que abre una ventana se atiende al levantar el dedo (finGesto) y debe apuntar la hora en «atendido»');
  if (/stage\.addEventListener\('click'/.test(app)) fail('primos-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('primos-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás de un toque ya atendido');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('primos-app.js: un toque nuevo debe poner «atendido» a cero antes que nada (pointerdown en captura)');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('primos-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor');
}
/* El botón de añadir dice lo más que cabe y lo decide una medida, no un ancho de pantalla: el signo y la palabra, la
   palabra sola o el signo solo. Y quien aún no ha añadido ningún ser vivo lee que puede hacerlo, donde quepa sin darle
   más alto a la lectura, hasta que añade uno (NOTAS, decisión 41) */
{
  const css = read('primos-styles.css');
  const aj = (/\nfunction ajustarAnadir\(\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  if (!/classList\.add\('mide'\)/.test(aj) || !/classList\.remove\('mide'\)/.test(aj) || !/cabe\(''\)/.test(aj) || !/cabe\('palabra'\)/.test(aj) || !/cabe\('signo'\)/.test(aj)) fail('primos-app.js: ajustarAnadir debe probar las tres formas del botón de añadir, de la más larga a la más corta, con los elegidos a su ancho entero (.mide)');
  if (!/getBoundingClientRect\(\)\.right - a\.getBoundingClientRect\(\)\.left <= seresEl\.getBoundingClientRect\(\)\.width - relleno/.test(aj) || /scrollWidth|clientWidth|offsetWidth/.test(aj)) fail('primos-app.js: ajustarAnadir mide con decimales (getBoundingClientRect): scrollWidth redondea al píxel, y por medio píxel de menos un nombre se parte');
  if ((app.match(/ajustarAnadir\(\);/g) || []).length < 3) fail('primos-app.js: el botón de añadir se vuelve a medir al cambiar los elegidos (pintarSeres) y, en measure, antes y después de apretar la interfaz');
  if (!/#b-anadir\.palabra svg\{display:none\}/.test(css) || !/#b-anadir\.signo span\{[^}]*clip:rect\(0 0 0 0\)\}/.test(css) || !/\.seres\.mide \.ser\{flex:none\}/.test(css)) fail('primos-styles.css: faltan las formas del botón de añadir (.palabra, .signo) o el estado en que se mide (.mide)');
  if (/#b-anadir span[,{]/.test(css)) fail('primos-styles.css: la palabra del botón de añadir no se quita por ancho de pantalla: lo decide la medida (.signo)');
  if (!/<button class="chipb" id="b-anadir" type="button" aria-label="\{\{t:anadir\}\}"[^>]*><svg[^>]*>.*?<\/svg><span>\{\{t:anadir\.corto\}\}<\/span><\/button>/.test(tpl)) fail('la plantilla: el botón de añadir lleva el signo, la palabra y, para quien no lo ve, su nombre entero');
  if (!/if \(recien\) apuntarAnadido\(\);/.test(app) || !/const invitar = \(\) => !anadido && /.test(app)) fail('primos-app.js: la invitación a añadir deja de salir al añadir un ser vivo (elegirSer) y solo sale mientras no se ha añadido ninguno');
  if (!/if \(S\.lec\) escribir\(S\.lec\[0\]\);/.test(app) || !/const mas = S\.larga && !i \? \[S\.larga\] : S\.inv\.map\(/.test(app) || !/for \(const v of mas\)[^\n]*height <= alto/.test(app)) fail('primos-app.js: el apuro de la interfaz se decide con la lectura sin la invitación a añadir ni la versión larga, que no pueden quitarle alto al dibujo');
}
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* la aplicación pide un texto con su clave escrita, o eligiendo entre dos escritas; una sola se compone: la clase de
   intervalo de una estimación (tipo.ic, tipo.comp, tipo.cota, tipo.punto) */
const COMPUESTA = "T.ui['tipo.' + tipo]";
if (!app.includes(COMPUESTA) || !app.includes("const tipo = !e.r ? 'punto' : e.t || FUENTES[e.f].t;")) fail('primos-app.js ya no compone la clave de la clase de intervalo: revisar esta comprobación');
const uiApp = [...new Set([...app.replace(COMPUESTA, '').matchAll(/T\.ui\[([^\]]+)\]/g)].flatMap(m => { const k = [...m[1].matchAll(/'([^']+)'/g)].map(x => x[1]); if (!k.length || /\+/.test(m[1])) fail('primos-app.js pide un texto con una clave calculada que la comprobación no puede seguir:', m[0]); return k; }))];
uiApp.push('tipo.punto', 'tipo.cota', ...new Set(Object.values(FUENTES).map(f => 'tipo.' + f.t)));
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
/* no cuentan como texto los avisos para quien programa (los errores que lanza primos-mat.js) ni los apellidos de los autores */
for (const [nombre, src] of [['primos-app.js', app], ['primos-mat.js', read('primos-mat.js').replace(/throw new Error\([^\n]*?\);/g, '')], ['primos-iconos.js', read('primos-iconos.js')], ['primos-data.js', read('primos-data.js').replace(/\ba: '[^']*'/g, '')]]) {
  if (/[áéíóúñ¿¡]/i.test(src.replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en primos-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
{
  const sin = app.replace(/\/\*[\s\S]*?\*\//g, ''), usos = (sin.match(/localStorage\b/g) || []).length, enTry = (sin.match(/try\s*\{[^{}]*localStorage\.(?:setItem|getItem)\([^{}]*\}\s*catch/g) || []).length;
  if (!/try\s*\{[^}]*localStorage\.setItem/.test(app) || !/try\s*\{[^}]*localStorage\.getItem/.test(app) || usos !== enTry) fail('primos-app.js debe usar localStorage dentro de try/catch, todas las veces: lo usa', usos, 'y', enTry, 'van en su try');
}
if (!/Object\.create\(null\)/.test(app) || !/const SER = Object\.assign\(Object\.create\(null\)/.test(app)) fail('primos-app.js debe buscar los seres vivos de un enlace en un mapa sin prototipo');

/* ---------- 5. lo que genera el ensamblado: los sucesos de «Hace cuánto» y las imágenes ---------- */
const hitosDe = lang => { const c = {}; vm.createContext(c); vm.runInContext(partes.hitos(lang) + '\nthis.HITOS = HITOS;', c); return c.HITOS; };
const HITOS_ES = hitosDe('es');
if (HITOS_ES.length < 12) fail('en la regla caen menos sucesos de «Hace cuánto» de los esperados:', HITOS_ES.length);
for (const h of HITOS_ES) if (!idOk(h.id) || typeof h.n !== 'string' || !h.n || !(h.v >= h.c && h.c >= h.j && h.j > 0) || h.c < EJE.min || h.c > EJE.max || ![1, 2, 3, 4, 5].includes(h.prio)) fail('el suceso', h.id, 'no llega bien de «Hace cuánto»');
{
  const img = partes.imagenes();
  for (const [id, f] of Object.entries(img)) { if (id !== 'mitocondria' && !ARB.hoja[id]) fail('hay una imagen de un ser vivo que no está en el catálogo:', id); if (!fs.existsSync(f)) fail('falta la imagen de', id, '(' + path.relative(here, f) + ')'); }
  if (!img.mitocondria) fail('falta la imagen de la mitocondria, que dibuja la última parada del recorrido');
  const dirImg = path.join(here, 'primos-imagenes'), propias = fs.existsSync(dirImg) ? fs.readdirSync(dirImg) : [];
  for (const f of propias) { const id = f.replace(/\.avif$/, ''); if (!/\.avif$/.test(f) || (id !== 'mitocondria' && !ARB.hoja[id])) fail('primos-imagenes/' + f, 'no es la imagen de ningún ser vivo del catálogo'); }
  /* Las propias las escribe primos-imagenes-gen.py a partir de su tabla: cada archivo con su fila y cada fila con su
     archivo; AVIF con canal alfa (sin él taparía el dibujo con su fondo), con el lado mayor en LADO px, que es a lo que
     la herramienta reduce un retrato, y dentro de los topes de peso: la página carga con todas. El de cada una era 14 KB
     hasta que llegó el coral, que con sus decenas de pólipos de tentáculos plumosos pesa 14,7 a la calidad de todas. */
  const LADO = 192, TOPE_KB = { una: 16, media: 7 };
  const tabla = JSON.parse(read('primos-imagenes-tabla.json')), pesos = [];
  for (const [id, t] of Object.entries(tabla)) {
    const err = (...a) => fail('imagen', id + ':', ...a);
    if (id !== 'mitocondria' && !ARB.hoja[id]) err('está en primos-imagenes-tabla.json y no es un ser vivo del catálogo');
    for (const k of Object.keys(t)) if (!['lote', 'original', 'huecos'].includes(k)) err('campo desconocido en la tabla:', k);
    if (!(Number.isInteger(t.lote) && t.lote >= 1)) err('la tabla no dice de qué lote es');
    if (!(Array.isArray(t.original) && t.original.length === 2 && t.original.every(v => Number.isInteger(v) && v >= 1024))) err('la tabla no dice lo que mide su original, o mide menos de 1 024 px');
    if ('huecos' in t && t.huecos !== true) err('huecos solo puede ser true');
    if (!propias.includes(id + '.avif')) { err('tiene fila en la tabla y falta primos-imagenes/' + id + '.avif'); continue; }
    const buf = fs.readFileSync(path.join(dirImg, id + '.avif')), ispe = buf.indexOf('ispe');
    if (buf.subarray(4, 12).toString('latin1') !== 'ftypavif' || ispe < 0) { err('el archivo no es AVIF'); continue; }
    const w = buf.readUInt32BE(ispe + 8), h = buf.readUInt32BE(ispe + 12);
    if (Math.max(w, h) !== LADO) err(`mide ${w} × ${h} y su lado mayor tendría que medir ${LADO} px`);
    if (!buf.includes('auxiliary:alpha')) err('no lleva canal alfa y taparía el dibujo');
    if (buf.length > TOPE_KB.una * 1024) err(`pesa ${(buf.length / 1024).toFixed(1)} KB y el tope por imagen es ${TOPE_KB.una}`);
    pesos.push(buf.length);
  }
  for (const f of propias) if (!tabla[f.replace(/\.avif$/, '')]) fail('primos-imagenes/' + f, 'no tiene fila en primos-imagenes-tabla.json: no se sabe de qué original sale');
  const pesoTotal = pesos.reduce((a, b) => a + b, 0);
  if (pesos.length && pesoTotal / pesos.length > TOPE_KB.media * 1024) fail(`las imágenes propias pesan ${(pesoTotal / pesos.length / 1024).toFixed(1)} KB de media y el tope es ${TOPE_KB.media}`);
  /* las que siguen llegando de «Órdenes de magnitud»: solo las que no tienen aún imagen propia */
  const ajenas = Object.entries(img).filter(([, f]) => path.dirname(f) !== dirImg).map(([id]) => id);
  for (const id of ajenas) if (!partes.DE_ESCALAS.includes(id)) fail('la imagen de', id, 'no es propia ni de las que se toman de «Órdenes de magnitud»');
  var RESUMEN_IMG = `${Object.keys(img).filter(id => ARB.hoja[id]).length} de ${SERES.length} seres vivos con imagen (${pesos.length} propias, ${(pesoTotal / 1024).toFixed(1)} KB; ${ajenas.filter(id => ARB.hoja[id]).length} de «Órdenes de magnitud»)`;
}
/* Los prompts de las imágenes: la guía (primos-IMAGENES.md) es la fuente y el CSV sale de ella, una fila por ser vivo
   con el sujeto de la guía y detrás la misma cola de composición, estilo y fondo en todas. Cada ser vivo tiene su
   prompt o una imagen de «Órdenes de magnitud», y ninguno tiene dos. */
{
  const sujeto = Object.create(null), enCsv = [], antes = bad;
  for (const m of read('primos-IMAGENES.md').matchAll(/^#### `([a-z0-9]+)` · [^\n]+? \(\*[^\n]+?\*\)\n\n```text\n([\s\S]+?)\n```\n\nComprobar: [^\n]+\n/gm)) {
    if (m[1] in sujeto) fail('la guía de imágenes da dos veces el prompt de', m[1]);
    sujeto[m[1]] = m[2];
  }
  const filas = read('primos-imagenes-prompts.csv').replace(/^\uFEFF/, '').split('\n').filter(Boolean);
  if (filas.shift() !== 'id,nombre,prompt') fail('primos-imagenes-prompts.csv no empieza por su cabecera');
  let cola = null;
  for (const f of filas) {
    const m = f.match(/^([a-z0-9]+),"(?:[^"]|"")*","((?:[^"]|"")*)"$/);
    if (!m) { fail('primos-imagenes-prompts.csv tiene una fila que no se entiende:', f.slice(0, 40)); continue; }
    const id = m[1], prompt = m[2].replace(/""/g, '"');
    if (enCsv.includes(id)) fail('el CSV de prompts tiene dos filas de', id);
    enCsv.push(id);
    if (!ARB.hoja[id]) fail('el CSV de prompts tiene una fila de', id, 'y no es un ser vivo del catálogo');
    if (!(id in sujeto)) { fail('el CSV de prompts tiene el de', id, 'y la guía no'); continue; }
    if (!prompt.startsWith(sujeto[id] + ' ')) { fail('el prompt de', id, 'en el CSV no es el de la guía: rehacer el CSV desde la guía'); continue; }
    const c = prompt.slice(sujeto[id].length + 1);
    if (cola === null) cola = c; else if (c !== cola) fail('el prompt de', id, 'en el CSV no acaba como los demás');
  }
  for (const id in sujeto) if (!enCsv.includes(id)) fail('la guía da el prompt de', id, 'y el CSV no lo tiene');
  for (const s of SERES) if (!(s.id in sujeto) && !partes.DE_ESCALAS.includes(s.id)) fail(s.id, 'no tiene prompt en la guía de imágenes ni imagen de «Órdenes de magnitud»');
  for (const id of partes.DE_ESCALAS) if (id in sujeto) fail(id, 'tiene imagen de «Órdenes de magnitud» y además prompt en la guía');
  var RESUMEN_PROMPTS = `${enCsv.length} prompts` + (bad === antes ? ', iguales en la guía y en el CSV' : '');
}
/* la ficha de un cruce enlaza con la línea de «Hace cuánto» (allí, en log₁₀ de años): que el enlace caiga dentro de ella */
{
  const t = {}; vm.createContext(t);
  vm.runInContext(fs.readFileSync(path.join(here, '..', 'tiempo', 'tiempo-mat.js'), 'utf8') + '\n' + fs.readFileSync(path.join(here, '..', 'tiempo', 'tiempo-data.js'), 'utf8') + '\nthis.X = { VISTAS, EJE };', t);
  if (!t.X.VISTAS.includes('linea')) fail('«Hace cuánto» ya no tiene la sala «linea» a la que enlazan las fichas');
  for (const c of CRUCES) { const a = PRI.centro(c.e) * 1e6; if (a < t.X.EJE.min || a > t.X.EJE.max) fail('el cruce', c.id, 'cae fuera de la línea de «Hace cuánto»'); }
  if (!app.includes("'#linea&c=' + (N.lc + 6).toFixed(3) + '&z='")) fail('primos-app.js ya no compone el enlace a la línea de «Hace cuánto»: revisar esta comprobación');
}

/* ---------- 6. textos: un archivo por idioma; el español es la referencia ---------- */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^primos-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta primos-textos.es.js');
/* argumentos de prueba para las frases, ya escritos como los escribiría la base en cada idioma. f: una fecha con sus palabras; g: la misma con solo
   su escalón, como va detrás de otra */
const ARGS = F => {
  const n = x => F.num(String(x)), f = (...xs) => { const [c, u] = F.fmtMa(xs); return [...c, u]; }, g = (...xs) => { const [c, , p] = F.fmtMa(xs); return [...c, p]; };
  return {
    paso: [[3, 6]], par: [['x', 'z']], tres: [['x', 'z', 'w']], cambiar: [['x', false], ['x', true]], hace: [f(36), f(1), f(1200)], entre: [f(4520, 4320), f(9.84, 8.18)], hacia: [f(649)], entreCorto: [g(465, 438), g(2386, 1958)], haciaCorto: [g(649), g(1200)],
    tramo: [f(330, 299), f(2386, 1958)], tramoCorto: [g(465, 438), g(2386, 1958)], conNivel: [['x', 'z']],
    cvUno: [[n(649)]], cvEntre: [[n(1707), n(1125)]], regla: [[n(2000)]],
    lecEncuentro: [['x', 'z', 'w'], ['', 'z', 'w']], lecEncuentroCorta: [['z', 'w']], lecCercanos: [['si', 'x'], ['no', 'x'], ['ver', 'x']], lecCercanosCorta: [['si', 'x'], ['no', 'x'], ['ver', 'x']], lecFechas: [['z', 3, 'w'], ['z', TOPE, 'w']], lecFechasCorta: [['z', 3, 'w'], ['z', TOPE, 'w'], ['z', 3, '']], lecViaje: [['x', 0], ['x', 1], ['x', 7]], lecTrioAntes: [['x'], ['']],
    quien: [['x']], lados: [['x', 'z']], yMas: [['x', 19]], central: [f(458)], fuente: [['x', 'z', 2017]], otra: [['x', 'z']], fosil: [f(552.85)], caminoDe: [['x']], con: [['x', 'z']], caminoJuntos: [['x']], quitar: [['x']], unidos: [[32]],
  };
};
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'primos-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), ref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  /* cada fecha, escrita en el escalón de su idioma y vuelta a leer, es la de los datos: en millones, tal cual; las que cambian de escalón, como en ESCRITA */
  for (const c of CRUCES) [c.e].concat(c.o || []).forEach((x, i) => {
    const xs = x.r || [x.v], d = FUENTES[x.f].d, [cifras, palabras] = F.fmtMa(xs, d), k = F.scaleOf(Math.max(...xs) * 1e6, 'y')[0], sale = cifras.join('–').replace(/\u202f/g, ' '), debe = ((ESCRITA[lang] || {})[c.id] || [])[i];
    const lee = figures(sale + ' ' + palabras, lang); if (lee.length !== xs.length || !xs.every(v => lee.some(w => rel(v * 1e6, w)))) err('la fecha', xs.join('–'), 'de', c.id, 'se escribe', sale, palabras);
    if (k > 1e6 ? sale !== debe : debe || sale !== xs.map(v => F.num(d == null ? String(v) : v.toFixed(d))).join('–').replace(/\u202f/g, ' ')) err('la fecha', xs.join('–'), 'de', c.id, 'se escribe', sale, palabras + (debe ? ' y debería ser ' + debe : k > 1e6 ? ' y no está vuelta a teclear en ESCRITA' : ''));
  });
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  /* la invitación a añadir se prueba de más larga a más corta */
  if (String(T.ui['lec.anade']).length <= String(T.ui['lec.anade.corta']).length) err('«lec.anade» debe ser más larga que «lec.anade.corta»');
  /* el enlace con «Hace cuánto» la nombra como se llama en ese idioma */
  { const otra = loadTexts(path.join(here, '..', 'tiempo', 'tiempo-textos.' + lang + '.js')).ui.titulo; if (!String(T.ui['ficha.tiempo']).includes(otra)) err('«ficha.tiempo» no nombra a la otra exposición por su título, «' + otra + '»'); }
  const campos = (o, what, vale) => { for (const k of Object.keys(o || {})) if (!vale.includes(k)) err(what, 'tiene un campo desconocido:', k); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('primos-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('primos-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  if (!same(Object.keys(T.grupos || {}), grupoIds)) err('grupos no coincide con los datos'); else for (const id of grupoIds) str(T.grupos[id], 'grupos.' + id);
  if (!same(Object.keys(T.cert || {}), CERTEZAS)) err('cert no coincide con los niveles de certeza');
  for (const [k, v] of Object.entries(T.cert || {})) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k); str(v[1], 'cert.' + k, 20); } }
  const faltan = (grupo, lista) => { const o = T[grupo] || {}; if (!same(Object.keys(o), lista)) err(grupo, 'no coincide con los datos:', lista.filter(i => !(i in o)).concat(Object.keys(o).filter(i => !lista.includes(i))).join(', ')); };
  faltan('seres', ids); faltan('cruces', cruceIds); faltan('notas', NOTAS); faltan('pasos', pasoIds);
  for (const id of ids) { const t = (T.seres || {})[id]; if (!t) continue; str(t.n, `seres.${id}.n`); campos(t, `seres.${id}`, ['n']); if (typeof t.n === 'string' && t.n.length > 22) err(`seres.${id}.n`, 'es demasiado largo para rotular su línea'); }
  for (const c of CRUCES) {
    const t = (T.cruces || {})[c.id]; if (!t) continue;
    str(t.n, `cruces.${c.id}.n`); campos(t, `cruces.${c.id}`, ['n', 'g', 'd', 'dt']);
    if (t.g !== undefined) str(t.g, `cruces.${c.id}.g`, 6); if (t.d !== undefined) str(t.d, `cruces.${c.id}.d`, 20);
    if (!!c.dt !== (t.dt !== undefined)) err(`cruces.${c.id}`, c.dt ? 'está en debate como rama entera y no dice qué se debate' : 'dice qué se debate de una rama que los datos dan por buena'); else if (c.dt) str(t.dt, `cruces.${c.id}.dt`, 40);
    /* sin g, la ficha nombra a los dos seres vivos que junta: solo vale si no junta nada más */
    if (t.g === undefined && !c.h.every(h => ARB.hoja[h])) err(`cruces.${c.id}`, 'junta ramas enteras y no dice quiénes descienden de él (g)');
    if (typeof t.n === 'string' && /[.!?]$/.test(t.n)) err(`cruces.${c.id}.n`, 'es un título y no lleva punto');
  }
  for (const [grupo, lista] of [['notas', NOTAS], ['pasos', pasoIds]]) for (const id of lista) { const t = (T[grupo] || {})[id]; if (!t) continue; str(t.n, `${grupo}.${id}.n`); str(t.d, `${grupo}.${id}.d`, 40); campos(t, `${grupo}.${id}`, ['n', 'd']); }
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const k of Object.keys(T.grupos || {})) todos.push(['grupos.' + k, T.grupos[k]]);
  for (const k of Object.keys(T.cert || {})) if (Array.isArray(T.cert[k])) todos.push(['cert.' + k, T.cert[k].join(' | ')]);
  for (const id of Object.keys(T.seres || {})) todos.push([`seres.${id}.n`, T.seres[id].n]);
  for (const id of Object.keys(T.cruces || {})) for (const k of ['n', 'g', 'd', 'dt']) if (T.cruces[id][k] !== undefined) todos.push([`cruces.${id}.${k}`, T.cruces[id][k]]);
  for (const g of ['notas', 'pasos']) for (const id of Object.keys(T[g] || {})) for (const k of ['n', 'd']) todos.push([`${g}.${id}.${k}`, T[g][id][k]]);
  const args = ARGS(F);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('primos-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]); });
  }
  T.todos = Object.fromEntries(todos);
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* ningún texto fijo da una fecha que no esté en los datos: toda cifra en millones de años es un extremo o un centro de alguna estimación */
  {
    const sabidas = new Set(); for (const c of CRUCES) for (const x of [c.e].concat(c.o || [])) for (const v of (x.r || []).concat(x.v != null ? [x.v] : [])) sabidas.add(v);
    for (const v of RED.r.concat(RED.o[0].r, RED.cloro.r)) sabidas.add(v);
    const deTexto = { 'cruces.bacterias.d': [BACTERIAS_BETTS] };   /* la única que solo está en una frase: su estudio no da intervalo */
    for (const [what, s] of todos) if (/^(notas|pasos|cruces)\./.test(what) && typeof s === 'string') for (const x of figures(s, lang)) if (typeof x === 'number' && x >= 1e6 && ![...sabidas].concat(deTexto[what] || []).some(v => rel(v * 1e6, x))) err(what, 'da una fecha que no está en los datos:', x / 1e6, 'Ma');
  }
  /* ninguna fecha en millones donde el idioma tiene miles de millones, tampoco en las frases que rellena la aplicación */
  for (const [what, s] of todos) { const baja = typeof s === 'string' ? lowScale(s, lang) : []; if (baja.length) err(what, 'dice en un escalón más bajo del que le toca:', baja.join(' y ')); }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  /* los nombres de los seres vivos van en minúscula (el código pone la mayúscula), salvo los que son un nombre científico
     o empiezan por un nombre propio (en inglés, la arquea de Asgard) */
  for (const id of ids) { const n = ((T.seres || {})[id] || {}).n; if (typeof n === 'string' && /^[A-ZÁÉÍÓÚ]/.test(n) && !/^[A-Z]\. /.test(n) && !PROPIOS.some(p => n.startsWith(p + ' '))) err(`seres.${id}.n`, 'debe ir en minúscula'); }
  if (ref && T !== ref) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(ref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(ref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in ref[g]))).join(', '));
    for (const k of Object.keys(ref.f)) if (T.f[k] && T.f[k].length !== ref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    for (const id of cruceIds) if (T.cruces[id] && ref.cruces[id] && !same(Object.keys(T.cruces[id]), Object.keys(ref.cruces[id]))) err(`cruces.${id}`, 'no tiene los mismos campos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(ref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
    /* los sucesos de «Hace cuánto» llegan en este idioma, y son los mismos */
    const h = hitosDe(lang); if (h.map(x => x.id).join() !== HITOS_ES.map(x => x.id).join() || h.some((x, i) => x.c !== HITOS_ES[i].c)) err('los sucesos de «Hace cuánto» no son los mismos que en español');
    if (fs.existsSync(path.join(here, '..', 'tiempo', 'tiempo-textos.' + lang + '.js')) && h.every((x, i) => x.n === HITOS_ES[i].n)) err('los sucesos de «Hace cuánto» no llegan en su idioma');
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.seres).length} seres vivos, ${Object.keys(T.cruces).length} cruces, ${Object.keys(T.notas).length} notas, ${Object.keys(T.pasos).length} paradas)`);
}

const porNivel = CERTEZAS.map(z => `${z} ${CRUCES.filter(c => c.z === z).length}`).join(', ');
console.log(`catálogo: ${SERES.length} seres vivos y ${CRUCES.length} cruces (${porNivel}); ${Object.keys(FUENTE).length + Object.keys(COTA).length} fechas, ${Object.values(OTRAS).reduce((n, o) => n + o.length, 0)} estimaciones más y ${Object.keys(FOSIL).length} edades mínimas vueltas a teclear de ${Object.keys(FUENTES).length} estudios`);
console.log(`árbol: raíz en ${ARB.raiz}; ${RESUMEN_TRIOS}; ${TRIOS.length} tríos preparados; ${RESUMEN_GRUPOS}`);
console.log(`ensamblado: ${HITOS_ES.length} sucesos de «Hace cuánto» en la regla; ${RESUMEN_IMG}; ${RESUMEN_PROMPTS}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
