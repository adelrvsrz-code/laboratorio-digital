/* Comprueba «Mientras tanto» sin navegador: las cuentas, contra casos hechos a mano y contra la fuerza bruta; cada fecha, contra
   lo que dice su fuente, tecleado otra vez en mientras-lecturas.js; que en cada lugar los estados y los reinados se sucedan sin
   más huecos que los que se dicen, y que cuadren con los sucesos; que el color sea el de los imperios con banda en tres lugares o
   más; unas doscientas coincidencias («en 1571, Felipe II, Selim II, Akbar…»), tecleadas aparte; la plantilla, la lógica y los
   textos de cada idioma, con las cifras que dicen vueltas a calcular. De dónde sale cada fecha y cómo se cotejó, en
   mientras-NOTAS.md.
   Uso: node mientras-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const { cargar, sucesos, aLaVez } = require('./mientras-partes.js');
const LECTURAS = require('./mientras-lecturas.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const j = JSON.stringify, same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), peta = (f, ...a) => { try { f(...a); return false; } catch (e) { return true; } };
const { BASEFMT, MTT, HOY, VIDA, EJE, LUGARES, DEFECTO, RESERVA, FUENTES, HITOS, ESTADOS, REINADOS, IMPERIOS, EN_TIEMPO, DE_TIEMPO, RECORRIDO, D: { LS, H } } = cargar('es');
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
/* La duda de un extremo se escribe como uno u otro («1897 o 1910») solo si cada lectura da un año y entre todas dan dos. Con un
   intervalo de su fuente, con tres años o con uno solo es un tramo o un año; y una lectura suelta, que no lleva otras dentro,
   nunca es una duda entre dos */
{ const x = s => MTT.extremo(MTT.lee(s));
  for (const [s, v] of [['a:1897 b:1910', true], ['a:1897 b:1910 c:1897', true], ['a:~1427 b:1428', true], ['a:~-2670 b:~-2649', true], ['a:-50 b:8', true], ['a+b:1492', false], ['a:1492 b:~1492', false], ['a:1600 b:1615 c:1603', false], ['a:1232 b:1212/1248', false],
    ['a:-219/-19', false], ['a:1814 b:1814/1815', false], ['a:1075/1076 b:1076/1077', false]]) if (MTT.unoUOtro(x(s)) !== v) fail('la duda de', s, v ? 'debe ser entre dos años sueltos' : 'no es entre dos años sueltos');
  if (MTT.unoUOtro({ a: 1897, b: 1910, ca: false }) || MTT.unoUOtro(MTT.lee('a:1204/1224')[0]) || MTT.unoUOtro(MTT.lee('a:1897')[0])) fail('una lectura suelta no es una duda entre dos años'); }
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
  REINADOS[l.id].forEach(([id], k, v) => { const y = rey(l, id), x = k && rey(l, v[k - 1][0]); if (x && x.sede === y.sede && y.i0 - x.z1 <= 1 && x.z0 - y.i1 <= 1) uno(x, y, ''); else if (x && (x.zm !== x.z1 && !v.slice(k).length || y.im > y.zm)) fail(y.id, 'no se coloca bien'); });
  for (const V of [l.E, l.R]) {
    const P = [...new Set(V.flatMap(e => e.tramos.flatMap(t => [t.a, t.b])))].sort((a, b) => a - b);
    for (let i = 0; i + 1 < P.length; i++) {
      const m = P[i] === -Infinity ? P[i + 1] - 1 : (P[i] + P[i + 1]) / 2, T = V.flatMap(e => e.tramos.filter(t => t.a <= m && m < t.b));
      if (T.some(t => t.n !== T.length) || !same(T.map(t => t.k).sort(), T.map((t, k) => k))) { fail('en', l.id, 'la fila no se reparte bien en', libro(m), j(T)); break; }
    }
  }
}
/* dos que coinciden se reparten el alto, por su orden (o) y, si no lo tienen, por el que llegó antes; un roce de menos de seis años
   es de las fuentes y no parte la banda, salvo entre dos reyes de sedes distintas, que reinan a la vez de verdad */
{ const f = (...v) => MTT.filas(v.map(([im, zm, o = 0, sede]) => ({ im, zm, o, sede }))).map(e => e.tramos.map(t => [t.a, t.b, t.k, t.n]));
  if (j(f([0, 104, 0, 'p'], [100, 200, 0, 'q'])) !== j([[[0, 100, 0, 1], [100, 104, 0, 2]], [[100, 104, 1, 2], [104, 200, 0, 1]]]) || j(f([0, 104, 0, 'p'], [100, 200, 0, 'p'])) !== j([[[0, 104, 0, 1]], [[104, 200, 0, 1]]]) || j(f([0, 104, 0, 'p'], [100, 200])) !== j(f([0, 104, 0, 'p'], [100, 200, 0, 'q']))) fail('dos reyes de sedes distintas no se reparten la banda el poco tiempo en que coinciden');
  /* y, seguidos, no se relevan: si uno acaba entre 710 y 712 y el otro empieza entre esos años, en la duda reinan los dos. De la
     misma ciudad, o sin ciudad, se la reparten por la mitad, como cualquier relevo */
  const R = (p, q) => MTT.monta({ LUGARES: [{ id: 'x' }], HITOS: {}, ESTADOS: { x: [] }, REINADOS: { x: [['a', 'f:700..710 g:700..712', p && { sede: p }], ['b', 'f:710..720 g:712..720', q && { sede: q }]] } }, 2026).LS[0].R.map(r => [r.im, r.zm]);
  if (j(R('p', 'q')) !== j([[700.5, 712.5], [710.5, 720.5]]) || j(R('p', 'p')) !== j([[700.5, 711.5], [711.5, 720.5]]) || j(R()) !== j(R('p', 'p'))) fail('dos reyes seguidos de sedes distintas se relevan, o dos de la misma no:', j(R('p', 'q')), j(R('p', 'p')), j(R()));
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
/* con quién coincidió algo de principio a fin. De León XI, en 1605, ni el rey de la India ni el sogún: los dos cambiaron ese año, y de la India se nombra el estado; de Etiopía, Yaqob, en su segundo reinado (1604–1606 o 1607). Si solo caben cuatro, son cuatro de esos. Y a la fuerza bruta, con cada estado y cada reinado */
{ const v = MTT.enteros(LSP, 1605, 1606, LSP.length, ['ita']).map(x => (x.r || x.e).id), w = MTT.enteros(LSP, 1605, 1606, 4, ['ita']).map(x => (x.r || x.e).id); if (j(v) !== j(['pachas', 'felipe3', 'enrique4-francia', 'ahmed1', 'yaqob-b', 'abas1', 'mogol', 'wanli']) || w.length !== 4 || w.some(x => !v.includes(x))) fail('todo 1605 estuvieron', j(v), j(w));
  for (const l of LS) for (const x of l.E.concat(propios(l))) { const a = Math.min(MTT.tramo(x)[0], x.i0), b = Math.max(MTT.tramo(x)[1], x.z1); for (const q of MTT.enteros(LS, a, b, 5, [l.id])) { const y = q.r || q.e; if (q.l === l.id || !MTT.firme(y, a) || !MTT.firme(y, b)) fail(y.id, 'no estuvo todo el tiempo que duró', x.id); } } }
/* cómo se llama cada cosa */
{ const T = { estados: { a: 'el Reino', b: 'Larga|la larga|L' }, reinos: { p: 'Pío X', q: 'Wudi|el emperador Wudi' }, f: { etiqueta: s => s.replace('el ', ''), trato: { papa: s => 'el papa ' + s } } };
  for (const [o, v] of [[{ tipo: 'e', id: 'a' }, ['Reino', 'el Reino', 'Reino']], [{ tipo: 'e', id: 'b' }, ['Larga', 'la larga', 'L']], [{ tipo: 'r', id: 'p', t: 'papa' }, ['Pío X', 'el papa Pío X', 'Pío X']], [{ tipo: 'r', id: 'q', t: 'papa' }, ['Wudi', 'el emperador Wudi', 'Wudi']]]) { const n = MTT.nombre(T, o); if (j([n.n, n.f, n.c]) !== j(v)) fail('un nombre no sale como debe:', j(n)); } }
/* A quién se nombra cuando no caben todos. Los lugares se turnan en una rueda (MTT.rueda) que pasa por todos, sean los que sean, y
   en la que dos turnos seguidos no caen en lugares vecinos; cada año va delante el siguiente (MTT.turno), antes y después de
   Cristo, y en tantos años seguidos como lugares, cada uno una vez. Con los catorce de partida, el orden es el que dicen las NOTAS: de cinco en cinco */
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
{ const ids = DEFECTO, p = MTT.rueda(ids.length); if (j(ids.slice().sort((x, y) => p[ids.indexOf(x)] - p[ids.indexOf(y)])) !== j(['mex', 'ita', 'ira', 'and', 'ana', 'ind', 'sah', 'egi', 'chi', 'esp', 'eti', 'jap', 'fra', 'mes'])) fail('la rueda de los turnos no lleva el orden que dicen las NOTAS'); }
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
  if (de(LSP, 1492.5, 6).length !== 6 || MTT.callados(LSP, 1492.5, de(LSP, 1492.5, 6)).length !== 8 || j(MTT.callados(LSP, -2999.5, de(LSP, -2999.5, 6))) !== j(['egi'])) fail('en 1492, con seis nombres, la frase debe callar ocho lugares, y en el 3000 a. C., Egipto:', j(MTT.callados(LSP, 1492.5, de(LSP, 1492.5, 6))), j(MTT.callados(LSP, -2999.5, de(LSP, -2999.5, 6))));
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
   que el imperio esté. Siempre que una de las dos esté ese instante bajo el corte: en el año en que acaba la segunda el corte da
   ya a quien llega (la India de 1947 no es británica), y eso no se notaba mientras ningún otro lugar llevaba ese año su color */
const seguro = (e, a) => (!e.i || num(e.i.b) + .5 <= a) && (!e.z || a <= num(e.z.a) + .5);
const deUnaAOtra = (l, c, a) => l.E.some(x => x.c === c && x.hz && l.E.some(y => y.c === c && y.hi === x.hz && (MTT.toca(x, a, a) || MTT.toca(y, a, a)) && (!x.i || num(x.i.b) + .5 <= a) && (!y.z || a <= num(y.z.a) + .5)));
for (const V of [LSP, LS]) for (let a = num(EJE.min) + .5; a <= HOY; a += 11) { const v = Object.keys(IMPERIOS).map(c => ({ c, en: V.filter(l => l.E.some(e => e.c === c && MTT.toca(e, a, a) && seguro(e, a)) || deUnaAOtra(l, c, a)).map(l => l.id) })).filter(x => x.en.length > 1), w = MTT.imperios(V, a); if (!same(v.map(j), w.map(x => j({ c: x.c, en: x.en }))) || w.some((x, i) => i && x.en.length > w[i - 1].en.length)) { fail('no están los imperios que tocan en', libro(a), j(w)); break; } }
/* Los lugares que se ven. Con cinco inventados, de oeste a este (a b c d e), y de partida a, c y d. Lo que trae un enlace
   (MTT.pide): primero los de partida que conserva, en su orden, y detrás los puestos, por el orden en que llegan; lo que no es un
   lugar no cuenta, ni el que viene dos veces, y con menos de dos no vale. Lo que se escribe (MTT.escribe) es nada si son los de
   partida. Se ven los primeros que caben, de oeste a este, y los últimos en llegar esperan (MTT.visibles, MTT.esperan). Al poner
   (MTT.pon), uno de los de partida vuelve a su sitio entre ellos; y no se quita (MTT.quita) si quedan dos */
{ const O = ['a', 'b', 'c', 'd', 'e'], D = ['a', 'c', 'd'], es = (...v) => j(v), p = t => j(MTT.pide(t, O, D));
  if (p('a,c,d') !== es(...D) || p('d,a,c') !== es(...D) || p('e,a,b') !== es('a', 'e', 'b') || p('b,e,d,a') !== es('a', 'd', 'b', 'e') || p('a,a,c') !== es('a', 'c') || p('a,x,c,constructor,__proto__,') !== es('a', 'c')
    || [' a,c', 'a', '', 'x,y', 'a,x', 'a,a', 'constructor,toString', 'A,C', 'a;c'].some(t => MTT.pide(t, O, D) !== null)) fail('lo que trae un enlace no se convierte en los lugares que pide, o vale con menos de dos');
  if (MTT.escribe(D, D) !== '' || MTT.escribe(['a', 'c'], D) !== 'a,c' || MTT.escribe(['a', 'c', 'd', 'e'], D) !== 'a,c,d,e') fail('los lugares de partida no deben escribirse en el enlace, y los demás van con comas');
  /* Un enlace abre siempre lo mismo (MTT.abre): los lugares que trae y, si no los trae o no valen, los de partida; nunca otros.
     Y los de partida, en una lista nueva: con la misma, quitar un lugar se lo quitaría también a la de partida */
  { const a = t => j(MTT.abre(t, O, D));
    if (a(undefined) !== es(...D) || a('') !== es(...D) || a('a') !== es(...D) || a('x,y') !== es(...D) || a('constructor,toString') !== es(...D) || a('a,c,d') !== es(...D) || a('d,a,c') !== es(...D) || a('e,a,b') !== es('a', 'e', 'b') || a('a,x,c') !== es('a', 'c')
      || MTT.abre(undefined, O, D) === D || MTT.abre('a', O, D) === D) fail('un enlace no abre los lugares que trae o, si no los trae o no valen, los de partida'); }
  if (j(MTT.pon(['a', 'd', 'e'], 'c', D)) !== es('a', 'c', 'd', 'e') || j(MTT.pon(['a', 'd', 'e'], 'b', D)) !== es('a', 'd', 'e', 'b') || MTT.pon(D, 'a', D) !== D || j(MTT.quita(D, 'c')) !== es('a', 'd') || j(MTT.quita(['a', 'd'], 'a')) !== es('a', 'd')
    || j(MTT.visibles(['a', 'd', 'e', 'b'], O, 3)) !== es('a', 'd', 'e') || j(MTT.esperan(['a', 'd', 'e', 'b'], 3)) !== es('b') || j(MTT.visibles(['a', 'd', 'e', 'b'], O, 4)) !== es('a', 'b', 'd', 'e') || MTT.esperan(['a', 'd', 'e', 'b'], 4).length) fail('quitar y poner lugares no deja la lista que debe, o no se ven los primeros que caben');
  /* «Poner todos» (MTT.ponTodos) pone los que faltan hasta donde quepan: primero los de partida que se quitaron, en su orden, y
     después los de la reserva en el suyo (aquí, `e` antes que `b`, que no es el orden del mapa). No quita ninguno, y si no hay
     sitio no cambia nada */
  const R = ['e', 'b'], todos = (Q, n) => j(MTT.ponTodos(Q, D, R, n));
  if (j(MTT.faltan(D, D, R)) !== es('e', 'b') || j(MTT.faltan(['a', 'b'], D, R)) !== es('c', 'd', 'e') || MTT.faltan(['a', 'c', 'd', 'e', 'b'], D, R).length
    || todos(D, 5) !== es('a', 'c', 'd', 'e', 'b') || todos(D, 9) !== es('a', 'c', 'd', 'e', 'b') || todos(D, 4) !== es('a', 'c', 'd', 'e') || todos(D, 3) !== es(...D) || todos(D, 0) !== es(...D)
    || todos(['a', 'b'], 4) !== es('a', 'c', 'd', 'b') || todos(['a', 'b'], 3) !== es('a', 'c', 'b') || todos(['a', 'd', 'e', 'b'], 3) !== es('a', 'd', 'e', 'b') || todos(['a', 'd', 'e', 'b'], 5) !== es('a', 'c', 'd', 'e', 'b')) fail('«Poner todos» no pone los que faltan, en su orden, hasta donde quepan');
  /* todas las listas a las que se llega quitando y poniendo, que son 34: escrita y vuelta a leer, cada una es la misma; los de
     partida van delante y en su orden; se ven de oeste a este los primeros que caben, y entre esos y los que esperan están todos */
  const hechas = new Set(), ver = Q => { const k = Q.join(); if (hechas.has(k)) return; hechas.add(k);
    const t = MTT.escribe(Q, D), primero = Q.findIndex(x => !D.includes(x)); if (t ? j(MTT.pide(t, O, D)) !== j(Q) : k !== D.join()) fail('una lista de lugares no se lee como se escribió:', k);
    if (j(MTT.abre(t || undefined, O, D)) !== j(Q)) fail('el enlace de una lista de lugares no abre esa lista:', k);
    if (Q.length < MTT.MIN_LUGARES || new Set(Q).size !== Q.length || j(Q.filter(x => D.includes(x))) !== j(D.filter(x => Q.includes(x))) || primero >= 0 && Q.slice(primero).some(x => D.includes(x))) fail('en una lista de lugares los de partida no van delante y en su orden, o quedan menos de dos:', k);
    for (let n = 1; n <= O.length + 1; n++) { const v = MTT.visibles(Q, O, n), w = MTT.esperan(Q, n); if (v.length !== Math.min(n, Q.length) || j(v) !== j(O.filter(x => v.includes(x))) || j(w) !== j(Q.slice(n)) || w.some(x => v.includes(x))) fail('no se ven de oeste a este los primeros que caben:', k, n); }
    /* y «Poner todos», con cualquier sitio: deja lo que había, pone los primeros que faltan y nunca más de los que caben; y la
       lista que deja es una de las 34 */
    for (let n = 0; n <= O.length + 1; n++) { const P = MTT.ponTodos(Q, D, R, n), mas = P.filter(x => !Q.includes(x)); if (Q.some(x => !P.includes(x)) || P.length !== Math.max(Q.length, Math.min(n, O.length)) || j(mas.slice().sort()) !== j(MTT.faltan(Q, D, R).slice(0, mas.length).sort())) fail('«Poner todos» no deja la lista que debe:', k, n); ver(P); }
    for (const id of O) { ver(MTT.pon(Q, id, D)); ver(MTT.quita(Q, id)); } };
  ver(D); if (hechas.size !== 34) fail('la prueba de quitar y poner debería pasar por 34 listas, y pasa por', hechas.size);
  /* cuántas filas caben: las que dejan a cada una el alto con que aún asoman sus reinados (MTT.FILA), y nunca menos que las de
     partida; y ese alto es justo aquel desde el que a las bandas les quedan MTT.REINOS píxeles, que es con lo que se dibujan */
  const F = MTT.FILA; if (MTT.caben(13 * F, 13) !== 13 || MTT.caben(14 * F - .01, 13) !== 13 || MTT.caben(14 * F, 13) !== 14 || MTT.caben(100, 13) !== 13 || MTT.caben(27 * F + 5, 13) !== 27 || MTT.caben(0, 2) !== 2) fail('no caben las filas que deben');
  /* Lo que la frase dice por su cuenta (MTT.seDice): lo de un lugar que se ve, lo que no es de ningún lugar de la lista, lo que
     viene de «Hace cuánto» y lo que no era de ningún lugar hasta que llegó el suyo (u); lo de un lugar que no se ve, no, y lo que
     no es un lugar tampoco cuenta como fila */
  { const ix = Object.create(null); ix.a = 0; ix.c = 1; const d = (en, t, u) => MTT.seDice({ en, t, u }, ix);
    if (!d([]) || !d(['a']) || !d(['b', 'c']) || d(['b']) || d(['b', 'd']) || !d(['b'], true) || !d(['b'], false, 1) || d(['b'], false, 0) || d(['constructor']) || d(['toString', '__proto__'])) fail('MTT.seDice no dice lo que debe'); }
  for (let lh = 12; lh <= 62; lh += .25) { const m = MTT.fila(lh); if ((m.hb >= MTT.REINOS) !== (lh >= F) || !(m.ht > 0 && m.zt > 0 && m.hb >= 4) || lh >= 16.5 && m.ht + m.hb > lh + 1e-9) { fail('una fila de', lh, 'px no mide por dentro lo que debe:', j(m)); break; } }
}
/* la página del museo Met: la del periodo de ese año o, si el lugar no la tiene, la más cercana; la de otro lugar, o una concreta */
for (const [c, l, y, p] of [['met', 'esp', 1492, '08/eusi'], ['met', 'esp', 1600, '08/eusi'], ['met', 'esp', 1601, '09/eusi'], ['met', 'esp', 1850, '09/eusi'], ['met', 'fra', -52, '04/euw'], ['met', 'egi', -2000, '02/afe'], ['met', 'egi', -1999, '03/afe'], ['met.egi', 'mes', 1250, '07/afe'], ['met.07cam', 'mex', 1417, '07/cam'], ['met', 'jap', 1989, '11/eaj'], ['met', 'ing', 43, '05/euw'], ['met', 'ing', 1066, '07/euwb'], ['met.08euwb', 'ing', 1603, '08/euwb'], ['met', 'ing', 1603, '09/euwb'], ['met', 'cor', -108, '04/eak'], ['met', 'cor', 1446, '08/eak'], ['met.08eak', 'cor', 1910, '08/eak']]) if (MTT.pagina(LUGARES, c, l, y) !== `https://www.metmuseum.org/toah/ht/${p}.html`) fail('la página del Met de', c, l, y, 'no es', p);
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
/* Una página, una clave. Salvo las de encyclopedia.com que traen entradas de dos obras y de las dos se toma algo: ahí van dos
   claves con la misma dirección, una por obra, y aquí se dice cuáles son (la del Sacro Imperio y la de los Románov) */
const DOS_OBRAS = ['ekos+ncat', 'rrom+ebro'];
{ const E = Object.entries(FUENTES), pares = E.flatMap(([k, f], i) => E.slice(i + 1).filter(([, g]) => g[1] === f[1]).map(([q, g]) => g[0] === f[0] ? k + '=' + q : k + '+' + q));
  if (!same(pares, DOS_OBRAS) || E.some(([, f]) => !/^https?:\/\/[a-z0-9.-]+\/\S*$/i.test(f[1]) || /["<>]/.test(f[1]))) fail('hay una página repetida o mal escrita en FUENTES:', pares.filter(x => !DOS_OBRAS.includes(x)).join(', ')); }
/* Y ninguna clave se escribe dos veces, ni en los datos ni en la tabla de lecturas: la segunda borraría a la primera sin avisar, y
   las dos listas seguirían diciendo lo mismo en lo demás (al añadir Alemania, «lale» ya era la página de Alejandro) */
{ const dat = read('mientras-data.js'), ini = dat.indexOf('const FUENTES = {'), blo = dat.slice(ini, dat.indexOf('\n};', ini)), rep = v => v.filter((k, i) => v.indexOf(k) !== i);
  const k1 = [...blo.matchAll(/(?:^|[\s,{])([a-z0-9]+): \['/g)].map(m => m[1]), k2 = [...read('mientras-lecturas.js').matchAll(/(?:^  |`, )(?:'([^']+)'|([a-z0-9]+)): `/gm)].map(m => m[1] || m[2]);
  if (ini < 0 || k1.length !== Object.keys(FUENTES).length + rep(k1).length || rep(k1).length) fail('en FUENTES hay una clave escrita dos veces, o ya no se saben contar:', rep(k1).join(', '));
  if (k2.length !== Object.keys(LECTURAS).length - 2 + rep(k2).length || rep(k2).length) fail('en mientras-lecturas.js hay una fuente escrita dos veces, o ya no se saben contar:', rep(k2).join(', ')); }

/* ---------- 3. que cuadre ---------- */
/* los lugares, con sus datos completos; y los de partida, que son de ellos y van en su orden, de oeste a este */
if (!same(Object.keys(ESTADOS), LUGARES.map(l => l.id)) || !same(Object.keys(REINADOS), LUGARES.map(l => l.id)) || new Set(LUGARES.map(l => l.id)).size !== LUGARES.length || LUGARES.some(l => !/^[a-z]{3}$/.test(l.id))) fail('los estados o los reinados no son los de los lugares, o un lugar está dos veces o no se llama con tres letras');
if (new Set(DEFECTO).size !== DEFECTO.length || j(PARTIDA.map(l => l.id)) !== j(DEFECTO) || DEFECTO.length < MTT.MIN_LUGARES) fail('los lugares de partida no son lugares de la reserva, o no van en su orden');
/* Son catorce: los que caben en el móvil de referencia (390 × 664) guardándole a cada fila el alto con que asoman sus reinados.
   Eso se mide en el navegador y no aquí (las NOTAS, decisión 85): si un día son otros tantos, hay que volver a medirlo, y con
   ello el alto mínimo de una fila, que sale de lo que les queda en el móvil tumbado más bajo. RESERVA son todos los demás, una
   vez cada uno, en el orden en que los pone «Poner todos» donde no caben todos */
if (DEFECTO.length !== 14) fail('los lugares de partida ya no son catorce: hay que volver a medir cuántos caben y el alto mínimo de fila (las NOTAS, decisiones 85 y 86)');
if (new Set(RESERVA).size !== RESERVA.length || j(RESERVA.slice().sort()) !== j(LUGARES.map(l => l.id).filter(id => !DEFECTO.includes(id)).sort())) fail('RESERVA no son los lugares que no se ven de partida, una vez cada uno');
/* Su orden no sale de ninguna cuenta: es el de la regla que eligió a Etiopía, aplicada una vez tras otra (las NOTAS, decisión 87).
   Va tecleado aquí para que quien añada un lugar o cambie el orden lo razone allí */
if (j(RESERVA) !== j(['cam', 'cor', 'may', 'ale', 'rus', 'ing', 'gre'])) fail('RESERVA ya no va en el orden en que «Poner todos» pone los lugares donde no caben todos: si entra un lugar o cambia el orden, se razona en las NOTAS (decisión 87) y se teclea aquí');
/* los de partida no toman nada prestado de los demás: su dibujo y sus frases no cambian cuando se añade un lugar a la reserva */
for (const l of PARTIDA) for (const [otro] of l.prestado || []) if (!DEFECTO.includes(otro)) fail(l.id, 'es de los lugares de partida y toma prestados los reinados de', otro + ', que no lo es');
{ const e = LS.flatMap(l => l.E.map(x => x.id)), r = LS.flatMap(l => propios(l).map(x => x.id)); for (const v of [e, r]) if (new Set(v).size !== v.length) fail('hay un id repetido:', v.filter((x, i) => v.indexOf(x) !== i).join(', ')); }
/* cada suceso abre o cierra algo, o se ofrece; está en los lugares cuyos estados abre o cierra, y los de «Hace cuánto» son los de allí */
const abren = Object.create(null); for (const l of LS) for (const e of l.E) for (const h of [e.hi, e.hz]) if (h) (abren[h] = abren[h] || new Set()).add(l.id);
for (const h of Object.values(H)) {
  if (!abren[h.id] && !h.p) fail('el suceso', h.id, 'no abre ni cierra nada, y tampoco se ofrece'); if (h.p !== 0 && ![1, 2, 3].includes(h.p)) fail('la preferencia de', h.id, 'no es 1, 2 o 3');
  if (new Set(h.en).size !== h.en.length || h.en.some(i => !lugar(i)) || [...abren[h.id] || []].some(i => !h.en.includes(i))) fail('el suceso', h.id, 'no está en los lugares que le tocan:', h.en.join(' '), 'frente a', [...abren[h.id] || []].join(' '));
}
if (!same(Object.keys(EN_TIEMPO), sucesos('es').map(s => s.id))) fail('EN_TIEMPO no tiene los mismos sucesos que la historia escrita de «Hace cuánto»');
/* En qué lugar pasa cada suceso es una decisión, no una lectura, y de ella sale que tenga fila o vaya a «En otros lugares». La
   de los lugares que se han añadido va tecleada aparte: los suyos, los que ya estaban y ganan un segundo lugar (la Armada, el
   final de la guerra de los Cien Años, Plassey, la guerra del Opio, los cipayos, la Corona en la India, su independencia y la
   guerra de Corea de 1592) y los cinco de ciencia de «Hace cuánto» que ganan fila con Inglaterra. La máquina de vapor, no.
   Los del área maya y los de Etiopía van solo allí, también los que tocan a un lugar de partida (Alvarado y Montejo, a España;
   Adua y la invasión de 1935, a Italia): ponerlos además en él cambiaría lo que se ve de partida (decisión 62 de las NOTAS).
   Con Alemania y Rusia ganan fila seis que no la tenían: la Reforma y la caída del Muro, que eran del mundo, y la imprenta, de
   «Hace cuánto», en Alemania; la Revolución rusa, y la tabla periódica y el Sputnik, de «Hace cuánto», en Rusia. Los que ya
   eran de un lugar de partida no se tocan: la coronación de Otón I y la de Carlomagno siguen siendo solo de Italia y de Francia.
   Grecia y Camboya traen solo los suyos, 29 y 14: ninguno de los que ya estaban gana fila con ellas (Lepanto sigue siendo de
   Italia y de Turquía, y la caída de Constantinopla, de Turquía) */
/* Los trece de la primera versión. De los que llegaron después van tecleados aparte sus sucesos (EN_LUGAR) y, de los que entraron
   tras Corea e Inglaterra, lo demás (SEGUNDA), estén en la reserva o hayan pasado a verse de partida, como Etiopía: que un lugar
   pase a ser de partida no le quita ninguna de estas reglas */
const PRIMEROS = ['mex', 'and', 'sah', 'esp', 'fra', 'ita', 'ana', 'egi', 'mes', 'ira', 'ind', 'chi', 'jap'];
if (PRIMEROS.some(id => !lugar(id)) || new Set(PRIMEROS).size !== 13) fail('PRIMEROS no son los trece lugares de la primera versión');
const EN_LUGAR = {
  ing: 'adn anglos-y-sajones armada carlos1-ejecutado carta-magna cien-anos-acaba cipayos corona-britanica estuardo hannover hastings iglesia-de-inglaterra incendio-de-londres india-independiente opio origen penicilina plantagenet plassey principia restauracion-inglesa revolucion-1688 roma-deja-britania roma-en-britania sajonia-coburgo tudor union-con-escocia vacuna windsor',
  cor: 'budismo-en-corea corea corea-liberada dos-coreas gojoseon goryeo guerra-de-corea han-en-corea hangul japon-en-corea jikji joseon joseon-acaba lelang-cae mongoles-en-corea silla-cae silla-unifica tres-reinos-corea tripitaka',
  may: 'alvarado-vence-a-los-quiches auto-de-mani chichen-itza clasico-maya clasico-maya-acaba estela-29 guerra-de-castas maya-independiente mayapan mayapan-cae montejo-en-yucatan preclasico-maya quiches tayasal-cae teotihuacan-en-tikal',
  eti: 'adua aksum-acaba aksum-cristiana aksum-empieza derg-cae eritrea-independiente etiopia-liberada gondar gran-muere haile-selassie-cae iglesias-de-lalibela italia-invade-etiopia salomonica-empieza zague-empieza',
  ale: 'ale-merovingios ale-oton ale-pipino alemania-capitula augsburgo bula-de-oro bund-acaba bund-empieza dos-alemanias germania hitler-canciller imperio-aleman imprenta lutero muro-de-berlin muro-se-levanta norte-empieza republica-alemana reunificacion rin-acaba rin-empieza sacro-imperio-acaba varo verdun westfalia worms',
  rus: 'batalla-del-hielo bautismo-de-la-rus horda-acaba horda-en-rus ivan4-zar kiev-cae kulikovo moscu-gran-principado napoleon-en-moscu novgorod-cae pedro-emperador revolucion-rusa romanov rus-empieza san-petersburgo siervos sputnik tabla urss-se-disuelve urss-se-funda',
  gre: 'atenas-vencida cae-la-junta ciudades-griegas corinto-destruida cuarta-cruzada democracia-ateniense epidauro filipo2-rey golpe-de-los-coroneles gre-bizancio grecia-independiente grecia-otomana guerra-de-independencia-griega guerras-medicas herulos-en-atenas jorge2-vuelve juegos-de-atenas micenicos-acaban micenicos-empiezan minoicos-acaban minoicos-empiezan palacios-de-creta partenon pidna primeros-juegos-olimpicos queronea reino-de-grecia republica-griega ultimos-juegos-olimpicos',
  cam: 'angkor-cae angkor-empieza angkor-wat camboya-independiente cham-en-angkor chenla-empieza funan-empieza jemeres-rojos monarquia-de-camboya-vuelve paz-de-paris-camboya protectorado-de-camboya republica-jemer vietnam-en-camboya yasodharapura',
};
{ const de = id => [...Object.entries(HITOS).filter(([, v]) => v[0].split(' ').includes(id)).map(([k]) => k), ...Object.entries(EN_TIEMPO).filter(([, v]) => v[0].split(' ').includes(id)).map(([k]) => k)].sort().join(' ');
  if (j(Object.keys(EN_LUGAR).sort()) !== j(LUGARES.map(l => l.id).filter(id => !PRIMEROS.includes(id)).sort())) fail('mientras-check.js no tiene tecleados los sucesos de cada lugar que se añadió después de la primera versión');
  for (const [id, v] of Object.entries(EN_LUGAR)) if (de(id) !== v) fail('los sucesos que pasan en', id, 'no son los tecleados:', de(id));
  if (j(Object.values(H).filter(h => h.t).map(h => [h.id, h.en.join(' ')])) !== j(Object.entries(EN_TIEMPO).map(([k, v]) => [k, v[0]]))) fail('los sucesos de «Hace cuánto» no están en los lugares que dice EN_TIEMPO'); }
for (const l of LS) for (const x of l.E.concat(l.R)) if (x.z && (x.i && (x.i.a > x.z.a || x.i.b > x.z.b) || x.zm < x.im)) fail(x.id, 'acaba antes de empezar');
/* los años sin ningún estado: solo estos, entre lo último que dice una fuente del que acaba y lo primero del que empieza. En el
   área maya, del 950 en que Larousse cierra el Clásico al 967 en que la Unesco pone, como pronto, a los toltecas en Chichén Itzá;
   en Etiopía, del siglo VIII en que acaba Aksum a los zagüe, hacia 1137; en Alemania, de 1813, cuando se deshace la Confederación
   del Rin (Larousse), a la Confederación Germánica de 1815; en Grecia, de hacia 1100 a. C., donde el Met y Larousse cierran lo
   micénico, al siglo VIII a. C. en que Larousse pone el nacimiento de las ciudades */
const HUECOS_E = { mex: [[800, 856]], may: [[950, 967]], ale: [[1813, 1815]], gre: [[-1100, -800]], ana: [[-1166, -800]], eti: [[800, 1137]], mes: [[-2150, -2112], [-1153, -911]], ind: [[300, 318], [550, 606], [647, 700]] };
for (const l of LS) { const v = MTT.huecos({ R: l.E }, l.E.reduce((m, e) => Math.min(m, e.zm), 1e9), HOY + 1).map(p => p.map(libro)); if (j(v) !== j(HUECOS_E[l.id] || [])) fail('los años sin estado de', l.id, 'son', j(v)); }
/* y sin reinado, entre 1400 y 1800, solo estos: nadie reinaba, había guerra por el trono o no hemos encontrado quién lo diga. En
   el área maya, hasta que llegan los reyes de España con Alvarado (1524 o 1530: a medias, 1527). En Etiopía, los cinco tramos
   para los que ninguna fuente leída da emperador: de Dawit I a Zara Yaqob, de Baeda Maryam a Naod, los años de Minas (Larousse
   los imprime con una errata), de Iyasu I a Bakaffa y, desde Iyoas, el «periodo de los príncipes». En Alemania y en Rusia, los
   dos interregnos que la Columbia Encyclopedia pone en sus tablas con ese nombre: 1740-1742 y 1610-1613. En Grecia, hasta que
   llega Mehmed II (entre 1453 y 1460, según la fuente): de los emperadores de Bizancio la fila solo trae a Justiniano y a
   Basilio II, los dos que tiene la de Turquía. En Camboya, los tres tramos que quedan entre los seis reyes que Larousse y el
   diccionario de Gale fechan después de Angkor: hasta Ponhea Yat (1441), de él a Ang Chan I (1516) y de este a Ang Chan II */
const HUECOS_R = { may: [[1400, 1527]], and: [[1400, 1438]], sah: [[1400, 1464], [1591, 1712], [1755, 1770], [1787, 1790]], esp: [[1400, 1406]], ing: [[1649, 1660]], ale: [[1740, 1742]], ita: [[1415, 1417]], gre: [[1400, 1457]], ana: [[1403, 1413]], egi: [[1496, 1501]], rus: [[1610, 1613]], eti: [[1412, 1434], [1478, 1494], [1559, 1563], [1706, 1721], [1769, 1800]], mes: [[1410, 1469], [1490, 1508]], ira: [[1490, 1501], [1747, 1750], [1794, 1796]], ind: [[1412, 1414]], cam: [[1400, 1441], [1467, 1516], [1566, 1797]], jap: [[1425, 1429], [1443, 1449], [1565, 1568], [1598, 1603]] };
for (const l of LS) { const v = MTT.huecos(l, 1400.5, 1800.5).map(p => p.map(libro)); if (j(v) !== j(HUECOS_R[l.id] || [])) fail('los años sin reinado de', l.id, 'entre 1400 y 1800 son', j(v)); }
/* dos reinados a la vez en un lugar, solo si allí mandaban dos a la vez. En el área maya, los reyes de ciudades distintas: Pakal
   (Palenque, 615-683) con Yuknoom Ch'een II (Calakmul, 636-686) y, un año, con Jasaw Chan K'awiil (Tikal, 682-734); este con
   Yuknoom, con 18 Conejo (Copán, 695-738) y con K'ak' Tiliw (Quiriguá, desde 723 o 724), y los dos últimos entre sí. En
   Alemania, uno de los dos solapes que trae la tabla de la Columbia: Otón IV (1208-1215) con Federico II (desde 1212), su
   rival. El otro, Federico II (hasta 1250) con su hijo Conrado IV («1237–54»), no: a Conrado lo eligieron en vida del padre, y
   la fila lo cuenta desde 1250, como Larousse. En Camboya, los dos solapes que trae la cronología del Museo Nacional: Jayavarman IV
   (hacia 921-940), que reinó en Koh Ker mientras en Angkor seguían Harshavarman I (910-hacia 922) e Isanavarman II (hacia
   922-928); y Jayaviravarman (1002-1010) con Suryavarman I (desde 1002), que se disputaron el trono */
const A_LA_VEZ = ['pakal+yuknoom-cheen', 'pakal+jasaw-chan-kawiil', 'yuknoom-cheen+jasaw-chan-kawiil', 'jasaw-chan-kawiil+waxaklajuun', 'jasaw-chan-kawiil+kak-tiliw', 'waxaklajuun+kak-tiliw', 'oton4+federico2-sacro', 'tutmosis3+hatshepsut', 'shahruj+qara-yusuf', 'shahruj+iskandar', 'shahruj+jahan-shah', 'harshavarman1+jayavarman4', 'jayavarman4+isanavarman2', 'jayaviravarman+suryavarman1'], juntos = [];
for (const l of LS) for (const x of propios(l)) for (const y of propios(l)) if (x !== y && x.im <= y.im && y.im < x.zm && y.im < y.zm) juntos.push(x.id + '+' + y.id);
if (!same(juntos, A_LA_VEZ)) fail('reinan a la vez en un mismo lugar', juntos.join(', '));
for (const l of LS) for (const r of l.R) if (!l.E.some(e => e.im < r.zm && e.zm > r.im)) fail('el reinado', r.id, 'cae en', l.id, 'donde no hay ningún estado');
/* donde se cuentan los reinados no falta ninguno: entre qué años, los que hubo y los años sin nadie. Contado aparte: del papa
   206 al 255; del sultán 5 al 36, y tres que reinaron dos veces; diecisiete eras Ming y diez Qing. Los que duraron días también
   están (Pío III, Taichang, Cuitláhuac). En Inglaterra, de Guillermo I a Carlos III van 41, con Guillermo III y María II
   contados una vez; y además Juana Grey, los dos que volvieron al trono (Enrique VI y Eduardo IV) y Guillermo III ya solo. De
   ellos, cuatro normandos, cinco Tudor con Juana Grey aparte y seis Hannover. En Corea, los 27 reyes de Joseon: Sejong es el
   cuarto, y Yeongjo y Jeongjo llenan de 1724 a 1800. En Alemania, de Alberto II (1438) a Francisco II (1806), los 18 de la tabla
   de la Columbia, que no deja fuera a ninguno desde 936; antes de 1438 la fila calla a los antirreyes y a los rivales del
   Interregno, y por eso no se cuenta. Entre 1600 y 1700 reinan cinco, de Rodolfo II a Leopoldo I. En Rusia, de Iván III (1462) a
   Nicolás II (1917), las 26 líneas de la otra tabla de la Columbia, con Iván V y Pedro I en una sola; de ellas, 18 desde Miguel
   Románov, y nueve entre 1700 y 1800, de Pedro I a Pablo I. En Grecia, los siete reyes que hubo de Otón I (1832) a Constantino II
   (1973), con los dos que volvieron al trono, Constantino I y Jorge II, contados otra vez; y de 1924 a 1935, la república */
const COMPLETOS = { mex: [[1372, 1521, 11]], and: [[1438, 1533, 4]], esp: [[1406, 1868, 20], [1406, HOY, 25]], fra: [[1380, 1792, 15], [1799, 1870, 5], [1380, 1870, 15 + 5]], ita: [[1417, 1878, 255 - 206 + 1], [1521, 1821, 35]], ana: [[1413, 1922, 36 - 5 + 1 + 3], [1521, 1821, 22]],
  ira: [[1501, 1722, 9]], ind: [[1414, 1553, 11]], chi: [[1368, 1911, 17 + 10], [1521, 1821, 13]], jap: [[1368, 1573, 14], [1603, 1868, 15]],
  ing: [[1066, HOY, 41 + 1 + 2 + 1], [1066, 1154, 4], [1485, 1603, 5 + 1], [1714, 1901, 6]], cor: [[1392, 1910, 27], [1392, 1450, 4], [1724, 1800, 2]],
  ale: [[1438, 1806, 18], [1600, 1700, 5]], rus: [[1462, 1917, 26], [1613, 1917, 18], [1700, 1800, 9]], gre: [[1832, 1973, 7 + 2], [1900, 1950, 5 + 2]] };
const HASTA = { mex: 1521, and: 1533, ita: 1878, ira: 1722, ind: 1553, jap: 1868, cor: 1910, ale: 1806, rus: 1917, gre: 1973 };                      /* las demás llegan a hoy, o al último que reinó */
const SIN_NADIE = { esp: [[1868, 1870], [1931, 1975]], ing: [[1649, 1660]], fra: [[1848, 1852]], ale: [[1740, 1742]], rus: [[1610, 1613]], gre: [[1924, 1935]], jap: [[1425, 1429], [1443, 1449], [1565, 1568], [1598, 1603]] };
if (!same(LUGARES.filter(l => l.todos).map(l => l.id), Object.keys(COMPLETOS))) fail('no son los lugares donde se cuentan los reinados');
for (const [id, v] of Object.entries(COMPLETOS)) {
  const l = lugar(id), a0 = v[0][0], fin = l.todos[0][1] || HOY; if (l.todos[0][1] !== HASTA[id]) fail('la lista completa de', id, 'debería acabar en', HASTA[id] || 'hoy'); if (l.todos.length !== 1 || l.todos[0][0] !== a0) fail('la lista completa de', id, 'debería empezar en', a0);
  for (const [a, b, n] of v) if (MTT.cuantos(l, num(a) + .5, num(b) + .5) !== n) fail('entre', a, 'y', b, 'reinaron en', id, n + ', y salen', MTT.cuantos(l, num(a) + .5, num(b) + .5));
  if (MTT.cuantos(l, num(a0) - .5, num(a0) + 9.5) || l.todos[0][1] && MTT.cuantos(l, fin - 9.5, fin + 1.5)) fail('se cuentan reinados de', id, 'fuera de los años en que la lista está completa');
  const h = MTT.huecos({ R: propios(l) }, a0 + .5, Math.min(fin, Math.max(...propios(l).filter(r => !r.g).map(r => r.zm))) + .5).map(p => p.map(libro)).filter(p => p[1] - p[0] > 1); if (j(h) !== j(SIN_NADIE[id] || [])) fail('los años sin nadie en', id, 'son', j(h));
}
/* cuánto duró un reinado: de año a año y, las eras chinas, por años enteros. La de Kangxi, 61, la más larga; la de Qianlong, 60 */
for (const [l, id, n] of [['chi', 'kangxi', 61], ['chi', 'qianlong', 60], ['chi', 'taichang', 1], ['esp', 'felipe2', 42], ['fra', 'luis14', 72], ['ita', 'leon11', 0], ['ing', 'victoria', 64], ['ing', 'isabel2-inglaterra', 70], ['ing', 'juana-grey', 0], ['ing', 'eduardo8', 0], ['cor', 'yeongjo', 52], ['cor', 'sejong', 32]]) if (j(MTT.dura(rey(lugar(l), id))) !== j([n, n])) fail('el reinado', id, 'no duró', n, 'sino', j(MTT.dura(rey(lugar(l), id))));
if (MTT.cuantos(lugar('egi'), 1500.5, 1510.5) || MTT.cuantos(lugar('mex'), 1600.5, 1700.5)) fail('se cuentan reinados de un lugar sin la lista completa, o los de quien reina en otro');
/* el suceso que abre o cierra un reinado y el reinado dicen lo mismo, o al menos sus dudas se tocan. i, empieza; z, acaba */
const PAREJAS = `augusto-emperador i augusto, roma-en-egipto z cleopatra7, sargon-de-acad i sargon, persepolis-cae z dario3, harsha i harshavardhana, harsha-muere z harshavardhana, piramide i zoser, mamelucos i aybak, saladino-en-egipto i saladino,
  osman i osman1, ankara z bayaceto1, constantinopla-cae i nada, songhai-empieza i sonni-ali, tondibi z askia-ishaq2, segu-empieza i biton, ismail i ismail1, safavidas-caen z husein, nader i nader, zand-acaban z lotf-ali, kayar-acaban z ahmad-kayar,
  otomanos-en-el-cairo z qansuh, mehmet-ali i mehmet-ali, panipat i babur, panipat z ibrahim-lodi, corona-britanica z bahadur2, incas-se-expanden i pachacutec, cuzco-cae z huascar-y-atahualpa, tenochtitlan-cae z cuauhtemoc, triple-alianza i itzcoatl,
  carlos-en-espana i carlos1, borbones-en-espana i felipe5, gloriosa z isabel2, restauracion-espanola i alfonso12, segunda-republica z alfonso13, muere-franco i juan-carlos1, borbones-en-francia i enrique4-francia, borbones-en-francia z enrique3,
  republica-francesa z luis16, republica-francesa i convencion, cae-napoleon z napoleon, cae-napoleon i luis18, luis-felipe i luis-felipe, luis-felipe z carlos10, febrero-1848 z luis-felipe, segundo-imperio i napoleon3, tercera-republica z napoleon3,
  sultanato-abolido z mehmed6, china-se-unifica i qin-shi-huang, ming i hongwu, pekin-cae z chongzhen, pekin-cae i shunzhi, republica-de-china z puyi, muromachi-acaba z yoshiaki, muromachi-acaba i nobunaga, edo i ieyasu, meiji z yoshinobu,
  hastings i guillermo1, plantagenet z esteban, plantagenet i enrique2-inglaterra, tudor z ricardo3, tudor i enrique7, estuardo z isabel1, estuardo i jacobo1, carlos1-ejecutado z carlos1-inglaterra, restauracion-inglesa i carlos2-inglaterra, revolucion-1688 z jacobo2,
  hannover z ana-estuardo, hannover i jorge1, sajonia-coburgo z victoria, sajonia-coburgo i eduardo7, windsor z eduardo7, windsor i jorge5, goryeo i wang-geon, joseon i taejo, joseon-acaba z sunjong, japon-en-corea z sunjong,
  germania i conrado1, sacro-imperio-acaba z francisco2-sacro, imperio-aleman i guillermo1-aleman, republica-alemana z guillermo2-aleman, rus-empieza i oleg, romanov i miguel-romanov, revolucion-rusa z nicolas2,
  filipo2-rey i filipo2-macedonia, pidna z perseo, reino-de-grecia i oton1-grecia, republica-griega z jorge2-grecia, jorge2-vuelve i jorge2b-grecia, angkor-empieza i jayavarman2, cham-en-angkor z tribhuvanadityavarman, monarquia-de-camboya-vuelve i sihanouk-b`;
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
/* Qué bandas llevan el color de cada imperio, tecleado aparte: que un imperio esté en tres lugares no dice cuáles de sus bandas
   lo llevan. En Inglaterra, el británico va de los Hannover a hoy (decisión 54 de las NOTAS) y Roma, en la Britania romana. Con
   Alemania, los carolingios pasan a tres lugares y ganan color; y los mongoles ganan la fila de Rusia, con la Horda de Oro. Con
   Grecia, Roma y los otomanos ganan una fila: la Grecia romana y la bizantina, y la otomana. Con Camboya, el imperio colonial
   francés llegaría a tres lugares (el Sudán francés, el protectorado de Camboya y la Francia de 1830 a 1958), pero no lleva
   color: en la paleta no queda un noveno que se lea como los otros ocho. Lo eligió el autor, con lo medido delante (decisión 81
   de las NOTAS), y es la primera excepción a la regla de los tres lugares */
const DE_COLOR = {
  persia: 'ana.ana-persa egi.egi-persa egi.egi-persa2 mes.mes-persa ira.aquemenidas', roma: 'esp.hispania ing.britania fra.galia ita.roma-republica ita.roma-imperio ita.italia-bizantina gre.gre-roma gre.gre-bizancio ana.ana-roma ana.bizancio egi.egi-roma egi.egi-bizancio',
  califato: 'esp.al-andalus-califal egi.egi-califato egi.egi-califato2 mes.mes-califato ira.ira-califato', carolingio: 'fra.carolingios ale.ale-carolingios ita.italia-carolingia', mongol: 'rus.horda-de-oro mes.mes-mongoles ira.ira-mongoles chi.yuan', otoman: 'gre.gre-otomano ana.otomano egi.egi-otomano mes.mes-otomano mes.mes-otomano2',
  hispana: 'mex.nueva-espana may.maya-espanol and.peru-virreinato esp.reyes-catolicos esp.austrias esp.borbones-espana ita.italia-espanola', britan: 'ing.hannover ing.sajonia-coburgo ing.windsor egi.egi-britanico mes.mes-britanico ind.compania ind.raj',
};
if (!same(Object.keys(DE_COLOR), Object.keys(IMPERIOS))) fail('mientras-check.js no tiene tecleadas las bandas de cada imperio');
for (const [c, v] of Object.entries(DE_COLOR)) { const w = LS.flatMap(l => l.E.filter(e => e.c === c).map(e => l.id + '.' + e.id)).join(' '); if (w !== v) fail('las bandas con el color de', c, 'no son las tecleadas:', w); }
/* Y los colores, en su orden, son los que se midieron unos contra otros (NOTAS, decisiones 75 y 82): encendidos y apagados sobre el
   fondo, con vista normal y con las tres dicromacias, y contra el gris de las bandas sin color tal como lo pinta la página. Uno nuevo
   o cambiado se mide antes, y entonces se corrige aquí */
const MEDIDOS = 'persia #a486d7 · roma #b8492e · califato #b49a2f · carolingio #16786f · mongol #994caa · otoman #348dcf · hispana #47aa62 · britan #ca5794';
if (Object.entries(IMPERIOS).map(([k, v]) => k + ' ' + v).join(' · ') !== MEDIDOS) fail('los colores de los imperios no son los medidos, o no van en su orden (decisiones 75 y 82 de las NOTAS): un color nuevo o cambiado se mide antes contra los demás');
/* Y cuáles se llaman como su lugar y por eso ninguna frase las nombra (v: -1): sin eso, con Corea en pantalla la frase de hoy
   nombraría «las dos Coreas», que es decir otra vez el lugar */
const COMO_SU_LUGAR = 'mex.mexico may.maya-hoy and.peru sah.mali-republica ale.alemania ita.italia gre.grecia ana.turquia egi.egipto rus.rusia eti.etiopia mes.irak ind.india cam.camboya cor.dos-coreas';
{ const w = LS.flatMap(l => l.E.filter(e => e.v === -1).map(e => l.id + '.' + e.id)).join(' '); if (w !== COMO_SU_LUGAR) fail('los estados que se llaman como su lugar no son los tecleados:', w); }
/* Cuando dos bandas coinciden en una fila, cuál va debajo (o: 1). En los dos lugares de la segunda tanda, tecleado aparte: en el
   área maya, los reinos de las tierras altas, al sur, bajo los del norte de Yucatán, como los ordena el Met; en Etiopía, la
   ocupación italiana bajo la dinastía, que no se interrumpe. Sin eso iría arriba la que llegó antes. En Rusia, la Horda de Oro
   bajo los principados y bajo Moscú, que son de quienes es la lista de príncipes, como Granada bajo Castilla. En Grecia son
   cuatro: la Creta minoica bajo lo micénico (la isla, al sur del continente); Macedonia bajo las ciudades, con sus reyes; los
   estados latinos bajo Bizancio, y la Grecia de la independencia bajo los otomanos, a los que quita el sitio. En Camboya, el
   protectorado francés bajo el reino, que no se interrumpe y es de quien son los reyes */
const DEBAJO = { may: 'quiches', eti: 'etiopia-italiana', rus: 'horda-de-oro', gre: 'minoicos macedonia estados-latinos estado-griego', cam: 'camboya-francesa' };
for (const [k, v] of Object.entries(DEBAJO)) { const l = LS.find(l => l.id === k), w = l.E.filter(e => e.o).map(e => e.id).join(' '), t = l.E.flatMap(e => e.tramos.filter(t => t.n > 1).map(t => [e.id, t.k])), V = v.split(' ');
  if (w !== v || V.some(q => !t.some(([id]) => id === q)) || t.some(([id, n]) => V.includes(id) !== (n > 0))) fail('en', k, 'no va debajo la banda tecleada (' + v + ') cuando coincide con otra:', w, j(t)); }
/* Y de cuándo a cuándo. Una banda que va debajo coincide con otras a propósito, y por eso ni los huecos ni las coincidencias de su
   fila delatan que empiece o acabe en otro hito: acabar Macedonia en la destrucción de Corinto, y no en Pidna, pasaba. Tecleado
   aparte: el primer año que alguna fuente da a su principio y el último que alguna da a su final */
const DEBAJO_DE_A = { quiches: [1200, 1530], 'etiopia-italiana': [1935, 1941], 'horda-de-oro': [1237, 1480], minoicos: [-3000, -1100], macedonia: [-360, -168], 'estados-latinos': [1204, 1460], 'estado-griego': [1822, 1832], 'camboya-francesa': [1863, 1953] };
{ const v = LS.filter(l => l.id in DEBAJO).flatMap(l => l.E.filter(e => e.o).map(e => [e.id, [e.i.a, e.z.b]]));
  if (v.length !== Object.keys(DEBAJO_DE_A).length || v.some(([id, x]) => j(x) !== j(DEBAJO_DE_A[id]))) fail('las bandas que van debajo no van de cuándo a cuándo está tecleado (DEBAJO_DE_A):', j(v)); }
/* lo que se presta: los reinados de otro lugar, durante un estado de aquí. Y `suyo`, que hace de aquí a quien en su casa es ajeno
   a todos, solo lo lleva un préstamo: el de Alejandro a Grecia, donde es el rey de Macedonia */
for (const l of LUGARES) for (const [otro, id, op = {}] of l.prestado || []) if (!lugar(otro) || !ESTADOS[l.id].some(e => e[0] === id) || Object.keys(op).some(k => !['solo', 'sin', 'suyo'].includes(k)) || (op.solo || op.sin || []).some(r => !REINADOS[otro].some(x => x[0] === r))) fail(l.id, 'pide prestado algo que no existe:', otro, id);
{ const v = LUGARES.flatMap(l => (l.prestado || []).filter(p => p[2] && 'suyo' in p[2]).map(p => [l.id, p[0], p[1], p[2].suyo, (p[2].solo || []).join(' ')])); if (j(v) !== j([['gre', 'ira', 'macedonia', true, 'alejandro']])) fail('los préstamos que hacen suyo a un ajeno no son el tecleado:', j(v)); }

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
/* y las de los lugares que no son de partida, tecleadas igual: los reyes de Inglaterra, de las dos listas que coinciden (el museo
   Met y la Casa Real); los de Corea, de la del Met */
const COINCIDEN_2 = {
  '-250': 'cor gojoseon', '-44': 'cor comandancias, cor tres-reinos-corea', '50': 'ing britania', '100': 'ing britania, cor comandancias, cor tres-reinos-corea', '476': 'ing anglosajones, cor tres-reinos-corea', '732': 'ing anglosajones, cor silla',
  '925': 'ing anglosajones/athelstan, cor silla, cor goryeo/wang-geon', '1000': 'ing anglosajones, cor goryeo', '1150': 'ing normandos/esteban, cor goryeo', '1215': 'ing plantagenet/juan-sin-tierra, cor goryeo', '1274': 'ing plantagenet/eduardo1, cor goryeo',
  '1324': 'ing plantagenet/eduardo2, cor goryeo', '1375': 'ing plantagenet/eduardo3, cor goryeo', '1402': 'ing plantagenet/enrique4-inglaterra, cor joseon/taejong', '1431': 'ing plantagenet/enrique6, cor joseon/sejong', '1446': 'ing plantagenet/enrique6, cor joseon/sejong',
  '1453': 'ing plantagenet/enrique6, cor joseon/danjong', '1492': 'ing tudor/enrique7, cor joseon/seongjong', '1519': 'ing tudor/enrique8, cor joseon/jungjong', '1571': 'ing tudor/isabel1, cor joseon/seonjo', '1588': 'ing tudor/isabel1, cor joseon/seonjo',
  '1601': 'ing tudor/isabel1, cor joseon/seonjo', '1631': 'ing estuardo/carlos1-inglaterra, cor joseon/injo', '1656': 'ing republica-inglesa/-, cor joseon/hyojong', '1683': 'ing estuardo2/carlos2-inglaterra, cor joseon/sukjong', '1700': 'ing estuardo2/guillermo3, cor joseon/sukjong',
  '1750': 'ing hannover/jorge2, cor joseon/yeongjo', '1789': 'ing hannover/jorge3, cor joseon/jeongjo', '1810': 'ing hannover/jorge3, cor joseon/sunjo', '1848': 'ing hannover/victoria, cor joseon/heonjong', '1869': 'ing hannover/victoria, cor joseon/gojong',
  '1900': 'ing hannover/victoria, cor joseon/gojong', '1905': 'ing sajonia-coburgo/eduardo7, cor joseon/gojong', '1914': 'ing windsor/jorge5, cor corea-japonesa/-', '1937': 'ing windsor/jorge6, cor corea-japonesa/-', '1946': 'ing windsor/jorge6, cor corea-ocupada/-',
  '1969': 'ing windsor/isabel2-inglaterra, cor dos-coreas/-', '2000': 'ing windsor/isabel2-inglaterra, cor dos-coreas', '2025': 'ing windsor/carlos3-inglaterra, cor dos-coreas',
};
/* y las del área maya y de Etiopía, tecleadas del cuaderno de lecturas. En el área maya reinan varios a la vez, cada uno en su
   ciudad: hacia 650, Pakal y Yuknoom Ch'een II; en 732, Jasaw Chan K'awiil, 18 Conejo y K'ak' Tiliw. Con el dominio español
   reinan los de España, menos José I. En Etiopía, «-» en los años para los que ninguna fuente leída da emperador (1375, 1431,
   1492, de 1769 a 1855, 1869 y 1914, entre Menelik II y Zauditu); bajo la ocupación italiana sigue contando Haile Selassie */
const COINCIDEN_3 = {
  '-250': 'may mayas-preclasico', '-44': 'may mayas-preclasico', '100': 'may mayas-preclasico, eti aksum', '340': 'may mayas-clasico/-, eti aksum/ezana', '430': 'may mayas-clasico/yax-kuk-mo', '476': 'may mayas-clasico/-, eti aksum/-',
  '650': 'may mayas-clasico/pakal, may mayas-clasico/yuknoom-cheen', '700': 'may mayas-clasico/jasaw-chan-kawiil, may mayas-clasico/waxaklajuun', '732': 'may mayas-clasico/jasaw-chan-kawiil, may mayas-clasico/waxaklajuun, may mayas-clasico/kak-tiliw, eti aksum',
  '760': 'may mayas-clasico/kak-tiliw', '800': 'may mayas-clasico/-', '1100': 'may chichen-itza/-', '1200': 'eti zague/lalibela', '1274': 'may mayapan, may quiches, eti salomonica/yekuno-amlak', '1324': 'may mayapan, may quiches, eti salomonica/amda-seyon',
  '1375': 'may mayapan, eti salomonica/-', '1402': 'may mayapan/-, may quiches, eti salomonica/dawit1', '1431': 'may mayapan/-, may quiches, eti salomonica/-', '1453': 'may yucatan-provincias, may quiches, eti salomonica/zara-yaqob',
  '1492': 'may yucatan-provincias/-, may quiches, eti salomonica/-', '1519': 'may yucatan-provincias/-, may quiches, eti salomonica/lebna-dengel', '1571': 'may maya-espanol/felipe2, eti salomonica/sarsa-dengel', '1601': 'may maya-espanol/felipe3, eti salomonica/yaqob',
  '1631': 'may maya-espanol/felipe4, eti salomonica/susenyos', '1656': 'may maya-espanol/felipe4, eti salomonica/fasilides', '1683': 'may maya-espanol/carlos2, eti salomonica/iyasu1', '1750': 'may maya-espanol/fernando6, eti salomonica/iyasu2',
  '1789': 'may maya-espanol/carlos4, eti salomonica/-', '1810': 'may maya-espanol/-, eti salomonica/-', '1848': 'may maya-hoy, eti salomonica/-', '1869': 'may maya-hoy, eti salomonica/-', '1900': 'may maya-hoy, eti salomonica/menelik2', '1914': 'eti salomonica/-',
  '1937': 'eti salomonica/haile-selassie, eti etiopia-italiana', '1969': 'may maya-hoy, eti salomonica/haile-selassie', '1980': 'eti derg/-', '2000': 'may maya-hoy, eti etiopia/-', '2025': 'may maya-hoy/-, eti etiopia/-',
};
/* y las de Alemania y Rusia, tecleadas de sus cuadernos de lecturas. En Alemania, dos emperadores a la vez en 1213 (Otón IV y su
   rival Federico II) y uno solo en 1240 (Federico II: a Conrado IV, elegido rey en 1237, la fila lo cuenta desde 1250); nadie en 1260, en el Interregno, ni en 1741; y ningún nombre
   debajo de las confederaciones ni de las repúblicas. En Rusia, nadie hacia 1230 (entre Vsévolod III y Alejandro Nevski ninguna
   fuente leída da príncipe), ni en 1612; y desde 1917, sin nombres. De 1240 a mediados del XV, la Horda de Oro comparte la fila */
const COINCIDEN_4 = {
  '600': 'ale ale-merovingios', '800': 'ale ale-carolingios', '900': 'rus rus-de-kiev/oleg', '925': 'ale germania/enrique1-germania', '950': 'ale germania/oton1, rus rus-de-kiev/olga', '1000': 'ale ale-sacro-imperio/oton3, rus rus-de-kiev/vladimir1',
  '1040': 'ale ale-sacro-imperio/enrique3-sacro, rus rus-de-kiev/yaroslav', '1100': 'ale ale-sacro-imperio/enrique4-sacro, rus rus-de-kiev/sviatopolk2', '1120': 'ale ale-sacro-imperio/enrique5-sacro, rus rus-de-kiev/monomaco',
  '1160': 'ale ale-sacro-imperio/federico1-sacro, rus rus-de-kiev/andres-bogoliubski', '1200': 'ale ale-sacro-imperio/felipe-de-suabia, rus rus-de-kiev/vsevolod3', '1213': 'ale ale-sacro-imperio/oton4, ale ale-sacro-imperio/federico2-sacro',
  '1230': 'ale ale-sacro-imperio/federico2-sacro, rus rus-de-kiev/-', '1240': 'ale ale-sacro-imperio/federico2-sacro', '1260': 'ale ale-sacro-imperio/-, rus principados-rusos/alejandro-nevski, rus horda-de-oro',
  '1300': 'ale ale-sacro-imperio/alberto1, rus principados-rusos/daniel-de-moscu, rus horda-de-oro', '1350': 'ale ale-sacro-imperio/carlos4-sacro, rus moscu/simeon, rus horda-de-oro', '1375': 'ale ale-sacro-imperio/carlos4-sacro, rus moscu/dmitri-donskoi, rus horda-de-oro',
  '1402': 'ale ale-sacro-imperio/roberto-del-palatinado, rus moscu/vasili1, rus horda-de-oro', '1431': 'ale ale-sacro-imperio/segismundo, rus moscu/vasili2, rus horda-de-oro', '1453': 'ale ale-sacro-imperio/federico3-sacro, rus moscu/vasili2',
  '1492': 'ale ale-sacro-imperio/federico3-sacro, rus moscu/ivan3', '1521': 'ale ale-sacro-imperio/carlos5, rus moscu/vasili3', '1571': 'ale ale-sacro-imperio/maximiliano2, rus zarato-ruso/ivan4', '1601': 'ale ale-sacro-imperio/rodolfo2, rus zarato-ruso/boris-godunov',
  '1612': 'rus zarato-ruso/-', '1631': 'ale ale-sacro-imperio/fernando2-sacro, rus zarato-ruso/miguel-romanov', '1656': 'ale ale-sacro-imperio/fernando3-sacro, rus zarato-ruso/alejo', '1683': 'ale ale-sacro-imperio/leopoldo1, rus zarato-ruso/ivan5-y-pedro1',
  '1700': 'ale ale-sacro-imperio/leopoldo1, rus zarato-ruso/pedro1', '1741': 'ale ale-sacro-imperio/-', '1750': 'ale ale-sacro-imperio/francisco1-sacro, rus imperio-ruso/isabel-de-rusia', '1789': 'ale ale-sacro-imperio/jose2, rus imperio-ruso/catalina2',
  '1810': 'ale confederacion-del-rin/-, rus imperio-ruso/alejandro1', '1848': 'ale confederacion-germanica/-, rus imperio-ruso/nicolas1', '1869': 'ale alemania-del-norte/-, rus imperio-ruso/alejandro2', '1900': 'ale imperio-aleman/guillermo2-aleman, rus imperio-ruso/nicolas2',
  '1920': 'ale weimar/-, rus rusia-sovietica/-', '1925': 'ale weimar/-, rus union-sovietica/-', '1937': 'ale tercer-reich/-, rus union-sovietica/-', '1946': 'ale ocupacion-aliada/-', '1969': 'ale dos-alemanias/-, rus union-sovietica/-', '2000': 'ale alemania/-, rus rusia/-', '2025': 'ale alemania/-, rus rusia/-',
};
/* y las de Grecia y Camboya, tecleadas de sus cuadernos de lecturas. En Grecia, las ciudades no llevan nombre, ni Macedonia de 323
   a 277 a. C.; Alejandro es de Macedonia; bajo Roma, los emperadores que tiene la fila de Italia (ninguno antes de Augusto); bajo
   Bizancio, solo Justiniano y Basilio II; bajo los otomanos, los sultanes; de 1822 a 1832, el estado de la independencia, sin
   nadie; la república de 1924, sin nadie, y Constantino II, hasta 1973, al lado de la dictadura. En Camboya, los reyes de la lista
   del Museo Nacional: dos a la vez hacia 925 y en 1005, nadie durante la ocupación cham (1179) ni después de 1327; luego, los que
   fecha Larousse, con nadie entre ellos; el protectorado comparte la fila con el reino, y de 1960 a 1970 no hay rey */
const COINCIDEN_5 = {
  '-2540': 'gre minoicos', '-1250': 'gre minoicos, gre micenicos', '-480': 'gre ciudades-griegas/-', '-350': 'gre ciudades-griegas, gre macedonia/filipo2-macedonia', '-331': 'gre macedonia/alejandro', '-325': 'gre macedonia/alejandro',
  '-300': 'gre ciudades-griegas, gre macedonia/-', '-250': 'gre macedonia/antigono-gonatas', '-230': 'gre macedonia/demetrio2-macedonia', '-200': 'gre macedonia/filipo5-macedonia', '-170': 'gre macedonia/perseo', '-160': 'gre ciudades-griegas/-',
  '-44': 'gre gre-roma/-', '100': 'gre gre-roma/trajano, cam funan', '300': 'gre gre-roma/diocleciano', '340': 'cam funan', '476': 'gre gre-bizancio/-, cam funan', '540': 'gre gre-bizancio/justiniano', '650': 'cam chenla', '732': 'gre gre-bizancio/-, cam chenla',
  '820': 'cam angkor/jayavarman2', '850': 'cam angkor/jayavarman3', '880': 'cam angkor/indravarman1', '925': 'cam angkor/isanavarman2, cam angkor/jayavarman4', '950': 'cam angkor/rajendravarman', '1000': 'gre gre-bizancio/basilio2',
  '1005': 'cam angkor/jayaviravarman, cam angkor/suryavarman1', '1040': 'cam angkor/suryavarman1', '1060': 'cam angkor/udayadityavarman2', '1100': 'gre gre-bizancio/-, cam angkor/jayavarman6', '1120': 'cam angkor/suryavarman2', '1160': 'cam angkor/yasovarman2',
  '1179': 'cam angkor/-', '1200': 'cam angkor/jayavarman7', '1230': 'cam angkor/indravarman2', '1274': 'gre gre-bizancio/-, gre estados-latinos, cam angkor/jayavarman8', '1300': 'cam angkor/srindravarman', '1324': 'cam angkor/srindrajayavarman',
  '1375': 'cam angkor/-', '1402': 'gre gre-bizancio/-, gre estados-latinos, cam angkor/-', '1431': 'gre gre-bizancio/-, gre estados-latinos', '1453': 'cam camboya-reino/ponhea-yat', '1492': 'gre gre-otomano/bayaceto2, cam camboya-reino/-',
  '1519': 'gre gre-otomano/selim1, cam camboya-reino/ang-chan1', '1571': 'gre gre-otomano/selim2, cam camboya-reino/-', '1601': 'gre gre-otomano/mehmed3, cam camboya-reino/-', '1631': 'gre gre-otomano/murad4', '1656': 'gre gre-otomano/mehmed4',
  '1683': 'gre gre-otomano/mehmed4, cam camboya-reino/-', '1750': 'gre gre-otomano/mahmud1, cam camboya-reino/-', '1776': 'gre gre-otomano/abdulhamid1', '1789': 'gre gre-otomano/selim3, cam camboya-reino/-', '1810': 'gre gre-otomano/mahmud2, cam camboya-reino/ang-chan2',
  '1825': 'gre gre-otomano/mahmud2, gre estado-griego', '1831': 'gre estado-griego/-', '1840': 'cam camboya-reino/ang-mei', '1848': 'gre reino-de-grecia/oton1-grecia', '1850': 'cam camboya-reino/ang-duong', '1869': 'gre reino-de-grecia/jorge1-grecia, cam camboya-reino/norodom, cam camboya-francesa',
  '1900': 'gre reino-de-grecia/jorge1-grecia, cam camboya-reino/norodom, cam camboya-francesa', '1914': 'gre reino-de-grecia/constantino1-grecia, cam camboya-reino/sisowath, cam camboya-francesa', '1918': 'gre reino-de-grecia/alejandro1-grecia',
  '1921': 'gre reino-de-grecia/constantino1b-grecia', '1923': 'gre reino-de-grecia/jorge2-grecia', '1930': 'gre republica-griega/-', '1937': 'gre reino-de-grecia2/jorge2b-grecia, cam camboya-reino/monivong, cam camboya-francesa',
  '1946': 'cam camboya-reino/sihanouk, cam camboya-francesa', '1950': 'gre reino-de-grecia2/pablo1-grecia', '1957': 'cam camboya-reino/suramarit', '1965': 'gre reino-de-grecia2/constantino2-grecia, cam camboya-reino/-', '1969': 'gre coroneles/constantino2-grecia',
  '1972': 'cam republica-jemer/-', '1977': 'cam kampuchea-democratica/-', '1980': 'gre grecia/-', '1985': 'cam kampuchea-popular/-', '2000': 'gre grecia/-, cam camboya/sihanouk-b', '2025': 'gre grecia/-, cam camboya/sihamoni',
};
let coinciden = 0;
for (const [y, s] of Object.entries(COINCIDEN).concat(Object.entries(COINCIDEN_2), Object.entries(COINCIDEN_3), Object.entries(COINCIDEN_4), Object.entries(COINCIDEN_5))) for (const t of s.split(',')) {
  const [, l, e, r] = /^(\w+) ([\w-]+?)(?:\/([\w-]+))?$/.exec(t.trim()) || [], q = l && lugar(l) && MTT.quien(lugar(l), num(+y) + .5, num(+y) + .5); coinciden++;
  if (!q || !q.E.some(x => x.id === e) || r && (r === '-' ? q.R.length : !q.R.some(x => x.id === r))) fail('en', y + ', en', l, 'debería estar', e, r || '', 'y está', q ? q.E.concat(q.R).map(x => x.id).join(', ') : 'nada');
}

/* Lo que una frase ya no dice, desde que se cotejó a qué se refiere cada fecha: a Tamerlán en Irán antes de que entre (1380); a
   los partos como dueños de Irán en 240 a. C., cuando solo tenían el norte; a la dinastía Xia, que su fuente no da por confirmada;
   ni a un imperio en un lugar durante la duda de su llegada (los mongoles en China en 1279: una fuente los cuenta desde 1280) */
{ const nombra = y => MTT.elige(LSP, num(y) + .5, LSP.length).map(x => (x.r || x.e).id), imp = (y, c) => (MTT.imperios(LSP, num(y) + .5).find(x => x.c === c) || { en: [] }).en;
  if (nombra(1375).some(i => i === 'timur' || i === 'timuridas') || !nombra(1395).includes('timur')) fail('Tamerlán sale en Irán antes de entrar, o no sale después');
  /* con la fila de Irán sola: un estado que está en dos lugares se nombra una vez, en el que antes le toca, y en el 100 a. C. los partos están también en Irak */
  { const enIran = y => MTT.elige([lugar('ira')], num(y) + .5, 1).map(x => (x.r || x.e).id); if (enIran(-240).includes('partos') || !enIran(-100).includes('partos') || !nombra(-100).some(id => MTT.mismo(LS.flatMap(l => l.E).find(e => e.id === id) || {}) === 'partos')) fail('los partos salen en Irán antes de que todas sus fuentes los pongan allí, o no salen después'); }
  if (nombra(-1800).includes('xia') || !lugar('chi').E.find(e => e.id === 'xia').d || !nombra(-1300).includes('shang')) fail('una frase nombra a la dinastía Xia, o calla a la Shang');
  if (imp(1279, 'mongol').includes('chi') || !imp(1281, 'mongol').includes('chi')) fail('los mongoles salen en China durante la duda de su llegada, o no salen después');
  /* y lo que sigue diciendo: entre el Egipto romano y el bizantino (330 o 395, según la fuente) lo que se duda es el nombre, y Roma está */
  if (imp(-100, 'roma').includes('esp') || !imp(-10, 'roma').includes('esp') || !imp(350, 'roma').includes('egi') || !imp(300, 'roma').includes('egi') || !imp(400, 'roma').includes('egi')) fail('Roma sale en España mientras la conquista, o no sale en Egipto entre el Egipto romano y el bizantino');
}
/* El color se decide con todos los lugares, se vean o no; la frase de los imperios habla de los que se ven. Con Inglaterra, el
   Imperio británico está en tres lugares en 1900 y en 1925, y en dos hasta que la India se independiza: ese año ya no. Con los de
   partida la frase dice lo que decía: Egipto y la India en 1900, y nada en 1946. Y Roma está en Britania en 117 y no en 409,
   cuando una fuente da ya por idas a las legiones; y, con Grecia, también allí en los dos años */
{ const en = (V, c, y) => j((MTT.imperios(V, num(y) + .5).find(x => x.c === c) || { en: [] }).en);
  if (en(LS, 'britan', 1900) !== j(['ing', 'egi', 'ind']) || en(LS, 'britan', 1925) !== j(['ing', 'mes', 'ind']) || en(LS, 'britan', 1946) !== j(['ing', 'ind']) || en(LS, 'britan', 1947) !== '[]' || en(LSP, 'britan', 1900) !== j(['egi', 'ind']) || en(LSP, 'britan', 1946) !== '[]'
    || en(LS, 'roma', 117) !== j(['esp', 'ing', 'fra', 'ita', 'gre', 'ana', 'egi']) || en(LS, 'roma', 409) !== j(['fra', 'ita', 'gre', 'ana', 'egi'])) fail('el Imperio británico o Roma no están donde deben con Inglaterra en la reserva:', [1900, 1925, 1946, 1947].map(y => en(LS, 'britan', y)).join(' '), en(LSP, 'britan', 1900), en(LS, 'roma', 117), en(LS, 'roma', 409));
  /* Con Grecia, Roma y los otomanos ganan una fila. Roma está en ella desde que destruye Corinto, y sigue mientras queda Bizancio:
     en el año 100 a. C., en Italia, Grecia y Turquía; en el año 1000, en Grecia y Turquía, que entre los lugares de partida es una
     sola y por eso allí la frase no dice nada; y en 1458, caída Constantinopla, en ninguna. Los otomanos, desde que toman Atenas:
     en 1470, Grecia y Turquía; en 1600, también Egipto e Irak. Y dejan Grecia en 1830, cuando se reconoce su independencia, y no
     en 1832, cuando llega el rey: en 1829 siguen allí y en 1831 ya no */
  if (en(LS, 'roma', -100) !== j(['ita', 'gre', 'ana']) || en(LS, 'roma', 1000) !== j(['gre', 'ana']) || en(LSP, 'roma', 1000) !== '[]' || en(LS, 'roma', 1458) !== '[]'
    || en(LS, 'otoman', 1470) !== j(['gre', 'ana']) || en(LS, 'otoman', 1600) !== j(['gre', 'ana', 'egi', 'mes']) || en(LSP, 'otoman', 1600) !== j(['ana', 'egi', 'mes']) || en(LS, 'otoman', 1829) !== j(['gre', 'ana', 'mes']) || en(LS, 'otoman', 1831) !== j(['ana', 'mes']))
    fail('Roma o los otomanos no están donde deben con Grecia en la reserva:', [-100, 1000, 1458].map(y => en(LS, 'roma', y)).join(' '), en(LSP, 'roma', 1000), [1470, 1600, 1829, 1831].map(y => en(LS, 'otoman', y)).join(' '), en(LSP, 'otoman', 1600));
}
/* La sede: en el área maya no hubo un estado sino muchas ciudades, y cada rey lleva la suya. Tecleadas aparte: Copán tiene dos
   reyes, y los demás, uno. Donde un rey la lleva, la llevan todos los de su lugar; y la dice también su nombre, en cada idioma
   (más abajo, con los textos) */
const SEDES = { may: { 'yax-kuk-mo': 'copan', 'pakal': 'palenque', 'yuknoom-cheen': 'calakmul', 'jasaw-chan-kawiil': 'tikal', 'waxaklajuun': 'copan', 'kak-tiliw': 'quirigua' } };
const CIUDAD = { copan: 'Copán', palenque: 'Palenque', calakmul: 'Calakmul', tikal: 'Tikal', quirigua: 'Quiriguá' };      /* como se escriben, que es igual en los dos idiomas */
for (const [k, v] of Object.entries(REINADOS)) { const w = Object.fromEntries(v.filter(r => (r[2] || {}).sede).map(r => [r[0], r[2].sede])); if (j(w) !== j(SEDES[k] || {})) fail('las sedes de los reyes de', k, 'no son las tecleadas:', j(w)); if (Object.keys(w).length && Object.keys(w).length !== v.length) fail('en', k, 'unos reyes llevan sede y otros no'); }
/* En el rótulo del corte cada gobernante va con su estado y solo con el suyo (MTT.deQuien). Lo que dicen los datos existe: de y
   durante nombran un estado de su fila, y quien es ajeno a todos no es de ninguno. Año a año: donde hay un reinado firme y varios
   estados firmes, y no es el año de un relevo, se sabe de cuál es. Y de quién es cada uno, tecleado aparte para los casos que se
   prestan a error: «-», de ninguno */
{ for (const [k, v] of Object.entries(REINADOS)) for (const [id, , op = {}] of v) {
    if (Object.keys(op).some(q => !['t', 'g', 'durante', 'de', 'ajeno', 'sede', 'fuera'].includes(q)) || op.ajeno && op.de) fail('el reinado', id, 'lleva una opción que no existe, o es ajeno y de un estado a la vez');
    for (const q of ['de', 'durante']) if (op[q] && !ESTADOS[k].some(e => e[0] === op[q])) fail('el reinado', id, 'dice ser de un estado que no está en su fila:', op[q]);
  }
  /* quién es ajeno a todos los estados de su fila, tecleado aparte: José I en España; Alejandro en Irán, de donde lo toman
     prestado Egipto, Irak y Turquía (y Grecia, que lo hace suyo); y Sher Shah y su hijo Islam Shah, que no eran mogoles, en la India */
  { const AJENOS = ['esp jose1', 'ind islam-shah', 'ind sher-shah', 'ira alejandro'], v = Object.entries(REINADOS).flatMap(([k, R]) => R.filter(r => r[2] && r[2].ajeno).map(r => k + ' ' + r[0])).sort();
    if (j(v) !== j(AJENOS)) fail('los reinados ajenos a todos los estados de su fila no son los tecleados:', v.join(', ')); }
  /* quién sigue en su lista estando fuera del país, y en qué años enteros, tecleado aparte (decisión 92): ni la frase ni lo que
     coincide de principio a fin lo nombran esos años, y nombran lo que había; el año de antes y el de después, sí a él. La
     fila lo sigue dibujando */
  { const FUERA = { 'eti haile-selassie': [1937, 1940, 'etiopia-italiana'], 'gre constantino2-grecia': [1968, 1973, 'coroneles'], 'gre jorge2b-grecia': [1942, 1946, 'reino-de-grecia2'], 'ira ahmad-kayar': [1924, 1924, 'kayar'] };
    const v = Object.entries(REINADOS).flatMap(([k, R]) => R.filter(r => r[2] && r[2].fuera).map(r => k + ' ' + r[0])).sort();
    if (j(v) !== j(Object.keys(FUERA))) fail('los reinados con años fuera del país no son los tecleados:', v.join(', '));
    for (const [k, [p, z, e]] of Object.entries(FUERA)) {
      const [lu, id] = k.split(' '), l = LS.find(x => x.id === lu), di = a => { const x = MTT.elige([l], a + .5, 1)[0]; return x ? (x.r || x.e).id : '-'; };
      for (let a = p; a <= z; a++) if (di(a) !== e) fail('en', a, 'la frase tiene que nombrar', e, 'en', lu, 'y nombra', di(a));
      if (di(p - 1) !== id) fail('en', p - 1, 'la frase tiene que nombrar a', id, 'y nombra', di(p - 1));
      if (MTT.enteros([l], p - .5, p + .6, 1).some(x => x.r && x.r.id === id)) fail(id, 'coincide de principio a fin con un tramo en que estaba fuera');
      if (!MTT.quien(l, p + .5, p + .5).R.some(r => r.id === id)) fail(id, 'tiene que seguir dibujado en', p);
    } }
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
    1604: 'jap ieyasu edo', 1610: 'jap hidetada edo', 1700: 'jap tsunayoshi edo', 1725: 'ira tahmasp2 safavidas', 1734: 'ira abas3 safavidas', 1740: 'ira nader afsaries-y-zand',
    /* Guillermo III va con los Estuardo, donde lo ponen las dos listas de reyes; Wang Geon es de Goryeo aunque Silla siga en pie; y
       Gojong y Sunjong no se unen a Joseon desde 1897, cuando una fuente lo da por acabado y otras lo llevan hasta 1910 */
    1600: 'ing isabel1 tudor, cor seonjo joseon', 1690: 'ing guillermo-y-maria estuardo2', 1701: 'ing guillermo3 estuardo2', 1905: 'ing eduardo7 sajonia-coburgo', 925: 'ing athelstan anglosajones, cor wang-geon goryeo', 1500: 'cor yeonsangun joseon',
    1890: 'cor gojong joseon', 1899: 'cor gojong -', 1908: 'cor sunjong -',
    /* en Grecia, Alejandro es el rey de Macedonia (arriba, en las otras cuatro filas, sigue sin ser de nadie), y los reyes de
       Macedonia no lo son de las ciudades con las que comparten la fila; el sultán no es de la Grecia que se le subleva; y
       Constantino II, que se fue en 1967, es del reino y no de la dictadura que lo depuso en 1973 */
    '-340': 'gre filipo2-macedonia macedonia', '-330': 'gre alejandro macedonia', '-200': 'gre filipo5-macedonia macedonia', 120: 'gre adriano gre-roma', 1000: 'gre basilio2 gre-bizancio', 1826: 'gre mahmud2 gre-otomano',
    1966: 'gre constantino2-grecia reino-de-grecia2', 1970: 'gre constantino2-grecia -',
    /* en Camboya, el rey lo es del reino también bajo el protectorado; y en 1962, entre Suramarit y la república, no reina nadie */
    1450: 'cam ponhea-yat camboya-reino', 1900: 'cam norodom camboya-reino', 1945: 'cam sihanouk camboya-reino', 1958: 'cam suramarit camboya-reino', 2000: 'cam sihanouk-b camboya' };
  for (const [y, s] of Object.entries(DE_QUIEN)) for (const t of s.split(',')) { const [l, r, e] = t.trim().split(' '), a = num(+y) + .5, x = MTT.quien(lugar(l), a, a).R.find(k => k.id === r), d = x && MTT.deQuien(x, lugar(l), a); if (!x || (d ? d.id : '-') !== e) fail('en', y + ',', r, 'debería ser de', e, 'y es de', !x ? 'nadie: ese año no reina' : d ? d.id : '-'); }
}

/* ---------- 5. el recorrido, y las cifras que salen de los datos ---------- */
/* de cada extremo, cuántos hay con una sola fuente detrás: se dice en las notas, y solo puede bajar, salvo cuando entra un lugar
   nuevo con reinados que no hemos podido leer en dos casas (los de Corea): entonces se dice cuántos trae */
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
/* Con los lugares de partida, la frase no saca por su cuenta los sucesos de Inglaterra y de Corea, que van tecleados: son los que
   se ofrecen y no tienen ningún lugar a la vista. Los cinco de ciencia que pasaron en Inglaterra vienen de «Hace cuánto» y se
   siguen diciendo, como cuando no tenían fila. Con todos los lugares a la vista no se calla ninguno. Y ninguno de los que la
   frase decía antes de haber reserva ha dejado de decirse: los de un lugar de partida y los que no son de ninguno. Tres de estos
   ganan fila con Alemania y Rusia (la Reforma, la caída del Muro y la Revolución rusa) y llevan `u` para seguir diciéndose: son
   esos tres y ninguno más, y solo valen como excepción mientras su lugar no sea de partida */
const SIGUEN = ['lutero', 'muro-de-berlin', 'revolucion-rusa'];
{ const v = Object.values(H).filter(h => h.u).map(h => h.id).sort(); if (j(v) !== j(SIGUEN) || v.some(id => !H[id].p || H[id].t || H[id].en.length !== 1 || DEFECTO.includes(H[id].en[0]))) fail('los sucesos que se dicen aunque su lugar no se vea (u) no son los tecleados, o alguno no lo necesita:', v.join(' ')); }
{ const ix = V => { const o = Object.create(null); V.forEach((l, i) => { o[l.id] = i; }); return o; }, P = ix(LSP), SUCESOS = Object.values(H).filter(h => h.p);
  const callados = SUCESOS.filter(h => !MTT.seDice(h, P)).map(h => h.id).sort();
  const CALLADOS = 'ale-oton alemania-capitula alvarado-vence-a-los-quiches angkor-cae angkor-empieza angkor-wat atenas-vencida augsburgo auto-de-mani batalla-del-hielo bautismo-de-la-rus budismo-en-corea bula-de-oro cae-la-junta camboya-independiente carlos1-ejecutado carta-magna cham-en-angkor clasico-maya-acaba corinto-destruida democracia-ateniense dos-alemanias estela-29 golpe-de-los-coroneles grecia-independiente grecia-otomana guerra-de-castas guerra-de-corea guerra-de-independencia-griega guerras-medicas hangul hastings herulos-en-atenas hitler-canciller horda-acaba iglesia-de-inglaterra imperio-aleman incendio-de-londres ivan4-zar jemeres-rojos jikji juegos-de-atenas kiev-cae kulikovo monarquia-de-camboya-vuelve mongoles-en-corea muro-se-levanta napoleon-en-moscu novgorod-cae palacios-de-creta partenon paz-de-paris-camboya pedro-emperador pidna primeros-juegos-olimpicos protectorado-de-camboya queronea republica-alemana republica-jemer reunificacion revolucion-1688 romanov sacro-imperio-acaba san-petersburgo siervos tayasal-cae teotihuacan-en-tikal tripitaka ultimos-juegos-olimpicos union-con-escocia urss-se-disuelve urss-se-funda varo verdun vietnam-en-camboya westfalia worms yasodharapura';
  if (callados.join(' ') !== CALLADOS) fail('con los lugares de partida, la frase calla otros sucesos que los tecleados:', callados.join(' '));
  if (callados.some(id => H[id].t || H[id].u || !H[id].en.length || H[id].en.some(k => DEFECTO.includes(k)))) fail('la frase calla un suceso que debería decir');
  if (SUCESOS.some(h => !MTT.seDice(h, ix(LS)))) fail('con todos los lugares a la vista, la frase calla algún suceso');
  for (const id of ['principia', 'vacuna', 'origen', 'penicilina', 'adn', 'america', 'lutero', 'revolucion-rusa', 'muro-de-berlin', 'imprenta', 'tabla', 'sputnik', 'armada', 'corea', 'plassey']) if (!H[id] || !H[id].p || !MTT.seDice(H[id], P)) fail('con los lugares de partida, la frase debe seguir diciendo', id); }
/* Los lugares que se ven son los que caben de los pedidos (MTT.caben, MTT.visibles) y, con el recorrido abierto, los de partida;
   el suceso de un lugar que no se ve va con los de otros lugares; lo que se escribe en el enlace calla los de partida
   (MTT.escribe); se quita y se pone con MTT.quita y MTT.pon, y no se pone si no hay sitio ni se quita si quedan dos; y los
   reinados asoman con el alto que se le guarda a cada fila (MTT.REINOS).
   Un enlace abre lo que dice, lo abra quien lo abra (MTT.abre): al llegar y con la página ya abierta. Los lugares del visitante
   (MIOS) son los que se guardan: salen de lo guardado, vuelven con la dirección sin enlace y solo cambian al quitar o poner; por
   eso lo que se guarda lleva sus lugares, y no los de la vista, y se guarda también cuando el hash no cambia */
for (const trozo of ['const ids = S.paso >= 0 ? DEFECTO : MTT.visibles(QUIERE, ORDEN, tope);', 'for (const h of SUC) h.filas = h.en.filter(k => k in IX).map(k => IX[k]).sort((a, b) => a - b);', 'L.tope = MTT.caben(G.bot - L.y0, DEFECTO.length); ponerLugares(L.tope);',
  "function estado(q = S.paso >= 0 ? DEFECTO : QUIERE) {", "const l = MTT.escribe(q, DEFECTO); if (l) p.push('l=' + l);", 'const q = MTT.abre(o.l, ORDEN, DEFECTO); if (q.join() !== QUIERE.join()) { QUIERE = q; measure(); }',
  'const ORDEN = TODOS.map(l => l.id); let LS = [], QUIERE = DEFECTO.slice(), MIOS = QUIERE;', 'MIOS = MTT.abre(g ? g.l : undefined, ORDEN, DEFECTO);', 'aplicar(o || g || leer(EJE.entrada));', 'if (!pide && !g) darPista();', 'QUIERE = MIOS = quiere; measure(); guardarLuego();',
  'const s = estado(), m = estado(MIOS); if (s === S.hash && m === S.suyo) return;', 'if (s !== S.hash) escribirHash(s);', "function escribirHash(s) { S.hash = s; try { history.replaceState(null, '', '#' + s); } catch (e) {} }", 'S.suyo = m; try { localStorage.setItem(CLAVE, m); } catch (e) {}',
  "mudar(q.dataset.q === 'pon' ? MTT.pon(QUIERE, q.dataset.l, DEFECTO) : MTT.quita(QUIERE, q.dataset.l), q, !e.detail)", "(pon ? sitio > 0 : QUIERE.length > MTT.MIN_LUGARES) ? '' : ' disabled'", 'hay = LS[i].R.length && L.hb >= MTT.REINOS', 'T.f.enPantalla(LS.length, TODOS.length, sitio, espera.map(id => T.lugares[id].s || T.lugares[id].n), QUIERE.length <= MTT.MIN_LUGARES)'])
  if (!codigo.includes(trozo)) fail('mientras-app.js ya no elige los lugares que se ven como se comprueba aquí:', trozo);
/* «Poner todos» pone los que faltan hasta donde caben en esa pantalla (L.tope) y dice cuántos si no son todos. Su fila, bajo la
   cuenta, está donde la pantalla da para dos lugares más que los de partida, y no depende de lo que se quite o se ponga: el mando
   se apaga cuando no hay dos que poner, y no se esconde, para que la lista no se mueva bajo el dedo (decisión 88). «Volver a los
   lugares de partida» sigue al final y tampoco se esconde: se apaga mientras los lugares son los de partida (decisión 90). Con el
   recorrido abierto no está ninguno de los dos. Y una fila no baja de 11 px, que es lo que les queda a las catorce de partida en
   el móvil tumbado más bajo */
for (const trozo of ["$('#li-todos').addEventListener('click', e => mudar(MTT.ponTodos(QUIERE, DEFECTO, RESERVA, L.tope), e.currentTarget, !e.detail));", "const mas = fijo ? 0 : Math.min(sitio, fuera.length), bt = $('#li-todos');",
  "$('#li-mandos').hidden = fijo || Math.min(L.tope, TODOS.length) - DEFECTO.length < 2; bt.disabled = mas < 2; txt(bt, prose(T.f.ponerTodos(mas, mas < 2 || mas === fuera.length)));", "$('#li-partida').hidden = fijo; $('#li-partida').disabled = !MTT.escribe(QUIERE, DEFECTO);",
  "$('#li-partida').addEventListener('click', e => mudar(DEFECTO.slice(), e.currentTarget, !e.detail));", 'L.lh = clamp((G.bot - L.y0) / n, 11, 62);'])
  if (!codigo.includes(trozo)) fail('mientras-app.js ya no pone todos los lugares que caben, o ya no guarda el alto mínimo de fila, como se comprueba aquí:', trozo);
if (/li-(todos|mandos|partida)'\)\.hidden = [^;]*(mas|sitio|fuera|QUIERE|escribe)/.test(codigo) || /bt\.hidden/.test(codigo)) fail('mientras-app.js: «Poner todos» y «Volver a los lugares de partida» no deben aparecer ni esconderse según lo que se quite o se ponga: si no, la lista se mueve bajo el dedo y la pulsación siguiente cae en otro mando');
/* Lo pulsado en la lista de lugares no cambia de sitio (decisión 90): donde estaba queda el mando que ocupa su lugar (el siguiente
   «Quitar» o «Poner» de su parte, o el último si lo era él; «Poner todos» y «Volver a los lugares de partida», ellos mismos,
   apagados), para que otra pulsación en el mismo punto haga lo mismo o nada, y nunca lo contrario. La lista se desplaza lo justo,
   con aire al final si se acaba antes. Junto al punto pulsado, ni por encima ni por debajo, no queda un mando encendido de otra
   clase: el vecino de la parte pulsada se aparta con aire hasta donde el navegador ya no le lleva el toque (CORRIGE; HOLGURA si
   es uno de los dos botones, que responden por fuera de su caja), y cuando ese aire va por encima de lo pulsado, la lista se
   desplaza eso de más. Si en su parte no queda ningún mando, bajo el punto queda el final de la lista; y el foco va con el mando
   que queda en el sitio o, si está apagado o no lo hay, a cerrar, nunca a un mando de la otra parte.
   Se prueba la función de verdad con una lista de mentira: las cajas de antes y de después de repintar, dónde se levantó el dedo
   y lo que la función deja escrito. Dónde quedan los mandos en una página de verdad se mide en el navegador (NOTAS, «Pruebas
   hechas») */
{
  const fn = (/\nfunction mudar\(quiere, b, tecla\) \{\n[^]*?\n\}\n/.exec(app) || [''])[0], aire = (/\nfunction sinAire\(todo\) \{[^\n]*\}\n/.exec(app) || [''])[0], cte = /\nconst CORRIGE = (\d+), HOLGURA = (\d+);/.exec(codigo);
  if (!fn || !aire || !cte) fail('mientras-app.js: no se encuentran mudar, sinAire o las dos holguras (CORRIGE y HOLGURA) como se prueban aquí');
  else {
    const C = +cte[1], Hh = +cte[2], cuerpo = sinNotas(fn);
    /* el navegador lleva un toque al mando más cercano hasta a 14 px (medido en Chromium con dedos de 1 a 22 px de radio; a 16 px, ninguno), y los dos botones responden hasta 6,6 px por fuera de su caja, que mide entre 30,8 y 33,6 px según la pantalla */
    if (C < 16 || Hh < C + 6.6) fail('mientras-app.js: CORRIGE no debe bajar de 16 px, que es hasta donde se midió que el navegador ya no lleva un toque al mando más cercano, y HOLGURA debe sumarle los 6,6 px que «Poner todos» y «Volver a los lugares de partida» responden por fuera de su caja; son', C, 'y', Hh);
    if (!codigo.includes("dLista.addEventListener('pointerup', e => { pulso = e.clientY; }, true);")) fail('mientras-app.js: la lista de lugares debe apuntar dónde se levanta el dedo (pulso): el click de un toque corregido por el navegador ya no lo dice');
    if (!aire.includes("$('#li-partida').style.marginBottom = f.style.paddingTop = f.style.paddingBottom = $('#li-mandos').style.paddingBottom = ''; if (todo) $('#li-cuenta').style.minHeight = '';") || !codigo.includes('function abrirLista() { sinAire(true); pintarLista();')) fail('mientras-app.js: al abrir la lista de lugares se quita el aire que dejó la vez anterior, y la cuenta vuelve a su alto');
    if (!cuerpo.includes("(s && !s.disabled ? s : $('.x', dLista)).focus({ preventScroll: !tecla });")) fail('mientras-app.js, mudar: el foco debe ir al mando que queda en el sitio o, si está apagado o no lo hay, a cerrar, y solo con el teclado debe traerlo a la vista');
    if (cuerpo.lastIndexOf('.style') > cuerpo.indexOf('dLista.scrollTop = y + g;') || (cuerpo.match(/scrollTop = /g) || []).length !== 1) fail('mientras-app.js, mudar: el desplazamiento de la lista se escribe una vez y lo último: si después cambia un alto, el navegador recoloca la lista por su cuenta y el mando ya no queda donde se pulsó');
    const prueba = vm.runInNewContext(`(o => {
      const CORRIGE = ${C}, HOLGURA = ${Hh}, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), foco = [], orden = [];
      let pintado = false, QUIERE = [], MIOS = [], pulso = o.pulso === undefined ? null : o.pulso;
      /* cada elemento de mentira tiene su caja de antes de repintar y la de después: [arriba, alto, apagado, escondido] */
      const par = c => Array.isArray(c[0]) ? c : [c, c], ahora = e => e.cajas[pintado ? 1 : 0];
      const el = (nombre, c, x) => { const e = Object.assign({ nombre, cajas: par(c), style: {}, getBoundingClientRect: () => ({ top: ahora(e)[0], bottom: ahora(e)[0] + ahora(e)[1], height: ahora(e)[1] }), matches: () => false, closest: s => s === '[hidden]' && ahora(e)[3] ? e : null, focus(q) { foco.push([nombre, !!(q && q.preventScroll)]); } }, x); Object.defineProperty(e, 'disabled', { get: () => !!ahora(e)[2] }); return e; };
      const D1 = { id: 'li-dl' }, D2 = { id: 'li-dl2' }, dl = o.parte === 'li-dl' ? D1 : o.parte === 'li-dl2' ? D2 : null;
      const rotulo = c => par(c).map(k => [k[0] + 26, 15, k[2], k[3]]);      /* el rótulo de «Quitar» o «Poner» va dentro de su casilla, que es la que responde */
      const mando = (c, nombre, lista) => el(nombre, rotulo(c), { parentNode: el('casilla', c), matches: s => s === '.qp', closest: s => s === 'dl' ? lista : null });
      const antes = (o.antes || []).map((c, k) => mando(c, 'a' + k, dl)), despues = (o.despues || []).map((c, k) => mando(c, 'd' + k, dl));
      const uno = (o.d1 || []).map((c, k) => mando(c, 'u' + k, D1)), dos = (o.d2 || []).map((c, k) => mando(c, 'f' + k, D2));      /* la parte que no se pulsa, ya repintada */
      const cu = el('cuenta', [0, 20]), to = el('todos', o.todos || [0, 0, 0, 1]), pa = el('partida', o.partida), ma = el('mandos', [0, 0]), fu = el('fuera', [0, 0]), cerrar = el('cerrar', [0, 0]);
      const dLista = { open: !o.cerrada, scrollTop: o.st, scrollHeight: o.alto, clientHeight: o.ventana };
      if (o.viejo) pa.style.marginBottom = fu.style.paddingTop = fu.style.paddingBottom = ma.style.paddingBottom = '30px';
      const filas = raiz => raiz === dl ? (pintado ? despues : antes) : raiz === D1 ? uno : raiz === D2 ? dos : [];
      const $$ = (s, raiz) => filas(raiz).slice(), $ = (s, raiz) => s === '.qp' ? filas(raiz)[0] || null : ({ '#li-cuenta': cu, '#li-partida': pa, '#li-todos': to, '#li-mandos': ma, '#li-fuera': fu, '#li-dl': D1, '#li-dl2': D2, '.x': cerrar })[s] || null;
      const measure = () => orden.push('mide'), guardarLuego = () => orden.push('guarda'), pintarLista = () => { orden.push('pinta con la cuenta en ' + cu.style.minHeight); pintado = true; };
      ${aire}
      ${fn}
      mudar(['x', 'y'], o.boton === 'todos' ? to : o.boton === 'partida' ? pa : antes[o.i], !!o.tecla);
      return JSON.stringify([dLista.scrollTop, pa.style.marginBottom || '', fu.style.paddingTop || '', fu.style.paddingBottom || '', ma.style.paddingBottom || '', foco, orden.join(), QUIERE.join() + '/' + MIOS.join()]);
    })`);
    /* una lista de 2 000 px en una ventana de 600, con filas de 45 px (y una de 89, de un lugar con mucho que decir), 46 px de la cabecera de «No están en pantalla», botones de 31 px, 14 px sobre el del final y 16 bajo «Poner todos» */
    const fila = 45, alta = 89, cabecera = 46, boton = 31, sobre = 14, bajo = 16, lista = { st: 300, alto: 2000, ventana: 600, partida: [900, boton] }, tope = lista.alto - lista.ventana, hecho = 'mide,guarda,pinta con la cuenta en 20px', px = n => n > 0 ? n + 'px' : '';
    const quitar = { ...lista, parte: 'li-dl', antes: [[100, fila], [145, fila], [190, fila], [235, fila]], i: 1, pulso: 177, despues: [[100, fila], [145, fila], [190, fila]], d2: [[235 + cabecera, fila], [235 + cabecera + fila, fila]] };
    const ultimo = { ...lista, st: 0, parte: 'li-dl', antes: [[100, fila], [145, fila], [190, fila]], i: 2, pulso: 222, despues: [[100, fila], [145, fila]], d2: [[190 + cabecera, fila], [190 + cabecera + fila, fila]] };
    const primero = { ...lista, st: 0, parte: 'li-dl', antes: [[100, fila], [145, fila], [190, fila]], i: 0, pulso: 102, despues: [[100, fila], [145, fila]], d2: [[190 + cabecera, fila]], todos: [100 - bajo - boton, boton] };
    const poner = { ...lista, parte: 'li-dl2', antes: [[400, fila], [445, fila], [490, fila]], i: 0, pulso: 432, despues: [[445, fila], [490, fila]], partida: [535 + sobre, boton] };
    const postrero = { ...lista, st: 800, parte: 'li-dl2', antes: [[400, fila], [445, alta]], i: 1, pulso: 520, despues: [[400 + alta, fila]], partida: [400 + alta + fila + sobre, boton] };
    const fin = 354 + fila + sobre + boton, elUnico = { ...lista, st: 1300, alto: 1940, parte: 'li-dl2', antes: [[400, fila]], i: 0, pulso: 432, despues: [], partida: [fin - boton, boton] };
    const volver = { ...lista, st: 700, boton: 'partida', partida: [[500, boton], [520, boton, 1]], pulso: 515, d2: [[520 - sobre - 2 * fila, fila], [520 - sobre - fila, fila]] };
    const todos = { ...lista, st: 0, boton: 'todos', todos: [[150, boton], [150, boton, 1]], pulso: 165, d1: [[150 + boton + bajo, fila], [150 + boton + bajo + fila, fila]] };
    for (const [que, o, debe, orden] of [
      ['tras «Quitar», el siguiente sube solo a su sitio: la lista no se desplaza y el foco va con él, sin moverla', quitar, [300, '', '', '', '', [['d1', true]]]],
      ['con el teclado, lo mismo, y el foco se trae a la vista', { ...quitar, tecla: 1 }, [300, '', '', '', '', [['d1', false]]]],
      ['y el aire que dejó la pulsación anterior no se queda', { ...quitar, viejo: 1 }, [300, '', '', '', '', [['d1', true]]]],
      ['tras «Poner», la lista sube el alto de la fila que se fue, para que el siguiente «Poner» quede donde se pulsó', poner, [300 + fila, '', '', '', '', [['d0', true]]]],
      ['y si la lista se acaba antes, se le da ese aire al final', { ...poner, st: tope }, [tope + fila, px(fila), '', '', '', [['d0', true]]]],
      ['tras quitar el último con la lista al principio, el anterior no puede bajar: lo que no está en pantalla se aparta del punto pulsado', ultimo, [0, '', px(222 + C - (190 + cabecera)), '', '', [['d1', true]]]],
      ['y si la lista solo puede bajar un poco, baja lo que puede y ya no hay de qué apartarlo', { ...ultimo, st: 20 }, [0, '', '', '', '', [['d1', true]]]],
      ['con el teclado no hay punto del que apartarlo', { ...ultimo, tecla: 1 }, [0, '', '', '', '', [['d1', false]]]],
      ['si ya no cabe ninguno más y el primer «Poner» está apagado, tampoco', { ...ultimo, d2: [[190 + cabecera, fila, 1], [190 + cabecera + fila, fila, 1]] }, [0, '', '', '', '', [['d1', true]]]],
      ['un toque que el navegador corrigió desde fuera de la casilla cuenta desde donde cayó, hasta su alcance', { ...ultimo, pulso: 5000 }, [0, '', px(235 + 2 * C - (190 + cabecera)), '', '', [['d1', true]]]],
      ['sin saber dónde se levantó el dedo, cuenta el centro de la casilla', { ...ultimo, antes: [[100, fila], [145, fila], [190, alta]], pulso: undefined }, [0, '', px(190 + alta / 2 + C - (190 + cabecera)), '', '', [['d1', true]]]],
      ['tras quitar el primero junto a su borde de arriba, «Poner todos», que sigue encendido, se aparta del punto: el aire va entre los dos y la lista se desplaza lo mismo', primero, [100 - bajo + Hh - 102, '', '', '', px(100 - bajo + Hh - 102), [['d0', true]]]],
      ['y al final de la lista, igual: ese aire no pide otro al final', { ...primero, st: tope }, [tope + 100 - bajo + Hh - 102, '', '', '', px(100 - bajo + Hh - 102), [['d0', true]]]],
      ['pulsado más abajo, «Poner todos» ya queda lejos', { ...primero, pulso: 130 }, [0, '', '', '', '', [['d0', true]]]],
      ['si «Poner todos» está apagado, no hay de qué apartarse', { ...primero, todos: [100 - bajo - boton, boton, 1] }, [0, '', '', '', '', [['d0', true]]]],
      ['ni si su fila no está en esa pantalla', { ...primero, todos: [100 - bajo - boton, boton, 0, 1] }, [0, '', '', '', '', [['d0', true]]]],
      ['tras poner el último de su parte, el anterior ocupa su sitio y, si es más bajo, «Volver a los lugares de partida» se aparta del punto', postrero, [800 + alta - fila, '', '', px(520 + Hh - (445 + fila + sobre)), '', [['d0', true]]]],
      ['y si además la lista se acaba, el aire del final es solo el que falta', { ...postrero, st: tope }, [tope + alta - fila, px(alta - fila - (520 + Hh - (445 + fila + sobre))), '', px(520 + Hh - (445 + fila + sobre)), '', [['d0', true]]]],
      ['si con ese «Poner» los lugares vuelven a ser los de partida, «Volver a los lugares de partida» se apaga y no hay de qué apartarse', { ...postrero, partida: [400 + alta + fila + sobre, boton, 1] }, [800 + alta - fila, '', '', '', '', [['d0', true]]]],
      ['tras poner el único que faltaba no queda mando en su parte: el final de la lista se queda por encima del punto, con aire, y el foco pasa a cerrar', elUnico, [1300 + fin + Hh - 400, px(fin + Hh - 400 - 40), '', '', '', [['cerrar', true]]]],
      ['si el toque cayó por encima de la casilla, por encima de donde cayó', { ...elUnico, pulso: 390 }, [1300 + fin + Hh - 390, px(fin + Hh - 390 - 40), '', '', '', [['cerrar', true]]]],
      ['y con el teclado, por encima de la casilla', { ...elUnico, tecla: 1 }, [1300 + fin + Hh - 400, px(fin + Hh - 400 - 40), '', '', '', [['cerrar', false]]]],
      ['si quedan dos lugares, sus «Quitar» se apagan: el foco pasa a cerrar, no a un «Poner»', { ...ultimo, i: 0, pulso: 130, despues: [[100, fila, 1], [145, fila, 1]] }, [0, '', '', '', '', [['cerrar', true]]]],
      ['«Volver a los lugares de partida» se queda donde estaba, apagado, aunque lo de arriba cambie de alto, y el foco pasa a cerrar', volver, [720, '', '', '', '', [['cerrar', true]]]],
      ['pulsado junto a su borde de arriba, el último «Poner», que queda encima, se aparta del punto: el aire va entre los dos y la lista se desplaza eso de más', { ...volver, pulso: 497 }, [720 + 500 - sobre + C - 497, '', '', px(500 - sobre + C - 497), '', [['cerrar', true]]]],
      ['y si la lista se acaba, el aire del final es el de antes', { ...volver, pulso: 497, st: tope }, [tope + 20 + 500 - sobre + C - 497, px(20), '', px(500 - sobre + C - 497), '', [['cerrar', true]]]],
      ['si ya no cabe ninguno más y ese «Poner» está apagado, no hay de qué apartarse', { ...volver, pulso: 497, d2: [[520 - sobre - 2 * fila, fila, 1], [520 - sobre - fila, fila, 1]] }, [720, '', '', '', '', [['cerrar', true]]]],
      ['con el teclado tampoco', { ...volver, pulso: 497, tecla: 1 }, [720, '', '', '', '', [['cerrar', false]]]],
      ['un botón que siguiera encendido conservaría el foco', { ...volver, partida: [[500, boton], [500, boton]], d2: [[500 - sobre - fila, fila]] }, [700, '', '', '', '', [['partida', true]]]],
      ['«Poner todos» se queda donde estaba, apagado, y el foco pasa a cerrar', todos, [0, '', '', '', '', [['cerrar', true]]]],
      ['pulsado junto a su borde de abajo, el primer «Quitar», que queda debajo, se aparta del punto, y la lista no se desplaza', { ...todos, pulso: 186 }, [0, '', '', '', px(186 + C - (150 + boton + bajo)), [['cerrar', true]]]],
      ['si la cuenta gana un renglón, la lista baja lo que mide, y el primer «Quitar» se aparta igual', { ...todos, pulso: 186, todos: [[150, boton], [170, boton, 1]], d1: [[170 + boton + bajo, fila]] }, [20, '', '', '', px(186 + C - (150 + boton + bajo)), [['cerrar', true]]]],
      ['con el teclado no hay punto del que apartarlo', { ...todos, pulso: 186, tecla: 1 }, [0, '', '', '', '', [['cerrar', false]]]],
      ['con la lista cerrada se mide y se guarda, y nada más', { ...quitar, cerrada: 1 }, [300, '', '', '', '', []], 'mide,guarda'],
    ]) { let da; const quiere = j([...debe, orden || hecho, 'x,y/x,y']); try { da = prueba(o); } catch (e) { da = 'un error: ' + e.message; } if (da !== quiere) fail('mientras-app.js, mudar: ' + que + '; da', da, 'y debía dar', quiere); }
  }
}
if (!tpl.includes('<p class="li-cuenta" id="li-cuenta" role="status"></p>\n  <div class="li-mandos" id="li-mandos" hidden><button type="button" class="chipb" id="li-todos"></button></div>\n  <dl id="li-dl"></dl>')) fail('mientras-template.html: «Poner todos» debe ir solo en su fila, bajo la cuenta de la lista de lugares y antes de la lista');
if (!tpl.includes('    <dl id="li-dl2"></dl>\n  </div>\n  <button type="button" class="chipb" id="li-partida" hidden>{{t:lista.partida}}</button>\n</dialog>')) fail('mientras-template.html: «Volver a los lugares de partida» debe ir al final de la lista de lugares, lejos de «Poner todos»: juntos, uno ocupaba el sitio del otro bajo el dedo');
if (!css.includes('#d-lista .li-mandos{display:flex;margin:2px 0 16px}') || !css.includes('#li-partida{margin-top:14px}')) fail('mientras-styles.css ya no da a los dos mandos de la lista de lugares la separación que se midió para que cada uno responda en sus 44 px');
if (!css.includes('\n[hidden]{display:none !important}')) fail('mientras-styles.css: lo que lleva `hidden` debe esconderse aunque su clase le dé un `display`, como la fila de «Poner todos», que es un `flex`: sin esa regla se vería en todas las pantallas');
if ((codigo.match(/\bMIOS = /g) || []).length !== 3 || /\.l = g\.l/.test(codigo) || (codigo.match(/localStorage\.setItem\(CLAVE, /g) || []).length !== 1) fail('mientras-app.js: los lugares del visitante solo deben cambiar al arrancar y al quitar o poner, un enlace no debe tomar los guardados, y el estado se guarda en un solo sitio');
/* Una ventana abierta dice lo que el dibujo enseña ahora: la lista de lugares y la ficha se repintan cada vez que la lectura se
   rehace (llega otro enlace con ella abierta, gira el móvil, sigue el impulso del arrastre), y solo ahí. Si al repintar desaparece
   el mando que tenía el foco, pasa al mismo mando en su sitio nuevo y, si ya no está, a cerrar; sin mover lo que se lee. Se prueba
   la función de verdad con una página de mentira: dos ventanas, lo que tiene el foco y lo que cada selector encuentra después */
{
  const fn = (/\nfunction repintar\(\) \{\n[^]*?\n\}\n/.exec(app) || [''])[0], lee = (/\nfunction leer1\(\) \{\n[^]*?\n\}\n/.exec(app) || [''])[0];
  if (!fn || !/\n {2}repintar\(\);\n\}\n$/.test(lee) || (codigo.match(/\brepintar\(/g) || []).length !== 2) fail('mientras-app.js: la lista de lugares y la ficha abiertas deben repintarse cuando la lectura se rehace (repintar, al final de leer1), y solo ahí');
  else {
    const prueba = vm.runInNewContext(`(o => {
      const foco = [], pintado = [], el = x => Object.assign({ dataset: {}, isConnected: true, oculto: false, closest(s) { return s === '[hidden]' && this.oculto ? this : null; }, focus(q) { foco.push([this.nombre, !!(q && q.preventScroll)]); } }, x);
      const activo = el(o.activo), document = { activeElement: o.sinFoco ? null : activo, body: el({ nombre: 'body' }) };
      const dLista = { open: !!o.lista, contains: e => e.en === 'lista' }, dFicha = { open: !!o.ficha, contains: e => e.en === 'ficha' };
      const antes = Array.from({ length: o.n0 || 0 }, (_, i) => i === o.i0 ? activo : el({ nombre: 'viejo' + i })), despues = Array.from({ length: o.n1 || 0 }, (_, i) => el({ nombre: 'enlace' + i }));
      let items = o.items || [];
      const $ = s => s === '#fi-dl' ? null : s === '.x' ? el({ nombre: 'cerrar' }) : (o.hay || []).includes(s) ? el({ nombre: s }) : null, $$ = () => pintado.length ? despues : antes;
      const pinta = que => () => { pintado.push(que); if (o.destruye) activo.isConnected = false; if (o.apaga) activo.disabled = true; if (o.esconde) activo.oculto = true; if (o.items1) items = o.items1; };
      const pintarLista = pinta('lista'), pintarFicha = pinta('ficha');
      ${fn}
      repintar(); return JSON.stringify([pintado, foco]);
    })`);
    const qp = '.qp[data-l="esp"]:not(:disabled)', enLista = { en: 'lista' };
    for (const [que, o, debe] of [
      ['sin ventanas abiertas no pinta nada', { activo: {} }, [[], []]],
      ['con la lista abierta la pinta, y no toca el foco si su mando sigue ahí', { lista: 1, activo: { ...enLista, dataset: { l: 'esp' } }, hay: [qp] }, [['lista'], []]],
      ['el foco, en quitar o poner de un lugar: pasa al mando de ese lugar', { lista: 1, activo: { ...enLista, dataset: { l: 'esp' } }, destruye: 1, hay: [qp] }, [['lista'], [[qp, true]]]],
      ['si ese mando ya no puede llevarlo (apagado), a cerrar', { lista: 1, activo: { ...enLista, dataset: { l: 'esp' } }, destruye: 1 }, [['lista'], [['cerrar', true]]]],
      ['el foco, en un estado o un reinado: pasa a lo mismo en su sitio nuevo', { lista: 1, activo: { ...enLista, dataset: { k: '2' } }, items: ['a', 'b', 'c'], items1: ['c', 'a'], destruye: 1, hay: ['.ir[data-k="0"]', '.ir[data-k="2"]'] }, [['lista'], [['.ir[data-k="0"]', true]]]],
      ['si ya no está en la lista, a cerrar, y no a lo que ocupa su sitio', { lista: 1, activo: { ...enLista, dataset: { k: '2' } }, items: ['a', 'b', 'c'], items1: ['a', 'b', 'd'], destruye: 1, hay: ['.ir[data-k="2"]'] }, [['lista'], [['cerrar', true]]]],
      ['el foco, en «Poner todos», que sigue encendido: no se toca', { lista: 1, activo: { ...enLista } }, [['lista'], []]],
      ['el foco, en «Poner todos», que al repintar se apaga (ya no caben dos): a cerrar', { lista: 1, activo: { ...enLista }, apaga: 1 }, [['lista'], [['cerrar', true]]]],
      ['el foco, en «Poner todos», y su fila se esconde (la pantalla encoge): a cerrar', { lista: 1, activo: { ...enLista }, esconde: 1 }, [['lista'], [['cerrar', true]]]],
      ['el foco, en «Volver a los lugares de partida», que al repintar se apaga (llega un enlace con los de partida): a cerrar', { lista: 1, activo: { ...enLista }, apaga: 1 }, [['lista'], [['cerrar', true]]]],
      ['y si se esconde, con el recorrido que abre otro enlace: a cerrar', { lista: 1, activo: { ...enLista }, esconde: 1 }, [['lista'], [['cerrar', true]]]],
      ['el foco, fuera de la lista: no se toca', { lista: 1, activo: { nombre: 'otro' } }, [['lista'], []]],
      ['sin nada con el foco no falla', { lista: 1, sinFoco: 1 }, [['lista'], []]],
      ['con la ficha abierta pinta la ficha: el foco, en un enlace a su fuente, pasa al mismo enlace', { ficha: 1, activo: { en: 'ficha' }, n0: 3, i0: 1, n1: 3, destruye: 1 }, [['ficha'], [['enlace1', true]]]],
      ['si la ficha queda con menos enlaces, a cerrar', { ficha: 1, activo: { en: 'ficha' }, n0: 3, i0: 2, n1: 2, destruye: 1 }, [['ficha'], [['cerrar', true]]]],
      ['el foco, en un botón de la ficha que sigue ahí: no se toca', { ficha: 1, activo: { en: 'ficha' }, n0: 3, n1: 3 }, [['ficha'], []]],
    ]) { let da; try { da = prueba(o); } catch (e) { da = 'un error: ' + e.message; } if (da !== j(debe)) fail('mientras-app.js, repintar: ' + que + '; da', da, 'y debía dar', j(debe)); }
  }
}
/* El botón que abre la lista dice cuántos lugares se ven y, donde cabe, que se pueden cambiar: de sus versiones se prueba primero
   la más larga; con el recorrido abierto no se prueba la de «Cambiar»; y donde la lectura comparte renglón con los mandos va el
   nombre solo, que es también lo último, para no quitarle ancho a la frase. Se vuelve a medir cuando cambia lo que hay en su fila */
for (const trozo of ["const h = S.sel || suceso(); $('#b-ficha').hidden = !h; root.classList.toggle('con-sel', !!h); ponerLista();", 'const junto = S.low && !!lecturaEl.offsetParent, cambiar = S.paso < 0, n = LS.length, m = TODOS.length, k = [n, cambiar, junto, $(\'#b-ficha\').hidden, root.className].join(); if (k === listaDe) return; listaDe = k;', 'if (!junto) {',
  "for (const s of cambiar ? [T.f.deLugares(n, m, true), T.f.deLugares(n, m, false)] : [T.f.deLugares(n, m, false)]) { txt(listaEl, prose(s)); if (cabeFila()) return; }", "filaEl.classList.add('prieta'); if (cabeFila()) return;",
  "filaEl.classList.remove('prieta');\n  }\n  txt(listaEl, T.ui['lista.corto']);", 'leido = listaDe = null;',
  'const cabeFila = () => { const v = [...filaEl.children].filter(c => !c.hidden && c.offsetParent), u = v[v.length - 1]; return !u || u.getBoundingClientRect().right <= dock.getBoundingClientRect().right - parseFloat(getComputedStyle(dock).paddingRight) + .5; };'])
  if (!codigo.includes(trozo)) fail('mientras-app.js ya no pone en el botón de la lista cuántos lugares se ven como se comprueba aquí:', trozo);
/* la fila apretada: menos aire entre los mandos y dentro de ellos, sin tocar los redondos, que ya miden lo justo */
for (const regla of ['.fila.prieta{gap:6px}', '.fila.prieta .chipb:not(.redondo){padding-left:8px;padding-right:8px}', '.fila.prieta .seg button{padding-left:6px;padding-right:6px}']) if (!css.includes(regla)) fail('mientras-styles.css ya no aprieta la fila de los mandos como se midió:', regla);
if (!tpl.includes('id="b-lista" aria-haspopup="dialog"><span id="l-lista">{{t:lista.corto}}</span></button>')) fail('la plantilla debe traer el botón de la lista con su nombre solo: lo demás lo pone mientras-app.js midiendo');
if (!codigo.includes('const suyo = () => { const n = B(nombre(s).f); return s.en in IX ? n : T.f.alguien(n, enLugar(s.en)); };') || !codigo.includes('T.f.elegido(suyo(), ') || !codigo.includes('T.f.elegidoBreve(suyo(), fDura(s))')) fail('mientras-app.js ya no dice de dónde es lo elegido cuando su fila no está en pantalla');
/* y lo dice también en sus versiones más breves: el nombre corto, sin su lugar, solo cuando su fila está a la vista */
if (!codigo.includes("if (s) { const c = B(nombre(s).c), cl = T.f.alguien(c, enLugar(s.en)); V.push(T.f.elegidoBreve(suyo(), fDura(s)), ...(s.en in IX ? [T.f.elegidoBreve(c, fDura(s))] : [T.f.elegidoSolo(suyo()), T.f.elegidoBreve(cl, fDura(s)), T.f.elegidoSolo(cl)])); }") || (codigo.match(/nombre\(s\)\.c\b/g) || []).length !== 1) fail('mientras-app.js: las versiones más breves de lo elegido deben decir de dónde es cuando su fila no está en pantalla, y no usar su nombre corto sin su lugar');
if (!codigo.includes("const fuera = !!s && L.junto && !(s.en in IX);") || !codigo.includes("s ? (L.junto && !fuera ? '' : nombre(s).n + ', ') + fDura(s)") || !codigo.includes("if (fuera && !cabe(zt, con)) for (const o of [d, nombre(s).n, prose(fDura(s))]) { d = o; con = 12 + ancho(d, zd, 400); if (cabe(17, con)) break; }")) fail('mientras-app.js ya no pone junto a los años del corte, en el móvil tumbado, el nombre de lo elegido cuando su fila no está en pantalla');
if (!codigo.includes("if (LS.length !== S.nsub) { S.nsub = LS.length; txt(subEl, prose(T.f.subtitulo(LS.length))); if (!otra) measure(apretar, true); }") || !codigo.includes('nsub: DEFECTO.length }')) fail('mientras-app.js ya no pone en el subtítulo los lugares que se ven, o lo toca con los de partida');
for (const trozo of ['seDice = h => MTT.seDice(h, IX), delAno = a => SUC.filter(h => S.sel === h || seDice(h) && justo(h) && enCorte(h, a, a))', 'cerca = SUC.filter(h => !hs.includes(h) && seDice(h) && ',
  '&& (seDice(h) || !!s && h.en.includes(s.en))).sort((p, q) => p.p - q.p)', '.sort((p, q) => seDice(q) - seDice(p) || p.p - q.p || Math.abs(p.y - S.c) - Math.abs(q.y - S.c))'])
  if (!codigo.includes(trozo)) fail('mientras-app.js ya no calla en la frase, ni pospone en los rótulos, los sucesos de los lugares que no se ven:', trozo);
/* la lectura se vuelve a componer cuando cambia la escala, que decide qué sucesos caen «cerca de ese año»: sin ellos en la clave se quedaba con la
   escala a la que se compuso, y la misma dirección decía otra cosa en una visita nueva */
if (!codigo.includes("const radio = () => Math.max(12, 34 / ppa());") || !codigo.includes("seDice(h) && Math.abs(h.y - a) <= radio()).sort(") || !codigo.includes("c[0] === c[1] ? SUC.filter(h => seDice(h) && Math.abs(h.y - c[0]) <= radio()).map(h => h.id).join() : ''].join('|'); if (clave === leido) return; leido = clave;"))
  fail('mientras-app.js: la clave con que leer1() decide si vuelve a componer la lectura debe llevar los sucesos de cerca del año del corte, que dependen de la escala (radio)');
if (!sinNotas(read('mientras-partes.js')).includes('LS = c.D.LS.filter(l => c.DEFECTO.includes(l.id))')) fail('mientras-partes.js: las líneas «A la vez» de «Hace cuánto» deben salir de los lugares de partida');
/* la cola de la frase cuenta con MTT.callados los lugares que no nombran ni ella ni la frase de los imperios; y las bandas que
   comparten fila miden lo que dice MTT.alto, responden en su tramo y, con el dedo, en la franja de MTT.raya */
if (!codigo.includes("const mas = (v, i, breve) => { const n = MTT.callados(LS, a, [...v.map(x => x.l), ...imp.slice(0, i).flatMap(q => q.en)]).length; return v.length && n ? M(T.f.mas(n, !!breve)) : ''; };")) fail('mientras-app.js: lo que la frase calla debe contarse con MTT.callados, sin los lugares que ya nombra la frase de los imperios, y no decirse si no se nombra a nadie');
if (!codigo.includes('const DEDO = 14, MIN_DEDO = DEDO / 2;') || !codigo.includes('const raya = (k, n) => MTT.raya(k, n, f.yb, f.hs, L.ht, MIN_DEDO);') || !codigo.includes('h = MTT.alto(f.hs, t.n), y = f.yb + t.k * f.hs / t.n;')
  || !codigo.includes('const p = Math.max(X(t.a), L.xl), q = Math.min(X(t.b), L.xr); if (q > p) ZONAS.push(t.n > 1 ? { x0: p, x1: q, y0: y, y1: y + h, o: e, t0: raya(t.k, t.n), t1: raya(t.k + 1, t.n) } : { x0: p, x1: q, y0: y, y1: y + h, o: e });')
  || !codigo.includes('const f = dedo && z.t1 !== undefined, dx = Math.max(z.x0 - x, 0, x - z.x1), dy = Math.max((f ? z.t0 : z.y0) - y, 0, y - (f ? z.t1 : z.y1))') || !codigo.includes("const dedo = e.pointerType === 'touch', z = zona(e.clientX, e.clientY, dedo ? DEDO : 3, dedo)")) fail('mientras-app.js: las bandas que comparten fila deben medir lo que dice MTT.alto, responder en su tramo y, con el dedo, en la franja de MTT.raya');
/* de las versiones de la frase de un año, las últimas: sin verbo antes de quitar los lugares, y la cola es lo último que se quita */
if (!codigo.includes('escueta(2), solos(3), solos(2), quien(0, 1), solos(1), solos(1, true), solos(1, true, true)];') || !codigo.includes("const solos = (n, breve, sinMas) => { const v = elige(n); return (breve ? T.f.escueta : T.f.vez)(B(fAno(y)), v.map(x => { const q = nombre(x.r || x.e); return B(breve ? q.c : x.r && x.r.t ? q.n : q.f); }), ca, sinMas ? '' : mas(v, 0)); };") || !codigo.includes("sinMas ? '' : mas(v, 0)") || !codigo.includes('const escueta = n => { const v = elige(n); return T.f.escueta(B(fAno(y)), quienes(v), ca, mas(v, 0, true)); };')) fail('mientras-app.js: la frase de un año debe probar la versión sin verbo antes de quitar los lugares, poner el nombre corto solo en la que no lleva verbo (f.escueta) y quitar lo que calla solo en la última');
/* el aviso de entrada sale hasta que se cierra, también para quien llega por un enlace, y no con el recorrido abierto; cerrarlo se
   guarda; y de sus versiones se prueba primero la más larga */
if (!codigo.includes("let avisado = false; try { avisado = !!localStorage.getItem(AVISO); } catch (e) {}") || !codigo.includes("const ve = !avisado && S.paso < 0; avisoEl.hidden = !ve;") || !codigo.includes("const V = [T.ui['aviso.1'], T.ui['aviso.2'], T.ui['aviso.3']].map(s => negrita(s));") || !codigo.includes("avisado = true; try { localStorage.setItem(AVISO, '1'); } catch (e) {}")
  || (codigo.match(/for \(const s of V\) \{ htm\(avisoTxt, s\); if \(avisoEl\.offsetHeight <= /g) || []).length !== 2) fail('mientras-app.js: el aviso de entrada debe salir hasta que se cierra, salvo con el recorrido abierto, guardar que se cerró y poner, midiendo, la versión más larga que cabe');
/* una fila sin nada bajo el corte lo dice solo si cabe y no pisa a nadie, y guarda la línea del corte */
if (!codigo.includes("if (!d) { ocupa[i].push([L.x - 4, L.x + 4]); vacias.push([i, xn]); return; }") || !codigo.includes("if (izq ? x < xn : x + w > L.xr - 6) continue; if (!libre(ocupa[i].slice(1), c[0], c[1])) continue;") || !codigo.includes("letra(z, 400); escribe(s, x, y, APAGADO); ocupa[i].push(c);") || (codigo.match(/\bnada\(\);/g) || []).length !== 2) fail('mientras-app.js: una fila sin nada bajo el corte debe decirlo donde iría su rótulo, la última en la preferencia, solo si cabe y sin pisar a nadie');
/* El rótulo de una fila en el corte no se sale de la pantalla ni pisa el nombre de su lugar. Si no cabe ninguna versión en su
   sitio va la más corta, que puede pasar del final de la franja del corte pero no del borde (a 6 px de él, como los demás
   rótulos, a la derecha; el nombre del lugar, a la izquierda); si con la letra de la fila pasa, con el mayor de los cuerpos más
   pequeños con que no pase; y si con ninguno, no se escribe, y la fila no dice por eso que no haya nada */
for (const trozo of ["const mide = (t, c = z) => t.reduce((s, [u, w]) => s + ancho(u, c, w), 0);",
  "const pon = op => { const t = op.find(t => mide(t) <= max), u = t || op[op.length - 1], c = t ? z : [z, ...MTT.menores(z)].find(c => mide(u, c) <= tope); return c ? [u, c] : [[], z]; };",
  "if (!sR.length) return pon(corta(sE, 600, TINTA));", "if (de.size) op.push(...suyos); op.push(...solos);\n  return pon(op);\n}",
  "const d = dicho(l, a, b, izq ? L.x - 9 - xn : der, izq ? L.x - 9 - xn : L.xr - 6 - L.x - 9);", "const [t, zr] = d; if (!t.length) { ocupa[i].push([L.x - 4, L.x + 4]); return; }",
  "const x0 = izq ? L.x - 9 - t.reduce((s, [u, w]) => s + ancho(u, zr, w), 0) : L.x + 9; let x = x0;", "for (const [u, w, c] of t) { letra(zr, w); escribe(u, x, y, c); x += ancho(u, zr, w); }"])
  if (!codigo.includes(trozo)) fail('mientras-app.js: el rótulo de una fila que no cabe en su sitio ya no se escribe como se comprueba aquí:', trozo);
if ((codigo.match(/\bdicho\(/g) || []).length !== 2) fail('mientras-app.js: el rótulo del corte (dicho) debe pedirse en un solo sitio, con su tope');
/* los cuerpos de letra de una fila: de mayor a menor, el de cada alto es uno de ellos y no baja al crecer la fila, se usan todos, y
   los menores que uno son los que le siguen, en ese orden */
{ const C = MTT.CUERPOS, zs = []; for (let lh = 12; lh <= 62; lh += .25) zs.push(MTT.fila(lh).zt);
  if (!Array.isArray(C) || C.length < 2 || C.some((c, i) => !(c > 0) || i && !(c < C[i - 1]))) fail('MTT.CUERPOS no va de mayor a menor');
  else { if (zs.some((z, i) => !C.includes(z) || i && z < zs[i - 1]) || !same([...new Set(zs)], C)) fail('MTT.fila da un cuerpo de letra que no está en MTT.CUERPOS, o que baja al crecer la fila, o no los usa todos');
    C.forEach((c, i) => { if (j(MTT.menores(c)) !== j(C.slice(i + 1))) fail('MTT.menores(' + c + ') no da los cuerpos que le siguen, de mayor a menor:', j(MTT.menores(c))); });
    if (MTT.menores(C[C.length - 1]).length || j(MTT.menores(1e9)) !== j(C) || MTT.menores(0).length) fail('MTT.menores no da todos los cuerpos por debajo de uno enorme, o da alguno por debajo del menor'); } }
/* las clases que la lógica escribe están en los estilos */
for (const c of ['mas-l', 'aviso-pie', 'rebosa', 'medida', 'prieta']) if (!codigo.includes("'" + c + "'") && !codigo.includes('"' + c + '"') || !new RegExp('\\.' + c + '[ .:{>,]').test(css)) fail('mientras-app.js y mientras-styles.css no hablan de la misma clase:', c);
/* «aviso» es la clase que la base le pone al enlace de idioma cuando lo convierte en aviso: aquí solo se le da estilo a ese
   (.idioma.aviso). El aviso de entrada se llama de otra manera (.entrada); con el mismo nombre, sus reglas le cambiaban el
   aspecto al de idioma y lo escondían con el recorrido abierto */
{ const mal = [...sinNotas(css).matchAll(/([^{}]*)\{/g)].map(m => m[1].trim()).filter(x => /\.aviso(?![\w-])/.test(x.replace(/\.idioma\.aviso(?![\w-])/g, '')));
  if (mal.length) fail('mientras-styles.css da estilo a «.aviso», que es el aviso de idioma de la base:', mal.join(' | '));
  if (!/<aside class="entrada" id="aviso"/.test(tpl) || !/\.entrada\{/.test(css)) fail('el aviso de entrada debe llevar la clase «entrada» en la plantilla y en los estilos'); }
/* las fechas de la lista de lugares: las tres líneas que las componen se leen aquí para probarlas con los textos de cada idioma */
const INVENTADAS = (() => { const ex = (a, b, ca) => ({ a, b, ca }), o = [];
  for (const i of [ex(1200, 1200, false), ex(1200, 1250, false), ex(1200, 1200, true), ex(1200, 1250, true), ex(-300, -300, false), ex(-300, -250, false), ex(-300, -300, true), ex(-300, -250, true), ex(-30, 40, false)])
    for (const z of i.a > 0 ? [null, ex(1300, 1300, false), ex(1300, 1350, false), ex(1300, 1300, true), ex(1300, 1350, true)] : [null, ex(-200, -200, false), ex(-200, -150, false), ex(-200, -200, true), ex(-200, -150, true), ex(100, 100, false), ex(100, 150, false), ex(100, 100, true), ex(-20, 60, true)]) o.push({ id: 'la inventada ' + j([i, z]), i, z });
  return o; })();
const FECHAS = (() => { const v = ['fAno', 'fHacia', 'fechas'].map(n => (new RegExp('\\nconst ' + n + ' = [^\\n]*').exec(app) || [''])[0]); if (v.some(x => !x)) { fail('mientras-app.js ya no compone las fechas de la lista de lugares como se leen aquí'); return null; } return T => new Function('T', 'MTT', v.join('\n') + '\nreturn fechas;')(T, MTT); })();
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
    const si = ['1492', '-3400', '2026', '-1', '1492&e=america', '1492&z=330&e=granada-cae', '1492&z=40', '1492&z=5800', '1492&v=vida', '1492&z=120&v=vida', '1427&s=mex.azteca', '1520&z=200&s=esp.carlos1', '-3275&e=escritura', '1504&s=esp.juana',
      /* los lugares, como los escribe la página: los de partida que se conservan, en su orden, y detrás los puestos, como llegaron */
      '1492&l=mex,esp', '1492&l=' + DEFECTO.join() + ',cor', '1492&l=esp,ing,cor', '1492&l=esp,cor,ing', '1492&l=ing,cor', '1492&z=330&e=granada-cae&l=esp,ing', '1450&s=cor.sejong&l=chi,jap,cor', '1066&e=hastings'];
    const no = ['', '0', '01492', '-3401', '2027', '14920', '1492&', '1492&z=39', '1492&z=5801', '1492&z=0330', '1492&z=', '1492&v=ano', '1492&v=vida&e=america', '1493&e=america', '1492&e=constructor', '1492&e=__proto__', '1492&e=nada', '1492&s=azteca', '1492&s=mex', '1492&s=mex.', '1492&s=mex.constructor', '1492&s=constructor.azteca', '1492&s=esp.azteca', '1492&s=mex.azteca.x', '1492&e=america&s=mex.azteca', '1492&z=330&z=330', '1492&q=1', 'linea', 'america',
      /* ni los de partida, que no se escriben, ni uno solo, ni en otro orden, ni lo que no es un lugar */
      '1492&l=' + DEFECTO.join(), '1492&l=', '1492&l=mex', '1492&l=esp,mex', '1492&l=cor,esp', '1492&l=mex,mex,esp', '1492&l=mex,esp,constructor', '1492&l=__proto__,constructor', '1492&l=mex,esp&l=mex,and', '1492&l=mex,esp,', '1492&l=MEX,ESP', '1450&s=cor.sejong.x'];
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
   no esté aquí es un error. Las de una explicación de por qué no coinciden las fuentes (hitos.….q) son años de sus lecturas,
   y van además tecleadas en su orden (ORDEN_Q) */
/* NOMBRES: a cuántos nombra la frase como mucho; se lee de las versiones que prepara mientras-app.js */
const NOMBRES = (() => { const m = /return \[\.\.\.(\[\[\d[\d, \[\]]*\]\])\.map\(\(\[k, n, i, c, b\]\)/.exec(read('mientras-app.js')); if (!m) { fail('mientras-app.js ya no prepara las versiones de la frase como se leen aquí'); return 0; } return Math.max(...JSON.parse(m[1]).map(v => v[1])); })();
const N = DEFECTO.length, DOS = 2, dato = (id, k) => { const h = H[id].x; if (h.a !== h.b && k === undefined) fail('la fecha de', id, 'no es una sola'); return k ? h[k] : h.a; }, reina = (l, id, e, k = 'a') => rey(lugar(l), id)[e][k];
/* ORDEN_Q: las cifras de cada nota de por qué no coinciden las fuentes, todas y en el orden en que las dice, que es el mismo en
   los dos idiomas. Que cada año sea de alguna lectura de su ficha no basta: cambiar uno por otro de los suyos, o dos de sitio,
   seguiría valiendo, y la nota le daría a una fuente el año de otra. Van las escritas con cifras y los siglos; lo que se dice
   con palabras («cien días», «en dos») lo mira DEBE. Una nota que no está aquí no lleva ninguna */
const ORDEN_Q = {
  'incas-se-expanden': [1438, 16], 'yuan': [1271, 1279], 'asiria-crece': [911, 883], 'cae-napoleon': [1814], 'machu-picchu': [1438, 1420], 'tenochtitlan-se-funda': [1325, 1345], 'peru-independiente': [1821, 1824], 'partos': [247, 150],
  'tamerlan-en-iran': [1380, 1389, 1393], 'safavidas-caen': [1722, 1736], 'mahmud-de-gazni': [1000, 1027, 1019], 'sultanato-de-delhi': [1192, 1206], 'vijayanagar-cae': [1565, 1646], 'kamakura': [1185, 1192], 'edo': [1600, 1603, 1615],
  'anglos-y-sajones': [430, 5],                                           /* Met 05/euw: «ca. 430»; Larousse, el siglo V */
  'roma-deja-britania': [407, 410, 411],                                  /* Larousse, 407; Met 06/euwb, 410; Museo Británico, 411 */
  'gojoseon': [4, 300],                                                   /* Met 04/eak: «4th century B.C.»; Columbia: «ca. 300 BCE» */
  'tres-reinos-corea': [57, 50, 1],                                       /* Met y su lista de reyes: 57 a. C.; Columbia: «ca. 50 BCE»; Larousse: el siglo I a. C. */
  'silla-unifica': [660, 668, 676, 660, 668, 668, 676, 668],              /* lo que pasó: 660, 668 y 676. Larousse: de 660 a 668; Columbia: 668; el Met: 676 en su cronología y 668 en su lista */
  'silla-cae': [935, 936],                                                /* Met y Larousse: 935; Columbia: 936 */
  'joseon-acaba': [1897, 1910],                                           /* Columbia: 1897; Met y Larousse: 1910 */
  'tripitaka': [1236, 1251, 1237, 1248],                                  /* Met 07/eak: 1236–1251; Unesco: 1237–1248 */
  'preclasico-maya': [2000, 1500, 1800, 1800, 1500],                      /* Larousse: 2000 a. C. («Guatemala») y hacia 1500 a. C. («Mayas»); Met 04/caa: «ca. 1800 B.C.»; ELAHC: «1800–1500 bce» */
  'clasico-maya-acaba': [900, 950],                                       /* Met 06/caa y ELAHC: 900; Larousse y World History Encyclopedia: 950 */
  'chichen-itza': [967, 987, 1000],                                       /* Unesco: «between 967 A.D. and 987 A.D.»; Met 07/caa: «ca. 1000» */
  'mayapan': [1200, 1204, 1224, 1221],                                    /* Met y WHE: hacia 1200; Larousse: «entre 1204 et 1224»; ELAHC: «broken in ce 1221» */
  'mayapan-cae': [1441, 1450, 1450],                                      /* Met 08/cana: 1441; Larousse: «vers 1450»; ELAHC: «Shortly before ce 1450» */
  'alvarado-vence-a-los-quiches': [1524, 1530],                           /* Larousse y WHE: 1524; Met 08/cana: 1530 */
  'montejo-en-yucatan': [1527, 1527, 1528],                               /* Met y ELAHC: 1527; Larousse: «à partir de 1527-1528» */
  'aksum-empieza': [1, 500],                                              /* Met, Unesco y WHE: el siglo I; Larousse: «aux alentours de 500 avant J.-C.» */
  'aksum-cristiana': [330, 350],                                          /* Met 06/afa: «in 330»; WHE: «c. 350 CE». La Unesco da solo el siglo IV, que no añade nada a las otras dos: no se apunta */
  'rus-empieza': [860, 862, 882],                                         /* Met 06/eue: «ca. 860»; ERH y WHE: 862; Larousse y la Internet Encyclopedia of Ukraine: 882 */
  'horda-en-rus': [1237, 1237, 1240],                                     /* Met 07/eue: «ca. 1237»; ERH, «Kievan Rus»: «1237–1240» */
  'moscu-gran-principado': [1322, 1328],                                  /* Met 08/eue: «ca. 1322»; ERH, «Ivan I»: la patente, en 1328 */
  'horda-acaba': [1450, 1480, 1450, 1472],                                /* Met: «ca. 1450»; Larousse y la tradición: 1480; ERH, «Ugra River, Battle of»: los «1450s» de Vernadsky y el 1472 de Gorski */
  'minoicos-empiezan': [3000, 2600],                                      /* Met 03/eus: «Minoan culture (Crete), ca. 3000–1100 B.C.»; Larousse, «minoen»: «minoen ancien ou prépalatial (environ 2600-2000)» */
  'micenicos-empiezan': [2000, 1600],                                     /* Larousse: «La civilisation mycénienne (2000-1100 avant J.-C.)»; Met 03/eus: «Mycenaean culture (Late Helladic period), ca. 1600–1100 B.C.» */
  'filipo2-rey': [360, 359, 359],                                         /* lista de reyes del Met: «Philip II, 360/59–336 B.C.»; Met 04/eusb: «Rise to power of Macedonia, 359–323»; Larousse: «(359-336 avant J.-C.)» */
  'gre-bizancio': [330, 395],                                             /* Met 05/eusb: «Byzantine empire, 330–1453 A.D.»; Larousse: «La Grèce byzantine (395-1453)» */
  'grecia-otomana': [1453, 1456, 1458, 1460],                             /* Larousse: «(395-1453)» y «La Grèce dans l'Empire ottoman (1456-1832)»; WHE: «1458»; Met 08/eusb: «falls in 1460» */
  'democracia-ateniense': [510, 508, 507],                                /* Larousse: «la révolution de Clisthène en 510»; Met 04/eusb: «508–507 B.C.» */
  'partenon': [449, 432, 447, 432],                                       /* Met 04/eusb: «449–432 B.C.»; Larousse, «Acropole d'Athènes»: «érigé entre 447 et 432» */
  'ultimos-juegos-olimpicos': [395, 391, 426],                            /* Larousse: «en 395»; Met 05/eusb, bajo «391 A.D.»: «cease at this time or slightly later in 426 A.D.» */
  'funan-empieza': [1, 50],                                               /* Larousse: «Du Ier au Ve s. de notre ère»; Met 05/sse: «ca. 50–500 A.D.» */
  'chenla-empieza': [500, 600, 6],                                        /* Met 06/sse: «500–600»; Larousse: «Au milieu du VIe s.» */
  'yasodharapura': [889, 889, 910, 912],                                  /* Gale, «Khmer Empire»: «In 889»; Met 06/sse: «889–ca. 910/12» */
  'angkor-wat': [1113, 1145, 1122],                                       /* Met 07/sse: «1113–1145 or later»; WHE: «1122» */
};
/* ORDEN_D: lo mismo para las fichas y los detalles de los lugares de la segunda tanda que dicen dos cifras o más. DEBE mira que
   estén, no dónde: «lo depusieron en 1705 y lo mataron en 1706» valdría con los dos años cambiados de sitio. De dónde sale cada
   una lo dice DEBE */
const ORDEN_D = {
  'sobre.mayas-preclasico': [1800, 1000], 'sobre.quiches': [1280, 1470], 'sobre.maya-espanol': [1527, 1542, 1697], 'hitos.estela-29.d': [8, 292], 'hitos.clasico-maya-acaba.d': [9, 900], 'hitos.guerra-de-castas.d': [1855, 1901],
  'sobre.aksum': [270, 7], 'sobre.zague': [1137, 10, 12, 1137], 'sobre.salomonica': [18, 1769, 1855, 1916], 'sobre.etiopia-italiana': [1935, 1936, 1941], 'sobre.yaqob-b': [10, 1607, 1606], 'sobre.iyasu1': [1705, 1706], 'sobre.zewditu': [1916, 11, 1917], 'sobre.haile-selassie': [1936, 1941],
  'hitos.iglesias-de-lalibela.d': [12, 13],
  'sobre.ale-carolingios': [843, 911], 'sobre.confederacion-del-rin': [16, 1813, 1813, 1815], 'sobre.alemania-del-norte': [22, 1870, 1871], 'sobre.imperio-aleman': [18, 1871], 'sobre.weimar': [9, 1918, 1919, 1933], 'sobre.tercer-reich': [30, 1933, 1945], 'sobre.alemania': [3, 1990],
  'sobre.oton1': [936, 962], 'sobre.enrique4-sacro': [1105, 1106], 'sobre.enrique5-sacro': [1105, 1106], 'sobre.oton4': [1198, 1208, 1212, 1209, 1215], 'sobre.federico2-sacro': [1212, 1220, 1215], 'sobre.conrado4': [1237, 1250, 1273], 'sobre.wenceslao': [1400, 1378, 1419], 'sobre.segismundo': [1410, 1411],
  'sobre.maximiliano1': [1486, 1493], 'sobre.carlos5': [1556, 1558], 'sobre.carlos7-sacro': [1740, 1742], 'sobre.francisco2-sacro': [6, 1806], 'sobre.guillermo1-aleman': [1861, 9, 1888], 'sobre.federico3-aleman': [99, 9, 15, 1888], 'sobre.guillermo2-aleman': [9, 1918, 28],
  'hitos.sacro-imperio-acaba.d': [6, 12], 'hitos.alemania-capitula.d': [7, 8], 'hitos.dos-alemanias.d': [23, 7],
  'sobre.rus-de-kiev': [14, 1136, 1125], 'sobre.principados-rusos': [1243, 1556], 'sobre.moscu': [1478, 1485, 1322, 1547], 'sobre.zarato-ruso': [1547, 1917, 1721], 'sobre.rusia-sovietica': [1917, 1922, 1918], 'sobre.rusia': [25, 1991],
  'sobre.oleg': [882, 879], 'sobre.igor': [912, 913, 945], 'sobre.olga': [962, 963, 964], 'sobre.sviatoslav1': [945, 972, 973], 'sobre.yaroslav': [1024, 1036, 1019, 1036], 'sobre.iziaslav1': [1068, 1069, 1073], 'sobre.iziaslav1c': [1076, 1077, 1078], 'sobre.vsevolod3': [1174, 1176],
  'sobre.ivan1': [1325, 1328, 31, 1340, 1341], 'sobre.dmitri-donskoi': [1359, 1362], 'sobre.vasili2': [1433, 1446, 1447], 'sobre.ivan4': [1533, 1547], 'sobre.ivan5-y-pedro1': [1689, 1696], 'sobre.pedro1': [1682, 1696, 1721],
  'hitos.bautismo-de-la-rus.d': [988, 989], 'hitos.ivan4-zar.d': [16, 1533], 'hitos.pedro-emperador.d': [1700, 1721], 'hitos.kulikovo.d': [8, 1382], 'hitos.novgorod-cae.d': [1136, 1478], 'hitos.romanov.d': [1610, 1917], 'hitos.napoleon-en-moscu.d': [15, 15, 20], 'hitos.siervos.d': [3, 17],
  'hitos.micenicos-acaban.d': [1200, 1100], 'hitos.grecia-independiente.d': [3, 1821], 'hitos.guerras-medicas.d': [490, 480], 'hitos.juegos-de-atenas.d': [6, 14], 'hitos.camboya-independiente.d': [3, 9, 9], 'hitos.republica-jemer.d': [18, 9],
  'sobre.gre-roma': [146, 27], 'sobre.gre-bizancio': [1204, 1460], 'sobre.estados-latinos': [1224, 1205, 1458, 1311, 1388], 'sobre.gre-otomano': [1522, 1669, 1715], 'sobre.estado-griego': [1827, 1831], 'sobre.republica-griega': [25, 1924, 1935],
  'sobre.reino-de-grecia2': [1941, 1944, 1946, 1949], 'sobre.coroneles': [21, 1967, 1973], 'sobre.grecia': [8, 1974, 69], 'sobre.oton1-grecia': [1834, 1862], 'sobre.jorge1-grecia': [1863, 1913], 'sobre.constantino1b-grecia': [5, 1920, 1922],
  'sobre.jorge2-grecia': [18, 1923, 1924], 'sobre.jorge2b-grecia': [1935, 1941, 1, 1946, 1947], 'sobre.ahmad-kayar': [5, 1923, 31, 1925], 'sobre.pablo1-grecia': [6, 1964], 'sobre.constantino2-grecia': [13, 1967, 1973],
  'sobre.angkor': [835, 842, 1177, 1181, 1327, 1431], 'sobre.camboya-reino': [1434, 1594, 1431, 1863, 1970], 'sobre.republica-jemer': [9, 1970], 'sobre.kampuchea-democratica': [17, 1975, 1976], 'sobre.kampuchea-popular': [1979, 1989],
  'sobre.suryavarman1': [1002, 1010], 'sobre.suryavarman2': [1144, 1150], 'sobre.yasovarman2': [1150, 1150, 1160, 1160, 1166], 'sobre.tribhuvanadityavarman': [1165, 1166], 'sobre.jayavarman7': [1210, 1215, 1218, 1220], 'sobre.indravarman2': [1243, 1270, 1271], 'sobre.jayavarman8': [1243, 1270, 1271],
  'sobre.ang-chan2': [1797, 1835, 1806, 1834, 1794], 'sobre.ang-duong': [1845, 1860, 1847, 1859], 'sobre.sihanouk': [1955, 1960, 1970], 'sobre.sihanouk-b': [24, 1993, 2004], 'sobre.sihamoni': [14, 2004],
};
const SEGUNDA = ['may', 'eti', 'ale', 'rus', 'gre', 'cam'], DE_SEGUNDA = new Set([...SEGUNDA.flatMap(l => ESTADOS[l].concat(REINADOS[l]).map(x => 'sobre.' + x[0])), ...Object.entries(HITOS).filter(([, v]) => v[0].split(' ').some(l => SEGUNDA.includes(l))).map(([id]) => 'hitos.' + id + '.d')]);
/* SEGUNDA son todos los lugares que entraron después de Corea e Inglaterra, estén en la reserva o de partida: quitar uno de la
   lista le quitaría estas reglas sin que nada avisara */
{ const v = LUGARES.map(l => l.id).filter(id => !PRIMEROS.includes(id) && id !== 'cor' && id !== 'ing'); if (j(v.slice().sort()) !== j(SEGUNDA.slice().sort())) fail('SEGUNDA no son los lugares que entraron después de Corea e Inglaterra:', v.join(' ')); }
/* La preferencia de cada suceso de esos lugares, tecleada aparte: los de primera, que son los que la frase dice antes y los que
   primero se rotulan, y los de tercera; los demás son de segunda. Y cuántos hay de cada una en toda la página, que cambiar la de
   uno de otro lugar tampoco lo delataba nada */
const PRIMERA = { ale: 'imprenta lutero imperio-aleman hitler-canciller muro-de-berlin', rus: 'ivan4-zar napoleon-en-moscu revolucion-rusa urss-se-disuelve', gre: 'partenon guerra-de-independencia-griega', cam: 'angkor-wat angkor-cae jemeres-rojos' };
const TERCERA = { may: 'estela-29 auto-de-mani guerra-de-castas', eti: 'gran-muere gondar haile-selassie-cae eritrea-independiente', ale: 'worms bula-de-oro augsburgo', rus: 'batalla-del-hielo novgorod-cae tabla urss-se-funda',
  gre: 'palacios-de-creta atenas-vencida pidna herulos-en-atenas ultimos-juegos-olimpicos golpe-de-los-coroneles', cam: 'yasodharapura cham-en-angkor republica-jemer paz-de-paris-camboya' };
for (const k of SEGUNDA) for (const [p, V] of [[1, PRIMERA], [3, TERCERA]]) { const v = Object.values(H).filter(h => h.p === p && h.en[0] === k).map(h => h.id).sort().join(' '), w = (V[k] || '').split(' ').filter(Boolean).sort().join(' ');
  if (v !== w) fail('en', k, 'los sucesos de preferencia', p, 'no son los tecleados:', v || 'ninguno'); }
{ const v = [1, 2, 3].map(p => Object.values(H).filter(h => h.p === p).length); if (j(v) !== j([64, 95, 69])) fail('los sucesos de primera, de segunda y de tercera no son tantos como está tecleado (64, 95 y 69):', v.join(', ')); }
/* Y al revés de DEBAJO: un lugar de la segunda tanda con dos bandas a la vez en la fila tiene que estar tecleado allí */
for (const k of SEGUNDA) { const l = LS.find(l => l.id === k); if (!(k in DEBAJO) && l.E.some(e => e.o || e.tramos.some(t => t.n > 1))) fail('en', k, 'hay bandas que comparten fila y no está tecleado cuál va debajo (DEBAJO)'); }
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
  /* Inglaterra */
  'hitos.anglos-y-sajones.q': [430, 5],                                    /* Met 05/euw: «ca. 430»; Larousse, que da solo el siglo */
  'hitos.revolucion-1688.d': [dato('revolucion-1688')],
  'sobre.anglosajones': [802, 1014, 1042],                                /* Met 06/euwb: «Kings of Wessex (over all England), 802–1016»; Met 07/euwb: «1014–1042: Canute conquers England» */
  'sobre.plantagenet': [reina('ing', 'enrique4-inglaterra', 'i'), DOS],   /* Met, lista de reyes: «Lancastrians 1399–1471», «Yorkists 1461–1485» */
  'sobre.republica-inglesa': [1653],                                      /* Larousse: el Protectorado */
  'sobre.windsor': [20],                                                  /* siglo */
  'sobre.enrique6': [reina('ing', 'enrique6', 'z'), reina('ing', 'enrique6b', 'i'), reina('ing', 'enrique6b', 'z')],
  'sobre.eduardo4': [reina('ing', 'eduardo4', 'z'), reina('ing', 'eduardo4b', 'i'), reina('ing', 'eduardo4', 'i'), reina('ing', 'eduardo4b', 'z')],
  'sobre.juana-grey': [10, 19],                                           /* Casa Real: «r. 10-19 July 1553» */
  'sobre.guillermo-y-maria': [reina('ing', 'guillermo3', 'i')], 'sobre.guillermo3': [reina('ing', 'guillermo-y-maria', 'i')],
  /* Corea */
  'estados.tres-reinos-corea': [3], 'estados.tres-reinos-corea.1': [3], 'estados.tres-reinos-corea.2': [3], 'estados.dos-coreas.1': [DOS], 'estados.dos-coreas.2': [DOS], 'hitos.tres-reinos-corea.n': [3],
  'hitos.gojoseon.q': [4, 300],                                           /* Met 04/eak: «4th century B.C.»; Columbia: «ca. 300 BCE» */
  'hitos.tres-reinos-corea.q': [57, 50, 1],                               /* Met y su lista de reyes: 57 a. C.; Columbia: «ca. 50 BCE»; Larousse: el siglo I a. C. */
  'hitos.mongoles-en-corea.d': [1257],                                    /* Met 07/eak: «1231–1257» */
  'hitos.tripitaka.d': [80000],                                           /* Unesco, templo de Haeinsa */
  'hitos.jikji.d': [78],                                                  /* BnF: «78 years before the Gutenberg Bible» */
  'hitos.hangul.d': [1443],                                               /* Unesco, Hunmin Chongum: terminado en 1443 y publicado en 1446, que es lo que se fecha */
  'sobre.gojoseon': [194, 180],                                           /* Met 04/eak: «ca. 194–180 B.C.» */
  'sobre.comandancias': [400],                                            /* Met 04/eak: Lelang, «more than 400 years» */
  'sobre.tres-reinos-corea': [562],                                       /* Met 05/eak: «Gaya Federation, 42–562 A.D.» */
  'sobre.silla': [698, 926],                                              /* Met 06/eak: Barhae */
  'sobre.joseon': [dato('joseon-acaba', 'a')], 'sobre.gojong': [dato('joseon-acaba', 'a')],       /* el Imperio de Corea, que Columbia cuenta ya fuera de Joseon; lo fecha el Museo Nacional del Palacio */
  /* El área maya */
  'reinos.waxaklajuun': [18], 'reinos.waxaklajuun.1': [18], 'reinos.waxaklajuun.2': [18], 'sobre.kak-tiliw': [18],                    /* Met 06/caa: «Waxaklajuun Ub'aah K'awiil (18 Rabbit, r. 695–738)» */
  'hitos.clasico-maya-acaba.d': [9, dato('clasico-maya-acaba', 'a')],     /* Met 06/caa: «Early in the ninth century, the dynasties of the central region begin to collapse»; ELAHC: «collapsed in the ninth century ce» */
  'hitos.estela-29.n': [29], 'hitos.estela-29.c': [29], 'hitos.estela-29.d': [8, dato('estela-29')],       /* Met 05/caa: Estela 29 de Tikal, 8.12.14.8.15 (8 de julio de 292) */
  'hitos.teotihuacan-en-tikal.d': [DOS],
  'hitos.tayasal-cae.d': [13],                                            /* ELAHC, «Tayasal»: Martín de Ursúa la toma el 13 de marzo de 1697 */
  'hitos.guerra-de-castas.d': [1855, 1901],                               /* Larousse, «Mayas»: «de 1847 à 1855»; ELAHC, «Caste War of Yucatán»: el estado de los cruzob, vencido «in 1901» */
  'sobre.mayas-preclasico': [1800, 1000],                                 /* Met 04/caa: «Pacific… Preclassic cultures, ca. 1800 B.C.–250 A.D.» y «Lowland Preclassic cultures, ca. 1000 B.C.–250 A.D.» */
  'sobre.mayas-clasico': [REINADOS.may.length],
  'sobre.chichen-itza': [750],                                            /* World History Encyclopedia, cronología de Chichén Itzá: «c. 750 CE - c. 1200 CE» */
  'sobre.quiches': [1280, 1470],                                          /* Met 07/caa: «ca. 1280», el estado quiché; Met 08/cana: «ca. 1470», el cakchiquel */
  'sobre.yucatan-provincias': [16],                                       /* Met 08/cana, hacia 1441: al menos dieciséis provincias autónomas */
  'sobre.maya-espanol': [dato('montejo-en-yucatan', 'a'), 1542, dato('tayasal-cae')],       /* Met 08/cana: «1542», la capital en Mérida */
  'sobre.pakal': [12],                                                    /* Met 06/caa: sube al trono a los doce años */
  'sobre.yuknoom-cheen': [reina('may', 'yuknoom-cheen', 'z') - reina('may', 'yuknoom-cheen', 'i')],      /* Met 06/caa: reina cincuenta años */
  'sobre.jasaw-chan-kawiil': [695],                                       /* Met 06/caa, «ca. 695», y World History Encyclopedia, cronología de Tikal, «695 CE» */
  'sobre.waxaklajuun': [reina('may', 'waxaklajuun', 'z')],
  /* Etiopía */
  'hitos.aksum-empieza.q': [1, 500],                                      /* el siglo I (Met, Unesco y WHE) y el año que da Larousse */
  'hitos.iglesias-de-lalibela.d': [12, 13],                               /* Unesco: «in the 12th century» en el texto y «this 13th-century 'New Jerusalem'» en la descripción corta */
  'hitos.gondar.d': [1864],                                               /* Unesco, Fasil Ghebbi: «centre of the Ethiopian government until 1864» */
  'sobre.aksum': [270, 7],                                                /* Met 06/afa: «In 270 A.D., Aksum begins minting its own gold coins»; «Aksum declines in the seventh century, when Islamic Persians take control of the trade routes upon which it depends» */
  'sobre.zague': [dato('zague-empieza'), 10, 12],                         /* el año, el de sus lecturas; los siglos, T. Insoll, Antiquity 95 (380), 2021, pág. 457, doi 10.15184/aqy.2020.168: «the emergence of the Zagwe Dynasty sometime between the late tenth and mid twelfth centuries» */
  'sobre.salomonica': [18, reina('eti', 'iyoas', 'z'), reina('eti', 'tewodros2', 'i'), 1916],      /* Larousse: «Au milieu du XVIIIe siècle s'ouvre la période des princes»; Lij Iyasu, depuesto en 1916 (Larousse, EBSCO, Pankhurst) */
  'sobre.etiopia-italiana': [dato('italia-invade-etiopia'), 1936, dato('etiopia-liberada')],       /* Pankhurst: los italianos ocupan Adís Abeba el 5 de mayo de 1936 */
  'sobre.derg': [1977],                                                   /* Larousse: Mengistu, presidente «le 11 février 1977» */
  'sobre.etiopia': [1995],                                                /* Larousse: república federal «En 1995» */
  'sobre.yaqob': [reina('eti', 'yaqob', 'z')],
  'sobre.yaqob-b': [10, reina('eti', 'yaqob-b', 'z', 'b'), reina('eti', 'yaqob-b', 'z')],       /* DACB y Hamburgo: vencido el 10 de marzo de 1607; EBSCO: «r. 1604-1606» */
  'sobre.susenyos': [reina('eti', 'susenyos', 'z')],
  'sobre.iyasu1': [reina('eti', 'iyasu1', 'z'), reina('eti', 'iyasu1', 'z', 'b')],
  'sobre.zewditu': [reina('eti', 'zewditu', 'i'), 11, reina('eti', 'zewditu', 'i', 'b')],       /* DACB: en el trono «on February 11, 1917» */
  'sobre.haile-selassie': [1936, dato('etiopia-liberada')],               /* Pankhurst: deja Adís Abeba el 2 de mayo de 1936 y vuelve a entrar el 5 de mayo de 1941 */
  /* Alemania */
  'estados.dos-alemanias.1': [DOS], 'estados.dos-alemanias.2': [DOS], 'hitos.dos-alemanias.n': [DOS], 'hitos.dos-alemanias.c': [DOS],
  'hitos.ale-oton.d': [2],                                                /* Larousse, «Saint Empire romain germanique»: «2 février 962» */
  'hitos.sacro-imperio-acaba.d': [6, 12],                                 /* Larousse: «6 août 1806», Francisco II renuncia al título; «12 juillet 1806», la Confederación del Rin */
  'hitos.imperio-aleman.d': [18],                                         /* LeMO, «Reichsgründung 1871»: «18. Januar»; Larousse: «18 janvier 1871» */
  'hitos.republica-alemana.d': [9],                                       /* LeMO, «Abdankung Wilhelms II.» y «Revolution 1918/19»: «9. November» */
  'hitos.hitler-canciller.d': [30],                                       /* LeMO: «30. Januar 1933»; Larousse: «30 janvier 1933» */
  'hitos.alemania-capitula.d': [7, 8],                                    /* LeMO, «Kriegsende 1945»: en Reims, «7. Mai 1945»; el acta de Berlín-Karlshorst, fechada el «8. Mai 1945» */
  'hitos.dos-alemanias.d': [23, 7],                                       /* LeMO, «Jahreschronik 1949»: «23.05.» y «07.10.»; Larousse: «23 mai 1949» */
  'hitos.reunificacion.d': [3],                                           /* LeMO, «Weg zur Einheit»: «3. Oktober 1990»; IWM: «3 October 1990» */
  'hitos.bula-de-oro.d': [7, 25],                                         /* Larousse, «Saint Empire romain germanique»: siete electores; «25 décembre 1356» */
  'hitos.westfalia.c': [30], 'hitos.westfalia.d': [1618],                 /* Larousse: «1618-1648», la guerra de los Treinta Años */
  'hitos.muro-se-levanta.d': [13],                                        /* LeMO, «13. August 1961: Mauerbau»; IWM: «13 August 1961» */
  'sobre.ale-merovingios': [700],                                         /* Met 06/euwc: «ca. 700» */
  'sobre.ale-carolingios': [dato('verdun'), dato('germania')],            /* Columbia, «Louis the Child»: «893–911» */
  'sobre.confederacion-del-rin': [16, dato('rin-acaba'), dato('bund-empieza')],       /* Larousse, «Confédération du Rhin»: dieciséis príncipes */
  'sobre.confederacion-germanica': [dato('bund-acaba')],
  'sobre.alemania-del-norte': [22, 1870, dato('imperio-aleman')],         /* Columbia, «North German Confederation»: 22 estados, «1867–71»; Larousse: «1867-1870» */
  'sobre.imperio-aleman': [18, dato('imperio-aleman')],
  'sobre.weimar': [9, dato('republica-alemana'), 1919, dato('hitler-canciller')],     /* Larousse: «1919-1933», la república de Weimar */
  'sobre.tercer-reich': [30, dato('hitler-canciller'), dato('alemania-capitula')],
  'sobre.ocupacion-aliada': [DOS, 4, 3],                                  /* Larousse: cuatro zonas de ocupación, la soviética y tres occidentales */
  'sobre.alemania': [3, dato('reunificacion')],
  'sobre.conrado1': [reina('ale', 'conrado1', 'i')], 'sobre.enrique1-germania': [reina('ale', 'enrique1-germania', 'i')], 'sobre.oton1': [reina('ale', 'oton1', 'i'), dato('ale-oton')],
  'sobre.enrique4-sacro': [reina('ale', 'enrique4-sacro', 'z'), reina('ale', 'enrique4-sacro', 'z', 'b')], 'sobre.enrique5-sacro': [reina('ale', 'enrique5-sacro', 'i'), reina('ale', 'enrique5-sacro', 'i', 'b')],
  'sobre.oton4': [reina('ale', 'felipe-de-suabia', 'i'), reina('ale', 'oton4', 'i'), 1212, 1209, reina('ale', 'oton4', 'z')],       /* Columbia, tabla: «antiking: Otto IV (Guelph) 1198–1208»; «Otto IV 1208–15 (king, 1208–12; emperor, 1209–15)» */
  'sobre.federico2-sacro': [reina('ale', 'federico2-sacro', 'i'), 1220, reina('ale', 'oton4', 'z')],      /* Columbia, tabla: «(king, 1212–20; emperor, 1220–50)» */
  'sobre.conrado4': [1237, reina('ale', 'conrado4', 'i'), reina('ale', 'rodolfo1', 'i'), DOS],            /* Columbia, tabla: «Conrad IV 1237–54» e «Interregnum, 1254–73», con dos rivales; Larousse, «Conrad IV de Hohenstaufen»: «élu roi des Romains» en 1237 */
  'sobre.wenceslao': [reina('ale', 'wenceslao', 'z'), reina('ale', 'wenceslao', 'i'), 1419],              /* Larousse: «Venceslas IV de Bohême (1378-1419)» */
  'sobre.segismundo': [reina('ale', 'segismundo', 'i'), reina('ale', 'segismundo', 'i', 'b')],
  'sobre.maximiliano1': [1486, reina('ale', 'maximiliano1', 'i')],        /* Met 08/euwc: «(r. 1486–1519)» */
  'sobre.carlos5': [reina('ale', 'carlos5', 'z'), reina('ale', 'carlos5', 'z', 'b')], 'sobre.carlos7-sacro': [reina('ale', 'carlos6-sacro', 'z'), reina('ale', 'carlos7-sacro', 'i')], 'sobre.francisco2-sacro': [6, dato('sacro-imperio-acaba')],
  'sobre.guillermo1-aleman': [1861, 9, reina('ale', 'guillermo1-aleman', 'z')],       /* Larousse: rey de Prusia desde 1861; LeMO, «Chronik 1888»: «9.3.» */
  'sobre.federico3-aleman': [99, 9, 15, reina('ale', 'federico3-aleman', 'i')],       /* LeMO, «Chronik 1888»: «9.3.», «15.6.» y 99 días */
  'sobre.guillermo2-aleman': [9, reina('ale', 'guillermo2-aleman', 'z'), 28],         /* LeMO, «Abdankung Wilhelms II.»: «9. November» y «28. November» */
  /* Rusia */
  'hitos.kiev-cae.d': [1237],                                             /* ERH, «Kievan Rus»: contra Riazán y Vladímir-Súzdal, «1237–1238» */
  'hitos.horda-acaba.q': [dato('horda-acaba', 'a'), dato('horda-acaba', 'b'), 1472],  /* ERH, «Ugra River, Battle of»: hay quien lo adelanta a los «1450s» o a 1472 */
  'hitos.ivan4-zar.d': [16, reina('rus', 'ivan4', 'i')],                  /* ERH, «Ivan IV»: «January 16, 1547» */
  'hitos.pedro-emperador.d': [1700, dato('pedro-emperador')],             /* Larousse: «la guerre du Nord (1700-1721)» */
  'hitos.urss-se-disuelve.d': [25],                                       /* Larousse: «Le 25 décembre 1991» */
  'hitos.bautismo-de-la-rus.d': [988, 989],                               /* Larousse: «vers 988-989». No se apunta como lectura: el Met, la ERH y la Internet Encyclopedia of Ukraine dan 988 (decisión 65) */
  'hitos.batalla-del-hielo.d': [5],                                       /* ERH, «Alexander Yaroslavich», y EWB: «April 5, 1242» */
  'hitos.kulikovo.d': [8, 1382],                                          /* ERH, «Donskoy, Dmitry Ivanovich»: «September 8, 1380»; ella y Larousse: Toqtamish saquea Moscú en 1382 */
  'hitos.novgorod-cae.d': [1136, dato('novgorod-cae')],                   /* Larousse: «elle se rend indépendante en 1136» */
  'hitos.romanov.d': [reina('rus', 'vasili4', 'z'), reina('rus', 'nicolas2', 'z')],
  'hitos.san-petersburgo.d': [1712],                                      /* ERH, «Peter I»: «From about 1712» */
  'hitos.napoleon-en-moscu.d': [15, 20],                                  /* Fondation Napoléon: entra el 15 de septiembre; el incendio, del 15 al 20 */
  'hitos.siervos.d': [3, 17],                                             /* Larousse: firmado el 3 de marzo y «publié le 17 mars 1861»; ERH, «Emancipation Act»: «March 3, 1861» */
  'sobre.rus-de-kiev': [14, 1136, reina('rus', 'monomaco', 'z')],      /* Larousse: «à partir du xive siècle la différenciation entre Biélorusses, Petits-Russes ou Ukrainiens et Grands-Russiens» */
  'sobre.principados-rusos': [1243, 1556],                                /* Met 08/eue: «Russian principalities, ca. 1243–ca. 1556» */
  'sobre.moscu': [dato('novgorod-cae'), 1485, dato('moscu-gran-principado', 'a'), dato('ivan4-zar')],     /* Larousse: «Novgorod (1478) et Tver (1485)»; Met 08/eue: «ca. 1322–1547» */
  'sobre.zarato-ruso': [dato('ivan4-zar'), 1917, dato('pedro-emperador')],                                /* Met 08/eue: «Russian empire, 1547–1917» */
  'sobre.imperio-ruso': [reina('rus', 'nicolas2', 'z')],
  'sobre.rusia-sovietica': [dato('revolucion-rusa'), dato('urss-se-funda'), 1918],                        /* Columbia: «Soviet Russia (1917–22) and the USSR (1922–91)»; Unesco: en 1918 la capital pasa a Moscú */
  'sobre.union-sovietica': [dato('urss-se-funda')], 'sobre.rusia': [25, dato('urss-se-disuelve')],
  'sobre.oleg': [reina('rus', 'oleg', 'i', 'b'), reina('rus', 'oleg', 'i')], 'sobre.igor': [reina('rus', 'igor', 'i'), reina('rus', 'igor', 'i', 'b'), reina('rus', 'igor', 'z')],
  'sobre.olga': [reina('rus', 'olga', 'z'), 963, reina('rus', 'olga', 'z', 'b')],                         /* World History Encyclopedia: «945 - c. 963» */
  'sobre.sviatoslav1': [reina('rus', 'igor', 'z'), reina('rus', 'sviatoslav1', 'z'), reina('rus', 'sviatoslav1', 'z', 'b')], 'sobre.vladimir1': [dato('bautismo-de-la-rus', 'a')],
  'sobre.yaroslav': [1024, 1036, reina('rus', 'yaroslav', 'i')],          /* Internet Encyclopedia of Ukraine, «Yaroslav the Wise»: «in 1024», «in 1036»; «Kyivan Rus'»: «1036–54» */
  'sobre.iziaslav1': [reina('rus', 'iziaslav1', 'z'), reina('rus', 'iziaslav1b', 'i'), reina('rus', 'iziaslav1b', 'z')], 'sobre.sviatoslav2': [reina('rus', 'sviatoslav2', 'z')],
  'sobre.iziaslav1c': [reina('rus', 'iziaslav1c', 'i'), reina('rus', 'iziaslav1c', 'i', 'b'), reina('rus', 'iziaslav1c', 'z')],
  'sobre.yuri-dolgoruki': [1147],                                         /* ERH, «Muscovy»: la primera mención de Moscú, en 1147 */
  'sobre.andres-bogoliubski': [1169],                                     /* Larousse: «En 1169, André Bogolioubski pille la ville»; ERH, «Andrei Yurevich»: «in 1169» */
  'sobre.vsevolod3': [reina('rus', 'andres-bogoliubski', 'z'), reina('rus', 'vsevolod3', 'i')], 'sobre.alejandro-nevski': [reina('rus', 'alejandro-nevski', 'i')], 'sobre.yuri-de-moscu': [reina('rus', 'yuri-de-moscu', 'z')],
  'sobre.ivan1': [reina('rus', 'ivan1', 'i'), dato('moscu-gran-principado', 'b'), 31, reina('rus', 'ivan1', 'z'), reina('rus', 'ivan1', 'z', 'b')],       /* ERH, «Ivan I»: «Ivan died on March 31, 1340» */
  'sobre.simeon': [reina('rus', 'simeon', 'z')], 'sobre.dmitri-donskoi': [reina('rus', 'dmitri-donskoi', 'i'), reina('rus', 'dmitri-donskoi', 'i', 'b')],
  'sobre.vasili2': [1433, 1446, 1447],                                    /* ERH, «Basil II»: 1433, su tío Yuri toma el poder; febrero de 1446, Shemiaka ocupa Moscú; vuelve en febrero de 1447 */
  'sobre.ivan3': [1479],                                                  /* ERH, «Ivan III»: «sovereign of all Russia (from 1479)» */
  'sobre.ivan4': [reina('rus', 'ivan4', 'i'), dato('ivan4-zar')], 'sobre.fiodor2': [reina('rus', 'fiodor2', 'i')], 'sobre.vasili4': [reina('rus', 'miguel-romanov', 'i')],
  'sobre.ivan5-y-pedro1': [DOS, 1689, reina('rus', 'ivan5-y-pedro1', 'z')],       /* ERH y Bushkovitch, «Romanov Dynasty»: Sofía, regente «from 1682 to 1689» */
  'sobre.pedro1': [reina('rus', 'ivan5-y-pedro1', 'i'), reina('rus', 'pedro1', 'i'), dato('pedro-emperador')], 'sobre.nicolas2': [reina('rus', 'nicolas2', 'z')],
  /* Grecia. Lo que sale de un cuaderno de lecturas lleva al lado la cita; lo demás lo calculan los datos */
  'hitos.micenicos-acaban.d': [1200, -dato('micenicos-acaban')],          /* Met 03/eus, «ca. 1200–1100 B.C.»: «the abandonment of major Mycenaean sites» */
  'hitos.ciudades-griegas.d': [8],                                        /* Larousse: «dès la première moitié du viiie siècle avant J.-C. que s'organisent ces États» */
  'hitos.pidna.d': [148],                                                 /* Larousse, «Macédoine»: «En 148, une grave révolte oblige Rome à constituer une province» */
  'hitos.grecia-independiente.d': [3, dato('guerra-de-independencia-griega')],      /* Larousse: «Par le traité de Londres (3 février 1830)» */
  'hitos.reino-de-grecia.d': [7],                                         /* Larousse: «la Convention de Londres (7 mai 1832) fait de la Grèce un royaume indépendant» */
  'hitos.golpe-de-los-coroneles.d': [21],                                 /* Larousse: «Le coup d'État militaire du 21 avril 1967»; Gale: «On 21 April 1967» */
  'hitos.cae-la-junta.d': [8],                                            /* Larousse: «le référendum du 8 décembre»; Gale: «a referendum held on 8 December 1974» */
  'hitos.guerras-medicas.d': [DOS, -dato('guerras-medicas', 'a'), 480],   /* Met: «two attempts by the Persians»; Larousse: «À Marathon (490 avant J.-C.)», «À Salamine (480)» */
  'hitos.atenas-vencida.d': [431],                                        /* Larousse: «cette guerre du Péloponnèse (431-404)» */
  'hitos.guerra-de-independencia-griega.d': [25],                         /* Gale: «proclaimed a war of independence against the Turks on 25 March 1821» */
  'hitos.juegos-de-atenas.d': [6, 14],                                    /* COI: «6 April - 15 April», «Teams14»; Larousse: «du 6 au 14 avril 1896», «14 pays» */
  'sobre.ciudades-griegas': [-dato('queronea')],
  'sobre.macedonia': [496, 11],                                           /* lista de reyes del Met: «Rulers of Macedonia», 496–168 B.C.; entre Alexander III y Antigonos II Gonatas trae once líneas */
  'sobre.gre-roma': [-dato('corinto-destruida'), 27],                     /* Larousse: «organisée en province romaine depuis 27 avant J.-C.» */
  'sobre.gre-bizancio': [dato('cuarta-cruzada'), dato('grecia-otomana', 'b'), LUGARES.find(l => l.id === 'gre').prestado.find(q => q[1] === 'gre-bizancio')[2].solo.length],
  'sobre.estados-latinos': [1224, 1205, 1458, 1311, 1388],                /* Larousse: «le royaume de Thessalonique (repris par les Byzantins dès 1224)»; WHE: «1205 - 1458» «Duchy of Athens.», «1311 - 1388» «Catalan rule» */
  'sobre.gre-otomano': [1522, 1669, 1715],                                /* Larousse: «Rhodes tombera seulement en 1522, Chypre en 1571, la Crète en 1669, Tínos en 1715» */
  'sobre.estado-griego': [1827, 1831],                                    /* Larousse: «élu en 1827 président de la Grèce»; «il est assassiné le 9 octobre 1831» */
  'sobre.reino-de-grecia': [DOS],
  'sobre.republica-griega': [25, dato('republica-griega'), dato('jorge2-vuelve')],  /* Larousse: «La république, proclamée le 25 mars 1924» */
  'sobre.reino-de-grecia2': [1941, 1944, 1946, 1949],                     /* Larousse: «En avril 1941», «en octobre 1944», «Le plébiscite de 1946», «ne s'achève qu'en octobre 1949» */
  'sobre.coroneles': [21, dato('golpe-de-los-coroneles'), reina('gre', 'constantino2-grecia', 'z')],
  'sobre.grecia': [8, dato('cae-la-junta'), 69],                          /* Larousse: «69 % des électeurs»; Gale: «69% of the electorate» */
  'sobre.filipo2-macedonia': [-reina('gre', 'filipo2-macedonia', 'z')],
  'sobre.filipo5-macedonia': [197],                                       /* Larousse, «Philippe V»: «le bat à Cynoscéphales (juin 197)»; «La paix de 196» */
  'sobre.oton1-grecia': [1834, reina('gre', 'oton1-grecia', 'z')],        /* Larousse: «transfère la capitale à Athènes (1834)» */
  'sobre.jorge1-grecia': [reina('gre', 'jorge1-grecia', 'i'), reina('gre', 'jorge1-grecia', 'z')], 'sobre.constantino1-grecia': [reina('gre', 'constantino1-grecia', 'z')], 'sobre.alejandro1-grecia': [reina('gre', 'alejandro1-grecia', 'z')],
  'sobre.constantino1b-grecia': [5, reina('gre', 'constantino1b-grecia', 'i'), reina('gre', 'constantino1b-grecia', 'z')],        /* Larousse: «le plébiscite du 5 décembre rappelle Constantin Ier» */
  'sobre.jorge2-grecia': [18, 1923, reina('gre', 'jorge2-grecia', 'z')],  /* Larousse: «(18 décembre 1923)» */
  'sobre.jorge2b-grecia': [reina('gre', 'jorge2b-grecia', 'i'), 1941, 1, 1946, reina('gre', 'jorge2b-grecia', 'z')],      /* Larousse: en 1941 «se retire en Crète» y va a «installer son gouvernement au Caire»; «le plébiscite du 1er septembre, qui rappelle Georges II» (1946) */
  'sobre.ahmad-kayar': [5, 1923, 31, 1925],      /* Encyclopaedia Iranica: «He left the country on 5 November 1923, destined never to return to Iran»; «On 31 October 1925, the Majlis approved a bill deposing the Qajars» */
  'sobre.pablo1-grecia': [6, reina('gre', 'pablo1-grecia', 'z')],         /* Larousse: «mort le 6 mars 1964»; Gale: «died on 6 March 1964» */
  'sobre.constantino2-grecia': [13, dato('golpe-de-los-coroneles'), reina('gre', 'constantino2-grecia', 'z')],      /* Larousse: «Le 13 décembre, le roi Constantin tente un “contre-coup d’État”, mais il échoue et se réfugie à Rome» */
  /* Camboya */
  'hitos.chenla-empieza.q': [500, 600, 6],                                /* Larousse da solo el siglo: «Au milieu du VIe s.» */
  'hitos.yasodharapura.q': [889, 910, 912],                               /* Met 06/sse: «889–ca. 910/12» */
  'hitos.protectorado-de-camboya.d': [1862],                              /* Met 08/sse: «Contested Cambodia, 1431–1862» */
  'hitos.camboya-independiente.d': [DOS, 3, 9],                           /* Larousse, «Cambodge»: «l'indépendance totale (3 juillet)»; «Norodom Sihanouk»: «le 9 novembre 1953»; Asuntos Exteriores: «Fête nationale : 9 novembre» */
  'hitos.republica-jemer.d': [18, 9],                                     /* Larousse: «Le 18 mars 1970», «le 9 octobre 1970» */
  'hitos.jemeres-rojos.d': [17], 'hitos.vietnam-en-camboya.d': [7], 'hitos.monarquia-de-camboya-vuelve.d': [24], 'hitos.paz-de-paris-camboya.d': [23],       /* Larousse: «Le 17 avril», «Le 7 janvier 1979», «proclamé roi le 24 septembre», «le 23 octobre 1991» */
  'sobre.chenla': [8, DOS],                                               /* Larousse: «Au milieu du VIIIe s., le Tchen-la se scinde en deux» */
  'sobre.angkor': [reina('cam', 'jayavarman2', 'z'), reina('cam', 'jayavarman3', 'i'), dato('cham-en-angkor'), reina('cam', 'jayavarman7', 'i'), reina('cam', 'srindrajayavarman', 'z'), dato('angkor-cae')],     /* el museo: «Jayavarman II | 802-c.835», «Jayavarman III | c.842-877» */
  'sobre.camboya-reino': [1434, 4, 1594, dato('angkor-cae'), dato('protectorado-de-camboya'), propios(lugar('cam')).filter(r => r.im > num(1431) && r.im < num(1863)).length, dato('republica-jemer')],     /* Larousse: «En 1434, la cour s'installe aux « Quatre Bras »»; «la prise de Lovêk (1594)» */
  'sobre.camboya-francesa': [1884],                                       /* Larousse, «Norodom Ier»: «l'instauration d'un régime d'administration directe (1884)» */
  'sobre.republica-jemer': [9, dato('republica-jemer')],                  /* Gale: «On 9 October, the Lon Nol government in Phnom Penh abolished the monarchy» */
  'sobre.kampuchea-democratica': [17, dato('jemeres-rojos'), 1976],       /* Gale: «On 5 January 1976, the country was officially renamed Democratic Kampuchea (DK)» */
  'sobre.kampuchea-popular': [dato('vietnam-en-camboya'), 1989],          /* Larousse: «redevient l'État du Cambodge (avril 1989)» */
  'sobre.camboya': [dato('monarquia-de-camboya-vuelve')],
  'sobre.jayavarman4': [reina('cam', 'isanavarman2', 'z'), DOS], 'sobre.suryavarman1': [reina('cam', 'jayaviravarman', 'i'), reina('cam', 'jayaviravarman', 'z')],
  'sobre.suryavarman2': [1144, reina('cam', 'suryavarman2', 'z')],        /* Larousse: «Suryavarman II (1113-après 1144)» */
  'sobre.yasovarman2': [reina('cam', 'yasovarman2', 'i'), 1160, 1166],    /* Science and Its Times (Gale), «Jayavarman VII»: «Dharanindravarman II (r. 1150-60)», «Yasovarman II (r. 1160-66)» */
  'sobre.tribhuvanadityavarman': [reina('cam', 'tribhuvanadityavarman', 'i'), 1166],        /* la misma: «in 1166 the rebel Tribhuvanadityavarman (r. 1166-77) seized power» */
  'sobre.jayavarman7': [reina('cam', 'jayavarman7', 'z'), 1215, reina('cam', 'jayavarman7', 'z', 'b'), 1220],     /* WHE: «1181 - 1215»; Arts Asiatiques 65 (2010): «Jayavarman VII (1181-1220 env.)», que no se teclea como lectura (ver abajo) */
  /* L. Provost-Roche, «Nouvelles perspectives pour la connaissance de la fin de la période angkorienne», Arts Asiatiques 65 (2010), págs. 43-58:
     «Jayavarman VIII (1270/1-1295)»; nota 5, «l'avènement de Jayavarman VIII était auparavant placé en 1243», «Date proposée en 2007 par l'équipe
     de l'EPHE dirigée par MM. Gerdi Gerschheimer et Claude Jacques», «suite à une erreur de lecture et d'interprétation de l'inscription K. 567»;
     «tout au plus sait-on qu'un roi Indravarman (II) régnait en 1243». No se teclea como lectura: la
     fila sigue la lista del Museo Nacional, y las fichas de los dos reyes cuentan la otra cronología, como la de los zagüe cuenta lo de Antiquity.
     La de Jayavarman VII añade a sus tres lecturas el final que le da el artículo */
  'sobre.indravarman2': [reina('cam', 'indravarman2', 'z'), 1270, 1271], 'sobre.jayavarman8': [reina('cam', 'jayavarman8', 'i'), 1270, 1271],
  'sobre.srindrajayavarman': [reina('cam', 'srindrajayavarman', 'z')],
  'sobre.ang-chan2': [reina('cam', 'ang-chan2', 'i'), reina('cam', 'ang-chan2', 'z', 'b'), reina('cam', 'ang-chan2', 'i', 'b'), reina('cam', 'ang-chan2', 'z'), 1794],     /* Larousse: «En 1794, le roi Ang Eng est couronné par le roi de Siam» */
  'sobre.ang-mei': [1841],                                                /* Larousse: «le Cambodge sera même annexé en 1841 par l'empire d'Annam» */
  'sobre.ang-duong': [DOS, reina('cam', 'ang-duong', 'i'), reina('cam', 'ang-duong', 'z', 'b'), reina('cam', 'ang-duong', 'i', 'b'), reina('cam', 'ang-duong', 'z')],
  'sobre.norodom': [dato('protectorado-de-camboya')],
  'sobre.sihanouk': [18, reina('cam', 'sihanouk', 'z'), reina('cam', 'suramarit', 'z'), dato('republica-jemer')],        /* Larousse: «un jeune prince de dix-huit ans»; «chef d'État (1960-1970)» */
  'sobre.suramarit': [reina('cam', 'suramarit', 'z')],
  'sobre.sihanouk-b': [24, reina('cam', 'sihanouk-b', 'i'), reina('cam', 'sihanouk-b', 'z')],       /* Larousse: «Norodom Sihanouk est proclamé roi le 24 septembre» */
  'sobre.sihamoni': [14, reina('cam', 'sihamoni', 'i')],                  /* Larousse: «élu par le Conseil du trône le 14»; Asuntos Exteriores: «règne depuis le 14 octobre 2004» */
  'fuentes.ww1': [1914, 1918], 'fuentes.earlymodern': [1450, 1789],
  'pasos.corte.n': [N], 'pasos.corte.d': [N, libro(H.america.y)], 'pasos.azteca.d': [ANOS_AZTECA, PAPAS], 'pasos.dos.n': [DOS], 'pasos.dos.d': [dato('constantinopla-cae'), 100], 'pasos.roma.n': [ROMA.length], 'pasos.roma.d': [parada('roma').y],
  'pasos.mongoles.n': [MONGOLES.length], 'pasos.mongoles.d': [dato('song-acaba'), parada('mongoles').y], 'pasos.vida.d': [parada('vida').y, VIDA], 'pasos.duda.d': [1438], 'pasos.todo.d': [HASTA_CLEO, DESDE_CLEO],
  'notas.0.d': [N], 'notas.1.d': [1492], 'notas.3.d': [1400, 1800, REINADOS.may.length, new Set(REINADOS.may.map(r => r[2].sede)).size, reina('ale', 'conrado1', 'i'), reina('rus', 'ivan3', 'i'), reina('gre', 'oton1-grecia', 'i'), reina('gre', 'constantino2-grecia', 'z')], 'notas.4.d': [dato('carlos-en-espana')], 'notas.5.t': [DOS], 'notas.5.d': [DOS, dato('triple-alianza', 'a'), dato('triple-alianza', 'b'), dato('edo', 'a'), dato('edo', 'b')], 'notas.6.d': [0, 1, DOS],
};
/* los siglos y los ordinales cortos van en romanos en español y en cifras en inglés («siglo XVI», «16th-century»; «II República»,
   «2nd Republic»): aquí se cuentan igual */
const ROMANO = s => [...s].map(c => ({ I: 1, V: 5, X: 10 })[c]).reduce((t, v, i, l) => t + (v < l[i + 1] ? -v : v), 0), llano = (s, lang) => lang === 'es' ? s.replace(/(?<=siglos? )[IVX]+\b|\b[IVX]+(?= (República|Imperio)\b)/g, ROMANO) : s, cifras = (s, lang) => figures(llano(s, lang), lang);
/* Los ordinales de reyes y papas («Otón I», «León XI») van en romanos en los dos idiomas y la cuenta de cifras no los ve: se
   comparan aparte, texto a texto, y con el número que lleva el id del reinado («oton1»). Sin eso, un «Otón II» frente a «Otto I»
   pasaba: se vio con un error hecho a propósito al entrar Alemania. En dos ids el número no es un ordinal, sino la segunda vez
   que reina la misma persona */
const ORDINALES = (s, lang) => (llano(s, lang).match(/(?<![\p{L}\p{N}.])[IVX]+(?![\p{L}\p{N}])/gu) || []).sort(), SEGUNDA_VEZ = ['humayun2', 'yoshitane2'];
/* lo que los textos afirman con palabras: que a la vez que Colón gobernaban dos concretos, que en 1516 el corte dice Carlos I */
for (const [y, l, r] of [[1492, 'mex', 'ahuitzotl'], [1492, 'and', 'tupac-yupanqui'], [1516, 'esp', 'carlos1']]) if (j(MTT.quien(lugar(l), y + .5, y + .5).R.map(x => x.id)) !== j([r])) fail('en', y, 'no reina en', l, r);
/* Dos juegos de argumentos por frase, ya escritos como los escribiría la base en cada idioma: con uno solo, una cifra tecleada en
   una traducción que coincidiera con la de prueba pasaría por buena */
const ARGS = (F, T) => {
  const n = x => F.fixed(x, 0), a = T.f.ano, L = T.lugares;
  return {
    ano: [[1492], [-44]], tramo: [[a(1492), a(1503), false], [a(-58), a(-51), true], [a(-27), a(14), false], [a(1605), a(1605), false]], uOtro: [[1897, 1910], [-2670, -2649], [700, 800], [-50, 8]], deA: [[a(1492), a(1503)], [a(-27), a(14)], [a(1605), a(1605)]], entre: [[a(1492), a(1503)], [a(-27), a(14)]], hace: [[0, n(0)], [1, n(1)], [534, n(534)], [4577, n(4577)]],
    anos: [[80], [93]], unaVida: [[80], [75]], dura: [[n(11), n(11), 0, 11], [n(9), n(18), 9, 18], [n(0), n(0), 0, 0], [n(1), n(1), 0, 1], [n(0), n(1), 1, 1], [n(0), n(2), 2, 2]], siglo: [[1492], [-44], [1900], [2]], paso: [[1, 8], [8, 9]], etiqueta: [[T.estados.azteca], [T.estados.partos]],
    min: [[T.hitos.bastilla.n], [T.hitos['constantinopla-cae'].n]], may: [['*xa*'], ['za']], lista: [[['A', 'B', 'C']], [['A', 'B']], [['A']]], lista2: [[['A', 'B']], [['C']]], yMas: [[['A', 'B'], 3], [['A'], 0]], puntos3: [['A'], ['B']], punto: [['A'], ['B.'], ['*C.*']],
    alguien: [['X', L.mex.en], ['Y', L.and.en]], imperio: [['roma', 400], ['roma', 1200], ['mongol', 1279]], elAno: [[a(1)], [a(800)], [a(1492)], [a(-44)]], corte: [[a(1492), ['c1', 'c2'], ['q1', 'q2'], '', 'm1'], [a(-44), [], ['q1'], 'hacia', ''], [a(800), ['c1'], [], '', 'm2'], [a(2026), [], ['q1', 'q2'], 'hoy', '']], vez: [[a(1492), ['q1', 'q2'], '', 'm1'], [a(-44), ['q1'], 'hacia', ''], [a(800), [], '', 'm2'], [a(2026), ['q1'], 'hoy', '']], mas: [[7, false], [1, false], [7, true], [1, true]], escueta: [[a(1492), ['q1', 'q2'], '', 'm1'], [a(-44), ['q1'], 'hacia', ''], [a(2026), ['q1', 'q2'], 'hoy', 'm2']], hubo: [[['q1', 'q2'], false], [['q1'], true]], ocupa: [[T.f.imperio('mongol', 1279), [L.mes.n, L.ira.n]], [T.f.imperio('roma', 117), [L.esp.n]]],
    cerca: [[['s1', 's2']], [['s3']]], suceso: [[T.hitos.bastilla.n, a(1789)], [T.hitos.vesubio.n, a(79)]], elegido: [[T.estados.azteca, a(1427), a(1521), T.f.dura(n(93), n(94), 1, 94)], [T.estados.partos, a(-247), a(224), T.f.dura(n(470), n(470), 0, 470)], [T.reinos.leon11, a(1605), a(1605), T.f.dura(n(0), n(0), 0, 0)]], elegidoBreve: [[T.estados.azteca, T.f.dura(n(93), n(94), 1, 94)], [T.estados.partos, T.f.dura(n(470), n(470), 0, 470)]], elegidoSolo: [[T.estados.azteca], [T.estados.partos]], vida: [[T.f.deA(a(1492), a(1572)), 80], [T.f.deA(a(-44), a(37)), 75]],
    caben: [[[{ n: n(12), l: 'ita', en: L.ita.en }, { n: n(3), l: 'esp', en: L.esp.en }, { n: n(2), l: 'fra', en: L.fra.en }]], [[{ n: n(5), l: 'esp', en: L.esp.en }, { n: n(4), l: 'ita', en: L.ita.en }]]], entero: [[['q1', 'q2']], [['q1']]], entretanto: [[['s1', 's2']], [['s3']]],
    aLaVez: [[['q1', 'q2', 'q3']], [['q1']]], lectura: [[a(1492), false], [a(-44), true]], hacia: [[a(1492)], [a(-44)]], irAlAno: [[a(1492)], [a(-44)]], enAno: [[a(1492)], [a(-44)]], cuandoEmpieza: [[a(1492)], [a(-44)]], cuandoAcaba: [[a(1492)], [a(-44)]],
    deLugares: [[13, 15, true], [13, 15, false], [9, 17, true], [2, 2, false]], quitar: [[L.mex.n], [L.and.n]], poner: [[L.cor.n], [L.ing.n]], ponerTodos: [[7, true], [5, false], [2, false]], noCaben: [[1], [2], [5]], hayLugares: [[15, 13], [21, 13]], subtitulo: [[2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13], [14], [15], [16], [17], [18], [19], [20], [30], [31]],      /* del veintiuno al veintinueve no: el lector de cifras de la base no lee los compuestos del inglés */
    enPantalla: [[13, 13, 0, [], false], [13, 15, 0, [], false], [13, 15, 1, [], false], [12, 15, 2, [], false], [14, 15, 1, [], false], [13, 15, 2, [], false], [11, 15, 3, [], false], [9, 15, 0, [L.ing.n, L.cor.n], false], [9, 15, 0, [L.sah.n], false], [13, 17, 0, [L.cor.n, L.may.s], false], [13, 17, 0, [L.may.s], false], [2, 15, 13, [], true], [2, 15, 11, [], true]],
  };
};
/* los nombres propios por los que empieza un suceso */
const PROPIOS = {
  es: 'Abderramán Abás Alejandro Alemania Alvarado Aragón Arminio Asurbanipal Augusto Babur Biton Cambises Camboya Carlomagno Carlos Castilla Chenla Chichén China Ciro Clodoveo Colón Conrado Copérnico César Egipto Elcano Enrique Eratóstenes Eritrea Esparta España Estados Etiopía Filipo Francia Galileo Goguryeo Gondar Grecia Harsha Hitler Hugo Inglaterra Irak Ismail Italia Iván Japón Jayavarman Justiniano Leonardo León Machu Mahmud Malí Mansa Marruecos Mayapán Mehmet Miguel Montejo Moscú Murad México Nader Napoleón Nápoles Otón Pedro Perú Pipino Pizarro Pérgamo Qin Roger Roma Rusia Saladino Sargón Silla Solimán Tamerlán Teodorico Teotihuacan Turquía Vasco Velázquez Vietnam Wang Yi «El'.split(' '),
  en: 'Abbas Abd Ahmad Alexander Alvarado Angkor Aragon Arminius Ashurbanipal Assyria Athens Augustus Babur Baghdad Biton Buddhism Caesar Cambodia Cambyses Castile Charlemagne Charles Chenla Chichén China Cleopatra Clovis Columbus Conrad Constantinople Copernicus Cyrus Djenné-Djeno Egypt Elam Elcano England Eratosthenes Eritrea Ethiopia France Franco Frederick Galileo Germany Goguryeo Gojoseon Gondar Granada Greece Gutenberg Haile Harsha Henry Hitler Hugh India Iraq Ismail Italy Ivan James Japan Jayavarman Joan Justinian Kievan King Las Leonardo León Lima Luther Lydia Machu Magna Mahmud Mali Mansa Mayapán Mehmed Mexico Michael Michelangelo Minoan Mongol Montejo Morocco Moscow Murad Nader Naples Napoleon Newton Nineveh Otto Pepin Pergamon Perry Peru Peter Philip Phrygia Pizarro Qin Queen Roger Roman Rome Russia Saladin Sargon Segu Sihanouk Silla South Spain Spanish Sparta Suebi Suleiman Tartessos Tayasal Tenochtitlan Teotihuacan Theodoric Timur Tiwanaku Tula Turkey Tutankhamun Ur Vasco Velázquez Vesuvius Vietnam Vijayanagara Wang Watt Yi Zheng “Don “On'.split(' '),
};
const DURO = { es: [[[0, 0], 'menos de un año'], [[1, 1], '1 año'], [[11, 11], '11 años'], [[9, 18], 'entre 9 y 18 años'], [[0, 2], '2 años como mucho'], [[0, 1], '1 año como mucho']],
  en: [[[0, 0], 'less than a year'], [[1, 1], '1 year'], [[11, 11], '11 years'], [[9, 18], '9 to 18 years'], [[0, 2], '2 years at most'], [[0, 1], '1 year at most']] };
/* Dos años sueltos: «o», y «u» ante el que se lee empezando por «o» (ocho, once, ochenta, ochocientos); «antes de Cristo», una
   vez si lo son los dos */
const U_OTRO = { es: [[[1897, 1910], '1897 o 1910'], [[1427, 1428], '1427 o 1428'], [[700, 800], '700 u 800'], [[10, 11], '10 u 11'], [[7, 8], '7 u 8'], [[79, 80], '79 u 80'], [[80, 110], '80 o 110'], [[1799, 1800], '1799 o 1800'], [[811, 1811], '811 o 1811'], [[1100, 1180], '1100 o 1180'],
    [[-2670, -2649], '2670 o 2649\u00a0a.\u00a0C.'], [[-850, -800], '850 u 800\u00a0a.\u00a0C.'], [[-50, 8], '50\u00a0a.\u00a0C. u 8'], [[-50, 50], '50\u00a0a.\u00a0C. o 50']],
  en: [[[1897, 1910], '1897 or 1910'], [[700, 800], '700 or 800'], [[10, 11], '10 or 11'], [[-2670, -2649], '2670 or 2649\u00a0BC'], [[-50, 8], '50\u00a0BC or 8']] };
/* Y las fechas de la lista de algunos, tecleadas: el final de Joseon y el principio del Imperio azteca, que sus fuentes dan en uno
   de dos años; Edo, que empieza en uno de tres, y eso es un tramo; los almohades, con las dos cosas (llegan en 1145 o en 1147, y
   una fuente da su final como un intervalo), y la unión de Castilla y Aragón, sin ninguna duda */
const FECHAS_DE = { es: { 'cor.joseon': '1392 a 1897 o 1910', 'mex.azteca': '1427 o 1428 a 1521', 'jap.edo': '1600–1615 a 1868', 'esp.almohades': '1145 o 1147 a 1212–1248', 'esp.reyes-catolicos': '1479–1516' },
  en: { 'cor.joseon': '1392 to 1897 or 1910', 'mex.azteca': '1427 or 1428 to 1521', 'jap.edo': '1600–1615 to 1868', 'esp.almohades': '1145 or 1147 to 1212–1248', 'esp.reyes-catolicos': '1479–1516' } };
/* de un suceso, los lugares donde se dice quién reinaba. No los que ya nombra su frase: ni Carlos I si saquean Roma «las tropas de
   Carlos V», ni Nader Shah si es él quien saquea Delhi; pero sí Muhammad Shah, que solo comparte con él el título. En Lima, tampoco:
   Carlos I reina en España. Ni el rey Juan, que es quien acepta la Carta Magna, ni Sejong, ni Enrique VIII, ni Jacobo II cuando
   cae; y al ejecutar a Carlos I ya no reina nadie. De la Armada, los dos: Felipe II e Isabel I.
   En Etiopía se dice quién reinaba cuando el suceso no lo nombra: Ezana («el rey de Aksum»), Galawdewos al morir Ahmad Grañ, Fasilides
   al pasar la capital a Gondar, Menelik II en Adua y Haile Selassie cuando Italia invade; no cuando cae, que ya lo dice el suceso, ni
   Lalibela, que da nombre a sus iglesias. En el área maya, nadie: Felipe II y Carlos II reinan en España, no allí */
const CASA = { america: 'esp', lima: '', 'constantinopla-cae': 'ana', lepanto: 'ita ana', 'saco-de-roma': 'ita', 'atahualpa-preso': 'esp', 'nader-en-delhi': 'ind', 'mansa-musa-en-el-cairo': 'egi', 'napoleon-emperador': '', 'tenochtitlan-se-funda': '', imprenta: 'ale',
  hastings: 'ing', 'carta-magna': '', hangul: '', 'iglesia-de-inglaterra': '', 'revolucion-1688': '', 'carlos1-ejecutado': '', armada: 'esp ing', 'cien-anos-acaba': 'fra ing', corea: 'jap chi cor', plassey: 'ind ing', 'corona-britanica': 'ing', 'union-con-escocia': 'ing', principia: 'ing', 'guerra-de-corea': '',
  'aksum-cristiana': 'eti', 'iglesias-de-lalibela': '', 'gran-muere': 'eti', gondar: 'eti', adua: 'eti', 'italia-invade-etiopia': 'eti', 'haile-selassie-cae': '', 'auto-de-mani': '', 'tayasal-cae': '',
  /* Alemania: Enrique V en Worms, Maximiliano I con las tesis de Lutero, Carlos V en Augsburgo, Fernando III en Westfalia y Guillermo I
     al proclamarse el Imperio. No Otón I ni Carlos IV, que van en su frase. Y nadie cuando la fila no tiene rey: antes de 911, de
     1806, el año en que renuncia Francisco II, a 1871, y desde 1918 */
  varo: '', verdun: '', 'ale-oton': '', worms: 'ale', 'bula-de-oro': '', lutero: 'ale', augsburgo: 'ale', westfalia: 'ale', 'sacro-imperio-acaba': '', 'imperio-aleman': 'ale', 'republica-alemana': '', 'hitler-canciller': '', 'alemania-capitula': '', 'dos-alemanias': '',
  'muro-se-levanta': '', 'muro-de-berlin': '', reunificacion: '',
  /* Rusia: Vladímir I en el bautismo de la Rus, Iván III cuando acaba el dominio de la Horda y cuando cae Nóvgorod, Pedro I al empezar
     San Petersburgo, Alejandro I con Napoleón en Moscú y Alejandro II con la tabla periódica. No los que nombra la frase: Dmitri
     Donskói, Iván IV, Miguel Románov, Pedro I como emperador ni Alejandro II con los siervos. Y nadie en 1240 y 1242, cuando la fila
     no tiene príncipe con fechas, ni desde 1917 */
  'bautismo-de-la-rus': 'rus', 'kiev-cae': '', 'batalla-del-hielo': '', kulikovo: '', 'horda-acaba': 'rus', 'novgorod-cae': 'rus', 'ivan4-zar': '', romanov: '', 'san-petersburgo': 'rus', 'pedro-emperador': '', 'napoleon-en-moscu': 'rus', siervos: '', tabla: 'rus',
  'revolucion-rusa': '', 'urss-se-funda': '', sputnik: '', 'urss-se-disuelve': '' };
const HUBO = { es: [[['*los Reyes Católicos* en España'], 'estaban *los'], [['Huáscar y Atahualpa'], 'estaban Hu'], [['las ciudades del valle de México'], 'estaban las'], [['*el reino de Asturias y León*'], 'estaba *el'], [['*Ahuítzotl* en México'], 'estaba *Ah'], [['Ahuítzotl', 'los Reyes Católicos'], 'coincidían Ah'], [['Felipe VI', 'la Quinta República'], 'coinciden Fe', true], [['*Felipe VI* en España'], 'está *Fe', true], [['*los Reyes Católicos*'], 'están *los', true]],
  en: [[['A', 'B'], 'you would have found A'], [['A', 'B'], 'you find A', true]] };
const SIGLOS = { es: [[1, 'I'], [100, 'I'], [101, 'II'], [1492, 'XV'], [1900, 'XIX'], [1901, 'XX'], [2026, 'XXI'], [-1, 'I'], [-100, 'I'], [-101, 'II'], [-3400, 'XXXIV'], [-2540, 'XXVI']], en: [[1, '1st'], [100, '1st'], [101, '2nd'], [250, '3rd'], [1100, '11th'], [1200, '12th'], [1300, '13th'], [1492, '15th'], [1900, '19th'], [2026, '21st'], [-44, '1st'], [-2199, '22nd'], [-2299, '23rd'], [-3400, '34th']] };
const COMUN = { es: /^(protectorado|imperio|reinos?|república|dinastía|califato|kanato|sultanato|principados?|confederación|unión|sogunato|virreinato|emirato|estados|ciudades|per[ií]odo|culturas?|civilización|dictadura|democracia|ocupación|régimen|monarquía|dominio|zonas?|horda|liga|gobierno|colonia|junta|mandato|federación|ducado|condado|zarato|coronas?|provincias?|era|casa)(?!\p{L})/iu,
  en: /(protectorate|empire|kingdoms?|republic|dynasty|dynasties|caliphate|khanate|sultanate|principalit(y|ies)|confederation|union|shogunate|viceroyalty|emirate|states?|cities|period|cultures?|civilisation|dictatorship|democracy|occupation|regime|monarchy|rule|zones?|horde|league|commonwealth|government|colony|dominion|junta|mandate|federation|duchy|county|tsardom|crowns?|provinces?|era|house)$/i }, SIN_THE = ['maya-espanol', 'babilonia'];
/* Un suceso que nombra a quien reina en su lugar ese año lo nombra con su ordinal: en la fila hay otros con su nombre («Filipo II,
   rey de Macedonia», que también reinó Filipo V). Sin ordinal van, a sabiendas, los que se conocen así: Ciro, Cleopatra, Solimán y
   Miguel Románov; y Carlos V, que en la fila de Italia es Carlos I de España */
const SIN_ORDINAL = ['creso-cae', 'ciro-vence-a-los-medos', 'ciro-en-babilonia', 'roma-en-egipto', 'soliman-en-bagdad', 'saco-de-roma', 'romanov'];
const RANGOS = { es: /[Gg]ran [Pp]rincipado|[Gg]ran príncipe|Barbarroja/g, en: /Golden Horde|Golden Bull|Barbarossa/g };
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
  /* la forma de la frase de un estado lleva artículo si es un nombre común: «el protectorado francés estaba en Camboya», «the French
     protectorate was in Cambodia». En español, lo es si no empieza por mayúscula, o si empieza por una de estas palabras; en inglés,
     si acaba en una de las suyas, y vale también un posesivo («Franco’s dictatorship»). Sin artículo van, a sabiendas, «Spanish
     rule» y «Babylon and other Amorite kingdoms» */
  for (const [k, v] of Object.entries(T.estados)) { const p = v.split('|'), f = p[1] || p[0];
    if (lang === 'es' ? COMUN.es.test(f) || /^\p{Ll}/u.test(f) && !/^(el|la|los|las) /.test(f) : COMUN.en.test(f) && !/^(the |\p{Lu}\p{L}*’s? |today’s )/u.test(f) && !SIN_THE.includes(k)) err('estados.' + k, 'la forma de la frase es un nombre común y no lleva artículo:', f); }
  for (const l of LS) for (const r of propios(l)) if (r.t && !T.f.trato[r.t]) err('falta el trato de', r.t);
  /* las fechas de la lista de lugares, las de cada estado y cada reinado: llevan todos los años de sus lecturas; la marca de
     aproximado («h.», «c.»), una vez por cada extremo que todas sus fuentes dan por aproximado, y ninguna más; «antes de Cristo»,
     una vez si el tramo es de un año a otro y los dos lo son, y una por extremo si no; van de un año a otro con una raya solo si
     los dos extremos son un año y ninguno es aproximado, y si no, cada extremo con su duda; y lo que sigue acaba en «hoy».
     Detrás de las de verdad van unas inventadas, con todas las maneras de combinarse un principio y un final */
  if (FECHAS) { const fechas = FECHAS(T), marca = T.f.hacia('§').split('§')[0], era = T.f.ano(-2).replace(/^\d+/, ''), une = T.f.entre('§', '§').slice(1, -1), veces = (t, x) => t.split(x).length - 1; let n = 0;
    if (!marca.trim() || !era.trim() || !une.trim() || T.f.ano(2).replace(/\d/g, '')) err('la marca de aproximado, la de antes de Cristo o lo que une dos extremos no se leen como espera esta comprobación');
    else for (const o of LS.flatMap(l => l.E.concat(propios(l))).concat(INVENTADAS)) { const t = fechas(o), exacto = o.i.a === o.i.b && !o.i.ca && (!o.z || o.z.a === o.z.b && !o.z.ca), ext = [o.i, o.z].filter(Boolean); n++;
      if (ext.some(x => [x.a, x.b].some(y => !t.includes(T.f.ano(y).replace(era, '')))) || veces(t, marca) !== ext.filter(x => x.ca).length || veces(t, era) !== (exacto ? +(o.i.a < 0) : ext.filter(x => x.a < 0).length) || t.includes(une) === exacto || !o.z !== t.endsWith(T.ui.hoy)) { err('las fechas de', o.id, 'en la lista de lugares no dicen lo que sus lecturas:', t); break; } }
    if (n < 500) err('se han comprobado pocas fechas de la lista de lugares:', n);
    /* un extremo en duda va como uno u otro si sus fuentes dan dos años sueltos, y como tramo si no; y las tecleadas dicen eso */
    let dos = 0, tramos = 0;
    for (const o of LS.flatMap(l => l.E.concat(propios(l)))) for (const x of [o.i, o.z]) { if (!x || x.a === x.b) continue; const t = fechas(o), u = T.f.uOtro(x.a, x.b), r = T.f.tramo(T.f.ano(x.a), T.f.ano(x.b), x.a < 0 && x.b < 0), es2 = MTT.unoUOtro(x); es2 ? dos++ : tramos++;
      if (!t.includes(es2 ? u : r) || t.includes(es2 ? r : u)) { err('las fechas de', o.id, 'no escriben su duda como', es2 ? 'uno u otro' : 'un tramo', '(' + t + ')'); break; } }
    if (dos < 100 || tramos < 80) err('se han comprobado pocas dudas en las fechas de la lista:', dos, tramos);
    for (const [k, v] of Object.entries(FECHAS_DE[lang] || {})) { const [l, id] = k.split('.'), o = lugar(l).E.find(e => e.id === id); if (!o || fechas(o) !== v.replace(/ /g, ' ')) err('las fechas de', k, 'en la lista deberían ser', v, 'y son', o && fechas(o)); }
    if (!FECHAS_DE[lang]) err('mientras-check.js no tiene tecleadas las fechas de la lista en', lang); }
  for (const [[a, b], s] of U_OTRO[lang] || []) if (T.f.uOtro(a, b) !== s) err('f.uOtro', 'no dice', s + ', sino', T.f.uOtro(a, b)); if (!U_OTRO[lang]) err('mientras-check.js no sabe cómo se dicen dos años sueltos en', lang);
  /* la nota «Dos fuentes por fecha» pone un ejemplo de cada manera de escribir una duda, y son de verdad: el principio del Imperio
     azteca, que sus fuentes dan en uno de dos años, y el del sogunato Tokugawa, que dan en tres. Van como los escribe la página */
  if (FECHAS) { const ej = id => new Function('T', 'MTT', (/\nconst fAno = [^\n]*/.exec(app) || [''])[0] + '\nreturn fEx;')(T, MTT)(H[id].x), [u, t] = [ej('triple-alianza'), ej('edo')], cita = T.notas[5].d.match(/[«“]([^»”]*\d[^»”]*)[»”]/g) || [];
    if (!MTT.unoUOtro(H['triple-alianza'].x) || MTT.unoUOtro(H.edo.x) || H.edo.x.a === H.edo.x.b) err('notas.5.d', 'sus ejemplos ya no son una duda de cada clase');
    if (cita.length !== 2 || cita[0].slice(1, -1) !== u || cita[1].slice(1, -1) !== t) err('notas.5.d', 'debería citar, por este orden,', u, 'y', t + ', y cita', j(cita)); }
  /* el botón de la lista: con «Cambiar» es el mismo texto y algo más, y el nombre solo es lo más corto */
  { const a = T.f.deLugares(13, 15, true), b = T.f.deLugares(13, 15, false); if (!a.startsWith(b) || a.length <= b.length || T.ui['lista.corto'].length >= T.f.deLugares(2, 2, false).length || !/13\D+15/.test(b)) err('f.deLugares', 'debe decir cuántos de cuántos, lo mismo con «Cambiar» y sin él, y ser más largo que el nombre solo'); }
  if (!(T.ui['aviso.1'].length > T.ui['aviso.2'].length && T.ui['aviso.2'].length > T.ui['aviso.3'].length)) err('las versiones del aviso de entrada deben ir de la más larga a la más corta');
  /* lo que la frase calla tiene una versión breve, que lo es; la frase sin verbo es más corta que la que lo lleva; y la ayuda
     cita tal cual lo que dice una fila vacía */
  if ([1, 2, 7, 12].some(n => !(T.f.mas(n, true).length < T.f.mas(n, false).length))) err('f.mas: la versión breve debe ser más corta');
  { const q = ['*X* ' + T.lugares.esp.en, '*Y* ' + T.lugares.chi.en]; for (const m of ['', 'hacia', 'hoy']) if (!(T.f.escueta('1492', q, m, T.f.mas(7, true)).length < T.f.corte('1492', [], q, m, T.f.mas(7, true)).length)) err('f.escueta debe ser más corta que f.corte con lo mismo'); }
  /* La frase sin verbo lleva los nombres tras dos puntos, y nada del verbo de f.hubo: es la que se usa con el nombre corto, que es
     una etiqueta («Visigodos») y detrás de un verbo no se puede leer («estaba Visigodos») */
  for (const [m, hoy] of [['', false], ['hacia', false], ['hoy', true]]) { const verbo = T.f.hubo(['§'], hoy).replace('§', '').trim(), e = T.f.escueta('1492', ['§'], m, T.f.mas(7, false));
    if (!verbo || e.includes(verbo) || !e.includes(': §, ' + T.f.mas(7, false)) || T.f.escueta('1492', ['§'], m, '') !== e.replace(', ' + T.f.mas(7, false), '')) err('f.escueta', 'debe llevar el nombre tras dos puntos y sin verbo, con lo que calla o sin ello:', e); }
  /* lo elegido sin lo que duró es lo mismo que con ello, sin ello: empieza igual y es más corto */
  { const q = '*x* ' + T.lugares.may.en, d = T.f.dura(F.fixed(93, 0), F.fixed(94, 0), 1, 94), u = T.f.elegidoSolo(q), w = T.f.elegidoBreve(q, d); if (!u.endsWith('.') || !w.startsWith(u.slice(0, -1)) || !(u.length < w.length) || !u.includes(T.lugares.may.en) || u.includes(d)) err('f.elegidoSolo', 'debe ser f.elegidoBreve sin lo que duró:', u, '/', w); }
  if (!T.ui['ayuda.vacio'].includes(T.ui.nada)) err('ui.ayuda.vacio debe citar tal cual lo que dice una fila vacía (ui.nada)');
  /* la ficha de la dinastía zagüe avisa de que su comienzo se discute, y dice qué cambiaría en su fila con las palabras de la fila */
  if (!T.sobre.zague.includes(lang === 'es' ? '«' + T.ui.nada + '»' : '“' + T.ui.nada + '”')) err('sobre.zague debe citar tal cual lo que dice una fila vacía (ui.nada)');
  /* la nota de los lugares que no están no nombra ninguno que tenga fila */
  for (const v of Object.values(T.lugares)) if (T.notas[0].d.includes(v.n)) err('notas.0.d', 'dice que no hay fila para', v.n + ', y la hay');
  /* el subtítulo que se escribe al quitar o poner lugares es, con los de partida, el de la página; y hay palabra para cualquier
     número de lugares que pueda verse, de dos a todos los que hay */
  /* con los lugares justos, la cuenta de la lista dice que no se quitan más («Quitar» está apagado), y solo entonces */
  if (!(T.f.enPantalla(2, 15, 13, [], true).length > T.f.enPantalla(2, 15, 13, [], false).length) || T.f.enPantalla(2, 15, 13, [], false) !== T.f.enPantalla(2, 15, 13, [])) err('f.enPantalla', 'no dice, cuando quedan los lugares justos, que no se quitan más');
  if (T.f.subtitulo(DEFECTO.length) !== T.ui.subtitulo) err('f.subtitulo', 'con los lugares de partida no da el subtítulo de la página:', T.f.subtitulo(DEFECTO.length));
  for (let n = MTT.MIN_LUGARES; n <= Math.max(LUGARES.length, 30); n++) if (!/^\p{Lu}\p{L}/u.test(T.f.subtitulo(n))) err('f.subtitulo', 'no tiene palabra para', n, 'lugares, o no empieza con mayúscula');
  if (new Set(Array.from({ length: 29 }, (_, i) => T.f.subtitulo(i + 2))).size !== 29) err('f.subtitulo', 'repite alguna palabra');
  if (!same(Object.keys(T.f.trato), [...new Set(LS.flatMap(l => l.R.map(r => r.t)).filter(Boolean))])) err('los tratos no son los de los datos:', Object.keys(T.f.trato).join(', '));
  /* de cada suceso: su nombre (el de «Hace cuánto» viene de allí), cómo se dice detrás de «cuando…» si se ofrece, y por qué no
     coinciden sus fuentes solo si no coinciden */
  for (const h of Object.values(H)) {
    const v = T.hitos[h.id] || {}, c = h.t ? '' : MTT.certeza(h.x, casa); for (const k of Object.keys(v)) if (!['n', 'c', 'd', 'q'].includes(k)) err('hitos.' + h.id, 'tiene algo de más:', k); else str(v[k], `hitos.${h.id}.${k}`, k === 'n' ? 3 : 8);
    if (!!v.n === !!h.t) err('hitos.' + h.id, h.t ? 'no debe llevar nombre: viene de «Hace cuánto»' : 'no tiene nombre'); if (!!v.c !== !!h.p) err('hitos.' + h.id, h.p ? 'se ofrece y no tiene su frase (c)' : 'no se ofrece y tiene una frase (c) de más');
    if (v.q && c !== 'difieren') err('hitos.' + h.id, 'explica por qué no coinciden sus fuentes, y su certeza es', c); if (/[.…]$/.test(v.n || '') || /[.…]$/.test(v.c || '')) err('hitos.' + h.id, 'el nombre y la frase van sin punto final');
    if (v.q) for (const x of cifras(v.q, lang)) if (!(DEBE[`hitos.${h.id}.q`] || h.x.L.flatMap(l => [l.a, l.b]).map(Math.abs)).includes(x)) err('hitos.' + h.id + '.q', 'dice', x, 'y ninguna de sus fuentes da ese año');
    /* y las dice en el orden tecleado: con las mismas cifras cambiadas de sitio, la nota le daría a una fuente el año de otra */
    if (v.q) { const van = [...llano(v.q, lang).matchAll(/\d+/g)].map(m => +m[0]); if (j(van) !== j(ORDEN_Q[h.id] || [])) err('hitos.' + h.id + '.q', 'no dice las cifras tecleadas, o no en su orden:', j(van), 'frente a', j(ORDEN_Q[h.id] || [])); }
    else if (ORDEN_Q[h.id]) err('hitos.' + h.id, 'tiene tecleadas (ORDEN_Q) las cifras de una nota de por qué no coinciden las fuentes, y la nota no está');
  }
  /* quien tiene sede la dice al final de su nombre, en sus dos formas: «Pakal de Palenque», "Pakal of Palenque" */
  /* la etiqueta y la forma de la frase acaban con la ciudad; la corta, para donde la larga no cabe (el rótulo del corte en un móvil
     estrecho, la versión más breve de la frase), es el mismo nombre sin ella, y tiene que estar: sin ella el rótulo se sale */
  for (const v of Object.values(SEDES)) for (const [id, sede] of Object.entries(v)) { const [n, f, c] = T.reinos[id].split('|'), cola = ({ es: ' de ', en: ' of ' })[lang] + CIUDAD[sede];
    for (const x of [n, f || n]) if (!x.endsWith(cola)) err('reinos.' + id, 'no acaba con el nombre de su ciudad,', CIUDAD[sede] + ':', x);
    if (c !== n.slice(0, -cola.length) || !c) err('reinos.' + id, 'su nombre corto no es el largo sin la ciudad:', c); }
  /* el ordinal de un reinado es el de su id */
  for (const [id, v] of Object.entries(T.reinos)) { const d = /^[a-z]+?(\d+)$/.exec(id.split('-')[0]); if (d && !SEGUNDA_VEZ.includes(id) && !ORDINALES(v.split('|')[0], lang).map(ROMANO).includes(+d[1])) err('reinos.' + id, 'no dice el ordinal de su id:', v.split('|')[0]); }
  for (const id of SEGUNDA_VEZ) if (!T.reinos[id] || ORDINALES(T.reinos[id], lang).length) err('mientras-check.js da por segunda vez de alguien un reinado que no está o que lleva ordinal:', id);
  /* dónde se dice que está alguien (en) es la preposición y el nombre del lugar como va dentro de una frase (s; o n, si es el mismo):
     «en el área maya». Con él se reparten también los imperios: «estaba en México, el área maya y los Andes» */
  for (const [k, v] of Object.entries(T.lugares)) if (v.en !== ({ es: 'en ', en: 'in ' })[lang] + (v.s || v.n)) err('lugares.' + k, 'no dice lo mismo en «en» que en su nombre:', v.en, 'frente a', v.s || v.n);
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
  { const sin = new Set();
    for (const h of Object.values(H)) { const t = T.hitos[h.id]; if (!t) continue;
      for (const l of h.en.map(lugar).filter(Boolean)) for (const r of l.R) { if (!(r.fi - 3 <= h.y && h.y <= r.fz + 3)) continue; const m = /^(.+?) ([IVX]+)(?![\p{L}\p{N}])/u.exec((T.reinos[r.id] || '').split('|')[0]); if (!m) continue;
        const re = new RegExp('(?<![\\p{L}])' + m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\p{L}])(?! ' + m[2] + '(?![\\p{L}\\p{N}]))', 'u');
        for (const k of ['n', 'c']) if (typeof t[k] === 'string' && re.test(t[k])) { sin.add(h.id); if (!SIN_ORDINAL.includes(h.id)) err('hitos.' + h.id + '.' + k, 'nombra a', m[1], 'sin su ordinal (' + m[2] + '), y reina ese año en su fila'); } } }
    for (const id of SIN_ORDINAL) if (!sin.has(id)) err('mientras-check.js da por nombrado sin ordinal a alguien en un suceso que ya no lo nombra así:', id); }
  for (const [v, s, hoy] of HUBO[lang] || []) if (!T.f.hubo(v, !!hoy).startsWith(s)) err('f.hubo', 'no empieza por', s + ':', T.f.hubo(v, !!hoy));
  /* un año de una, dos o tres cifras se dice con «el año» delante; los de antes de Cristo y los de cuatro, no */
  for (const [y, con] of [[1, true], [117, true], [999, true], [1000, false], [1492, false], [-44, false], [-3400, false]]) for (const s of [T.f.ano(y), '*' + T.f.ano(y) + '*']) if ((T.f.elAno(s) !== s) !== con || !T.f.elAno(s).endsWith(s)) err('f.elAno', 'dice', T.f.elAno(s), 'del año', y);
  /* con nadie a quien nombrar (pocos lugares puestos, y en ninguno hay a quién decir), la frase es el año y un solo punto: tras
     «a. C.» no va otro, ni quedan dos puntos colgando. Las tres maneras de decirla dicen entonces lo mismo */
  for (const y of [117, 1492, -334]) for (const s of [T.f.ano(y), '*' + T.f.ano(y) + '*']) for (const m of ['', 'hacia', 'hoy']) {
    const v = [T.f.corte(s, [], [], m, ''), T.f.vez(s, [], m, ''), T.f.escueta(s, [], m, '')], t = v[0].replace(/\*/g, ''), c = T.f.corte(s, ['§'], [], m, '');
    if (v.some(x => x !== v[0]) || !v[0].includes(T.f.elAno(s)) || !/[^.:\s]\.$/.test(t) || t.includes(':')) err('f.corte, f.vez y f.escueta', 'sin nadie a quien nombrar deben decir lo mismo, el año con un solo punto:', JSON.stringify(v));
    if (!/§\.$/.test(c) || !c.includes(T.f.elAno(s))) err('f.corte', 'con un suceso y sin nadie a quien nombrar debe acabar en el suceso y un punto:', c);
  }
  T.todos = Object.fromEntries(todos);
  /* cada texto dice las cifras que salen de los datos, y ninguna más */
  for (const what of Object.keys(DEBE)) if (!(what in T.todos)) err('no existe el texto', what);
  for (const what of new Set([...Object.keys(ORDEN_D), ...DE_SEGUNDA])) { const t = T.todos[what], van = typeof t === 'string' ? [...llano(t, lang).matchAll(/\d+/g)].map(m => +m[0]) : [], son = ORDEN_D[what] || [];
    if (what in ORDEN_D ? j(van) !== j(son) : van.length > 1) err(what, 'no dice las cifras tecleadas (ORDEN_D), o no en su orden:', j(van), 'frente a', j(son)); }
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue; const figs = cifras(s, lang), nums = DEBE[what];
    if (nums) { for (const n of nums) if (!figs.includes(n)) err(what, 'debería decir la cifra', n, 'y dice', j(figs)); for (const x of figs) if (!nums.includes(x)) err(what, 'dice una cifra que esta comprobación no calcula:', x); }
    else if (figs.length && !/^f\.|^hitos\.[\w-]+\.q$/.test(what)) err(what, 'dice cifras que esta comprobación no calcula:', j(figs));
    if (/\b(izquierda|derecha|(on|to) the (left|right)|(left|right)-hand)\b/i.test(s)) err(what, 'dice dónde está algo, y eso cambia con la pantalla');
    if (/\d{5,}/.test(s)) err(what, 'tiene una cifra larga sin separar los miles');
    if (lang === 'es' && /(?<!\p{L})(de|a) el(?!\p{L})/iu.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
    if (lang === 'es' && /(?<!\p{L})[ad]\.C(?!\p{L})/u.test(s)) err(what, 'escribe «a. C.» o «d. C.» sin su espacio');
    if (lang === 'en' && /\d(BC|AD)(?!\p{L})|B\.C\.|A\.D\.|(?<!\p{L})B?CE(?!\p{L})/u.test(s)) err(what, 'no escribe «BC» como la casa: detrás del año, con un espacio y sin puntos');
    if (/["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
    if (lang === 'en' && /\b(colou?r(ed)?|cent(er|re)s?|gr[ae]y|theat(er|re)|toward|labou?r|honou?r)\b/i.test(s) && /\b(color|colored|center|centers|gray|theater|toward|labor|honor)\b/i.test(s)) err(what, 'no lleva la ortografía británica');
    /* los nombres y las fechas van sin adjetivos: ni quién fue mejor, ni quién era bárbaro. Tres nombres propios y un rango llevan una
       de esas palabras sin opinar de nadie, y se apartan antes de mirar, escritos enteros: el Gran Principado de Moscú y sus grandes
       príncipes (el Met lo rotula «Grand Principality of Moscow (Muscovy)»), Federico I Barbarroja («Barbarossa»), y en inglés la
       Horda de Oro y la Bula de Oro («Golden Horde», «Golden Bull»). «Gran» y «golden» siguen sin valer para nada más */
    const sinRango = s.replace(RANGOS[lang] || /$^/g, '');
    if (!/^(ui|f|notas|fuentes)\b/.test(what) && /(?<!\p{L})(gran(de|des)?|glorios[oa]s?|esplendor|decadencias?|decadentes?|atrasad\w+|avanzad\w+|civilizad\w+|b[áa]rbar\w+|salvajes?|primitiv\w+|great|greatest|glorious|splend\w+|declin\w+|backward|advanced|civili[sz]ed|barbari\w+|savage|primitive|golden)(?!\p{L})/iu.test(sinRango) && !['hitos.gloriosa.n', 'reinos.alejandro'].includes(what)) err(what, 'lleva un adjetivo de los que aquí no se ponen:', s);
  }
  if (tref && T !== tref) {
    for (const g of ['ui', 'f', 'sobre']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const k of Object.keys(tref.hitos)) if (T.hitos[k] && !same(Object.keys(T.hitos[k]), Object.keys(tref.hitos[k]))) err('hitos.' + k, 'no lleva lo mismo que en español'); if (T.notas.length !== tref.notas.length) err('notas', 'no son tantas como en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) { const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string' || /^f\.siglo/.test(what)) continue; figs++; const d = sameFigures(llano(a, 'es'), 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1]));
      const [o, q] = [ORDINALES(a, 'es'), ORDINALES(b, lang)]; if (j(o) !== j(q)) err(what, 'no dice los mismos ordinales que en español:', j(q), 'frente a', j(o)); }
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
/* las páginas se cuentan por su dirección: dos claves con la misma (DOS_OBRAS) son una página */
console.log(`fechas: ${DATOS.size} lecturas de ${new Set(Object.values(FUENTES).map(f => f[1])).size} páginas de ${new Set(Object.values(FUENTES).map(f => f[0])).size} instituciones y la cronología del Met, contra otras tantas tecleadas; de ${Object.values(H).filter(h => !h.t).length} sucesos, ${U.h} con una sola fuente y ${DIF.h} en que no coinciden; de ${extremos.filter(x => x[0] === 'r').length} extremos de reinados, ${U.r} y ${DIF.r}`);
console.log(`color: ${Object.entries(BANDAS).map(([c, en]) => c + ' ' + en.length).join(', ')}`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
