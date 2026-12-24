/* Comprueba «Mientras tanto» sin navegador: las cuentas, contra casos hechos a mano y contra la fuerza bruta; cada fecha, contra
   lo que dice su fuente, tecleado otra vez en mientras-lecturas.js; que en cada lugar los estados y los reinados se sucedan sin
   más huecos que los que se dicen, y que cuadren con los sucesos; que el color sea el de los imperios con banda en tres lugares o
   más; unas doscientas coincidencias («en 1571, Felipe II, Selim II, Akbar…»), tecleadas aparte; la plantilla, la lógica y los
   textos de cada idioma, con las cifras que dicen vueltas a calcular. De dónde sale cada fecha y cómo se cotejó, en
   mientras-NOTAS.md.
   Uso: node mientras-check.js */
const fs = require('fs'), path = require('path');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const { cargar, sucesos, aLaVez } = require('./mientras-partes.js');
const LECTURAS = require('./mientras-lecturas.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const j = JSON.stringify, same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), peta = (f, ...a) => { try { f(...a); return false; } catch (e) { return true; } };
const { BASEFMT, MTT, HOY, VIDA, EJE, LUGARES, DEFECTO, FUENTES, HITOS, ESTADOS, REINADOS, IMPERIOS, EN_TIEMPO, DE_TIEMPO, RECORRIDO, D: { LS, H } } = cargar('es');
/* LUGARES y LS son la reserva entera. PARTIDA y LSP, los lugares de partida (DEFECTO): los que se ven al abrir la página, y de los
   que hablan el recorrido, los textos que dicen cuántos se ven y las líneas «A la vez» de «Hace cuánto». Lo que se afirma de una
   frase concreta se afirma de la que se lee con ellos; lo que debe cumplirse siempre se prueba con los dos juegos */
const PARTIDA = LUGARES.filter(l => DEFECTO.includes(l.id)), LSP = LS.filter(l => DEFECTO.includes(l.id));
const { num, ano } = MTT, lugar = id => LS.find(l => l.id === id), propios = l => l.R.filter(r => r.en === r.lugar), rey = (l, id) => l.R.find(r => r.id === id && r.en === r.lugar), casa = c => FUENTES[c] ? FUENTES[c][0] : 'met', libro = n => ano(Math.floor(n));

/* ---------- 1. las cuentas ---------- */
/* no hubo año cero: del 1 a. C. se pasa al 1, y la cuenta no se salta ninguno */
{ let antes = null; for (let y = EJE.min; y <= HOY; y++) { if (!y) continue; if (ano(num(y)) !== y || antes !== null && num(y) !== antes + 1) { fail('la cuenta de los años se rompe en', y); break; } antes = num(y); } }
/* las fechas, como se escriben en los datos */
const L1 = (de, a, b, ca, p) => Object.assign({ de, a, b, ca }, p ? { p } : {});
for (const [s, v] of [['met:1492', [L1(['met'], 1492, 1492, false)]], ['a+b2:~-27 met.egi:-58/-51', [L1(['a', 'b2'], -27, -27, true), L1(['met.egi'], -58, -51, false)]], [' met.07cam:~1391/1396 ', [L1(['met.07cam'], 1391, 1396, true)]]]) if (j(MTT.lee(s)) !== j(v)) fail('no se lee bien la fecha', s, j(MTT.lee(s)));
for (const s of ['', 'met', 'met:', ':1492', 'met:0', 'met:-5/0', 'met:1492,5', 'met:1500/1400', 'met:~', 'met:1400..1450', 'MET:1400', 'met:1400 1500']) if (!peta(MTT.lee, s)) fail('da por buena una fecha mal escrita:', s);
{ const s = 'a:1372..1391 b:~1372/1375.. c:..-30', { i, z } = MTT.leeReino(s);
  if (j(i) !== j([L1(['a'], 1372, 1372, false, 1391), L1(['b'], 1372, 1375, true)]) || j(z) !== j([L1(['a'], 1391, 1391, false), L1(['c'], -30, -30, false)])) fail('no se lee bien el reinado', s); }
for (const s of ['met:1400', 'met:..', 'met:1400..1450..1500', 'met:1400.1500', 'met:1400..0']) if (!peta(MTT.leeReino, s)) fail('da por bueno un reinado mal escrito:', s);
/* lo firme que es una fecha: dos páginas de una misma casa son una sola lectura */
{ const c = q => ({ a1: 'A', a2: 'A', b: 'B' })[q], x = s => MTT.extremo(MTT.lee(s)), e = x('a1:1492 b:~1480/1500');
  if (e.a !== 1480 || e.b !== 1500 || e.ca || !x('a1:~1492 b:~1480/1500').ca) fail('un extremo no va de su lectura más antigua a la más reciente, o es aproximado sin que lo digan todas');
  for (const [s, v] of [['a1:1492', 'una'], ['a1+a2:1492', 'una'], ['a1:1492 a2:1493', 'una'], ['a1+b:1492', 'igual'], ['a1+a2+b:1492', 'igual'], ['a1:1492 b:~1492', 'igual'], ['a1:~1492 b:~1492', 'hacia'], ['a1+b:~1490/1495', 'hacia'], ['a1:1492 b:1493', 'difieren'], ['a1:1492 b:1492/1493', 'difieren']]) if (MTT.certeza(x(s), c) !== v) fail('la certeza de', s, 'no es', v); }
/* dónde cae cada extremo: lo que pasa en un año, en su mitad; una era china, que cuenta años enteros, de punta a punta; y lo que
   sigue hoy, hasta el final de este año. Los años que duró, del uno al otro */
const tramo = (i, z, eras) => MTT.coloca({ i: i && MTT.extremo(MTT.lee('a:' + i)), z: z && MTT.extremo(MTT.lee('a:' + z)) }, 2026, eras);
for (const [t, puestos, anos] of [[tramo('1492/1494', '1503'), [1492.5, 1494.5, 1503.5, 1503.5], [9, 11]], [tramo('1492', '1503/1510'), [1492.5, 1492.5, 1503.5, 1510.5], [11, 18]], [tramo('1368', '1398', true), [1368, 1368, 1399, 1399], [31, 31]], [tramo('1425', '1425', true), [1425, 1425, 1426, 1426], [1, 1]],
  [tramo('-30', '14'), [-28.5, -28.5, 14.5, 14.5], [43, 43]], [tramo('1975', null), [1975.5, 1975.5, 2027, 2027], [51, 51]]]) if (j([t.i0, t.i1, t.z0, t.z1]) !== j(puestos) || t.im !== t.i0 || t.zm !== t.z1 || t.ic !== (t.i0 + t.i1) / 2 || t.zc !== (t.z0 + t.z1) / 2 || j(MTT.dura(t)) !== j(anos)) fail('un tramo no se coloca donde debe:', j(puestos), 'y dura', j(MTT.dura(t)));
{ const x = tramo('1400', '1500/1510'), y = tramo('1490/1505', '1600'); MTT.relevo(x, y); if (x.zm !== 1500.5 || y.im !== 1500.5) fail('en un relevo, los dos no se reparten la duda por la mitad'); }
/* lo que se corta al elegir algo siempre tiene anchura, también si empezó y acabó el mismo año, como León XI en 1605 */
if (j(MTT.tramo(tramo('1605', '1605'))) !== j([1605, 1606]) || j(MTT.tramo(tramo('1492/1494', '1503'))) !== j([1493.5, 1503.5])) fail('el tramo que se corta no va de su principio a su fin, o al año entero');
for (const l of LS) for (const x of l.E.concat(l.R)) { const [a, b] = MTT.tramo(x); if (!(b > a) || a > x.ic || b < x.zc) fail('al elegir', x.id, 'se corta', j([a, b])); }
/* a la fuerza bruta: en un relevo ningún año se queda sin nadie, ni con los dos; y los que coinciden llenan la fila sin pisarse */
let relevos = 0;
const uno = (x, y, que) => { relevos++; for (let n = Math.floor(Math.min(x.z0, y.i0)) - 2; n <= Math.max(x.z1, y.i1) + 2; n++) { const t = n + .5; if (t < x.i1 || t >= y.z0) continue; if (MTT.toca(x, t, t) === MTT.toca(y, t, t)) { fail('en el relevo de', x.id, 'a', y.id, 'el año', libro(t), 'se queda sin nadie o con los dos', que); return; } } };
for (const l of LS) {
  for (const x of l.E) for (const y of l.E) if (x.hz && x.hz === y.hi) uno(x, y, '');
  REINADOS[l.id].forEach(([id], k, v) => { const y = rey(l, id), x = k && rey(l, v[k - 1][0]); if (x && y.i0 - x.z1 <= 1 && x.z0 - y.i1 <= 1) uno(x, y, ''); else if (x && (x.zm !== x.z1 && !v.slice(k).length || y.im > y.zm)) fail(y.id, 'no se coloca bien'); });
  for (const V of [l.E, l.R]) {
    const P = [...new Set(V.flatMap(e => e.tramos.flatMap(t => [t.a, t.b])))].sort((a, b) => a - b);
    for (let i = 0; i + 1 < P.length; i++) {
      const m = P[i] === -Infinity ? P[i + 1] - 1 : (P[i] + P[i + 1]) / 2, T = V.flatMap(e => e.tramos.filter(t => t.a <= m && m < t.b));
      if (T.some(t => t.n !== T.length) || !same(T.map(t => t.k).sort(), T.map((t, k) => k))) { fail('en', l.id, 'la fila no se reparte bien en', libro(m), j(T)); break; }
    }
  }
}
/* dos que coinciden se reparten el alto, por su orden (o) y, si no lo tienen, por el que llegó antes; un roce de menos de seis años
   es de las fuentes y no parte la banda */
{ const f = (...v) => MTT.filas(v.map(([im, zm, o = 0]) => ({ im, zm, o }))).map(e => e.tramos.map(t => [t.a, t.b, t.k, t.n]));
  if (j(f([0, 104], [100, 200])) !== j([[[0, 104, 0, 1]], [[104, 200, 0, 1]]]) || j(f([0, 110], [100, 200])) !== j([[[0, 100, 0, 1], [100, 110, 0, 2]], [[100, 110, 1, 2], [110, 200, 0, 1]]]) || j(f([0, 110, 1], [100, 200])) !== j([[[0, 100, 0, 1], [100, 110, 1, 2]], [[100, 110, 0, 2], [110, 200, 0, 1]]])) fail('los que coinciden no se reparten la banda como deben'); }
/* lo que se monta con tres lugares inventados: `a` tiene dos reyes, y el segundo no pasa del fin de su estado (durante); `b` toma los
   de `a` y tiene uno suyo; `c` toma los de `b`, y solo el suyo. Un rey se cuenta en su casa, y no lo que no fue un reinado (g) */
{ const M = g => MTT.monta({ LUGARES: [{ id: 'a', todos: [[100, 200]] }, { id: 'b', todos: [[100, 200]], prestado: [['a', 'eb']] }, { id: 'c', prestado: [['b', 'ec']] }], HITOS: { u: ['a b c', 'x:100'], v: ['a b c', 'x:200'] }, ESTADOS: { a: [['ea', 'u', 'v']], b: [['eb', 'u', 'v']], c: [['ec', 'u', 'v']] },
    REINADOS: { a: [['r1', 'x:120..150', g ? { g } : {}], ['r2', 'x:190..230', { durante: 'ea' }]], b: [['r3', 'x:130..140']], c: [] } }, 2026).LS, [a, b, c] = M(), de = l => l.R.map(r => [r.id, r.en, r.im, r.zm]);
  if (j(de(a)) !== j([['r1', 'a', 120.5, 150.5], ['r2', 'a', 190.5, 200.5]]) || j(de(b)) !== j([['r1', 'b', 120.5, 150.5], ['r3', 'b', 130.5, 140.5], ['r2', 'b', 190.5, 200.5]]) || j(de(c)) !== j([['r3', 'c', 130.5, 140.5]])) fail('los reinados propios o los prestados no son los que deben:', j([a, b, c].map(de)));
  if (j([MTT.cuantos(a, 110, 199), MTT.cuantos(b, 110, 199), MTT.cuantos(c, 110, 199), MTT.cuantos(M(true)[0], 110, 199), MTT.cuantos(a, 90, 199), MTT.cuantos(a, 110, 202)]) !== j([2, 1, 0, 1, 0, 0])) fail('los reinados no se cuentan como deben'); }
/* los sucesos de «Hace cuánto», con su «hacia» y su intervalo */
{ const H2 = MTT.conTiempo({}, [{ id: 'x', a: -5, b: -3 }, { id: 'y', a: 7, b: 7, ca: true }], { x: ['esp', 2], y: ['', 1] }); if (j(H2) !== j({ x: ['esp', 'tiempo:-5/-3', { p: 2, t: true }], y: ['', 'tiempo:~7', { p: 1, t: true }] })) fail('los sucesos de «Hace cuánto» no llegan como están allí:', j(H2)); }
/* quién coincide, contado uno a uno */
for (const l of LS) for (let a = num(EJE.min) + .5; a < HOY; a += 37) for (const b of [a, a + VIDA]) { const q = MTT.quien(l, a, b), esta = x => a === b ? !(x.im > a) && x.zm > a : [a, b].some(t => x.im < t && t < x.zm) || x.im > a && x.im < b || x.zm > a && x.zm < b || x.im === a && x.zm === b; if (j(q.E.map(x => x.id)) !== j(l.E.filter(esta).map(x => x.id)) || j(q.R.map(x => x.id)) !== j(l.R.filter(esta).map(x => x.id))) { fail('no coinciden los que tienen que coincidir en', l.id, libro(a), libro(b)); break; } }
{ const l = { R: [[0, 10], [12, 20], [20.5, 30], [15, 18]].map(([im, zm]) => ({ im, zm })) }; if (j(MTT.huecos(l, 0, 40)) !== j([[10, 12], [30, 40]]) || j(MTT.huecos(l, 5, 25)) !== j([[10, 12]]) || j(MTT.huecos({ R: [] }, 0, 5)) !== j([[0, 5]])) fail('los años sin reinado no son los suyos'); }
/* la regla: la marca más fina que deja sitio */
for (let e = -3; e <= 2; e += .1) { const px = 10 ** e, p = MTT.paso(px, 90), k = MTT.PASOS.indexOf(p); if (k < 0 || p * px < 90 && p !== 1000 || k && MTT.PASOS[k - 1] * px >= 90) fail('la regla no pone la marca que toca a', px, 'píxeles por año'); }
/* La línea del corte. Con cada ancho de pantalla, de un móvil a un monitor grande, y de la escala más cercana a la más lejana:
   no sale de sus límites, no retrocede ni corre más que el tiempo (así el dibujo nunca va hacia atrás), está en su sitio mientras
   el dibujo puede moverse y, fuera de él, el primer año o el de hoy están justo en su límite: nunca se ve el vacío de antes ni
   el de después. Lo contrario (el año que deja la línea donde la suelta quien se la lleva) devuelve el mismo año. El rótulo
   conserva su sitio a un lado. Y donde se anuncia que «Todo» conserva el año, la historia entera cabe con el corte en cualquiera.
   Los años en que la línea está en su sitio son los que dice MTT.corteCasa, y solo esos: son los únicos en que hay impulso */
{ const c0 = num(EJE.min) + .5, c1 = HOY + .5, anos = HOY + 1 - num(EJE.min), cerca = (a, b) => Math.abs(a - b) < 1e-6, clamp = (x, a, b) => Math.min(b, Math.max(a, x)); let giran = 0, quietas = 0;
  for (let W = 320; W <= 2600; W += W < 800 ? 3 : 29) for (const junto of W <= 760 ? [true] : W < 1000 ? [false, true] : [false]) for (const zt of [11, 14.5]) {
    const xl = junto ? 0 : 158, xn = junto ? 22 + 6.6 * zt : xl + 6, aire = 19 * zt, { xc, lo, hi, gira } = MTT.linea(xl, W, xn, aire, junto, anos, EJE.zMax), en = `con ${W} px${junto ? ', nombres sobre las filas' : ''}`;
    if (!(lo >= xl && lo <= xc && xc <= hi && hi <= W - 16) || junto && lo !== xc) { fail('los límites de la línea del corte no están en orden', en, j({ xc, lo, hi })); continue; }
    if (!junto && Math.abs((xc - xl) / (W - xl) - 1 / 3) > .02) fail('el sitio de la línea del corte no está a un tercio del ancho', en, xc);
    if (gira ? Math.min(W - 20 - xc, Math.max(W - 20 - (W - 11 + xn) / 2, (W - 11 + xn) / 2 - 9 - xn)) < aire - 1e-9 : hi > xc && W - 20 - hi < aire - 1e-9) fail('el rótulo del corte se queda sin su sitio', en);
    if (gira) giran++; else if (hi === xc) quietas++;
    for (const z of [EJE.zMin, 137, EJE.ini, EJE.ir, 3000, 5000, EJE.zMax]) {
      const A = (W - xl) / z, f = c => MTT.corteX(c, A, xc, lo, hi, c0, c1), entera = (c1 - c0) * A <= hi - lo, d = z < 1000 ? 3 : 11, [p, q] = MTT.corteCasa(A, xc, lo, hi, c0, c1); let antes = f(c0), mal = '';
      if (!cerca(antes, lo) || !entera && !cerca(f(c1), hi)) mal = 'no llega a sus límites';
      else if (entera ? p < q - 1e-6 : p > q || p < c0 - 1e-9 || q > c1 + 1e-9 || !cerca(f(p), xc) || !cerca(f(q), xc) || lo < xc && f(p - 1) > xc - A / 2 || hi > xc && f(q + 1) < xc + A / 2 || lo === xc && p !== c0 || hi === xc && q !== c1) mal = 'no está en su sitio de donde a donde dice corteCasa';
      for (let c = c0; c <= c1 && !mal; c += d) {
        const x = f(c), ini = x - (c - c0) * A, fin = x + (c1 - c) * A, lado = x > xc ? 1 : -1;
        if (x < lo - 1e-9 || x > hi + 1e-9) mal = 'se sale de sus límites';
        else if (x < antes - 1e-9 || x - antes > A * d + 1e-9) mal = 'retrocede o corre más que el tiempo';
        else if (x !== xc ? !cerca(ini, lo) && !cerca(fin, hi) : !entera && (ini > lo + 1e-6 || fin < hi - 1e-6)) mal = 'deja ver el vacío de antes o el de después';
        else if (c > p + 1e-6 && c < q - 1e-6 ? !cerca(x, xc) : (c < p - 1e-6 || c > q + 1e-6) && cerca(x, xc)) mal = 'está en su sitio en años que corteCasa no dice, o al revés';
        else if (x !== xc && !cerca(MTT.corteAno(x, A, xc, lo, hi, c0, c1, lado), c)) mal = 'quien se la lleva no la deja en el año que marca';
        else if (MTT.aIzquierda(x, W, xn, gira) && x - 9 - xn < aire - 1e-9 || !MTT.aIzquierda(x, W, xn, gira) && x > xc && W - 20 - x < aire - 1e-9) mal = 'deja a su rótulo sin sitio';
        antes = x;
      }
      /* cogida, no pasa de su sitio ni de los extremos, venga de donde venga */
      if (!mal && hi > lo) for (const lado of [-1, 1]) for (const x of [lo - 50, lo, (lo + xc) / 2, xc, (xc + hi) / 2, hi, hi + 50]) { const c = MTT.corteAno(x, A, xc, lo, hi, c0, c1, lado), v = f(c), q = entera ? clamp(x, lo, f(c1)) : lado < 0 ? clamp(x, lo, xc) : clamp(x, xc, hi); if (c < c0 || c > c1 || !cerca(v, q)) mal = 'cogida, la línea no va adonde se la lleva'; }
      if (!mal && z === EJE.zMax && !junto) for (let c = c0; c <= c1; c += 1) if (!MTT.seVeTodo(c, A, f(c), xl, W, c0, c1)) { mal = 'no cabe la historia entera con el corte en ' + libro(c); break; }
      if (mal) fail('la línea del corte', mal, en, 'y', z, 'años a la vista');
    }
  }
  /* un móvil de pie no cambia: la línea no tiene adónde ir y está donde estaba (los píxeles, tecleados de la versión anterior); y
     ahí la historia entera se ve con el corte en el año de «Todo», y no con el corte en 1431 (se queda fuera el principio) ni en
     el primer año (se queda fuera el final) */
  for (const [W, antes] of [[320, 102], [360, 115], [390, 118]]) { const { xc, lo, hi } = MTT.linea(0, W, 22 + 6.6 * 13.5, 19 * 13.5, true, anos, EJE.zMax), A = W / EJE.zMax; if (lo !== xc || hi !== xc || xc !== antes) fail('en un móvil de', W, 'px la línea del corte no debería moverse, ni estar en otro sitio que a', antes, 'px, donde estaba'); if (!MTT.seVeTodo(num(EJE.todo) + .5, A, xc, 0, W, c0, c1) || MTT.seVeTodo(1431.5, A, xc, 0, W, c0, c1) || MTT.seVeTodo(c0, A, xc, 0, W, c0, c1)) fail('en un móvil de', W, 'px la historia entera no se ve con el corte en el año de «Todo», o se ve con cualquiera'); }
  if (!giran || !quietas) fail('la prueba de la línea del corte no ha pasado por pantallas en que gira el rótulo y por otras en que no se mueve');
}
/* con quién coincidió algo de principio a fin. De León XI, en 1605, ni el rey de la India ni el sogún: los dos cambiaron ese año, y de la India se nombra el estado. Si solo caben cuatro, son cuatro de esos. Y a la fuerza bruta, con cada estado y cada reinado */
{ const v = MTT.enteros(LSP, 1605, 1606, LSP.length, ['ita']).map(x => (x.r || x.e).id), w = MTT.enteros(LSP, 1605, 1606, 4, ['ita']).map(x => (x.r || x.e).id); if (j(v) !== j(['pachas', 'felipe3', 'enrique4-francia', 'ahmed1', 'abas1', 'mogol', 'wanli']) || w.length !== 4 || w.some(x => !v.includes(x))) fail('todo 1605 estuvieron', j(v), j(w));
  for (const l of LS) for (const x of l.E.concat(propios(l))) { const a = Math.min(MTT.tramo(x)[0], x.i0), b = Math.max(MTT.tramo(x)[1], x.z1); for (const q of MTT.enteros(LS, a, b, 5, [l.id])) { const y = q.r || q.e; if (q.l === l.id || !MTT.firme(y, a) || !MTT.firme(y, b)) fail(y.id, 'no estuvo todo el tiempo que duró', x.id); } } }
/* cómo se llama cada cosa */
{ const T = { estados: { a: 'el Reino', b: 'Larga|la larga|L' }, reinos: { p: 'Pío X', q: 'Wudi|el emperador Wudi' }, f: { etiqueta: s => s.replace('el ', ''), trato: { papa: s => 'el papa ' + s } } };
  for (const [o, v] of [[{ tipo: 'e', id: 'a' }, ['Reino', 'el Reino', 'Reino']], [{ tipo: 'e', id: 'b' }, ['Larga', 'la larga', 'L']], [{ tipo: 'r', id: 'p', t: 'papa' }, ['Pío X', 'el papa Pío X', 'Pío X']], [{ tipo: 'r', id: 'q', t: 'papa' }, ['Wudi', 'el emperador Wudi', 'Wudi']]]) { const n = MTT.nombre(T, o); if (j([n.n, n.f, n.c]) !== j(v)) fail('un nombre no sale como debe:', j(n)); } }
/* A quién se nombra cuando no caben todos. Los lugares se turnan en una rueda (MTT.rueda) que pasa por todos, sean los que sean, y
   en la que dos turnos seguidos no caen en lugares vecinos; cada año va delante el siguiente (MTT.turno), antes y después de
   Cristo, y en tantos años seguidos como lugares, cada uno una vez. Con los trece, el orden es el que dicen las NOTAS */
for (let n = 1; n <= 40; n++) {
  const p = MTT.rueda(n), o = []; p.forEach((q, k) => { o[q] = k; });
  if (p.length !== n || !same(p, [...Array(n).keys()])) { fail('la rueda de los turnos no pasa una vez por cada lugar, con', n); continue; }
  const mcd = (a, b) => b ? mcd(b, a % b) : a, sePuede = [...Array(n).keys()].some(s => s > 1 && s < n - 1 && mcd(s, n) === 1);      /* con 2, 3, 4 o 6 lugares no hay salto que pase por todos sin ir de vecino en vecino */
  if (sePuede && o.some((k, i) => { const d = Math.abs(k - o[(i + 1) % n]); return Math.min(d, n - d) < 2; })) fail('en la rueda de los turnos hay dos lugares vecinos seguidos, con', n);
  for (const a of [-3400.5, -7.5, -.5, .5, 1491.5, 1492.5, 2026.5]) {
    const t = p.map((_, k) => MTT.turno(k, a, n));
    if (!same(t, [...Array(n).keys()]) || t.some((x, k) => MTT.turno(k, a + 1, n) !== (x + n - 1) % n || MTT.turno(k, a + n, n) !== x)) fail('los turnos no avanzan un lugar cada año, con', n, 'lugares, en', a);
  }
}
{ const ids = DEFECTO, p = MTT.rueda(ids.length); if (j(ids.slice().sort((x, y) => p[ids.indexOf(x)] - p[ids.indexOf(y)])) !== j(['mex', 'ita', 'ind', 'sah', 'egi', 'jap', 'fra', 'ira', 'and', 'ana', 'chi', 'esp', 'mes'])) fail('la rueda de los turnos no lleva el orden que dicen las NOTAS'); }
{ const x = (id, op) => Object.assign({ id, o: 0, im: 0, zm: 100, i1: 0, z0: 100, fi: 0, fz: 100 }, op), e = (id, op) => x(id, Object.assign({ tipo: 'e' }, op)), r = en => x('rey', { tipo: 'r', lugar: 'esp', en }), l = (id, E, R = []) => ({ id, E, R });
  const V = [l('mex', [e('a', { c: 'I' })]), l('esp', [e('b', { c: 'I' })], [r('esp')]), l('fra', [e('d'), e('f', { v: 1 })]), l('ita', [e('g', { v: -1 })]), l('ana', [e('h', { m: 'd' })]), l('egi', [e('k')], [r('egi')])], en = (a, ...v) => j(MTT.elige(V, a, ...v).map(y => (y.r || y.e).id)), q = (...v) => en(50, ...v);
  /* con seis lugares la rueda va de cinco en cinco: mex, egi, ana, ita, fra, esp. En el año 50 empieza por ana, y cada año, por el
     siguiente. De ellos, ita no tiene a quién nombrar (su estado se llama como él) ni egi (su rey es de esp); y mex, que solo tiene
     el imperio del rey de esp, no sale nunca, le toque antes o después que a él */
  if (q(9) !== j(['rey', 'f', 'h']) || q(1) !== j(['h']) || q(9, [], ['I', 'd']) !== j(['rey', 'f']) || q(9, ['esp']) !== j(['a', 'f', 'h']) || q(1, [], [], ['fra']) !== j(['f']) || q(2, [], [], ['fra']) !== j(['f', 'h'])) fail('no se nombra a quien se debe: una vez cada imperio, salvo que reine alguien; en su casa; y el estado que se prefiere:', q(9), q(1), q(9, [], ['I', 'd']), q(9, ['esp']), q(2, [], [], ['fra']));
  if (j([50, 51, 52, 53, 54, 55, 56].map(a => en(a, 1))) !== j([['h'], ['f'], ['f'], ['rey'], ['h'], ['h'], ['h']].map(j)) || en(54, 9) !== j(['rey', 'f', 'h']) || en(50.5, 1) !== en(50, 1)) fail('los lugares inventados no se turnan como deben:', [50, 51, 52, 53, 54, 55, 56].map(a => en(a, 1)).join(' '), en(54, 9)); }
for (const V of [LSP, LS]) for (let a = num(EJE.min) + .5; a <= HOY + .5; a += 7) {
  let antes = []; const sin = a % 2 > 1 ? ['chi', 'esp'] : [];
  for (let n = 1; n <= V.length; n++) {
    const v = MTT.elige(V, a, n, sin), ids = v.map(x => x.l), pos = ids.map(i => V.findIndex(l => l.id === i));
    if (v.length > n || ids.some(i => sin.includes(i)) || pos.some((p, i) => i && p <= pos[i - 1]) || antes.some(i => !ids.includes(i)) || v.some(x => !MTT.firme(x.r || x.e, a) || !MTT.toca(x.r || x.e, a, a) || x.r && x.r.en !== x.r.lugar || !x.r && x.e.v === -1)) { fail('no se nombra a quien toca en', libro(a), n, j(ids)); n = 99; a = 1e9; }
    /* un estado que está en varios lugares se nombra una vez, y ninguna si ya se ha dicho, salvo que reine alguien */
    const ya = ['roma', 'otoman', 'sasanidas'], w = MTT.elige(V, a, n, sin, ya);
    if (v.some(x => !x.r && v.some(y => y !== x && y.e && MTT.mismo(y.e) === MTT.mismo(x.e))) || w.some(x => !x.r && ya.includes(MTT.mismo(x.e)))) { fail('se nombra dos veces lo mismo en', libro(a), n, j(ids)); n = 99; a = 1e9; }
    antes = ids;
  }
}
/* y con los de verdad, año a año: si al lugar al que le toca se le puede nombrar, se le nombra aunque solo quepa uno */
for (const V of [LSP, LS]) for (let a = num(EJE.min) + .5; a <= HOY + .5; a++) {
  const k = V.findIndex((_, i) => !MTT.turno(i, a, V.length)), id = V[k].id, uno = MTT.elige(V, a, 1);
  if (MTT.elige(V, a, V.length).some(x => x.l === id) && (uno.length !== 1 || uno[0].l !== id)) { fail('en', libro(a), 'le toca a', id, 'y no se le nombra el primero, con', V.length, 'lugares'); break; }
}
/* Lo que la frase calla (MTT.callados): los lugares donde hay algo ese año, firme o no, y que no están entre los dichos. Con cinco
   lugares inventados: uno con un estado, uno sin nada, uno con un estado que aún no es firme, uno con solo un reinado, que acaba
   en el año 50, y uno con un estado que empieza ese año (medio año antes aún no está: se mira un instante, no un tramo). Y con
   los de verdad: en 1492, con seis nombres, callan siete; en el 3000 a. C. calla Egipto, cuyo principio no es firme todavía; y
   año a año, nombrados y callados suman los lugares que tienen algo, contados aquí de otra manera */
{ const o = (id, im, zm, op) => Object.assign({ id, o: 0, im, zm, i1: im, z0: zm, fi: im, fz: zm }, op), l = (id, E, R = []) => ({ id, E, R });
  const V = [l('a', [o('e1', 0, 100)]), l('b', []), l('c', [o('e2', 0, 100, { fi: 60, fz: 70 })]), l('d', [], [o('r1', 40, 50)]), l('e', [o('e3', 50, 100)])], c = (a, d) => j(MTT.callados(V, a, d));
  if (c(45, []) !== j(['a', 'c', 'd']) || c(49.5, []) !== j(['a', 'c', 'd']) || c(45, ['a']) !== j(['c', 'd']) || c(45, ['b', 'e']) !== j(['a', 'c', 'd']) || c(45, ['a', 'c', 'd']) !== j([]) || c(50, []) !== j(['a', 'c', 'e']) || c(100, []) !== j([])) fail('lo que la frase calla no son los lugares con algo que no se han dicho:', c(45, []), c(45, ['a']), c(50, []), c(100, []));
  const hay = (V, a) => V.filter(l => l.E.concat(l.R).some(x => x.im <= a && a < x.zm)).map(l => l.id), de = (V, a, n) => MTT.elige(V, a, n).map(x => x.l);
  if (de(LSP, 1492.5, 6).length !== 6 || MTT.callados(LSP, 1492.5, de(LSP, 1492.5, 6)).length !== 7 || j(MTT.callados(LSP, -2999.5, de(LSP, -2999.5, 6))) !== j(['egi'])) fail('en 1492, con seis nombres, la frase debe callar siete lugares, y en el 3000 a. C., Egipto:', j(MTT.callados(LSP, 1492.5, de(LSP, 1492.5, 6))), j(MTT.callados(LSP, -2999.5, de(LSP, -2999.5, 6))));
  for (const V of [LSP, LS]) for (let a = num(EJE.min) + .5; a <= HOY + .5; a++) for (const n of [0, 1, 2, 6, V.length]) { const v = de(V, a, n), k = MTT.callados(V, a, v); if (k.some(id => v.includes(id)) || j([...v, ...k].sort()) !== j(hay(V, a).sort())) { fail('en', libro(a), 'los lugares nombrados y los callados no suman los que tienen algo, con', n, 'nombres'); a = 1e9; break; } } }
/* Las bandas que se reparten una fila: cuánto mide cada una (MTT.alto) y en qué franja responde al dedo (MTT.raya). En un barrido
   de medidas, de menos de un píxel a una tableta, y de una a seis bandas: una banda mide siempre algo, nunca más que su parte, y
   el hueco es de 1 px donde cabe; la franja de la última acaba donde acaban las bandas, ninguna franja empieza por debajo de su
   banda ni mide menos que lo que les toca (7 px, o lo que quepa entre las bandas y el hueco del rótulo), no se salen de su fila
   y, donde las bandas ya miden eso, la franja es la banda */
for (const hs of [.6, 2, 3.8, 4, 4.8, 9.7, 11.5, 21.5, 37, 60]) for (const ht of [10, 12.5, 16.5, 25]) for (let n = 1; n <= 6; n++) {
  const yb = 100, min = 7, e = 1e-9, parte = hs / n, h = MTT.alto(hs, n), r = [...Array(n + 1).keys()].map(k => MTT.raya(k, n, yb, hs, ht, min)), toca = Math.min(min, (hs + ht - 2) / n);
  if (!(h > 0) || h > parte + e || (n === 1 ? h !== hs : h < parte * .75 - e || parte >= 4 && Math.abs(parte - h - 1) > e)) fail('una banda que comparte fila no mide lo que debe: con', hs, 'px entre', n, 'mide', h);
  if (Math.abs(r[n] - yb - hs) > e || r.some((y, k) => k && y - r[k - 1] < toca - e) || r[0] < yb - (ht - 2) - e || r.some((y, k) => y > yb + k * parte + e) || parte >= min && r.some((y, k) => Math.abs(y - yb - k * parte) > e)) fail('las franjas en que responden al dedo las bandas de una fila no son las que deben: con', hs, 'px entre', n, 'y', ht, 'de rótulo,', j(r));
}
for (const l of LS) for (const x of l.E.concat(l.R)) for (const e of ['i', 'z']) if (x[e]) for (const r of x[e].L) { const m = num(r.a) + (l.id === 'chi' && x.tipo === 'r' ? 0 : .5), d = e === 'i' ? -1 : 1; if (MTT.firme(x, m + d * 1.01)) { fail(x.id, 'se da por firme un año en el que una de sus fuentes no lo da'); break; } }
/* los imperios que están en varios lugares a la vez, contados estado a estado; como en una frase, solo donde todas sus fuentes lo
   dan por presente: desde la lectura más tardía de su principio hasta la más temprana de su final. Y si en un lugar se relevan dos
   bandas del mismo imperio, desde que es segura la primera hasta que deja de serlo la segunda: en medio se duda del nombre, no de
   que el imperio esté */
const seguro = (e, a) => (!e.i || num(e.i.b) + .5 <= a) && (!e.z || a <= num(e.z.a) + .5);
const deUnaAOtra = (l, c, a) => l.E.some(x => x.c === c && x.hz && l.E.some(y => y.c === c && y.hi === x.hz && (!x.i || num(x.i.b) + .5 <= a) && (!y.z || a <= num(y.z.a) + .5)));
for (const V of [LSP, LS]) for (let a = num(EJE.min) + .5; a <= HOY; a += 11) { const v = Object.keys(IMPERIOS).map(c => ({ c, en: V.filter(l => l.E.some(e => e.c === c && MTT.toca(e, a, a) && seguro(e, a)) || deUnaAOtra(l, c, a)).map(l => l.id) })).filter(x => x.en.length > 1), w = MTT.imperios(V, a); if (!same(v.map(j), w.map(x => j({ c: x.c, en: x.en }))) || w.some((x, i) => i && x.en.length > w[i - 1].en.length)) { fail('no están los imperios que tocan en', libro(a), j(w)); break; } }
/* la página del museo Met: la del periodo de ese año o, si el lugar no la tiene, la más cercana; la de otro lugar, o una concreta */
for (const [c, l, y, p] of [['met', 'esp', 1492, '08/eusi'], ['met', 'esp', 1600, '08/eusi'], ['met', 'esp', 1601, '09/eusi'], ['met', 'esp', 1850, '09/eusi'], ['met', 'fra', -52, '04/euw'], ['met', 'egi', -2000, '02/afe'], ['met', 'egi', -1999, '03/afe'], ['met.egi', 'mes', 1250, '07/afe'], ['met.07cam', 'mex', 1417, '07/cam'], ['met', 'jap', 1989, '11/eaj']]) if (MTT.pagina(LUGARES, c, l, y) !== `https://www.metmuseum.org/toah/ht/${p}.html`) fail('la página del Met de', c, l, y, 'no es', p);
if (!peta(MTT.monta, { LUGARES, HITOS: {}, ESTADOS, REINADOS }, HOY) || !peta(MTT.conTiempo, HITOS, [{ id: 'nada', a: 1, b: 1 }], EN_TIEMPO) || !peta(MTT.conTiempo, { america: [] }, DE_TIEMPO, EN_TIEMPO)) fail('un suceso que falta o que está dos veces debería ser un error');

/* ---------- 2. las fechas, contra sus fuentes ---------- */
/* cada lectura de los datos está en la tabla tecleada aparte, bajo la misma fuente (del Met, bajo la misma página, que es la que
   enlaza la ficha), y la tabla no dice nada más */
const escrita = l => (l.ca ? '~' : '') + l.a + (l.a === l.b ? '' : '/' + l.b), DATOS = new Set(), TABLA = new Set(), usadas = new Set();
const apunta = (l, c, en, s) => { usadas.add(FUENTES[c] ? c : 'met'); if (!FUENTES[c] && !/^met(\.\w+)?$/.test(c)) fail('la fuente', c, 'no está en FUENTES'); DATOS.add((FUENTES[c] ? c : 'met ' + MTT.pagina(LUGARES, c, en, l.p || l.a).match(/ht\/(.+)\.html/)[1]) + ' · ' + s); };
for (const [id, [en, s]] of Object.entries(HITOS)) for (const l of MTT.lee(s)) for (const c of l.de) apunta(l, c, en.split(' ')[0], id + ' ' + escrita(l));
for (const [k, v] of Object.entries(REINADOS)) for (const [id, s] of v) { const { i, z } = MTT.leeReino(s); for (const l of i) for (const c of l.de) apunta(l, c, k, id + ' ' + escrita(l) + '..'); for (const l of z) for (const c of l.de) apunta(l, c, k, id + ' ..' + escrita(l)); }
for (const [k, s] of Object.entries(LECTURAS)) for (const t of s.split(',')) {
  const m = /^(\S+) (\S+)$/.exec(t.trim()), r = m ? m[2].split('..') : []; if (!m || r.length > 2) { fail('mientras-lecturas.js: no se entiende', k, t); continue; }
  for (const x of r.length === 1 ? [r[0]] : [r[0] && r[0] + '..', r[1] && '..' + r[1]]) if (x) { const y = k + ' · ' + m[1] + ' ' + x; if (TABLA.has(y)) fail('mientras-lecturas.js dice dos veces', y); TABLA.add(y); }
}
{ const falta = [...DATOS].filter(x => !TABLA.has(x)), sobra = [...TABLA].filter(x => !DATOS.has(x)); if (falta.length) fail('en los datos y no en la tabla de lecturas:', falta.length, falta.slice(0, 80).join(' | ')); if (sobra.length) fail('en la tabla de lecturas y no en los datos:', sobra.join(' | ')); }
for (const c of Object.keys(FUENTES)) if (!usadas.has(c)) fail('nadie usa la fuente', c);
{ const u = Object.values(FUENTES).map(f => f[1]); if (new Set(u).size !== u.length || u.some(x => !/^https?:\/\/[a-z0-9.-]+\/\S*$/i.test(x) || /["<>]/.test(x))) fail('hay una página repetida o mal escrita en FUENTES'); }

/* ---------- 3. que cuadre ---------- */
/* los lugares, con sus datos completos; y los de partida, que son de ellos y van en su orden, de oeste a este */
if (!same(Object.keys(ESTADOS), LUGARES.map(l => l.id)) || !same(Object.keys(REINADOS), LUGARES.map(l => l.id)) || new Set(LUGARES.map(l => l.id)).size !== LUGARES.length || LUGARES.some(l => !/^[a-z]{3}$/.test(l.id))) fail('los estados o los reinados no son los de los lugares, o un lugar está dos veces o no se llama con tres letras');
if (new Set(DEFECTO).size !== DEFECTO.length || j(PARTIDA.map(l => l.id)) !== j(DEFECTO) || DEFECTO.length < MTT.MIN_LUGARES) fail('los lugares de partida no son lugares de la reserva, o no van en su orden');
{ const e = LS.flatMap(l => l.E.map(x => x.id)), r = LS.flatMap(l => propios(l).map(x => x.id)); for (const v of [e, r]) if (new Set(v).size !== v.length) fail('hay un id repetido:', v.filter((x, i) => v.indexOf(x) !== i).join(', ')); }
/* cada suceso abre o cierra algo, o se ofrece; está en los lugares cuyos estados abre o cierra, y los de «Hace cuánto» son los de allí */
const abren = Object.create(null); for (const l of LS) for (const e of l.E) for (const h of [e.hi, e.hz]) if (h) (abren[h] = abren[h] || new Set()).add(l.id);
for (const h of Object.values(H)) {
  if (!abren[h.id] && !h.p) fail('el suceso', h.id, 'no abre ni cierra nada, y tampoco se ofrece'); if (h.p !== 0 && ![1, 2, 3].includes(h.p)) fail('la preferencia de', h.id, 'no es 1, 2 o 3');
  if (new Set(h.en).size !== h.en.length || h.en.some(i => !lugar(i)) || [...abren[h.id] || []].some(i => !h.en.includes(i))) fail('el suceso', h.id, 'no está en los lugares que le tocan:', h.en.join(' '), 'frente a', [...abren[h.id] || []].join(' '));
}
if (!same(Object.keys(EN_TIEMPO), sucesos('es').map(s => s.id))) fail('EN_TIEMPO no tiene los mismos sucesos que la historia escrita de «Hace cuánto»');
for (const l of LS) for (const x of l.E.concat(l.R)) if (x.z && (x.i && (x.i.a > x.z.a || x.i.b > x.z.b) || x.zm < x.im)) fail(x.id, 'acaba antes de empezar');
/* los años sin ningún estado: solo estos, entre lo último que dice una fuente del que acaba y lo primero del que empieza */
const HUECOS_E = { mex: [[800, 856]], ana: [[-1166, -800]], mes: [[-2150, -2112], [-1153, -911]], ind: [[300, 318], [550, 606], [647, 700]] };
for (const l of LS) { const v = MTT.huecos({ R: l.E }, l.E.reduce((m, e) => Math.min(m, e.zm), 1e9), HOY + 1).map(p => p.map(libro)); if (j(v) !== j(HUECOS_E[l.id] || [])) fail('los años sin estado de', l.id, 'son', j(v)); }
/* y sin reinado, entre 1400 y 1800, solo estos: nadie reinaba, había guerra por el trono o no hemos encontrado quién lo diga */
const HUECOS_R = { and: [[1400, 1438]], sah: [[1400, 1464], [1591, 1712], [1755, 1770], [1787, 1790]], esp: [[1400, 1406]], ita: [[1415, 1417]], ana: [[1403, 1413]], egi: [[1496, 1501]], mes: [[1410, 1469], [1490, 1508]], ira: [[1490, 1501], [1747, 1750], [1794, 1796]], ind: [[1412, 1414]], jap: [[1425, 1429], [1443, 1449], [1565, 1568], [1598, 1603]] };
for (const l of LS) { const v = MTT.huecos(l, 1400.5, 1800.5).map(p => p.map(libro)); if (j(v) !== j(HUECOS_R[l.id] || [])) fail('los años sin reinado de', l.id, 'entre 1400 y 1800 son', j(v)); }
/* dos reinados a la vez en un lugar, solo si allí mandaban dos a la vez */
const A_LA_VEZ = ['tutmosis3+hatshepsut', 'shahruj+qara-yusuf', 'shahruj+iskandar', 'shahruj+jahan-shah'], juntos = [];
for (const l of LS) for (const x of propios(l)) for (const y of propios(l)) if (x !== y && x.im <= y.im && y.im < x.zm && y.im < y.zm) juntos.push(x.id + '+' + y.id);
if (!same(juntos, A_LA_VEZ)) fail('reinan a la vez en un mismo lugar', juntos.join(', '));
for (const l of LS) for (const r of l.R) if (!l.E.some(e => e.im < r.zm && e.zm > r.im)) fail('el reinado', r.id, 'cae en', l.id, 'donde no hay ningún estado');
/* donde se cuentan los reinados no falta ninguno: entre qué años, los que hubo y los años sin nadie. Contado aparte: del papa
   206 al 255; del sultán 5 al 36, y tres que reinaron dos veces; diecisiete eras Ming y diez Qing. Los que duraron días también
   están (Pío III, Taichang, Cuitláhuac) */
const COMPLETOS = { mex: [[1372, 1521, 11]], and: [[1438, 1533, 4]], esp: [[1406, 1868, 20], [1406, HOY, 25]], fra: [[1380, 1792, 15], [1799, 1870, 5], [1380, 1870, 15 + 5]], ita: [[1417, 1878, 255 - 206 + 1], [1521, 1821, 35]], ana: [[1413, 1922, 36 - 5 + 1 + 3], [1521, 1821, 22]],
  ira: [[1501, 1722, 9]], ind: [[1414, 1553, 11]], chi: [[1368, 1911, 17 + 10], [1521, 1821, 13]], jap: [[1368, 1573, 14], [1603, 1868, 15]] };
const HASTA = { mex: 1521, and: 1533, ita: 1878, ira: 1722, ind: 1553, jap: 1868 };                      /* las demás llegan a hoy, o al último que reinó */
const SIN_NADIE = { esp: [[1868, 1870], [1931, 1975]], fra: [[1848, 1852]], jap: [[1425, 1429], [1443, 1449], [1565, 1568], [1598, 1603]] };
if (!same(LUGARES.filter(l => l.todos).map(l => l.id), Object.keys(COMPLETOS))) fail('no son los lugares donde se cuentan los reinados');
for (const [id, v] of Object.entries(COMPLETOS)) {
  const l = lugar(id), a0 = v[0][0], fin = l.todos[0][1] || HOY; if (l.todos[0][1] !== HASTA[id]) fail('la lista completa de', id, 'debería acabar en', HASTA[id] || 'hoy'); if (l.todos.length !== 1 || l.todos[0][0] !== a0) fail('la lista completa de', id, 'debería empezar en', a0);
  for (const [a, b, n] of v) if (MTT.cuantos(l, num(a) + .5, num(b) + .5) !== n) fail('entre', a, 'y', b, 'reinaron en', id, n + ', y salen', MTT.cuantos(l, num(a) + .5, num(b) + .5));
  if (MTT.cuantos(l, num(a0) - .5, num(a0) + 9.5) || l.todos[0][1] && MTT.cuantos(l, fin - 9.5, fin + 1.5)) fail('se cuentan reinados de', id, 'fuera de los años en que la lista está completa');
  const h = MTT.huecos({ R: propios(l) }, a0 + .5, Math.min(fin, Math.max(...propios(l).filter(r => !r.g).map(r => r.zm))) + .5).map(p => p.map(libro)).filter(p => p[1] - p[0] > 1); if (j(h) !== j(SIN_NADIE[id] || [])) fail('los años sin nadie en', id, 'son', j(h));
}
/* cuánto duró un reinado: de año a año y, las eras chinas, por años enteros. La de Kangxi, 61, la más larga; la de Qianlong, 60 */
for (const [l, id, n] of [['chi', 'kangxi', 61], ['chi', 'qianlong', 60], ['chi', 'taichang', 1], ['esp', 'felipe2', 42], ['fra', 'luis14', 72], ['ita', 'leon11', 0]]) if (j(MTT.dura(rey(lugar(l), id))) !== j([n, n])) fail('el reinado', id, 'no duró', n, 'sino', j(MTT.dura(rey(lugar(l), id))));
if (MTT.cuantos(lugar('egi'), 1500.5, 1510.5) || MTT.cuantos(lugar('mex'), 1600.5, 1700.5)) fail('se cuentan reinados de un lugar sin la lista completa, o los de quien reina en otro');
/* el suceso que abre o cierra un reinado y el reinado dicen lo mismo, o al menos sus dudas se tocan. i, empieza; z, acaba */
const PAREJAS = `augusto-emperador i augusto, roma-en-egipto z cleopatra7, sargon-de-acad i sargon, persepolis-cae z dario3, harsha i harshavardhana, harsha-muere z harshavardhana, piramide i zoser, mamelucos i aybak, saladino-en-egipto i saladino,
  osman i osman1, ankara z bayaceto1, constantinopla-cae i nada, songhai-empieza i sonni-ali, tondibi z askia-ishaq2, segu-empieza i biton, ismail i ismail1, safavidas-caen z husein, nader i nader, zand-acaban z lotf-ali, kayar-acaban z ahmad-kayar,
  otomanos-en-el-cairo z qansuh, mehmet-ali i mehmet-ali, panipat i babur, panipat z ibrahim-lodi, corona-britanica z bahadur2, incas-se-expanden i pachacutec, cuzco-cae z huascar-y-atahualpa, tenochtitlan-cae z cuauhtemoc, triple-alianza i itzcoatl,
  carlos-en-espana i carlos1, borbones-en-espana i felipe5, gloriosa z isabel2, restauracion-espanola i alfonso12, segunda-republica z alfonso13, muere-franco i juan-carlos1, borbones-en-francia i enrique4-francia, borbones-en-francia z enrique3,
  republica-francesa z luis16, republica-francesa i convencion, cae-napoleon z napoleon, cae-napoleon i luis18, luis-felipe i luis-felipe, luis-felipe z carlos10, febrero-1848 z luis-felipe, segundo-imperio i napoleon3, tercera-republica z napoleon3,
  sultanato-abolido z mehmed6, china-se-unifica i qin-shi-huang, ming i hongwu, pekin-cae z chongzhen, pekin-cae i shunzhi, republica-de-china z puyi, muromachi-acaba z yoshiaki, muromachi-acaba i nobunaga, edo i ieyasu, meiji z yoshinobu`;
const FUERA = ['dario3', 'aybak', 'osman1', 'nada'];                          /* reinados que no están entre los conocidos que se dibujan */
for (const t of PAREJAS.split(',')) { const [h, e, r] = t.trim().split(' '); if (FUERA.includes(r)) continue; const x = H[h], y = LS.flatMap(propios).find(q => q.id === r); if (!x || !y) { fail('no está la pareja', t); continue; } if (x.x.a > y[e].b || x.x.b < y[e].a) fail('no cuadran', h, j([x.x.a, x.x.b]), 'y', r, j([y[e].a, y[e].b])); }
/* el color dice que es el mismo imperio, y solo lo llevan los que tienen banda en tres lugares o más: al revés, lo que se llama
   igual en tres lugares lleva color */
const nombres = Object.create(null), ES = loadTexts(path.join(here, 'mientras-textos.es.js')); for (const l of LS) for (const e of l.E) { const n = MTT.nombre(ES, e).f; (nombres[n] = nombres[n] || []).push(e); }
const BANDAS = Object.fromEntries(Object.keys(IMPERIOS).map(c => [c, LS.filter(l => l.E.some(e => e.c === c)).map(l => l.id)]));
for (const [c, en] of Object.entries(BANDAS)) if (en.length < 3) fail('el imperio', c, 'lleva color y solo tiene banda en', en.join(', '));
for (const [n, v] of Object.entries(nombres)) { const c = [...new Set(v.map(e => e.c))]; if (c.length > 1) fail('«' + n + '» no lleva siempre el mismo color'); if (!c[0] && new Set(v.map(e => e.lugar)).size > 2) fail('«' + n + '» está en tres lugares y no lleva color');
  if (new Set(v.map(MTT.mismo)).size > 1 && n !== 'la Segunda República') fail('«' + n + '» es el mismo estado en dos lugares, y en los datos no lo parece'); }
for (const l of LS) for (const e of l.E) if (e.m && !LS.some(q => q !== l && q.E.some(x => x.id === e.m && MTT.nombre(ES, x).f === MTT.nombre(ES, e).f))) fail(e.id, 'dice que es', e.m + ', y no hay ningún estado así en otro lugar, o no se llama igual');
for (const l of LS) for (const e of l.E) if (e.c && !IMPERIOS[e.c]) fail(e.id, 'es de un imperio sin color:', e.c);
/* lo que se presta: los reinados de otro lugar, durante un estado de aquí */
for (const l of LUGARES) for (const [otro, id, op = {}] of l.prestado || []) if (!lugar(otro) || !ESTADOS[l.id].some(e => e[0] === id) || Object.keys(op).some(k => !['solo', 'sin'].includes(k)) || (op.solo || op.sin || []).some(r => !REINADOS[otro].some(x => x[0] === r))) fail(l.id, 'pide prestado algo que no existe:', otro, id);

/* ---------- 4. unas doscientas coincidencias, sabidas de antemano ---------- */
/* de cada año: en qué lugar, qué estado y, detrás de «/», quién reinaba. «-», no había ninguno. Tecleadas aparte, sin mirar los
   datos, para cazar un año cambiado de sitio que las fuentes por sí solas no delatarían */
const COINCIDEN = {
  '-2540': 'egi egi-antiguo/keops, mes sumerias, ira elam, ind indo, jap jomon',
  '-1250': 'egi egi-nuevo/ramses2, ana hititas, mes casitas, mex olmecas, ind vedico, chi shang, ira elam',
  '-480': 'ira aquemenidas/jerjes, mes mes-persa, egi egi-persa, ana ana-persa, ita roma-republica, esp iberos, fra hallstatt, ind ganges',
  '-331': 'ira aquemenidas/-, ita roma-republica, chi combatientes, ind ganges, esp iberos',
  '-325': 'ira ira-seleucidas/alejandro, mes mes-seleucidas/alejandro, egi ptolomeos/alejandro, ana ana-helenisticos/alejandro, ita roma-republica, chi combatientes, esp iberos, fra galos',
  '-300': 'ira ira-seleucidas/-, mes mes-seleucidas/-, egi ptolomeos/-, ana ana-helenisticos/-, ind maurya, ita roma-republica, chi combatientes, jap jomon',
  '-250': 'ita roma-republica, egi ptolomeos, ana ana-helenisticos, mes mes-seleucidas, ira ira-seleucidas, ind maurya/asoka, chi combatientes, fra galos',
  '-44': 'ita roma-republica, fra galia, esp hispania, ana ana-roma, egi ptolomeos/cleopatra7, ira partos, mes mes-partos, ind kushan, chi han, jap yayoi',
  '100': 'ita roma-imperio/trajano, esp hispania, fra galia, ana ana-roma, egi egi-roma, mes mes-partos, ira partos, ind kushan, chi han, mex teotihuacan, and moche',
  '476': 'ita odoacro, ana bizancio, esp visigodos, fra galia, egi egi-bizancio, mes mes-sasanidas, ira sasanidas, ind gupta, chi norte-y-sur, jap kofun, mex teotihuacan, sah ghana',
  '732': 'fra merovingios, esp al-andalus-califal, esp asturias, ita lombardos, ana bizancio, egi egi-califato, mes mes-califato, ira ira-califato, chi tang/xuanzong, jap nara, and wari',
  '800': 'fra carolingios, ita italia-carolingia, ita estados-pontificios, esp cordoba, esp asturias, ana bizancio, egi egi-califato, mes mes-califato/harun, ind pratihara, chi tang, jap heian, sah ghana, and tiwanaku',
  '1000': 'fra capetos, ita sacro-imperio, esp cordoba-califato, ana bizancio/basilio2, egi fatimies, mes mes-califato, ira dinastias-iranias, chi song, chi liao, jap heian, mex tula',
  '1200': 'fra capetos, esp castilla, esp aragon, esp almohades, ita sacro-imperio, ita sicilia, ana bizancio, ana rum, egi ayubies, mes mes-califato, ira corasmios, chi song, chi jin-yurchen, jap kamakura, and chimu, and cuzco',
  '1274': 'fra capetos, esp castilla, esp granada, ita ciudades-italia, egi mamelucos/baybars, mes mes-mongoles, ira ira-mongoles, ind delhi, chi song/kublai, jap kamakura, sah mali',
  '1324': 'sah mali/mansa-musa, egi mamelucos/nasir-muhammad, mex valle-de-mexico, and chimu, esp castilla, ana otomano, mes mes-mongoles, ira ira-mongoles, ind delhi, chi yuan, jap kamakura',
  '1375': 'ira ira-muzafaries/-, mes yalayeries, chi ming/hongwu, esp castilla, egi mamelucos',
  '1402': 'ira timuridas/timur, esp castilla, esp aragon, esp granada, fra valois/carlos6, ita sicilia/bonifacio9, egi mamelucos/faraj, mes yalayeries/ahmad-yalayir, ind delhi/mahmud-tughluq, chi ming/jianwen, jap muromachi/yoshimochi, mex tenochtitlan/huitzilihuitl',
  '1431': 'mex azteca/itzcoatl, fra valois/carlos7, esp castilla/juan2, ita sicilia/eugenio4, ana otomano/murad2, egi mamelucos/barsbay, ira timuridas/shahruj, ira ira-qara/iskandar, ind delhi/mubarak, chi ming/xuande, jap muromachi/yoshinori',
  '1453': 'ana otomano/mehmed2, mex azteca/moctezuma1, and inca/pachacutec, esp castilla/juan2, fra valois/carlos7, ita ciudades-italia/nicolas5, egi mamelucos/inal, ira ira-qara/jahan-shah, ind delhi/bahlul, chi ming/jingtai, jap muromachi/yoshimasa',
  '1492': 'ita sicilia, esp reyes-catolicos/isabel-y-fernando, mex azteca/ahuitzotl, and inca/tupac-yupanqui, sah songhai/sonni-ali, fra valois/carlos8, ita ciudades-italia/alejandro6, ana otomano/bayaceto2, egi mamelucos/qaitbay, mes mes-aq, ind delhi/sikandar, ind vijayanagar, chi ming/hongzhi, jap muromachi/yoshitane',
  '1506': 'esp reyes-catolicos/juana, ita estados-pontificios/julio2',
  '1519': 'mex azteca/moctezuma2, and inca/huayna-capac, esp austrias/carlos1, fra valois/francisco1, ita estados-pontificios/leon10, ana otomano/selim1, egi egi-otomano/selim1, mes mes-safavidas/ismail1, ira safavidas/ismail1, ind delhi/ibrahim-lodi, chi ming/zhengde, sah songhai/askia-mohamed, ita italia-espanola',
  '1571': 'esp austrias/felipe2, mex nueva-espana/felipe2, and peru-virreinato/felipe2, fra valois/carlos9, ita italia-espanola/pio5, ana otomano/selim2, egi egi-otomano/selim2, mes mes-otomano/selim2, ira safavidas/tahmasp1, ind mogol/akbar, chi ming/longqing, jap muromachi/yoshiaki, sah songhai/askia-daud',
  '1601': 'esp austrias/felipe3, fra borbones-francia/enrique4-francia, ita ciudades-italia/clemente8, ana otomano/mehmed3, mes mes-otomano/mehmed3, ira safavidas/abas1, ind mogol/akbar, chi ming/wanli, jap momoyama, sah pachas',
  '1631': 'ind mogol/shah-jahan, esp austrias/felipe4, fra borbones-francia/luis13, ita estados-pontificios/urbano8, ana otomano/murad4, mes mes-safavidas2/safi1, ira safavidas/safi1, chi ming/chongzhen, jap edo/iemitsu',
  '1656': 'esp austrias/felipe4, fra borbones-francia/luis14, ita italia-espanola/alejandro7, ana otomano/mehmed4, ira safavidas/abas2, ind mogol/shah-jahan, chi qing/shunzhi, jap edo/ietsuna',
  '1683': 'ana otomano/mehmed4, esp austrias/carlos2, fra borbones-francia/luis14, ita ciudades-italia/inocencio11, mes mes-otomano2/mehmed4, ira safavidas/soleiman1, ind mogol/aurangzeb, chi qing/kangxi, jap edo/tsunayoshi, mex nueva-espana/carlos2',
  '1750': 'esp borbones-espana/fernando6, fra borbones-francia/luis15, ita estados-pontificios/benedicto14, ana otomano/mahmud1, ira afsaries-y-zand/karim-jan, ind mogol/ahmad-shah, chi qing/qianlong, jap edo/ieshige, sah segu/biton',
  '1776': 'esp borbones-espana/carlos3, and peru-virreinato/carlos3, fra borbones-francia/luis16, ita ciudades-italia/pio6, ita napoles, ana otomano/abdulhamid1, egi egi-otomano/abdulhamid1, ira afsaries-y-zand/karim-jan, ind compania/shah-alam2, chi qing/qianlong, jap edo/ieharu, sah segu/ngolo',
  '1789': 'fra borbones-francia/luis16, esp borbones-espana/carlos4, ita estados-pontificios/pio6, ana otomano/selim3, ira afsaries-y-zand/lotf-ali, ind mogol/shah-alam2, chi qing/qianlong, jap edo/ienari, mex nueva-espana/carlos4',
  '1810': 'fra revolucion-y-napoleon/napoleon, esp borbones-espana/jose1, mex nueva-espana/-, and peru-virreinato/-, ita italia-napoleon/pio7, ana otomano/mahmud2, egi dinastia-de-mehmet-ali/mehmet-ali, ira kayar/fath-ali, ind compania/akbar2, chi qing/jiaqing, jap edo/ienari, sah segu/da-monzon',
  '1848': 'ita restauracion-italia/pio9, ita napoles, esp borbones-espana/isabel2, ana otomano/abdulmecid1, ira kayar/nasereddin, ind mogol/bahadur2, chi qing/daoguang, jap edo/ieyoshi, fra republica2, mex mexico, and peru',
  '1869': 'egi dinastia-de-mehmet-ali, esp sexenio, fra imperio2/napoleon3, ita reino-de-italia/pio9, ita estados-pontificios, ana otomano/abdulaziz, ira kayar/nasereddin, ind raj, chi qing/tongzhi, jap meiji, sah tukulor',
  '1900': 'esp restauracion-espana/alfonso13, fra republica3, ita reino-de-italia, ana otomano/abdulhamid2, egi egi-britanico, mes mes-otomano2/abdulhamid2, ira kayar/mozafareddin, ind raj, chi qing/guangxu, jap meiji, sah mali-frances',
  '1914': 'esp restauracion-espana/alfonso13, fra republica3, ana otomano/mehmed5, egi egi-britanico, mes mes-otomano2/mehmed5, ira kayar/ahmad-kayar, ind raj, chi republica-china, jap taisho, sah mali-frances',
  '1937': 'esp republica-espana, fra republica3, ita reino-de-italia, ana turquia, egi dinastia-de-mehmet-ali, mes irak, ira pahlavi, ind raj, chi republica-china, jap showa',
  '1969': 'esp franquismo, fra republica5, ita italia, ana turquia, egi egipto, mes irak, ira pahlavi, ind india, chi china-popular, jap showa, sah mali-republica, mex mexico, and peru',
  '2000': 'esp democracia/juan-carlos1, fra republica5, ira republica-islamica, chi china-popular, jap heisei', '2025': 'esp democracia/felipe6, jap reiwa, fra republica5',
};
let coinciden = 0;
for (const [y, s] of Object.entries(COINCIDEN)) for (const t of s.split(',')) {
  const [, l, e, r] = /^(\w+) ([\w-]+?)(?:\/([\w-]+))?$/.exec(t.trim()) || [], q = l && lugar(l) && MTT.quien(lugar(l), num(+y) + .5, num(+y) + .5); coinciden++;
  if (!q || !q.E.some(x => x.id === e) || r && (r === '-' ? q.R.length : !q.R.some(x => x.id === r))) fail('en', y + ', en', l, 'debería estar', e, r || '', 'y está', q ? q.E.concat(q.R).map(x => x.id).join(', ') : 'nada');
}

/* Lo que una frase ya no dice, desde que se cotejó a qué se refiere cada fecha: a Tamerlán en Irán antes de que entre (1380); a
   los partos como dueños de Irán en 240 a. C., cuando solo tenían el norte; a la dinastía Xia, que su fuente no da por confirmada;
   ni a un imperio en un lugar durante la duda de su llegada (los mongoles en China en 1279: una fuente los cuenta desde 1280) */
{ const nombra = y => MTT.elige(LSP, num(y) + .5, LSP.length).map(x => (x.r || x.e).id), imp = (y, c) => (MTT.imperios(LSP, num(y) + .5).find(x => x.c === c) || { en: [] }).en;
  if (nombra(1375).some(i => i === 'timur' || i === 'timuridas') || !nombra(1395).includes('timur')) fail('Tamerlán sale en Irán antes de entrar, o no sale después');
  if (nombra(-240).includes('partos') || !nombra(-100).includes('partos')) fail('los partos salen en Irán antes de que todas sus fuentes los pongan allí, o no salen después');
  if (nombra(-1800).includes('xia') || !lugar('chi').E.find(e => e.id === 'xia').d || !nombra(-1300).includes('shang')) fail('una frase nombra a la dinastía Xia, o calla a la Shang');
  if (imp(1279, 'mongol').includes('chi') || !imp(1281, 'mongol').includes('chi')) fail('los mongoles salen en China durante la duda de su llegada, o no salen después');
  /* y lo que sigue diciendo: entre el Egipto romano y el bizantino (330 o 395, según la fuente) lo que se duda es el nombre, y Roma está */
  if (imp(-100, 'roma').includes('esp') || !imp(-10, 'roma').includes('esp') || !imp(350, 'roma').includes('egi') || !imp(300, 'roma').includes('egi') || !imp(400, 'roma').includes('egi')) fail('Roma sale en España mientras la conquista, o no sale en Egipto entre el Egipto romano y el bizantino');
}
/* En el rótulo del corte cada gobernante va con su estado y solo con el suyo (MTT.deQuien). Lo que dicen los datos existe: de y
   durante nombran un estado de su fila, y quien es ajeno a todos no es de ninguno. Año a año: donde hay un reinado firme y varios
   estados firmes, y no es el año de un relevo, se sabe de cuál es. Y de quién es cada uno, tecleado aparte para los casos que se
   prestan a error: «-», de ninguno */
{ for (const [k, v] of Object.entries(REINADOS)) for (const [id, , op = {}] of v) {
    if (Object.keys(op).some(q => !['t', 'g', 'durante', 'de', 'ajeno'].includes(q)) || op.ajeno && op.de) fail('el reinado', id, 'lleva una opción que no existe, o es ajeno y de un estado a la vez');
    for (const q of ['de', 'durante']) if (op[q] && !ESTADOS[k].some(e => e[0] === op[q])) fail('el reinado', id, 'dice ser de un estado que no está en su fila:', op[q]);
  }
  for (const l of LS) for (let a = num(EJE.min) + .5; a <= HOY + .5; a++) { const q = MTT.quien(l, a, a), E = q.E.filter(e => MTT.firme(e, a)); if (E.length < 2 || E.some(e => e.fi === a || e.fz === a)) continue;
    for (const r of q.R) if (!r.ajeno && !r.de && !r.durante && r.fi < a && a < r.fz && !MTT.deQuien(r, l, a)) { fail('en', libro(a), 'no se sabe de qué estado de', l.id, 'es', r.id + ':', E.map(e => e.id).join(', ')); break; } }
  const DE_QUIEN = { 1492: 'ita alejandro6 estados-pontificios, esp isabel-y-fernando reyes-catolicos, sah sonni-ali songhai, ind sikandar delhi, chi hongzhi ming', 1431: 'ira shahruj timuridas, ira iskandar ira-qara, esp juan2 castilla',
    1453: 'ira jahan-shah ira-qara, and pachacutec inca, ita nicolas5 estados-pontificios', 1475: 'ira uzun-hasan ira-aq, esp isabel-y-fernando castilla', 1395: 'ira timur timuridas', 1571: 'mex felipe2 nueva-espana, egi selim2 egi-otomano, ind akbar mogol',
    1750: 'sah biton segu, ita benedicto14 estados-pontificios', 1274: 'chi kublai yuan', 1265: 'chi kublai -', 1485: 'mes yaqub mes-aq', 1505: 'ira ismail1 safavidas', 1250: 'sah sundiata mali', 1320: 'sah mansa-musa mali',
    /* ni Alejandro es un Ptolomeo o un seléucida, ni José I un Borbón, ni Sher Shah un mogol; Ciro reinaba ya bajo los medos, sin ser uno de ellos */
    '-325': 'egi alejandro -, ira alejandro -, mes alejandro -, ana alejandro -', 1810: 'esp jose1 -', 1542: 'ind sher-shah -', 1550: 'ind islam-shah -', 1555: 'ind humayun2 mogol', '-555': 'ira ciro -', '-540': 'ira ciro aquemenidas',
    /* en el año de un relevo, el que se va no es del estado que llega, ni el que llega del que se va */
    1430: 'mex itzcoatl azteca', 1520: 'mex cuauhtemoc azteca', 1521: 'mex cuauhtemoc -, mex carlos1 nueva-espana', 1872: 'esp amadeo sexenio', 1874: 'esp alfonso12 -', 1880: 'esp alfonso12 restauracion-espana',
    /* Pío IX siguió siendo papa cuando ya no había Estados Pontificios, y no era del Reino de Italia */
    1865: 'ita pio9 estados-pontificios', 1875: 'ita pio9 -',
    /* donde las fuentes no coinciden en cuándo llega o se va el estado, se dice de quién es igualmente */
    1604: 'jap ieyasu edo', 1610: 'jap hidetada edo', 1700: 'jap tsunayoshi edo', 1725: 'ira tahmasp2 safavidas', 1734: 'ira abas3 safavidas', 1740: 'ira nader afsaries-y-zand' };
  for (const [y, s] of Object.entries(DE_QUIEN)) for (const t of s.split(',')) { const [l, r, e] = t.trim().split(' '), a = num(+y) + .5, x = MTT.quien(lugar(l), a, a).R.find(k => k.id === r), d = x && MTT.deQuien(x, lugar(l), a); if (!x || (d ? d.id : '-') !== e) fail('en', y + ',', r, 'debería ser de', e, 'y es de', !x ? 'nadie: ese año no reina' : d ? d.id : '-'); }
}

/* ---------- 5. el recorrido, y las cifras que salen de los datos ---------- */
/* de cada extremo, cuántos hay con una sola fuente detrás: se dice en las notas, y solo puede bajar */
const extremos = [...Object.values(H).filter(h => !h.t).map(h => ['h', h.id, h.x])].concat(LS.flatMap(l => propios(l).flatMap(r => [['r', r.id + ' i', r.i], ...(r.z ? [['r', r.id + ' z', r.z]] : [])])));
const cuentan = q => ({ h: extremos.filter(([t, , x]) => t === 'h' && MTT.certeza(x, casa) === q).length, r: extremos.filter(([t, , x]) => t === 'r' && MTT.certeza(x, casa) === q).length });
const parada = id => RECORRIDO.find(p => p.id === id), estadoDe = (l, id) => lugar(l).E.find(e => e.id === id);
for (const p of RECORRIDO) {
  if (Object.keys(p).some(k => !['id', 'h', 'e', 'y', 'z', 'corte', 'junto'].includes(k)) || ['h', 'e', 'y'].filter(k => k in p).length !== 1 || p.h && !(H[p.h] && H[p.h].p) || p.e && !estadoDe(...p.e) || p.corte && (p.corte !== 'vida' || !p.y) || !(p.z >= EJE.zMin && p.z <= EJE.zMax)) fail('la parada', p.id, 'pide algo que no existe');
  /* con el recorrido abierto se ven los lugares de partida: lo que una parada elige está en uno de ellos */
  if (p.e && !DEFECTO.includes(p.e[0]) || p.h && H[p.h] && H[p.h].en.length && !H[p.h].en.some(i => DEFECTO.includes(i))) fail('la parada', p.id, 'elige algo de un lugar que no es de los de partida');
}
/* «El Imperio azteca, unos 93 años. En ese tiempo pasaron por Roma 12 papas» */
const AZTECA = estadoDe(...parada('azteca').e), PAPAS = MTT.cuantos(lugar('ita'), AZTECA.ic, AZTECA.zc), ANOS_AZTECA = MTT.dura(AZTECA)[0];
/* «En 1453 cae Constantinopla y acaba la guerra de los Cien Años»; «en 117, un mismo color en cinco lugares»; «en 1279, en tres» */
const enUn = (h, y) => H[h].x.a === y && H[h].x.b === y; if (!enUn('constantinopla-cae', 1453) || !enUn('cien-anos-acaba', 1453) || parada('dos').h !== 'constantinopla-cae') fail('los dos finales del recorrido no son del mismo año');
const colores = y => Object.fromEntries(MTT.imperios(LSP, num(y) + .5).map(x => [x.c, x.en])), ROMA = colores(parada('roma').y).roma || [], MONGOLES = colores(parada('mongoles').y).mongol || [];
if (j(ROMA) !== j(['esp', 'fra', 'ita', 'ana', 'egi']) || !MTT.quien(lugar('chi'), 117.5, 117.5).E.some(e => e.id === 'han')) fail('en 117 Roma no ocupa los cinco lugares que dice el recorrido, o en China no están los Han:', j(ROMA));
if (j(MONGOLES) !== j(['mes', 'ira', 'chi']) || !enUn('song-acaba', 1279) && !(H['song-acaba'].x.a === 1279)) fail('en 1279 los mongoles no ocupan los tres lugares que dice el recorrido:', j(MONGOLES));
/* «Quien nació en 1492 y vivió 80 años supo de Lutero, de la vuelta al mundo y de la caída de Tenochtitlan, y llegó a ver Lepanto» */
for (const h of ['lutero', 'elcano', 'tenochtitlan-cae', 'lepanto']) if (!(H[h].y > num(parada('vida').y) + 12 && H[h].y < num(parada('vida').y) + VIDA)) fail('quien nació en 1492 no llegó a ver', h);
/* «Los libros dicen 1438; el radiocarbono, unas décadas antes» */
{ const L = H['incas-se-expanden'].x.L, c = L.find(l => l.de.includes('c14')), m = L.find(l => l.de.includes('menil')); if (!c || !m || m.a !== 1438 || !(m.a - c.a >= 20) || c.b > m.a || parada('duda').h !== 'incas-se-expanden') fail('las dos maneras de fechar el Imperio inca no son las del recorrido'); }
/* «Entre la pirámide de Keops y la muerte de Cleopatra pasaron unos 2 500 años. Entre Cleopatra y hoy, menos: unos 2 050» */
const redondo = (x, a) => Math.round(x / a) * a, CLEO = H['roma-en-egipto'].y, HASTA_CLEO = redondo(CLEO - rey(lugar('egi'), 'keops').ic, 100), DESDE_CLEO = redondo(HOY + .5 - CLEO, 50); if (!(DESDE_CLEO < HASTA_CLEO)) fail('de Cleopatra a hoy no hay menos que de Keops a Cleopatra');

/* ---------- 6. plantilla y lógica ---------- */
const tpl = read('mientras-template.html'), app = read('mientras-app.js'), css = read('mientras-styles.css'), build = read('mientras-build.js'), sinNotas = s => s.replace(/\/\*[\s\S]*?\*\//g, ''), codigo = sinNotas(app);
const MARCAS = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'DE_TIEMPO', 'APP'];
for (const m of MARCAS.concat('CSS', 'NOTAS', 'CABECERA', 'IDIOMA')) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">') || tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe declarar el idioma y llevar el aviso de errores en sus dos ventanas');
if (MARCAS.some((m, i) => i && tpl.indexOf('{{' + m + '}}') < tpl.indexOf('{{' + MARCAS[i - 1] + '}}'))) fail('la plantilla debe cargar en este orden:', MARCAS.join(', '));
if (!/DE_TIEMPO: deTiempo,/.test(build) || !/vecinas: \['tiempo'\]/.test(build) || !/notas: 'mientras'/.test(build)) fail('mientras-build.js debe leer los sucesos de «Hace cuánto», declararla vecina y pedir las notas');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que pide la lógica: los que nombra y los que salen de una clave calculada, que van aquí uno a uno */
const CALCULADAS = { "T.ui[o.t === 'papa' ? 'papado' : 'reinado']": ['papado', 'reinado'] };
const pide = [...codigo.matchAll(/T\.ui(?:\.(\w+)|\[(?:'([^']+)'|[^\]]+)\])/g)].map(m => [m[0], m[1] || (/^T\.ui\['[^']+'\]$/.test(m[0]) ? m[2] : null)]);
for (const x of new Set(pide.filter(q => q[1] === null).map(q => q[0]))) if (!(x in CALCULADAS)) fail('mientras-app.js pide un texto con una clave calculada que esta comprobación no sigue:', x);
for (const x of Object.keys(CALCULADAS)) if (!pide.some(q => q[0] === x)) fail('mientras-app.js ya no pide textos con', x);
const uiApp = [...new Set(pide.map(q => q[1]).filter(Boolean).concat(...Object.values(CALCULADAS)))];
/* las frases las piden la lógica, las cuentas (al nombrar), mientras-partes.js (para «Hace cuánto») y las propias frases */
const fDe = s => [...sinNotas(s).matchAll(/T\.f\.(\w+)/g)].map(m => m[1]), fApp = [...new Set([app, read('mientras-mat.js'), read('mientras-partes.js'), read('mientras-textos.es.js')].flatMap(fDe))]; if (/T\.f\[/.test(codigo)) fail('mientras-app.js elige frases de una manera que esta comprobación no sigue');
for (const nombre of ['mientras-app.js', 'mientras-mat.js', 'mientras-data.js']) if (/[áéíóúñ¿¡]/i.test(sinNotas(read(nombre)).replace(/throw new Error\([^\n]*/g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en mientras-textos.<idioma>.js)');
/* fuera de los marcadores, de los scripts y de los estilos, la plantilla no lleva más letras que los nombres de las teclas (<kbd>);
   y los rótulos que no se ven (aria-label, title…) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por «#», no cuentan) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 40) fail('la comprobación ya no encuentra los ids que busca mientras-app.js:', ids.length);
  for (const id of ids) if (!tpl.includes('id="' + id + '"')) fail('mientras-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en catálogos sin prototipo («e=constructor» no es un
   suceso) y sus números, entre sus límites */
{ const usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('mientras-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/const DE = Object\.create\(null\), IX = Object\.create\(null\);/.test(app) || !/const H = Object\.create\(null\);/.test(read('mientras-mat.js'))) fail('los lugares y los sucesos deben buscarse en catálogos sin prototipo');
  for (const trozo of ['/^(-?\\d{1,4})(?:&(.*))?$/.exec(str || \'\'); if (!m || !+m[1]) return null;', 'const o = Object.create(null); o.y = +m[1];', "/^\\d{1,4}$/.test(o.z || '') ? +o.z : EJE.ini", 'S.c = MTT.num(o.y) + .5; tope();', 'if (o.e && o.e in H && H[o.e].p)', 'l in DE ? DE[l].E.concat(DE[l].R).find(x => x.id === id && x.en === l) : null'])
    if (!codigo.includes(trozo)) fail('mientras-app.js ya no valida lo que trae el enlace, o lo hace de otra manera: revisar esta comprobación:', trozo); }
/* teclado: un solo manejador, que deja al navegador sus atajos y a cada botón su espacio y su Intro */
if ((app.match(/\naddEventListener\('keydown', e => \{/g) || []).length !== 1 || !codigo.includes('if (e.ctrlKey || e.metaKey || e.altKey) return;') || !codigo.includes("if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;")) fail('mientras-app.js: el teclado debe tener un solo manejador y dejar los atajos al navegador, y el espacio y el Intro al botón que tenga el foco');
/* El toque en el visor. En una pantalla táctil el navegador manda detrás un «mousedown» y un «click» al mismo punto, y ahí está
   ya la ficha que se acaba de abrir: el visor los anula en el «touchend» y, por si llegan, el click que no cae en él se descarta.
   Y el visor, que ocupa toda la ventana, no escucha el «click»: con ese listener el navegador deja de corregir el toque que cae
   junto a un botón */
{ const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '', quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin) || !/\nstage\.addEventListener\('pointerup', finArr\); stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('mientras-app.js: el visor debe acabar el toque en «pointerup» y en «pointercancel» y, si es un dedo, apuntar la hora en «atendido»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#scene'\))\.addEventListener\('click'/.test(app)) fail('mientras-app.js: el visor no debe escuchar «click»');
  if (!/document\.fonts\.ready\.then\(\(\) => measure\(\)\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => measure\(\)\)/.test(app)) fail('mientras-app.js debe volver a medir y a pintar cuando llega una tipografía');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app) || !/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('mientras-app.js: falta anular lo que el navegador manda detrás de un toque ya atendido, o ponerlo a cero con cada toque nuevo');
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('mientras-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor'); }
/* el impulso que deja el dedo es del dibujo: se acaba donde el dibujo ya no puede moverse, y la línea no sigue sola. Y cogida,
   la línea no lo tiene */
{ const sigue = (/\nfunction seguir\(dt\) \{\n([\s\S]*?)\n\}\n/.exec(codigo) || [])[1] || '', fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(codigo) || [])[1] || '';
  if (!sigue.includes('const [p, q] = MTT.corteCasa(ppa(), L.xc, L.lo, L.hi, C0, C1);') || !sigue.includes('if (S.c < p || S.c > q) V.v = 0; else { S.c = clamp(S.c + V.v * dt, p, q); V.v = S.c > p && S.c < q ? V.v * Math.exp(-dt / ROCE) : 0; }') || (codigo.match(/V\.v \*=|V\.v = V\.v \*/g) || []).length) fail('mientras-app.js: el impulso debe acabarse donde el dibujo no puede moverse (MTT.corteCasa), y solo ahí se mueve el corte con él');
  if (!fin.includes("if (!a.lin && !calma.matches && e.type === 'pointerup' && Math.abs(v) > .25) V.v = ")) fail('mientras-app.js: la línea cogida no debe tener impulso, ni quien pide menos movimiento'); }
/* la frase de un suceso nombra primero a quien reinaba donde pasó, y siempre a alguien de otro lugar */
if (!codigo.includes("antes = MTT.deCasa(T, LS, en, a, v.map(fraS).join(' ')).slice(0, n - 1); return MTT.elige(LS, a, n, en.filter(i => !antes.includes(i)), ya, antes);")) fail('mientras-app.js: la lectura de un suceso debe empezar por quien reinaba donde pasó (MTT.deCasa) y dejar sitio a alguien de otro lugar');
/* la cola de la frase cuenta con MTT.callados los lugares que no nombran ni ella ni la frase de los imperios; y las bandas que
   comparten fila miden lo que dice MTT.alto, responden en su tramo y, con el dedo, en la franja de MTT.raya */
if (!codigo.includes("const mas = (v, i, breve) => { const n = MTT.callados(LS, a, [...v.map(x => x.l), ...imp.slice(0, i).flatMap(q => q.en)]).length; return v.length && n ? M(T.f.mas(n, !!breve)) : ''; };")) fail('mientras-app.js: lo que la frase calla debe contarse con MTT.callados, sin los lugares que ya nombra la frase de los imperios, y no decirse si no se nombra a nadie');
if (!codigo.includes('const DEDO = 14, MIN_DEDO = DEDO / 2;') || !codigo.includes('const raya = (k, n) => MTT.raya(k, n, f.yb, f.hs, L.ht, MIN_DEDO);') || !codigo.includes('h = MTT.alto(f.hs, t.n), y = f.yb + t.k * f.hs / t.n;')
  || !codigo.includes('const p = Math.max(X(t.a), L.xl), q = Math.min(X(t.b), L.xr); if (q > p) ZONAS.push(t.n > 1 ? { x0: p, x1: q, y0: y, y1: y + h, o: e, t0: raya(t.k, t.n), t1: raya(t.k + 1, t.n) } : { x0: p, x1: q, y0: y, y1: y + h, o: e });')
  || !codigo.includes('const f = dedo && z.t1 !== undefined, dx = Math.max(z.x0 - x, 0, x - z.x1), dy = Math.max((f ? z.t0 : z.y0) - y, 0, y - (f ? z.t1 : z.y1))') || !codigo.includes("const dedo = e.pointerType === 'touch', z = zona(e.clientX, e.clientY, dedo ? DEDO : 3, dedo)")) fail('mientras-app.js: las bandas que comparten fila deben medir lo que dice MTT.alto, responder en su tramo y, con el dedo, en la franja de MTT.raya');
/* de las versiones de la frase de un año, las últimas: sin verbo antes de quitar los lugares, y la cola es lo último que se quita */
if (!codigo.includes('escueta(2), solos(3), solos(2), quien(0, 1), solos(1), solos(1, true), solos(1, true, true)];') || !codigo.includes("const solos = (n, breve, sinMas) => { const v = elige(n); return T.f.vez(") || !codigo.includes("sinMas ? '' : mas(v, 0)") || !codigo.includes('const escueta = n => { const v = elige(n); return T.f.escueta(B(fAno(y)), quienes(v), ca, mas(v, 0, true)); };')) fail('mientras-app.js: la frase de un año debe probar la versión sin verbo antes de quitar los lugares, y quitar lo que calla solo en la última');
/* el aviso de entrada sale hasta que se cierra, también para quien llega por un enlace, y no con el recorrido abierto; cerrarlo se
   guarda; y de sus versiones se prueba primero la más larga */
if (!codigo.includes("let avisado = false; try { avisado = !!localStorage.getItem(AVISO); } catch (e) {}") || !codigo.includes("const ve = !avisado && S.paso < 0; avisoEl.hidden = !ve;") || !codigo.includes("const V = [T.ui['aviso.1'], T.ui['aviso.2'], T.ui['aviso.3']].map(s => negrita(s));") || !codigo.includes("avisado = true; try { localStorage.setItem(AVISO, '1'); } catch (e) {}")
  || (codigo.match(/for \(const s of V\) \{ htm\(avisoTxt, s\); if \(avisoEl\.offsetHeight <= /g) || []).length !== 2) fail('mientras-app.js: el aviso de entrada debe salir hasta que se cierra, salvo con el recorrido abierto, guardar que se cerró y poner, midiendo, la versión más larga que cabe');
/* una fila sin nada bajo el corte lo dice solo si cabe y no pisa a nadie, y guarda la línea del corte */
if (!codigo.includes("if (!t) { ocupa[i].push([L.x - 4, L.x + 4]); vacias.push([i, xn]); return; }") || !codigo.includes("if (izq ? x < xn : x + w > L.xr - 6) continue; if (!libre(ocupa[i].slice(1), c[0], c[1])) continue;") || !codigo.includes("letra(z, 400); escribe(s, x, y, APAGADO); ocupa[i].push(c);") || (codigo.match(/\bnada\(\);/g) || []).length !== 2) fail('mientras-app.js: una fila sin nada bajo el corte debe decirlo donde iría su rótulo, la última en la preferencia, solo si cabe y sin pisar a nadie');
/* las clases que la lógica escribe están en los estilos */
for (const c of ['mas-l', 'aviso-pie', 'rebosa', 'medida']) if (!codigo.includes("'" + c + "'") && !codigo.includes('"' + c + '"') || !new RegExp('\\.' + c + '[ .:{>,]').test(css)) fail('mientras-app.js y mientras-styles.css no hablan de la misma clase:', c);
/* «aviso» es la clase que la base le pone al enlace de idioma cuando lo convierte en aviso: aquí solo se le da estilo a ese
   (.idioma.aviso). El aviso de entrada se llama de otra manera (.entrada); con el mismo nombre, sus reglas le cambiaban el
   aspecto al de idioma y lo escondían con el recorrido abierto */
{ const mal = [...sinNotas(css).matchAll(/([^{}]*)\{/g)].map(m => m[1].trim()).filter(x => /\.aviso(?![\w-])/.test(x.replace(/\.idioma\.aviso(?![\w-])/g, '')));
  if (mal.length) fail('mientras-styles.css da estilo a «.aviso», que es el aviso de idioma de la base:', mal.join(' | '));
  if (!/<aside class="entrada" id="aviso"/.test(tpl) || !/\.entrada\{/.test(css)) fail('el aviso de entrada debe llevar la clase «entrada» en la plantilla y en los estilos'); }
/* las fechas de «Lugar por lugar»: las tres líneas que las componen se leen aquí para probarlas con los textos de cada idioma */
const INVENTADAS = (() => { const ex = (a, b, ca) => ({ a, b, ca }), o = [];
  for (const i of [ex(1200, 1200, false), ex(1200, 1250, false), ex(1200, 1200, true), ex(1200, 1250, true), ex(-300, -300, false), ex(-300, -250, false), ex(-300, -300, true), ex(-300, -250, true), ex(-30, 40, false)])
    for (const z of i.a > 0 ? [null, ex(1300, 1300, false), ex(1300, 1350, false), ex(1300, 1300, true), ex(1300, 1350, true)] : [null, ex(-200, -200, false), ex(-200, -150, false), ex(-200, -200, true), ex(-200, -150, true), ex(100, 100, false), ex(100, 150, false), ex(100, 100, true), ex(-20, 60, true)]) o.push({ id: 'la inventada ' + j([i, z]), i, z });
  return o; })();
const FECHAS = (() => { const v = ['fAno', 'fHacia', 'fechas'].map(n => (new RegExp('\\nconst ' + n + ' = [^\\n]*').exec(app) || [''])[0]); if (v.some(x => !x)) { fail('mientras-app.js ya no compone las fechas de «Lugar por lugar» como se leen aquí'); return null; } return T => new Function('T', 'MTT', v.join('\n') + '\nreturn fechas;')(T, MTT); })();
/* los pasos de aprieto y sus mínimos: cada clase existe en los estilos, y los mínimos bajan */
{ const m = /const APRIETO = \[([^\]]*)\], MINIMO = \[([\d, ]+)\], BAJO = \[([\d, ]+)\]/.exec(app), clases = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : [], bajan = s => { const n = (s || '').split(',').map(Number); return n.length === clases.length && n.every((x, i) => x > 0 && (!i || x < n[i - 1])); };
  if (clases.length < 3 || clases.some(c => !css.includes('.' + c + ' ') && !css.includes('.' + c + '.'))) fail('mientras-app.js y mientras-styles.css no hablan de los mismos pasos de aprieto');
  if (!m || !bajan(m[2]) || !bajan(m[3])) fail('los mínimos de la disposición estrecha y de la baja deben ser uno por paso y de más a menos'); }
/* los colores de los imperios, distintos entre sí y del amarillo de los sucesos y el azul del corte */
if (new Set(Object.values(IMPERIOS).map(c => c.toLowerCase())).size !== Object.keys(IMPERIOS).length || Object.values(IMPERIOS).some(c => !/^#[0-9a-f]{6}$/.test(c))) fail('los colores de los imperios se repiten o están mal escritos');
/* con lo que se abre: un año, y un suceso de los que se ofrecen */
{ const [y, e] = EJE.entrada.split('&e='); if (!(+y >= EJE.min && +y <= HOY) || !H[e] || !H[e].p || libro(H[e].y) !== +y) fail('la página no se abre en un suceso de su año:', EJE.entrada); }

/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe mientras-app.js
   (estado()) y ninguno que no valga */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.mientras, rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)())) fail('las rutas de la exposición en notas-data.js no son las de mientras-build.js');
    const d = NOTASLIB.expo('mientras');
    const si = ['1492', '-3400', '2026', '-1', '1492&e=america', '1492&z=330&e=granada-cae', '1492&z=40', '1492&z=5800', '1492&v=vida', '1492&z=120&v=vida', '1427&s=mex.azteca', '1520&z=200&s=esp.carlos1', '-3275&e=escritura', '1504&s=esp.juana'];
    const no = ['', '0', '01492', '-3401', '2027', '14920', '1492&', '1492&z=39', '1492&z=5801', '1492&z=0330', '1492&z=', '1492&v=ano', '1492&v=vida&e=america', '1493&e=america', '1492&e=constructor', '1492&e=__proto__', '1492&e=nada', '1492&s=azteca', '1492&s=mex', '1492&s=mex.', '1492&s=mex.constructor', '1492&s=constructor.azteca', '1492&s=esp.azteca', '1492&s=mex.azteca.x', '1492&e=america&s=mex.azteca', '1492&z=330&z=330', '1492&q=1', 'linea', 'america'];
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
    /* el enlace de cada parada del recorrido y el de cada suceso que se ofrece */
    for (const h of Object.values(H)) if (h.p && !EX.vale(d, libro(h.y) + '&e=' + h.id)) fail('notas-data.js no entiende el suceso', h.id, 'en su año,', libro(h.y));
  }
  /* «Hace cuánto» se abre por el suceso de la ficha, y enlaza de vuelta desde las suyas de historia escrita */
  const T2 = NOTASLIB.datos().EXPOS.tiempo, x = NOTASLIB.expo('tiempo');
  if (!codigo.includes("t.hash = 'linea&s=' + o.id;")) fail('mientras-app.js ya no compone el enlace con «Hace cuánto» como se comprueba aquí');
  for (const s of sucesos('es')) if (!T2.vale(x, 'linea&s=' + s.id)) fail('«Hace cuánto» no entiende el enlace a', s.id);
  if (!/id="fi-mientras" href="\{\{EXPO:mientras\}\}"/.test(read('../tiempo/tiempo-template.html'))) fail('«Hace cuánto» no enlaza de vuelta desde su ficha');
}

/* ---------- 7. textos: un archivo por idioma; el español es la referencia ---------- */
const langs = fs.readdirSync(here).map(f => (f.match(/^mientras-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta mientras-textos.es.js');
/* Las cifras que dice cada texto, vueltas a calcular o tecleadas otra vez de su fuente. Son todas: un texto que diga una cifra que
   no esté aquí es un error. Las de una explicación de por qué no coinciden las fuentes (hitos.….q) son años de sus lecturas */
/* NOMBRES: a cuántos nombra la frase como mucho; se lee de las versiones que prepara mientras-app.js */
const NOMBRES = (() => { const m = /return \[\.\.\.(\[\[\d[\d, \[\]]*\]\])\.map\(\(\[k, n, i, c, b\]\)/.exec(read('mientras-app.js')); if (!m) { fail('mientras-app.js ya no prepara las versiones de la frase como se leen aquí'); return 0; } return Math.max(...JSON.parse(m[1]).map(v => v[1])); })();
const N = DEFECTO.length, DOS = 2, dato = (id, k) => { const h = H[id].x; if (h.a !== h.b && k === undefined) fail('la fecha de', id, 'no es una sola'); return k ? h[k] : h.a; }, reina = (l, id, e, k = 'a') => rey(lugar(l), id)[e][k];
const DEBE = {
  'ui.descripcion': [N, -EJE.min], 'ui.subtitulo': [N], 'ui.fuera.texto': [N], 'ui.buscar.nada': [1492, 44], 'ui.ayuda.que': [DOS], 'ui.ayuda.color': [3], 'ui.ayuda.lados': [10], 'ui.aviso.1': [3], 'ui.aviso.2': [3], 'ui.aviso.3': [3], 'ui.ayuda.frase': [NOMBRES], 'ui.ayuda.vacio': [1400, 1800],
  'estados.tres-reinos': [3], 'estados.tres-reinos.1': [3], 'estados.cinco-dinastias': [5], 'estados.cinco-dinastias.1': [5],
  'estados.republica-espana.2': [2], 'estados.republica2.2': [2], 'estados.imperio2.2': [2], 'estados.republica3.2': [3], 'estados.republica4.2': [4], 'estados.republica5.2': [5],
  'hitos.incas-se-expanden.q': [1438, 16],                                /* la crónica de Cabello Balboa, de 1586, de donde sale el año */
  'hitos.yuan.q': [dato('yuan', 'a'), dato('song-acaba')],                /* el año siguiente, el que da Larousse, no se dice con cifras */
  'hitos.asiria-crece.q': [-dato('asiria-crece', 'a'), -dato('asiria-crece', 'b')], 'hitos.roma-en-hispania.d': [DOS], 'hitos.gloriosa.n': [dato('gloriosa')], 'hitos.dos-de-mayo.n': [DOS], 'hitos.cien-anos-acaba.n': [100], 'hitos.cien-anos-acaba.c': [100],
  'hitos.quijote.d': [1615],                                              /* la segunda parte */
  'hitos.taj-mahal.d': [1648],                                            /* Unesco: el mausoleo, acabado en 1648 */
  'hitos.cae-napoleon.q': [100, dato('cae-napoleon', 'a')], 'hitos.cae-roma.d': [dato('constantinopla-cae')], 'hitos.egipto-bizantino.q': [DOS],
  'hitos.machu-picchu.q': [dato('machu-picchu', 'a'), 1438],              /* 1438 es el año en que los libros ponen la expansión inca */
  'sobre.azteca': [3], 'sobre.huascar-y-atahualpa': [DOS], 'sobre.cordoba-califato': [dato('califato-de-cordoba')], 'sobre.castilla': [DOS], 'sobre.reyes-catolicos': [DOS],
  'sobre.isabel-y-fernando': [reina('esp', 'isabel-y-fernando', 'i'), dato('castilla-y-aragon')], 'sobre.juana': [reina('esp', 'felipe1', 'i'), reina('esp', 'carlos1', 'i'), 1555], 'sobre.felipe1': [reina('esp', 'felipe1', 'i')],       /* Columbia la cuenta hasta 1506; el Prado, hasta 1555, cuando murió */
  'sobre.borbones-espana': [reina('esp', 'jose1', 'i'), reina('esp', 'jose1', 'z')], 'sobre.republica4': [1946], 'sobre.sicilia': [DOS], 'sobre.egi-bizancio': [7], 'sobre.mogol': [18],                  /* siglos */
  'sobre.segu': [17],                                                     /* Met, «The Bamana Ségou State»: a mediados del siglo XVII */
  'sobre.ira-muzafaries': [DOS], 'sobre.timur': [reina('ira', 'timur', 'i', 'b')], 'sobre.akenaton': [DOS],       /* Met 08/wai: «r. 1370–1405»; Met, lista de faraones: Amenhotep IV y Akenatón */
  'sobre.vedico': [1900, 800, 1300],                                      /* Met 03/ssa y 04/ssa: «Vedic period, ca. 1900–800 B.C.» y «ca. 1900–1300 B.C.: The Late Harappan period» */
  'sobre.jin': [317],                                                     /* Met 05/eac: los Jin orientales */
  'sobre.alejandro': [-reina('ira', 'alejandro', 'i')], 'sobre.ptolomeos': [-reina('ira', 'alejandro', 'z')], 'sobre.mes-seleucidas': [312],       /* Met, List of Rulers of the Ancient Greek World */
  'sobre.cuitlahuac': [80, 4],                                            /* The History Files, 80 días; San Diego, cuatro meses */
  'sobre.felipe5': [reina('esp', 'luis1', 'i')], 'sobre.luis1': [7],       /* Prado: siete meses, hasta el 31 de agosto */
  'sobre.mehmed2a': [reina('ana', 'mehmed2', 'i')],
  'sobre.nueva-espana': [1535], 'sobre.peru-virreinato': [1542], 'sobre.mes-britanico': [1920],            /* los virreinatos y el mandato, en las mismas páginas que sus bandas: Met 08/ca, Met 08/sac y Larousse, Irak */
  'sobre.ghana': [DOS, 1076, 1982],                                       /* Conrad y Fisher, «The Conquest That Never Was», History in Africa 9 (1982) */
  'sobre.visigodos': [dato('barbaros-en-hispania'), 585],                 /* Larousse, Wisigoths */
  'sobre.italia-espanola': [dato('espanoles-en-napoles'), 1516, 1559],    /* Met 08/eusts: Sicilia, y la paz de Cateau-Cambrésis */
  'sobre.napoles': [DOS, 1734, 1816],                                     /* Larousse, royaume de Naples */
  'sobre.egi-britanico': [dato('britanicos-en-egipto'), 1914],            /* el protectorado, al empezar la guerra */
  'sobre.humayun': [reina('ind', 'humayun2', 'i')], 'sobre.song': [1127], 'sobre.republica-china': [dato('republica-popular')], 'sobre.zhengtong': [reina('chi', 'zhengtong', 'z'), reina('chi', 'tianshun', 'i')],
  'sobre.yoshitane': [reina('jap', 'yoshitane', 'z'), reina('jap', 'yoshitane2', 'i')], 'sobre.muromachi': [dato('muromachi', 'b'), DOS],
  'fuentes.ww1': [1914, 1918], 'fuentes.earlymodern': [1450, 1789],
  'pasos.corte.n': [N], 'pasos.corte.d': [N, libro(H.america.y)], 'pasos.azteca.d': [ANOS_AZTECA, PAPAS], 'pasos.dos.n': [DOS], 'pasos.dos.d': [dato('constantinopla-cae'), 100], 'pasos.roma.n': [ROMA.length], 'pasos.roma.d': [parada('roma').y],
  'pasos.mongoles.n': [MONGOLES.length], 'pasos.mongoles.d': [dato('song-acaba'), parada('mongoles').y], 'pasos.vida.d': [parada('vida').y, VIDA], 'pasos.duda.d': [1438], 'pasos.todo.d': [HASTA_CLEO, DESDE_CLEO],
  'notas.0.d': [N], 'notas.1.d': [1492], 'notas.3.d': [1400, 1800], 'notas.4.d': [dato('carlos-en-espana')], 'notas.5.t': [DOS], 'notas.5.d': [DOS], 'notas.6.d': [0, 1, DOS],
};
/* los siglos y los ordinales cortos van en romanos en español y en cifras en inglés («siglo XVI», «16th-century»; «II República»,
   «2nd Republic»): aquí se cuentan igual */
const ROMANO = s => [...s].map(c => ({ I: 1, V: 5, X: 10 })[c]).reduce((t, v, i, l) => t + (v < l[i + 1] ? -v : v), 0), llano = (s, lang) => lang === 'es' ? s.replace(/(?<=siglos? )[IVX]+\b|\b[IVX]+(?= (República|Imperio)\b)/g, ROMANO) : s, cifras = (s, lang) => figures(llano(s, lang), lang);
/* lo que los textos afirman con palabras: que a la vez que Colón gobernaban dos concretos, que en 1516 el corte dice Carlos I */
for (const [y, l, r] of [[1492, 'mex', 'ahuitzotl'], [1492, 'and', 'tupac-yupanqui'], [1516, 'esp', 'carlos1']]) if (j(MTT.quien(lugar(l), y + .5, y + .5).R.map(x => x.id)) !== j([r])) fail('en', y, 'no reina en', l, r);
/* Dos juegos de argumentos por frase, ya escritos como los escribiría la base en cada idioma: con uno solo, una cifra tecleada en
   una traducción que coincidiera con la de prueba pasaría por buena */
const ARGS = (F, T) => {
  const n = x => F.fixed(x, 0), a = T.f.ano, L = Object.values(T.lugares);
  return {
    ano: [[1492], [-44]], tramo: [[a(1492), a(1503), false], [a(-58), a(-51), true], [a(-27), a(14), false], [a(1605), a(1605), false]], deA: [[a(1492), a(1503)], [a(-27), a(14)], [a(1605), a(1605)]], entre: [[a(1492), a(1503)], [a(-27), a(14)]], hace: [[0, n(0)], [1, n(1)], [534, n(534)], [4577, n(4577)]],
    anos: [[80], [93]], unaVida: [[80], [75]], dura: [[n(11), n(11), 0, 11], [n(9), n(18), 9, 18], [n(0), n(0), 0, 0], [n(1), n(1), 0, 1], [n(0), n(1), 1, 1], [n(0), n(2), 2, 2]], siglo: [[1492], [-44], [1900], [2]], paso: [[1, 8], [8, 9]], etiqueta: [[T.estados.azteca], [T.estados.partos]],
    min: [[T.hitos.bastilla.n], [T.hitos['constantinopla-cae'].n]], may: [['*xa*'], ['za']], lista: [[['A', 'B', 'C']], [['A', 'B']], [['A']]], lista2: [[['A', 'B']], [['C']]], yMas: [[['A', 'B'], 3], [['A'], 0]], puntos3: [['A'], ['B']],
    alguien: [['X', L[0].en], ['Y', L[1].en]], imperio: [['roma', 400], ['roma', 1200], ['mongol', 1279]], elAno: [[a(1)], [a(800)], [a(1492)], [a(-44)]], corte: [[a(1492), ['c1', 'c2'], ['q1', 'q2'], '', 'm1'], [a(-44), [], ['q1'], 'hacia', ''], [a(800), ['c1'], [], '', 'm2'], [a(2026), [], ['q1', 'q2'], 'hoy', '']], vez: [[a(1492), ['q1', 'q2'], '', 'm1'], [a(-44), ['q1'], 'hacia', ''], [a(800), [], '', 'm2'], [a(2026), ['q1'], 'hoy', '']], mas: [[7, false], [1, false], [7, true], [1, true]], escueta: [[a(1492), ['q1', 'q2'], '', 'm1'], [a(-44), ['q1'], 'hacia', ''], [a(2026), ['q1', 'q2'], 'hoy', 'm2']], hubo: [[['q1', 'q2'], false], [['q1'], true]], ocupa: [[T.f.imperio('mongol', 1279), [L[8].n, L[9].n]], [T.f.imperio('roma', 117), [L[3].n]]],
    cerca: [[['s1', 's2']], [['s3']]], suceso: [[T.hitos.bastilla.n, a(1789)], [T.hitos.vesubio.n, a(79)]], elegido: [[T.estados.azteca, a(1427), a(1521), T.f.dura(n(93), n(94), 1, 94)], [T.estados.partos, a(-247), a(224), T.f.dura(n(470), n(470), 0, 470)], [T.reinos.leon11, a(1605), a(1605), T.f.dura(n(0), n(0), 0, 0)]], elegidoBreve: [[T.estados.azteca, T.f.dura(n(93), n(94), 1, 94)], [T.estados.partos, T.f.dura(n(470), n(470), 0, 470)]], vida: [[T.f.deA(a(1492), a(1572)), 80], [T.f.deA(a(-44), a(37)), 75]],
    caben: [[[{ n: n(12), l: 'ita', en: L[5].en }, { n: n(3), l: 'esp', en: L[3].en }, { n: n(2), l: 'fra', en: L[4].en }]], [[{ n: n(5), l: 'esp', en: L[3].en }, { n: n(4), l: 'ita', en: L[5].en }]]], entero: [[['q1', 'q2']], [['q1']]], entretanto: [[['s1', 's2']], [['s3']]],
    aLaVez: [[['q1', 'q2', 'q3']], [['q1']]], lectura: [[a(1492), false], [a(-44), true]], hacia: [[a(1492)], [a(-44)]], irAlAno: [[a(1492)], [a(-44)]], enAno: [[a(1492)], [a(-44)]], cuandoEmpieza: [[a(1492)], [a(-44)]], cuandoAcaba: [[a(1492)], [a(-44)]],
    quitar: [[L[0].n], [L[1].n]], poner: [[L[0].n], [L[1].n]], noCaben: [[1], [2], [5]], hayLugares: [[15, 13], [21, 13]],
    enPantalla: [[13, 13, 0, []], [13, 15, 0, []], [13, 15, 1, []], [12, 15, 2, []], [14, 15, 1, []], [13, 15, 2, []], [11, 15, 3, []], [9, 15, 0, [L[0].n, L[1].n]], [9, 15, 0, [L[2].n]]],
  };
};
/* los nombres propios por los que empieza un suceso */
const PROPIOS = {
  es: 'Abás Abderramán Alejandro Aragón Asurbanipal Augusto Babur Biton Cambises Carlomagno Carlos Castilla China Ciro Clodoveo Colón Copérnico César Egipto Elcano Eratóstenes España Estados Francia Galileo Harsha Hugo Irak Ismail Italia Japón Justiniano Leonardo León Machu Mahmud Malí Mansa Marruecos Mehmet Miguel Murad México Nader Napoleón Nápoles Otón Perú Pipino Pizarro Pérgamo Qin Roger Roma Saladino Sargón Solimán Tamerlán Teodorico Turquía Vasco Velázquez «El'.split(' '),
  en: 'Abbas Abd Alexander Aragon Ashurbanipal Assyria Augustus Babur Baghdad Biton Caesar Cambyses Castile Charlemagne Charles China Cleopatra Clovis Columbus Constantinople Copernicus Cyrus Djenné-Djeno Egypt Elam Elcano Eratosthenes France Franco Frederick Galileo Granada Gutenberg Harsha Hugh India Iraq Ismail Italy Japan Joan Justinian Las Leonardo León Lima Luther Lydia Machu Mahmud Mali Mansa Mehmed Mexico Michelangelo Mongol Morocco Murad Nader Naples Napoleon Newton Nineveh Otto Pepin Pergamon Perry Peru Phrygia Pizarro Qin Roger Rome Saladin Sargon Segu Spain Suebi Suleiman Tartessos Tenochtitlan Teotihuacan Theodoric Timur Tiwanaku Tula Turkey Tutankhamun Ur Vasco Velázquez Vesuvius Vijayanagara Watt Zheng “Don “On'.split(' '),
};
const DURO = { es: [[[0, 0], 'menos de un año'], [[1, 1], '1 año'], [[11, 11], '11 años'], [[9, 18], 'entre 9 y 18 años'], [[0, 2], '2 años como mucho'], [[0, 1], '1 año como mucho']],
  en: [[[0, 0], 'less than a year'], [[1, 1], '1 year'], [[11, 11], '11 years'], [[9, 18], '9 to 18 years'], [[0, 2], '2 years at most'], [[0, 1], '1 year at most']] };
/* de un suceso, los lugares donde se dice quién reinaba. No los que ya nombra su frase: ni Carlos I si saquean Roma «las tropas de
   Carlos V», ni Nader Shah si es él quien saquea Delhi; pero sí Muhammad Shah, que solo comparte con él el título. En Lima, tampoco:
   Carlos I reina en España */
const CASA = { america: 'esp', lima: '', 'constantinopla-cae': 'ana', lepanto: 'ita ana', 'saco-de-roma': 'ita', 'atahualpa-preso': 'esp', 'nader-en-delhi': 'ind', 'mansa-musa-en-el-cairo': 'egi', 'napoleon-emperador': '', 'tenochtitlan-se-funda': '', imprenta: '' };
const HUBO = { es: [[['*los Reyes Católicos* en España'], 'estaban *los'], [['Huáscar y Atahualpa'], 'estaban Hu'], [['las ciudades del valle de México'], 'estaban las'], [['*el reino de Asturias y León*'], 'estaba *el'], [['*Ahuítzotl* en México'], 'estaba *Ah'], [['Ahuítzotl', 'los Reyes Católicos'], 'coincidían Ah'], [['Felipe VI', 'la Quinta República'], 'coinciden Fe', true], [['*Felipe VI* en España'], 'está *Fe', true], [['*los Reyes Católicos*'], 'están *los', true]],
  en: [[['A', 'B'], 'you would have found A'], [['A', 'B'], 'you find A', true]] };
const SIGLOS = { es: [[1, 'I'], [100, 'I'], [101, 'II'], [1492, 'XV'], [1900, 'XIX'], [1901, 'XX'], [2026, 'XXI'], [-1, 'I'], [-100, 'I'], [-101, 'II'], [-3400, 'XXXIV'], [-2540, 'XXVI']], en: [[1, '1st'], [100, '1st'], [101, '2nd'], [250, '3rd'], [1100, '11th'], [1200, '12th'], [1300, '13th'], [1492, '15th'], [1900, '19th'], [2026, '21st'], [-44, '1st'], [-2199, '22nd'], [-2299, '23rd'], [-3400, '34th']] };
const texts = {}, summary = [], figSummary = [];
for (const lang of langs) {
  const file = 'mientras-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es, err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = BASEFMT(lang), todos = [];
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); todos.push([what, v]); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui.' + k);
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('mientras-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('piden la frase', k, 'y no está');
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  /* cada grupo, con las claves de los datos */
  const grupo = (g, ids) => { const v = Object.keys(T[g] || {}); if (!same(v, ids)) err(g, 'no coincide con los datos: sobra', j(v.filter(x => !ids.includes(x))), 'y falta', j(ids.filter(x => !v.includes(x)))); };
  grupo('lugares', LUGARES.map(l => l.id)); grupo('estados', LS.flatMap(l => l.E.map(e => e.id))); grupo('reinos', LS.flatMap(l => propios(l).map(r => r.id))); grupo('imperios', Object.keys(IMPERIOS)); grupo('hitos', Object.keys(H)); grupo('certeza', ['una', 'difieren', 'hacia', 'igual']);
  grupo('fuentes', [...new Set(['met', ...Object.values(FUENTES).map(f => f[0])])]); grupo('pasos', RECORRIDO.map(p => p.id));
  for (const g of ['certeza', 'fuentes', 'imperios']) for (const [k, v] of Object.entries(T[g])) str(v, g + '.' + k);
  for (const [k, v] of Object.entries(T.lugares)) { if (Object.keys(v).some(x => !['n', 'en', 'c', 's'].includes(x))) err('lugares.' + k, 'tiene algo de más'); for (const x of Object.keys(v)) str(v[x], `lugares.${k}.${x}`); if (!v.n || !v.en || v.c && v.c.length >= v.n.length) err('lugares.' + k, 'debe tener n y en, y c, si la hay, más corta que n'); }
  for (const [k, v] of Object.entries(T.pasos)) { if (!same(Object.keys(v), ['n', 'd'])) err('pasos.' + k, 'debe tener n y d'); str(v.n, `pasos.${k}.n`); str(v.d, `pasos.${k}.d`, 60); }
  T.notas.forEach((v, i) => { if (!same(Object.keys(v), ['t', 'd'])) err('notas.' + i, 'debe tener t y d'); str(v.t, `notas.${i}.t`); str(v.d, `notas.${i}.d`, 60); });
  /* los nombres van de una a tres maneras, y la corta no es más larga que la etiqueta; la de la frase va sin comas, porque acaba en una lista */
  for (const g of ['estados', 'reinos']) for (const [k, v] of Object.entries(T[g])) { const p = v.split('|'); if (p.length > 3 || p.some(x => !x || x !== x.trim())) err(`${g}.${k}`, 'debe ir de una a tres maneras'); p.forEach((x, i) => str(x, `${g}.${k}${i ? '.' + i : ''}`)); if (p[2] && p[2].length > p[0].length) err(`${g}.${k}`, 'la forma corta es más larga que la etiqueta'); if (/,/.test(p[1] || p[0])) err(`${g}.${k}`, 'la forma de la frase lleva una coma'); }
  for (const l of LS) for (const r of propios(l)) if (r.t && !T.f.trato[r.t]) err('falta el trato de', r.t);
  /* las fechas de «Lugar por lugar», las de cada estado y cada reinado: llevan todos los años de sus lecturas; la marca de
     aproximado («h.», «c.»), una vez por cada extremo que todas sus fuentes dan por aproximado, y ninguna más; «antes de Cristo»,
     una vez si el tramo es de un año a otro y los dos lo son, y una por extremo si no; van de un año a otro con una raya solo si
     los dos extremos son un año y ninguno es aproximado, y si no, cada extremo con su duda; y lo que sigue acaba en «hoy».
     Detrás de las de verdad van unas inventadas, con todas las maneras de combinarse un principio y un final */
  if (FECHAS) { const fechas = FECHAS(T), marca = T.f.hacia('§').split('§')[0], era = T.f.ano(-2).replace(/^\d+/, ''), une = T.f.entre('§', '§').slice(1, -1), veces = (t, x) => t.split(x).length - 1; let n = 0;
    if (!marca.trim() || !era.trim() || !une.trim() || T.f.ano(2).replace(/\d/g, '')) err('la marca de aproximado, la de antes de Cristo o lo que une dos extremos no se leen como espera esta comprobación');
    else for (const o of LS.flatMap(l => l.E.concat(propios(l))).concat(INVENTADAS)) { const t = fechas(o), exacto = o.i.a === o.i.b && !o.i.ca && (!o.z || o.z.a === o.z.b && !o.z.ca), ext = [o.i, o.z].filter(Boolean); n++;
      if (ext.some(x => [x.a, x.b].some(y => !t.includes(T.f.ano(y).replace(era, '')))) || veces(t, marca) !== ext.filter(x => x.ca).length || veces(t, era) !== (exacto ? +(o.i.a < 0) : ext.filter(x => x.a < 0).length) || t.includes(une) === exacto || !o.z !== t.endsWith(T.ui.hoy)) { err('las fechas de', o.id, 'en «Lugar por lugar» no dicen lo que sus lecturas:', t); break; } }
    if (n < 500) err('se han comprobado pocas fechas de «Lugar por lugar»:', n); }
  if (!(T.ui['aviso.1'].length > T.ui['aviso.2'].length && T.ui['aviso.2'].length > T.ui['aviso.3'].length)) err('las versiones del aviso de entrada deben ir de la más larga a la más corta');
  /* lo que la frase calla tiene una versión breve, que lo es; la frase sin verbo es más corta que la que lo lleva; y la ayuda
     cita tal cual lo que dice una fila vacía */
  if ([1, 2, 7, 12].some(n => !(T.f.mas(n, true).length < T.f.mas(n, false).length))) err('f.mas: la versión breve debe ser más corta');
  { const q = ['*X* ' + T.lugares.esp.en, '*Y* ' + T.lugares.chi.en]; for (const m of ['', 'hacia', 'hoy']) if (!(T.f.escueta('1492', q, m, T.f.mas(7, true)).length < T.f.corte('1492', [], q, m, T.f.mas(7, true)).length)) err('f.escueta debe ser más corta que f.corte con lo mismo'); }
  if (!T.ui['ayuda.vacio'].includes(T.ui.nada)) err('ui.ayuda.vacio debe citar tal cual lo que dice una fila vacía (ui.nada)');
  if (!same(Object.keys(T.f.trato), [...new Set(LS.flatMap(l => l.R.map(r => r.t)).filter(Boolean))])) err('los tratos no son los de los datos:', Object.keys(T.f.trato).join(', '));
  /* de cada suceso: su nombre (el de «Hace cuánto» viene de allí), cómo se dice detrás de «cuando…» si se ofrece, y por qué no
     coinciden sus fuentes solo si no coinciden */
  for (const h of Object.values(H)) {
    const v = T.hitos[h.id] || {}, c = h.t ? '' : MTT.certeza(h.x, casa); for (const k of Object.keys(v)) if (!['n', 'c', 'd', 'q'].includes(k)) err('hitos.' + h.id, 'tiene algo de más:', k); else str(v[k], `hitos.${h.id}.${k}`, k === 'n' ? 3 : 8);
    if (!!v.n === !!h.t) err('hitos.' + h.id, h.t ? 'no debe llevar nombre: viene de «Hace cuánto»' : 'no tiene nombre'); if (!!v.c !== !!h.p) err('hitos.' + h.id, h.p ? 'se ofrece y no tiene su frase (c)' : 'no se ofrece y tiene una frase (c) de más');
    if (v.q && c !== 'difieren') err('hitos.' + h.id, 'explica por qué no coinciden sus fuentes, y su certeza es', c); if (/[.…]$/.test(v.n || '') || /[.…]$/.test(v.c || '')) err('hitos.' + h.id, 'el nombre y la frase van sin punto final');
    if (v.q) for (const x of cifras(v.q, lang)) if (!(DEBE[`hitos.${h.id}.q`] || h.x.L.flatMap(l => [l.a, l.b]).map(Math.abs)).includes(x)) err('hitos.' + h.id + '.q', 'dice', x, 'y ninguna de sus fuentes da ese año');
  }
  for (const [k, v] of Object.entries(T.sobre)) { str(v, 'sobre.' + k, 15); const n = LS.flatMap(l => l.E.concat(propios(l))).filter(x => x.id === k).length; if (n !== 1) err('sobre.' + k, n ? 'vale para dos cosas distintas' : 'no es de ningún estado ni reinado'); }
  /* dentro de una frase, el nombre de un suceso solo conserva la mayúscula si empieza por un nombre propio */
  for (const [id, n] of Object.entries(T.hitos).map(([k, h]) => [k, h.n]).concat(sucesos(lang).map(s => [s.id, s.n]))) if (n) {
    const w = /^[^\s,’]+/.exec(n)[0], m = T.f.min(n); if (m === n !== (PROPIOS[lang] || []).includes(w) || m.toLowerCase() !== n.toLowerCase()) err('hitos.' + id, 'en una frase quedaría así:', m);
  }
  /* las frases, con dos juegos de argumentos o más: dicen las cifras que reciben, y usan todo lo que reciben */
  const args = ARGS(F, T), otro = v => typeof v === 'string' ? '§' + v : typeof v === 'boolean' ? !v : Array.isArray(v) ? v.concat(typeof v[0] === 'object' ? [Object.assign({}, v[0], { n: '§' })] : ['§']) : v + 101;
  for (const k of Object.keys(T.f)) {
    if (k === 'trato') { for (const [t, f] of Object.entries(T.f.trato)) { const s = f('X'); if (!/X/.test(s) || s === 'X') err('f.trato.' + t, 'no trata a nadie:', s); todos.push(['f.trato.' + t, s]); } continue; }
    if (typeof T.f[k] !== 'function') { err('f.' + k, 'debe ser una función'); continue; } if (!args[k]) { err('mientras-check.js no tiene argumentos de prueba para la frase', k); continue; }
    if (T.f[k].length !== args[k][0].length) err('f.' + k, 'no recibe', args[k][0].length, 'datos'); const usados = new Set();
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|null/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]);
      a.forEach((v, n) => { const b = a.slice(); b[n] = otro(v); let t; try { t = T.f[k](...b); } catch (e) { t = null; } if (t !== s) usados.add(n); }); });
    args[k][0].forEach((_, n) => { if (!usados.has(n)) err('f.' + k, 'no usa su argumento número', n + 1); });
  }
  for (const [y, s] of SIGLOS[lang] || []) if (!T.f.siglo(y).split(/[\s\u00a0]/).includes(s)) err('el siglo de', y, 'no es', s + ':', T.f.siglo(y)); if (!SIGLOS[lang]) err('mientras-check.js no sabe contar siglos en', lang);
  /* lo que duró, en los casos raros */
  for (const [[a, b], s] of DURO[lang] || []) if (T.f.dura(String(a), String(b), b - a, b) !== s) err('f.dura', 'no dice', s + ', sino', T.f.dura(String(a), String(b), b - a, b)); if (!DURO[lang]) err('mientras-check.js no sabe cómo se dice lo que duró algo en', lang);
  /* quién reinaba donde pasó algo, y con el verbo en su número; en los dos idiomas, a los mismos */
  for (const [id, en] of Object.entries(CASA)) { const v = MTT.deCasa(T, LS, H[id].en, H[id].y, T.hitos[id].c).join(' '); if (v !== en) err('en', id, 'se dice quién reina en', v || 'ningún sitio', 'y debería ser en', en || 'ninguno'); }
  for (const h of Object.values(H).filter(h => h.p)) { const [v, w] = [T, tref].map(t => MTT.deCasa(t, LS, h.en, h.y, (t.hitos[h.id] || {}).c || '').join(' ')); if (v !== w) err('en', h.id, 'se dice quién reina en', v || 'ningún sitio', 'y en español, en', w || 'ninguno'); }
  for (const [v, s, hoy] of HUBO[lang] || []) if (!T.f.hubo(v, !!hoy).startsWith(s)) err('f.hubo', 'no empieza por', s + ':', T.f.hubo(v, !!hoy));
  /* un año de una, dos o tres cifras se dice con «el año» delante; los de antes de Cristo y los de cuatro, no */
  for (const [y, con] of [[1, true], [117, true], [999, true], [1000, false], [1492, false], [-44, false], [-3400, false]]) for (const s of [T.f.ano(y), '*' + T.f.ano(y) + '*']) if ((T.f.elAno(s) !== s) !== con || !T.f.elAno(s).endsWith(s)) err('f.elAno', 'dice', T.f.elAno(s), 'del año', y);
  T.todos = Object.fromEntries(todos);
  /* cada texto dice las cifras que salen de los datos, y ninguna más */
  for (const what of Object.keys(DEBE)) if (!(what in T.todos)) err('no existe el texto', what);
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue; const figs = cifras(s, lang), nums = DEBE[what];
    if (nums) { for (const n of nums) if (!figs.includes(n)) err(what, 'debería decir la cifra', n, 'y dice', j(figs)); for (const x of figs) if (!nums.includes(x)) err(what, 'dice una cifra que esta comprobación no calcula:', x); }
    else if (figs.length && !/^f\.|^hitos\.[\w-]+\.q$/.test(what)) err(what, 'dice cifras que esta comprobación no calcula:', j(figs));
    if (/\b(izquierda|derecha|(on|to) the (left|right)|(left|right)-hand)\b/i.test(s)) err(what, 'dice dónde está algo, y eso cambia con la pantalla');
    if (/\d{5,}/.test(s)) err(what, 'tiene una cifra larga sin separar los miles');
    if (lang === 'es' && /(?<!\p{L})(de|a) el(?!\p{L})/iu.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
    if (/["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
    if (lang === 'en' && /\b(colou?r(ed)?|cent(er|re)s?|gr[ae]y|theat(er|re)|toward|labou?r|honou?r)\b/i.test(s) && /\b(color|colored|center|centers|gray|theater|toward|labor|honor)\b/i.test(s)) err(what, 'no lleva la ortografía británica');
    /* los nombres y las fechas van sin adjetivos: ni quién fue mejor, ni quién era bárbaro */
    if (!/^(ui|f|notas|fuentes)\b/.test(what) && /(?<!\p{L})(gran(de|des)?|glorios[oa]s?|esplendor|decadencias?|decadentes?|atrasad\w+|avanzad\w+|civilizad\w+|b[áa]rbar\w+|salvajes?|primitiv\w+|great|greatest|glorious|splend\w+|declin\w+|backward|advanced|civili[sz]ed|barbari\w+|savage|primitive|golden)(?!\p{L})/iu.test(s) && !['hitos.gloriosa.n', 'reinos.alejandro'].includes(what)) err(what, 'lleva un adjetivo de los que aquí no se ponen:', s);
  }
  if (tref && T !== tref) {
    for (const g of ['ui', 'f', 'sobre']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const k of Object.keys(tref.hitos)) if (T.hitos[k] && !same(Object.keys(T.hitos[k]), Object.keys(tref.hitos[k]))) err('hitos.' + k, 'no lleva lo mismo que en español'); if (T.notas.length !== tref.notas.length) err('notas', 'no son tantas como en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) { const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string' || /^f\.siglo/.test(what)) continue; figs++; const d = sameFigures(llano(a, 'es'), 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1])); }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.hitos).length} sucesos, ${T.notas.length} notas, ${RECORRIDO.length} paradas)`);
}

/* ---------- 8. lo que se le da a «Hace cuánto» ---------- */
/* de cada suceso de historia escrita, el año al que lleva el botón y quién había a la vez, sin repetir el lugar del suceso */
{ const v = Object.fromEntries(langs.map(l => [l, new Function(aLaVez(l) + 'return A_LA_VEZ;')()]));
  for (const s of sucesos('es')) {
    const h = H[s.id], y = libro(h.y);
    for (const l of langs) { const x = v[l][s.id], T = texts[l]; if (!x || x.y !== y || x.a !== T.f.ano(y) || x.ca !== (h.x.a !== h.x.b || h.x.ca) || typeof x.d !== 'string' || /undefined|NaN|[*:]/.test(x.d) || !/^[A-ZÁÉÍÓÚŌ]\S*.*\.$/.test(x.d)) { fail('a «Hace cuánto» no le llega bien', s.id, l, j(x)); continue; }
      for (const e of h.en) if (x.d.includes(T.lugares[e].en)) fail('«A la vez» de', s.id, 'repite el lugar del suceso:', x.d); if (figures(x.d, l).length) fail('«A la vez» de', s.id, 'dice una cifra:', x.d); }
    if (h.x.a < 0 && y !== h.x.a && y !== h.x.b && h.x.a === h.x.b) fail('el año de', s.id, 'no es el suyo'); } }

const U = cuentan('una'), DIF = cuentan('difieren');
console.log(`cuentas: ${relevos} relevos sin años de más ni de menos, y ${coinciden} coincidencias tecleadas aparte`);
console.log(`fechas: ${DATOS.size} lecturas de ${Object.keys(FUENTES).length} páginas y la cronología del Met, contra otras tantas tecleadas; de ${Object.values(H).filter(h => !h.t).length} sucesos, ${U.h} con una sola fuente y ${DIF.h} en que no coinciden; de ${extremos.filter(x => x[0] === 'r').length} extremos de reinados, ${U.r} y ${DIF.r}`);
console.log(`color: ${Object.entries(BANDAS).map(([c, en]) => c + ' ' + en.length).join(', ')}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
