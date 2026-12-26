/* Comprueba «Dos mareas al día» sin navegador: las cuentas, contra las mismas cuentas hechas de otra manera (cayendo paso a paso,
   con el potencial entero, mirando minuto a minuto); las ondas, contra las velocidades publicadas, tecleadas aquí, y contra el mar
   del dibujo, que sale de dónde están la Luna y el Sol; las curvas de seis puertos, contra las predicciones oficiales de la NOAA;
   los mareógrafos, contra el atlas de satélites; el mapa, contra el de «El mapa que miente»; los datos, la plantilla, los textos de
   cada idioma y que cada texto traducido diga las mismas cifras que el original. Cada cifra que dicen los textos se vuelve a
   calcular o a teclear, y lo que afirman con palabras («casi a la vez que la Luna», «diez veces menor») se comprueba también.
   De dónde sale cada cifra, y cómo se cotejó, está en mareas-NOTAS.md.
   Uso: node mareas-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const j = JSON.stringify, same = (a, b) => a.length === b.length && a.every(x => b.includes(x)), suma = l => l.reduce((a, b) => a + b, 0), mayor = l => l.reduce((a, b) => Math.max(a, b), -Infinity);
const igual = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol, rel = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b));
const redondo = (x, d = 0) => Math.round(x * 10 ** d + 1e-9) / 10 ** d, cifras = (x, n) => Number(x.toPrecision(n)), RAD = Math.PI / 180, MIN = 60000, HORA = 3600000, DIA = 86400000;
const vuelta = g => ((g + 180) % 360 + 360) % 360 - 180;                                   /* un ángulo, entre -180 y 180 */

const X = vm.runInThisContext('(() => {' + ['../luna/luna-astro.js', '../luna/luna-mapa.js', '../mapa/mapa-geo.js', 'mareas-mat.js', 'mareas-mapa.js', 'mareas-mar.js', 'mareas-puertos.js', 'mareas-data.js'].map(read).join('\n')
  + '\nreturn { ASTRO, LAND, GEO, MAREA, MAPA, MAR, ATLAS, QUIEN, MEDIDOS, VISTAS, MODOS, CAIDA, LEJOS, HUSOS, PUERTOS, TOPES, ANOS, INICIAL, CERTEZAS, FICHAS, NOTAS, RECORRIDO }; })()');
const { ASTRO, LAND, GEO, MAREA, MAPA, MAR, ATLAS, QUIEN, MEDIDOS, VISTAS, MODOS, CAIDA, LEJOS, HUSOS, PUERTOS, TOPES, ANOS, INICIAL, CERTEZAS, FICHAS, NOTAS, RECORRIDO } = X;
const { GM, RT, DL, UA } = MAREA, peor = {};                                                /* peor: lo que más se separa cada cuenta de la otra, para contarlo al final */
const apunta = (k, x) => { peor[k] = Math.max(peor[k] || 0, Math.abs(x)); };
/* un azar con semilla, para mirar en sitios y horas que no se eligen a mano */
const dado = s => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
/* las ondas de un puerto, leídas otra vez del archivo */
const ondas = id => Object.fromEntries((MEDIDOS[id] || ATLAS[id]).o.split(' ').map(w => { const [n, a, g] = w.split(','); return [n, [a / 1000, g / 10]]; }));

/* ---------- 1. las cuentas, hechas de otra manera ---------- */
/* Las masas y las distancias, tecleadas otra vez: JPL, DE440 (Park y otros, 2021), y la unidad astronómica de la UAI (2012) */
if (GM.tierra !== 398600.435507 || GM.luna !== 4902.800118 || GM.sol !== 132712440041.279419 || RT !== 6371 || DL !== 384400 || UA !== 149597870.7) fail('las masas o las distancias no son las de sus fuentes');
/* Caer. Cada cosa cae hacia una Luna que además se va moviendo en su órbita: se sigue paso a paso, de diez en diez segundos. Lo que
   una gota le saca a la Tierra tiene que ser lo que dice la cuenta corta, que da por quieta a la Luna */
{ const PASO = 10, OM = Math.sqrt((GM.tierra + GM.luna) / DL ** 3);
  const sigue = (x, y, d, horas, anda) => { let vx = 0, vy = 0; const X0 = x, Y0 = y; for (let t = 0; t < horas * 3600; t += PASO) { const a = anda ? OM * (t + PASO / 2) : 0, u = d * Math.cos(a) - x, v = d * Math.sin(a) - y, r3 = Math.hypot(u, v) ** 3, ax = GM.luna * u / r3, ay = GM.luna * v / r3; x += vx * PASO + ax * PASO * PASO / 2; y += vy * PASO + ay * PASO * PASO / 2; vx += ax * PASO; vy += ay * PASO; } return [1000 * (x - X0), 1000 * (y - Y0)]; };
  for (const d of [LEJOS.min, LEJOS.media, LEJOS.max]) for (const h of [.5, 1, 2, 3]) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [.6, -.8]]) {
    const c = MAREA.cae(a * RT, b * RT, d, h), q = sigue(a * RT, b * RT, d, h, false); apunta('caida', Math.hypot(c[0] - q[0], c[1] - q[1]) / Math.hypot(...q));
    const mia = MAREA.cae(0, 0, d, h), m = sigue(a * RT, b * RT, d, h, true), n = sigue(0, 0, d, h, true); if (a || b) apunta('separa', Math.hypot(m[0] - n[0] - c[0] + mia[0], m[1] - n[1] - c[1] + mia[1]) / Math.hypot(m[0] - n[0], m[1] - n[1]));
  }
  if (peor.caida > 1e-4) fail('lo que cae cada cosa no es lo que sale paso a paso:', peor.caida); if (peor.separa > .05) fail('lo que se separa una gota de la Tierra no es lo que sale con la Luna moviéndose:', peor.separa); }
/* Clavada: el mar se queda como una superficie donde da lo mismo estar en un sitio que en otro, con el peso y un tirón de la Luna
   igual para todos. Se busca su altura a cada lado */
const nivel = (V, h0) => { let a = -.1, b = .1; const f = h => V(RT + h) - h0; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if ((f(m) > 0) === (f(b) > 0)) b = m; else a = m; } return 500 * (a + b); };
for (const d of [LEJOS.min, LEJOS.media, LEJOS.max]) { const g = GM.luna / d ** 2, V = c => r => -GM.tierra / r - g * r * c, h0 = V(0)(RT), z = MAREA.clavada(d); apunta('clavada', nivel(V(1), h0) / z - 1); apunta('clavada', nivel(V(-1), h0) / -z - 1); }
if (peor.clavada > 1e-4) fail('lo que sube el mar con la Tierra clavada no es lo suyo:', peor.clavada);
/* El mar del dibujo: lo mismo, con el tirón de verdad de la Luna o del Sol en cada sitio menos el que nota la Tierra entera. Los dos
   lados no suben justo lo mismo (el de la Luna, unos milímetros más); la cuenta da su media */
for (const [astro, d] of [['luna', LEJOS.min], ['luna', LEJOS.max], ['sol', UA * .983], ['sol', UA * 1.017]]) {
  const m = GM[astro], V = c => r => -GM.tierra / r - (m / Math.sqrt(d * d + r * r - 2 * d * r * c) - m / d - m * r * c / d ** 2), z = MAREA.sube(astro, d);
  /* con el sitio donde no sube ni baja: a 54,7 grados */
  const c0 = Math.sqrt(1 / 3), h0 = (V(c0)(RT) + V(-c0)(RT)) / 2; apunta('sube', (nivel(V(1), h0) + nivel(V(-1), h0)) / 2 / z - 1); apunta('sube', (nivel(V(0), h0)) / (-z / 2) - 1);
}
if (peor.sube > 2e-3) fail('lo que sube el mar del dibujo no es lo suyo:', peor.sube);
{ const az = dado(7); for (let i = 0; i < 40; i++) { const dl = LEJOS.min + az() * (LEJOS.max - LEJOS.min), ds = UA * (.983 + .034 * az()), e = 360 * az(), l = MAREA.sube('luna', dl), s = MAREA.sube('sol', ds); let a = 9, b = -9; for (let t = 0; t < 180; t += .02) { const z = l * (3 * Math.cos(t * RAD) ** 2 - 1) / 2 + s * (3 * Math.cos((t - e) * RAD) ** 2 - 1) / 2; a = Math.min(a, z); b = Math.max(b, z); } apunta('recorrido', MAREA.recorrido(dl, ds, e) / (b - a) - 1); } }
if (peor.recorrido > 1e-6) fail('lo que va de la pleamar a la bajamar del dibujo no es lo suyo:', peor.recorrido);
/* Dónde están la Luna y el Sol, sin guardar nada de hora en hora; y la altura del dibujo, con el potencial entero en ese sitio y en
   el de enfrente, a medias */
{ const az = dado(11), ang = (a, b) => Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) / RAD, D0 = Date.UTC(ANOS[0], 0, 2), D1 = Date.UTC(ANOS[1], 11, 30);
  for (let i = 0; i < 300; i++) {
    const t = D0 + az() * (D1 - D0), A = MAREA.astros(t), B = ASTRO.frame(t); apunta('luna', ang(A.luna, B.moon.vec)); apunta('sol', ang(A.sol, B.sun.vec)); apunta('lejos', A.dl - B.moon.dist);
    const v = ASTRO.vecOf(Math.asin(2 * az() - 1) / RAD, 360 * az() - 180), en = u => { let V = 0; for (const [m, w, d] of [[GM.luna, B.moon.vec, B.moon.dist], [GM.sol, B.sun.vec, B.sun.dist]]) { const c = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], q = RT / d; V += m / d * (1 / Math.sqrt(1 + q * q - 2 * q * c) - 1 - q * c); } return V / (GM.tierra / RT ** 2) * 1000; };
    apunta('dibujo', MAREA.dibujo(v, t) - (en(v) + en(v.map(x => -x))) / 2);
  }
  if (peor.luna > .001 || peor.sol > .001 || peor.lejos > .5) fail('la Luna o el Sol no están donde deben:', peor.luna, peor.sol, peor.lejos); if (peor.dibujo > 3e-4) fail('la altura del mar del dibujo no es la suya:', peor.dibujo); }
/* Los pasos de la Luna: los de «La misma Luna», que los busca de diez en diez minutos por el ángulo horario */
{ const a = Date.UTC(2026, 11, 20), b = a + 6 * DIA; for (const lon of [-170, -79.5, -6.3, 0, 138.5, 179.9]) { const mios = MAREA.pasos(lon, a, b), suyos = []; for (const l of [lon, vuelta(lon + 180)]) for (let t = a; ;) { t = ASTRO.nextTransit(0, l, t + MIN); if (!t || t > b) break; suyos.push([t, l === lon ? 1 : -1]); } suyos.sort((p, q) => p[0] - q[0]);
  if (mios.length !== suyos.length || mios.some((p, i) => p[1] !== suyos[i][1])) fail('en', lon, 'los pasos de la Luna no son los que son:', mios.length, suyos.length); else mios.forEach((p, i) => apunta('pasos', (p[0] - suyos[i][0]) / 1000)); }
  if (peor.pasos > 30) fail('los pasos de la Luna no son a su hora:', peor.pasos, 'segundos'); }

/* Las ondas: sus velocidades, en grados por hora, tecleadas otra vez de la lista de la NOAA (y de Schureman las que no trae) */
const GRADOS = { M2: 28.9841042, S2: 30, N2: 28.4397295, K2: 30.0821373, K1: 15.0410686, O1: 13.9430356, P1: 14.9589314, Q1: 13.3986609, M4: 57.9682084, MS4: 58.9841042, MN4: 57.4238337, M6: 86.9523127, '2N2': 27.8953548, MU2: 27.9682084, NU2: 28.5125831, L2: 29.5284789, LAMBDA2: 29.4556253, T2: 29.9589333, R2: 30.0410667, J1: 15.5854433,
  OO1: 16.1391017, '2Q1': 12.8542862, RHO1: 13.4715145, SIGMA1: 12.9271398, M3: 43.4761563, MK3: 44.0251729, '2MK3': 42.9271398, N4: 56.879459, S4: 60, M8: 115.9364169, '2SM2': 31.0158958, '2MS6': 87.9682084, '2MK5': 73.009277, '2MO5': 71.911244, EP2: 27.4238337 };
if (!same(MAREA.ONDAS, Object.keys(GRADOS))) fail('las ondas no son las que esta comprobación tiene tecleadas');
for (const k of MAREA.ONDAS) { apunta('velocidad', MAREA.VEL[k] / RAD - GRADOS[k]); const a = Date.UTC(2026, 5, 1), f = t => MAREA.fases(t)[k][0] / RAD, v = vuelta(f(a + HORA) - f(a) - GRADOS[k]); apunta('avanza', v); }
if (peor.velocidad > 2e-6) fail('una onda no va a su velocidad:', peor.velocidad); if (peor.avanza > .01) fail('el ángulo de una onda no avanza lo que debe:', peor.avanza);
/* El nodo: las series de Doodson y Warburg (1941), que no salen de las mismas fórmulas */
{ const c = x => Math.cos(x * RAD), s = x => Math.sin(x * RAD), D = { M2: N => [1.0004 - .0373 * c(N) + .0002 * c(2 * N), -2.14 * s(N)], O1: N => [1.0089 + .1871 * c(N) - .0147 * c(2 * N) + .0014 * c(3 * N), 10.8 * s(N) - 1.34 * s(2 * N) + .19 * s(3 * N)], K1: N => [1.006 + .115 * c(N) - .0088 * c(2 * N) + .0006 * c(3 * N), -8.86 * s(N) + .68 * s(2 * N) - .07 * s(3 * N)],
  K2: N => [1.0241 + .2863 * c(N) + .0083 * c(2 * N) - .0015 * c(3 * N), -17.74 * s(N) + .68 * s(2 * N) - .04 * s(3 * N)], J1: N => [1.0129 + .1676 * c(N) - .017 * c(2 * N) + .0016 * c(3 * N), -12.94 * s(N) + 1.34 * s(2 * N) - .19 * s(3 * N)], OO1: N => [1.1027 + .6504 * c(N) + .0317 * c(2 * N) - .0014 * c(3 * N), -36.68 * s(N) + 4.02 * s(2 * N) - .57 * s(3 * N)] };
  for (const k in D) for (let N = -720; N <= 720; N += 5) { const m = MAREA.nodo(N, 33)[k], d = D[k](N); apunta('nodoF', m[0] - d[0]); apunta('nodoU', m[1] - d[1]); }
  if (peor.nodoF > .003 || peor.nodoU > .2) fail('las correcciones del nodo no son las suyas:', peor.nodoF, peor.nodoU);
  /* la de la onda de tres al día, que esas series no traen, es la de la Luna elevada a uno y medio */
  for (let N = 0; N < 360; N += 30) { const m = MAREA.nodo(N, 33); if (!rel(m.M3[0], m.M2[0] ** 1.5) || !igual(m.M3[1], 1.5 * m.M2[1])) { fail('la corrección de la onda de tres al día no es la suya'); break; } } }
/* y los números de las dos fuentes, tecleados otra vez: uno mal copiado en la cuarta cifra no lo vería ninguna de esas cuentas. Las
   longitudes, de Meeus; las correcciones, de Schureman */
{ const m = read('mareas-mat.js'), falta = (de, l, n = 1) => l.filter(x => (m.match(new RegExp('(?<![\\d.])' + x.replace(/\./g, '\\.') + '(?!\\d)', 'g')) || []).length !== n).forEach(x => fail('en mareas-mat.js no está, o no las veces que debe, el número', x, 'de', de));
  falta('Meeus', ['218.3164477', '280.46646', '83.3532465', '125.0445479', '1934.1362891', '282.93735']); falta('Meeus', ['481267.88123421', '36000.76983', '4069.0137287', '1.71946'], 2);
  falta('Schureman', ['.9137', '.03569', '.08968', '1.01883', '.64412', '.91544', '.37988', '.72137', '.016358', '.8965', '.6001', '.1006', '.3347', '19.0444', '2.7702', '.0981', '.0727']); }
/* Los ángulos: el mar del dibujo a 45° N, 0° sale de dónde están la Luna y el Sol, sin ninguna onda. Se descompone en las suyas (369
   días, hora a hora, por mínimos cuadrados) y cada una tiene que medir lo que la teoría dice que mide en un mar que cubriera la
   Tierra (Cartwright y Tayler, 1971; en metros, con lo que toca a 45°) y llegar a su hora: sin retraso */
{ const TEORIA = { M2: .242334, S2: .112841, N2: .046398, K2: .030704, K1: .141565, O1: .100514, P1: .046843, Q1: .019256 }, otras = ['2N2', 'MU2', 'NU2', 'L2', 'LAMBDA2', 'T2', 'R2', 'J1', 'OO1', '2Q1', 'RHO1', 'SIGMA1'], L = Object.keys(TEORIA).concat(otras), n = 2 * L.length + 1, v = ASTRO.vecOf(45, 0), A = Array.from({ length: n }, () => new Float64Array(n + 1)), t0 = Date.UTC(2026, 5, 1);
  for (let h = 0; h < 369 * 24; h++) { const t = t0 + h * HORA, f = MAREA.fases(t), z = MAREA.dibujo(v, t), x = [1]; for (const k of L) x.push(f[k][1] * Math.cos(f[k][0]), f[k][1] * Math.sin(f[k][0])); for (let i = 0; i < n; i++) { for (let q = i; q < n; q++) A[i][q] += x[i] * x[q]; A[i][n] += x[i] * z; } }
  for (let i = 0; i < n; i++) for (let q = 0; q < i; q++) A[i][q] = A[q][i];
  for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const q = A[r][i] / A[i][i]; if (q) for (let k = i; k <= n; k++) A[r][k] -= q * A[i][k]; } }
  L.slice(0, 8).forEach((k, i) => { const a = A[2 * i + 1][n] / A[2 * i + 1][2 * i + 1], b = A[2 * i + 2][n] / A[2 * i + 2][2 * i + 2], toca = TEORIA[k] * (/2$/.test(k) ? .5 : 1); apunta('ondaAlto', Math.hypot(a, b) / toca - 1); apunta('ondaHora', Math.atan2(b, a) / RAD); });
  if (peor.ondaAlto > .02 || peor.ondaHora > 2) fail('las ondas no van con la Luna y el Sol:', peor.ondaAlto, peor.ondaHora); }
/* La marea de un puerto: la suma de sus ondas con las correcciones de ese mismo instante, que en la página se toman cada diez días */
const CURVA = {}, curva = id => CURVA[id] = CURVA[id] || MAREA.puerto(ondas(id));
{ const az = dado(23), T0 = Date.UTC(ANOS[0], 0, 2), T1 = Date.UTC(ANOS[1], 11, 30); for (const { id } of PUERTOS) { const o = ondas(id), f = MAREA.puerto(o), S = suma(Object.values(o).map(w => w[0])); for (let i = 0; i < 12; i++) { const t = T0 + az() * (T1 - T0), F = MAREA.fases(t); apunta('puerto', (f(t) - suma(Object.keys(o).map(k => o[k][0] * F[k][1] * Math.cos(F[k][0] - o[k][1] * RAD)))) / S); } } if (peor.puerto > 2e-3) fail('la marea de un puerto no es la suma de sus ondas:', peor.puerto); }
/* Las pleamares y las bajamares, mirando la curva minuto a minuto: hay una cuando la curva se da la vuelta y se separa de ahí un dedo */
const vueltas = (f, a, b) => { const z = []; for (let t = a; t <= b; t += MIN) z.push(f(t)); const dedo = Math.max(.02, .02 * (mayor(z) + mayor(z.map(x => -x)))), L = []; let que = 0, m = 0; for (let i = 0; i < z.length; i++) {
  if (que >= 0 && z[i] > z[m] || que <= 0 && z[i] < z[m]) { if (que) m = i; else if (Math.abs(z[i] - z[0]) > dedo) { que = z[i] > z[0] ? 1 : -1; m = i; } } else if (que && Math.abs(z[i] - z[m]) > dedo) { L.push([a + m * MIN, z[m], que]); que = -que; m = i; } } return L; };
for (const id of ['cadiz', 'brest', 'southampton', 'port-adelaide', 'pensacola', 'hon-dau', 'alicante', 'tasiujaq', 'veracruz', 'ijmuiden', 'papeete', 'karumba', 'seattle']) {
  const a = Date.UTC(2027, 4, 1), b = Date.UTC(2027, 5, 1), en = e => e[0] > a + 3 * DIA && e[0] < b - 3 * DIA, mias = MAREA.extremos(curva(id), a, b).filter(en), suyas = vueltas(curva(id), a, b).filter(en);
  if (mias.length !== suyas.length || mias.some((e, i) => e[2] !== suyas[i][2])) { fail('en', id, 'las pleamares y las bajamares no son las que se ven minuto a minuto:', mias.length, suyas.length); continue; }
  mias.forEach((e, i) => { apunta('extremoAlto', e[1] - suyas[i][1]); apunta('extremoHora', (e[0] - suyas[i][0]) / MIN); });
}
if (peor.extremoAlto > .002 || peor.extremoHora > 3) fail('las pleamares no son a su hora, o no a su altura:', peor.extremoAlto, peor.extremoHora);
/* Cuánto va la pleamar con la Luna: en un puerto que solo tuviera la onda de la Luna, lo que de verdad pasa entre un paso y la pleamar
   que le sigue, de media en dos meses */
for (const id of ['cadiz', 'las-palmas', 'brest', 'saint-malo', 'cuxhaven', 'nueva-york', 'sidney', 'colombo', 'mar-del-plata']) {
  const { lon } = MEDIDOS[id], o = ondas(id), a = Date.UTC(2026, 11, 1), b = a + 59.06 * DIA, E = MAREA.extremos(MAREA.puerto({ M2: o.M2 }), a, b).filter(e => e[2] > 0), P = MAREA.pasos(lon, a - DIA, b + DIA), va = E.map(e => P.reduce((m, p) => Math.abs(e[0] - p[0]) < Math.abs(m) ? e[0] - p[0] : m, 1e12) / HORA), r = MAREA.retraso(o, lon);
  /* de media, contando desde la primera, para que no salte de -6 a 6 */
  const media = va[0] + suma(va.map(x => { const d = x - va[0]; return d - 12.4206 * Math.round(d / 12.4206); })) / va.length, d = media - r; apunta('retraso', d - 12.4206 * Math.round(d / 12.4206));
}
if (peor.retraso > .1) fail('lo que la pleamar le saca a la Luna no es lo suyo:', peor.retraso, 'horas');
for (const [o, f] of [[{ M2: [1, 0], S2: [.5, 0], K1: [.2, 0], O1: [.4, 0] }, .4], [{ M2: [.1, 0], K1: [.3, 0] }, 3]]) if (!rel(MAREA.forma(o), f)) fail('la proporción entre las ondas de una al día y las de dos no es la suya');

/* La marea de un día es la mayor de las que lo tocan, aunque empiece la víspera o acabe al día siguiente */
{ const E = [[0, 0, -1], [10, 5, 1], [20, 1, -1], [30, 2, 1]]; for (const [a, b, m] of [[2, 8, 5], [12, 18, 4], [8, 12, 5], [22, 28, 1], [15, 25, 4], [31, 40, 0]]) if (MAREA.mayor(E, a, b) !== m) fail('la marea de un rato no es la mayor de las que lo tocan:', a, b, MAREA.mayor(E, a, b)); }

/* ---------- 2. contra quien lo sabe: las predicciones oficiales de la NOAA y el atlas de satélites ---------- */
/* Predicciones de la NOAA (Center for Operational Oceanographic Products and Services, https://tidesandcurrents.noaa.gov), leídas el 23
   de diciembre de 2026: dos días seguidos de seis puertos, hora universal y metros sobre el nivel medio. Las suyas llevan además las
   ondas lentas, de medio año y de un año, que aquí no están: por eso de cada puerto se quita antes lo que se llevan todas por igual */
const DE_LA_NOAA = {
  boston: ['2026-12-24', '03:30 1.349,09:28 -1.647,15:40 2.007,22:13 -2.063,04:24 1.409,10:22 -1.7,16:35 2.022,23:06 -2.087', 1], 'san-francisco': ['2026-12-24', '00:53 -1.481,08:19 .558,12:27 -.001,18:37 1.253,01:42 -1.508,09:05 .59,13:23 -.039,19:30 1.206', -1],
  honolulu: ['2026-12-24', '01:28 -.081,06:50 -.374,14:31 .559,21:56 -.244,02:23 -.077,07:39 -.358,15:16 .542,22:39 -.252', 1], pensacola: ['2026-12-24', '04:16 .265,15:55 -.457,05:15 .264,16:45 -.452', 1],
  seattle: ['2027-05-14', '00:29 -1.8,07:53 1.492,14:34 -.71,19:40 .332,01:35 -1.388,08:36 1.507,15:26 -1.206,21:18 .45', -1], 'nueva-york': ['2027-05-14', '01:40 -.592,07:31 .669,14:17 -.764,20:18 .729,02:45 -.634,08:34 .63,15:11 -.787,21:17 .793', -1],
};
for (const [id, [dia, tabla, primera]] of Object.entries(DE_LA_NOAA)) {
  let d = Date.parse(dia + 'T00:00Z'), antes = ''; const L = tabla.split(',').map((s, i) => { const [h, z] = s.split(' '); if (h < antes) d += DIA; antes = h; return [d + (+h.slice(0, 2) * 60 + +h.slice(3)) * MIN, +z, i % 2 ? -primera : primera]; }), a = Date.parse(dia + 'T00:00Z'), E = MAREA.extremos(curva(id), a, a + 2 * DIA);
  if (E.length !== L.length || E.some((e, i) => e[2] !== L[i][2])) { fail('en', id, 'las mareas no son las que predice la NOAA:', E.length, L.length); continue; }
  const va = suma(E.map((e, i) => e[1] - L[i][1])) / L.length; apunta('noaaMedio', va); E.forEach((e, i) => { apunta('noaaHora', (e[0] - L[i][0]) / MIN); apunta('noaaAlto', e[1] - L[i][1] - va); });
}
if (peor.noaaHora > 15 || peor.noaaAlto > .08 || peor.noaaMedio > .12) fail('las curvas no van con las predicciones de la NOAA:', peor.noaaHora, 'minutos;', peor.noaaAlto, 'y', peor.noaaMedio, 'metros');
/* El atlas, desplegado: las celdas que son y el mismo número que escribió quien lo comprimió (mareas-mar-gen.py), tecleado aquí */
{ const { ok, F } = MAPA.abre(MAR); let n = 0, s = 0; for (let m = 0; m < ok.length; m++) if (ok[m]) { n++; for (let k = 0; k < F.length; k++) { s = (s * 31 + F[k][m]) % 2147483647; if (s < 0) s += 2147483647; } } if (n !== 44515 || s !== 1566104866 || MAR.celdas !== n || MAR.suma !== s || MAR.paso !== 5 || MAR.ondas !== 'M2 S2 N2 K2 K1 O1 P1 Q1') fail('el atlas no se despliega igual que se comprimió:', n, s); }
const M = MAPA.prepara(MAR), NX = MAPA.NX, latDe = m => 89.5 - Math.floor(m / NX), lonDe = m => m % NX - 179.5, PUESTO = new Map([...M.IX].map((m, i) => [m, i])), MAR_REAL = [...M.IX].filter(m => M.ok[m]);
const enCelda = (m, k) => { const q = M.ondas.indexOf(k) * 2 + PUESTO.get(m) * M.K; return [M.U[q], M.U[q + 1]]; }, altoDe = (m, k) => Math.hypot(...enCelda(m, k)), retrasoDe = (m, k) => { const [a, b] = enCelda(m, k); return Math.atan2(b, a) / RAD; };
const grados = (a, b, c, d) => Math.acos(Math.min(1, Math.sin(a * RAD) * Math.sin(c * RAD) + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.cos((b - d) * RAD))) / RAD;
const cerca = (lat, lon) => { let b = [9, -1]; for (let q = -4; q <= 4; q++) for (let p = -6; p <= 6; p++) { const y = Math.floor(90 - lat) + q, m = y * NX + ((Math.floor(lon + 180) + p) % NX + NX) % NX; if (y < 0 || y > 179 || !M.ok[m]) continue; const d = grados(lat, lon, latDe(m), lonDe(m)); if (d < b[0]) b = [d, m]; } return b; };
/* Los relojes: a qué hora llega la onda de la Luna según el mareógrafo y según la celda de mar más cercana del atlas. En casi todos se
   llevan menos de 25 minutos. Los demás están en bahías, estuarios, canales o detrás de una isla, donde una celda de un grado es
   demasiado grande: cada uno se cotejó aparte con otra fuente que da la hora, y aquí van sus minutos. Cuál es, puerto a puerto, está en
   mareas-NOTAS.md. Si cambian, o si aparece otro, hay que volver a mirarlo, y no con otro registro del mismo mareógrafo */
const APARTE = { vancouver: 317, seattle: 234, melbourne: 204, 'puerto-madryn': -166, southampton: 128, pensacola: 103, auckland: -83, estocolmo: 79, honolulu: 77, wellington: -65, 'puerto-montt': 55, tasiujaq: 53, avonmouth: 49, cuxhaven: 46, 'hon-dau': 43, 'buenos-aires': -43, yakarta: -42, 'san-francisco': 37, miami: -32, tarifa: -32, papeete: -32, brest: -32, ijmuiden: -27 };
const minutos = (g, m) => vuelta(g - retrasoDe(m, 'M2')) / GRADOS.M2 * 60, LLEVA = {};
for (const id of Object.keys(MEDIDOS)) { const { lat, lon } = MEDIDOS[id], [d, m] = cerca(lat, lon); if (m < 0 || d > 1.1) { fail(id, 'no tiene mar cerca en el atlas'); continue; } const v = minutos(ondas(id).M2[1], m); LLEVA[id] = Math.abs(v); if (id in APARTE ? Math.abs(v - APARTE[id]) > 3 : Math.abs(v) > 25) fail('el mareógrafo de', id, 'y el atlas se llevan', v.toFixed(0), 'minutos: ¿tiene bien el reloj?'); }
if (!Object.keys(APARTE).every(id => id in MEDIDOS)) fail('en la lista de los mareógrafos cotejados aparte sobra alguno');
/* y los que se descartaron por su reloj no pasarían: el retraso que da su registro (vigo-208a, hong_kong-329, alicante_i, san_felipe-307a) */
for (const [id, lat, lon, g] of [['vigo-208a', 42.233, -8.733, 47.8], ['hong_kong-329', 22.3, 114.217, 7.3], ['alicante_i', 38.338, -.478, 23.4], ['san_felipe-307a', 31.018, -114.818, 296.3]]) if (!(Math.abs(minutos(g, cerca(lat, lon)[1])) > 40)) fail('esta comprobación no vería el reloj cambiado de', id);
if (Object.values(MEDIDOS).some(q => /^(vigo-208|hong_kong-329|alicante_i|san_felipe-307|ijmuiden.*-rws$)|cmems/i.test(q.g))) fail('ha entrado un mareógrafo de los descartados');
/* Las ondas de los puertos son las de sus archivos: cuántas, y lo que suman sus milímetros y sus décimas de grado, contado aparte
   sobre TICON_4.csv sin nada de esta exposición. Las del atlas, contra la celda en la que caen */
const TOTALES = { M2: [92, 81109, 145621], S2: [91, 27009, 147792], N2: [90, 16463, 146496], K2: [88, 7728, 135653], K1: [92, 14530, 151977], O1: [92, 10168, 176496], P1: [90, 4468, 144526], Q1: [80, 2174, 165742], '2N2': [78, 2186, 126072], MU2: [78, 3198, 121582], NU2: [81, 3413, 124727], L2: [73, 3374, 113576], LAMBDA2: [50, 1298, 83676], T2: [74, 1515, 121627], EP2: [50, 760, 87191], M3: [47, 513, 86015], M4: [62, 3308, 111065],
  MN4: [46, 1259, 71661], MS4: [54, 2143, 110111], M6: [37, 1151, 71618], '2MS6': [37, 1163, 63054], '2Q1': [31, 211, 64779], SIGMA1: [28, 197, 49828], R2: [30, 280, 48271], RHO1: [38, 311, 66651], '2SM2': [25, 762, 48988], J1: [55, 612, 97867], OO1: [51, 540, 89386], N4: [18, 233, 32721], S4: [20, 322, 29471], M8: [15, 182, 28220], '2MK5': [17, 190, 28655], '2MO5': [11, 131, 19878] };
{ const s = {}; for (const id in MEDIDOS) for (const w of MEDIDOS[id].o.split(' ')) { const [k, a, g] = w.split(','); s[k] = (s[k] || [0, 0, 0]).map((x, i) => x + [1, +a, +g][i]); if (!(k in MAREA.VEL) || !(+a >= 4) || !(+g >= 0 && +g < 3600)) fail('una onda de', id, 'no vale:', w); } if (!same(Object.keys(s), Object.keys(TOTALES)) || Object.keys(s).some(k => j(s[k]) !== j(TOTALES[k]))) fail('las ondas de los mareógrafos no son las de su archivo'); }
for (const id in ATLAS) { const { lat, lon, km } = ATLAS[id], [d, m] = cerca(lat, lon), o = ondas(id); if (!(km > 0 && km <= 10) || d > .75) fail(id, 'sale de un punto del atlas que no está al lado'); if (!same(Object.keys(o).filter(k => !M.ondas.includes(k)), [])) fail(id, 'lleva ondas que el atlas no tiene'); for (const k of ['M2', 'K1']) { const v = vuelta(o[k][1] - retrasoDe(m, k)) / GRADOS[k] * 60; if (Math.abs(v) > 25 && altoDe(m, k) > .02 || Math.abs(o[k][0] - altoDe(m, k)) > .06) fail('la onda', k, 'de', id, 'no va con la de su celda:', v.toFixed(0), 'minutos,', o[k][0], altoDe(m, k)); } }

/* ---------- 3. el mapa ---------- */
/* La proyección, contra la de «El mapa que miente», y de vuelta */
{ const ee = GEO.equalEarth(), o = [0, 0], az = dado(5); for (let i = 0; i < 2000; i++) { const la = 180 * az() - 90, lo = 360 * az() - 180; ee.fwd(lo * RAD, la * RAD, o); const [x, y] = MAPA.plano(la, lo); apunta('proyeccion', x - (o[0] / ee.W + 1) / 2); apunta('proyeccion', y - (1 - o[1] / ee.H) / 2); const [u, w] = MAPA.donde(la, lo), q = MAPA.lugar(u, w); if (Math.abs(la) < 89 && (!q || grados(la, lo, ...q) > 1e-4)) fail('el mapa no vuelve al sitio del que salió:', la, lo, q); }
  if (peor.proyeccion > 1e-9 || !rel(MAPA.ASPECTO, ee.W / ee.H, 1e-9)) fail('el mapa no es el Equal Earth de «El mapa que miente»:', peor.proyeccion); if (MAPA.lugar(.01, .02) || MAPA.lugar(.5, 1.2)) fail('el mapa da un sitio fuera de sus bordes'); }
/* El borde cae en el estrecho de Bering, entre los cabos Dezhniov (169,65° O) y Príncipe de Gales (168,1° O): no parte ni Siberia ni Alaska */
if (!(MAPA.LON0 - 180 > -169.65 && MAPA.LON0 - 180 < -168.1)) fail('el borde del mapa no cae en el estrecho de Bering:', MAPA.LON0);
/* Cada píxel, en su celda; y el mapa conserva las superficies: el trozo verde ocupa en él la parte del mar que dice la cuenta */
const W = 720, H = Math.round(W / MAPA.ASPECTO), Q = MAPA.lienzo(W, H), VERDES = new Uint32Array(W * H);
{ const az = dado(3); for (let i = 0; i < 4000; i++) { const x = Math.floor(az() * W), y = Math.floor(az() * H), p = y * W + x, q = MAPA.lugar((x + .5) / W, (y + .5) / H); if (!q) continue; const la = 89.5 - Math.floor(Q.c[p] / NX) - Q.fy[p], lo = Q.c[p] % NX - 179.5 + Q.fx[p]; if (Q.c[p] < 0 || Math.abs(q[0]) < 88.9 && grados(la, lo, ...q) > .01) { fail('un píxel del mapa mira donde no es:', x, y, q, la, lo); break; } } }
/* Dónde llega la pleamar con la Luna, por ángulos: lo que tarda la onda de la Luna desde que pasa ella, menos de una hora */
const conElla = (m, h) => Math.abs(vuelta(retrasoDe(m, 'M2') + 2 * lonDe(m))) < h * GRADOS.M2, area = (l, f) => { let a = 0, t = 0; for (const m of l) { const w = Math.cos(latDe(m) * RAD); t += w; if (f(m)) a += w; } return a / t; }, ANCHO_VERDE = MAPA.HORAS, VERDE = area(MAR_REAL, m => conElla(m, ANCHO_VERDE)), TROPICO = area(MAR_REAL.filter(m => Math.abs(latDe(m)) < 30), m => conElla(m, ANCHO_VERDE)), AL_AZAR = 2 * ANCHO_VERDE / (180 / GRADOS.M2 * 2);
if (ANCHO_VERDE !== 1 || !igual(VERDE, MAPA.parte(M), 1e-4) || !igual(TROPICO, MAPA.parte(M, la => Math.abs(la) < 30), 1e-4)) fail('la parte del mar que va con la Luna no es la suya:', VERDE, MAPA.parte(M));
{ MAPA.coincide(Q, M, VERDES); let a = 0, t = 0; for (let p = 0; p < W * H; p++) { if (Q.c[p] < 0) continue; const m = Q.c[p] + (Q.fx[p] > .5 ? ((Q.c[p] + 1) % NX ? 1 : 1 - NX) : 0) + (Q.fy[p] > .5 ? NX : 0); if (!M.ok[m]) continue; t++; a += ((VERDES[p] >> 8 & 255) - 38) / (232 - 38); } if (!igual(a / t, VERDE, .006)) fail('en el mapa no se ve verde la parte del mar que se dice:', a / t, VERDE); }
/* Las alturas, celda a celda, y si suben o bajan: sumando las ondas del atlas sin desplegar nada, y la cuenta del dibujo */
{ const { F } = MAPA.abre(MAR), az = dado(17), LL = M.ondas; for (const t of [Date.UTC(2026, 11, 24, 5), Date.UTC(2031, 2, 3, 17, 20)]) {
  const real = (m, u) => { const f = MAREA.fases(u); return suma(LL.map((k, i) => .005 * (F[2 * i][m] * Math.cos(f[k][0]) + F[2 * i + 1][m] * Math.sin(f[k][0])) * f[k][1])); }, dib = (m, u) => MAREA.dibujo(ASTRO.vecOf(latDe(m), lonDe(m)), u);
  for (const [pon, f, k] of [[MAPA.alturas, real, 'real'], [MAPA.alturasDibujo, dib, 'pintado']]) { pon(M, t); for (let i = 0; i < 400; i++) { const m = MAR_REAL[Math.floor(az() * MAR_REAL.length)]; apunta(k, M.Z[m] - f(m, t)); apunta(k + 'Va', M.D[m] - 6 * (f(m, t + 5 * MIN) - f(m, t - 5 * MIN))); } }
  /* y al volver del dibujo, que cubre también la tierra, no queda nada suyo donde no hay mar: el Caspio, por ejemplo */
  MAPA.alturasDibujo(M, Date.UTC(2026, 11, 24, 5)); MAPA.alturas(M, Date.UTC(2026, 11, 24, 5)); const en = new Set(M.IX); let q = 0; for (let m = 0; m < M.Z.length; m++) if (!en.has(m) && (M.Z[m] !== 0 || M.D[m] !== 0)) q++; if (q || en.has(47 * NX + 230)) fail('al volver del dibujo, el mar de verdad se queda con colores suyos donde no hay mar:', q, 'celdas');
} if (peor.real > .001 || peor.pintado > .001) fail('el mar no está a su altura en el mapa:', peor.real, peor.pintado); if (peor.realVa > .01 || peor.pintadoVa > .01) fail('el mar no sube o baja lo que debe en el mapa:', peor.realVa, peor.pintadoVa); }
/* La raya amarilla: donde está, es pleamar. Se mira la altura un rato antes y un rato después */
{ const t = Date.UTC(2026, 11, 24, 5), hora = (f, tope) => { for (let q = -tope; q <= tope; q += 5) { const x = f(t + q * MIN); if (x > f(t + (q - 5) * MIN) && x >= f(t + (q + 5) * MIN)) return true; } return false; };
  MAPA.alturasDibujo(M, t); let C = MAPA.crestas(M, false), n = 0, si = 0; for (let i = 0; i < C.length; i += 4) { const v = ASTRO.vecOf((C[i] + C[i + 2]) / 2, (C[i + 1] + C[i + 3]) / 2); n++; if (hora(u => MAREA.dibujo(v, u), 10)) si++; } if (n < 100 || si !== n) fail('en el dibujo, la raya amarilla no va por donde es pleamar:', si, 'de', n);
  MAPA.alturas(M, t); C = MAPA.crestas(M, true); n = si = 0; if (C.some((x, i) => i % 2 === 0 && Math.abs(x) > 66)) fail('la raya amarilla pasa de los 66 grados, donde ya no miden los satélites'); const FF = new Map(), fz = u => { if (!FF.has(u)) FF.set(u, MAREA.fases(u)); return FF.get(u); };
  for (let i = 0; i < C.length; i += 4) { const la = (C[i] + C[i + 2]) / 2, lo = (C[i + 1] + C[i + 3]) / 2, m = Math.floor(90 - la) * NX + ((Math.floor(lo + 180) % NX) + NX) % NX; if (!M.ok[m] || altoDe(m, 'M2') < .1) continue; n++; if (hora(u => suma(M.ondas.map(k => { const [a, b] = enCelda(m, k), f = fz(u)[k]; return f[1] * (a * Math.cos(f[0]) + b * Math.sin(f[0])); })), 45)) si++; } if (n < 100 || si < .95 * n) fail('en el mar de verdad, la raya amarilla no va por donde es pleamar:', si, 'de', n); }
/* Los puntos donde la Luna no mueve el mar, contra los del atlas entero, celda a celda de un octavo de grado (contados aparte, en Python):
   dónde están y hacia dónde gira la pleamar a su alrededor */
const QUIETOS = [[49.3, -40.2, -1], [27.6, -137.7, -1], [17.1, -64.5, -1], [1.7, 62.4, 1], [-1.4, -104.9, 1], [-8.8, 155.8, 1], [-15.6, -152.8, -1], [-29.3, -19.4, -1], [-32.9, 111.1, 1], [-41.1, -107.2, 1], [-47.8, -61.7, 1], [-60.3, -.4, 1]];
{ const l = MAPA.quietos(M); if (l.length !== QUIETOS.length || QUIETOS.some(q => !l.some(p => p[2] === q[2] && grados(p[0], p[1], q[0], q[1]) < .6))) fail('los puntos sin marea no son los del atlas entero:', j(l)); }
/* Las costas, que son las de «La misma Luna»: cada anillo, cerrado y dentro del mundo; y los puertos caen junto a una,
   menos los de cinco islas tan pequeñas que esas costas no las traen */
{ const C = MAPA.costas(LAND); if (C.length < 100 || C.some(r => r.length < 6 || r.some((x, i) => Math.abs(x) > (i % 2 ? 180.05 : 90.05)))) fail('las costas no se leen bien'); for (const { id } of PUERTOS) { const { lat, lon } = MEDIDOS[id] || ATLAS[id]; let d = 99; for (const r of C) for (let i = 0; i < r.length; i += 2) if (Math.abs(r[i] - lat) < 3) d = Math.min(d, grados(lat, lon, r[i], r[i + 1])); if (d > 2.5 && !['papeete', 'pascua', 'ponta-delgada', 'galapagos', 'tenerife'].includes(id)) fail(id, 'no está junto a ninguna costa:', d); } }
/* Los colores: más claro cuanto más alto o más bajo; por encima del nivel medio, azulado, y por debajo, anaranjado */
{ const luz = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; for (let v = .05; v <= 1; v += .05) { const a = MAPA.tono(v), b = MAPA.tono(-v); if (!(luz(a) > luz(MAPA.tono(v - .05)) && luz(b) > luz(MAPA.tono(.05 - v))) || v > .12 && !(a[2] > a[0] && b[0] > b[2])) { fail('los colores del mar no van de menos a más:', v); break; } } }

/* ---------- 4. los datos: lo que se elige y lo que enseña el recorrido ---------- */
const sinRepetir = l => new Set(l).size === l.length, IDS = PUERTOS.map(p => p.id), sitio = id => MEDIDOS[id] || ATLAS[id], CUANTOS = PUERTOS.length;
if (j(VISTAS) !== j(['caer', 'luna-y-sol', 'mar']) || j(MODOS) !== j({ caer: ['clavada', 'suelta', 'tierra'], mar: ['dibujo', 'real', 'acierto'] })) fail('las salas, o sus maneras de mirar, han cambiado: revisar esta comprobación');
for (const [que, l, z] of [['fichas', FICHAS, true], ['notas', NOTAS, true], ['paradas', RECORRIDO], ['puertos', PUERTOS]]) { if (!sinRepetir(l.map(x => x.id))) fail('hay', que, 'repetidas'); if (z) for (const x of l) if (!CERTEZAS.includes(x.z)) fail('la certeza de', x.id, 'no existe:', x.z); }
/* qué certeza tiene cada cosa, tecleada otra vez: una cuenta no se da por medida, ni un modelo por una cuenta */
const CERTEZA_DE = { caida: 'cal', dibujo: 'mod', puerto: 'med', atlas: 'mod', acierto: 'cal', navegar: 'convenio', centrifuga: 'cal', maestros: 'doc', galileo: 'doc', canal: 'cal', fundy: 'doc', una: 'cal', suelo: 'mod', kelvin: 'doc', satelites: 'mod', relojes: 'cal', fuera: 'convenio' };
for (const x of FICHAS.concat(NOTAS)) if (CERTEZA_DE[x.id] !== x.z) fail('la certeza de', x.id, 'ha cambiado: revisar esta comprobación:', x.z);
if (!same(IDS, Object.keys(MEDIDOS).concat(Object.keys(ATLAS))) || Object.keys(MEDIDOS).length + Object.keys(ATLAS).length !== CUANTOS) fail('los puertos de la lista no son los que tienen ondas');
/* cada puerto, en un huso que el navegador conoce y que va con su longitud; y su eje, con sitio para la suma de sus ondas */
const formato = {}, partes = (ms, tz) => Object.fromEntries((formato[tz] = formato[tz] || new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })).formatToParts(ms).map(q => [q.type, +q.value])), adelanto = (ms, tz) => { const q = partes(ms, tz); return Date.UTC(q.year, q.month - 1, q.day, q.hour, q.minute) - Math.floor(ms / MIN) * MIN; };
for (const { id, tz } of PUERTOS) { try { const v = adelanto(Date.UTC(2026, 11, 24), tz) / HORA - sitio(id).lon / 15; if (Math.abs(v - 24 * Math.round(v / 24)) > 2.6) fail('el huso de', id, 'no va con dónde está:', tz, v.toFixed(1)); } catch (e) { fail('el huso de', id, 'no existe:', tz); } if (suma(Object.values(ondas(id)).map(w => w[0])) > TOPES[TOPES.length - 1]) fail('la marea de', id, 'no cabe en ningún eje'); }
if (TOPES.some((t, i) => i && t <= TOPES[i - 1]) || TOPES[0] !== .5) fail('los topes de los ejes no van de menos a más, o el primero no es medio metro: una marea de nada tiene que verse como lo que es');
/* y la hora de cada sitio, tecleada otra vez: cuánto va por delante de la universal en enero y en julio de 2025. El huso que va con su
   longitud no basta: Galápagos y Lima caerían bien con el del otro */
const RELOJ = { '1 2': 'santander bilbao gijon coruna vigo huelva cadiz tarifa algeciras malaga alicante valencia barcelona palma ceuta brest saint-malo marsella napoles venecia ijmuiden cuxhaven bergen estocolmo', '0 1': 'arrecife las-palmas tenerife cascais newlyn avonmouth southampton dover liverpool leith dublin', '-1 0': 'ponta-delgada', '0 0': 'reikiavik dakar',
  '-5 -4': 'tasiujaq boston nueva-york miami', '-4 -3': 'spencers-island saint-john', '-8 -7': 'vancouver los-angeles san-francisco seattle san-felipe', '-6 -5': 'pensacola', '-10 -10': 'honolulu papeete', '-7 -7': 'mazatlan', '-6 -6': 'acapulco veracruz progreso puerto-limon galapagos', '-5 -5': 'balboa colon cartagena buenaventura la-libertad callao', '-4 -4': 'san-juan puerto-plata la-guaira',
  '-3 -4': 'antofagasta valparaiso puerto-montt', '-5 -6': 'pascua', '-3 -3': 'ushuaia puerto-madryn mar-del-plata buenos-aires rio fortaleza', '2 3': 'alejandria', '2 2': 'ciudad-del-cabo durban', '3 3': 'zanzibar', '4 4': 'mascate', '5 5': 'karachi', '5.5 5.5': 'colombo', '8 8': 'singapur manila hong-kong fremantle broome', '7 7': 'yakarta hon-dau', '9 9': 'tokio',
  '10.5 9.5': 'port-adelaide', '11 10': 'melbourne sidney', '10 10': 'cairns karumba', '9.5 9.5': 'darwin', '13 12': 'auckland wellington' };
if (!same(IDS, Object.values(RELOJ).join(' ').split(' '))) fail('en la lista de los relojes sobra o falta algún puerto');
for (const k in RELOJ) for (const id of RELOJ[k].split(' ')) { const p = PUERTOS.find(q => q.id === id); try { const v = p && [0, 6].map(m => adelanto(Date.UTC(2025, m, 15, 12), p.tz) / HORA).join(' '); if (v !== k) fail('la hora de', id, 'no es la de su sitio:', v, 'en vez de', k); } catch (e) {} }
for (const id in MEDIDOS) { const q = MEDIDOS[id]; if (!(q.de in QUIEN) || !(q.a[0] >= 1840 && q.a[1] >= q.a[0] && q.a[1] <= 2025) || !(Math.abs(q.lat) < 66.6) || !(Math.abs(q.lon) <= 180)) fail('la ficha de', id, 'no vale:', j([q.de, q.a, q.lat, q.lon])); }
for (const k in QUIEN) if (!Object.values(MEDIDOS).some(q => q.de === k)) fail('sobra', k, 'entre quienes midieron');
for (const f of ['mareas-mar.js', 'mareas-puertos.js']) { const t = read(f); if (!/con licencia CC BY 4\.0/.test(t) || !/Cambios respecto al original/.test(t) || !/https:\/\/doi\.org\/10\.17882\/(79489|109129)/.test(t)) fail(f, 'debe decir de quién son los datos, con qué licencia y qué se ha cambiado'); }
/* hasta dónde llega la Luna entre 2000 y 2050: el mando va de lo más cerca a lo más lejos, a los cien km más cercanos */
{ let a = [1e9, 0], b = [0, 0]; for (let t = Date.UTC(ANOS[0], 0, 1); t < Date.UTC(ANOS[1] + 1, 0, 1); t += DIA / 2) { const d = ASTRO.frame(t).moon.dist; if (d < a[0]) a = [d, t]; if (d > b[0]) b = [d, t]; } for (let t = -DIA / 2; t <= DIA / 2; t += 10 * MIN) { a[0] = Math.min(a[0], ASTRO.frame(a[1] + t).moon.dist); b[0] = Math.max(b[0], ASTRO.frame(b[1] + t).moon.dist); }
  if (100 * Math.round(a[0] / 100) !== LEJOS.min || 100 * Math.round(b[0] / 100) !== LEJOS.max || LEJOS.media !== DL) fail('la Luna no llega a donde dice su mando:', a[0], b[0]); }
const enPaso = (x, { min = 0, max, paso }) => x >= min && x <= max && (x - min) % paso === 0, vale = t => { const x = Date.parse(t + 'Z'); return /^\d{4}-\d\d-\d\dT\d\d:\d0$/.test(t) && x >= Date.UTC(ANOS[0], 0, 2) && x <= Date.UTC(ANOS[1], 11, 30); };
if (!IDS.includes(INICIAL.p) || !enPaso(INICIAL.h, CAIDA) || !enPaso(INICIAL.d, LEJOS) || !MODOS.caer.includes(INICIAL.caer) || !MODOS.mar.includes(INICIAL.mar) || INICIAL.caer !== 'clavada') fail('lo de entrada no vale');
const CAMPOS = { caer: ['v', 'h', 'anda'], 'luna-y-sol': ['t', 'p'], mar: ['v', 't', 'p', 'anda'] };
for (const p of RECORRIDO) {
  if (!VISTAS.includes(p.vista) || Object.keys(p).some(k => !['id', 'vista', ...CAMPOS[p.vista]].includes(k))) { fail('la parada', p.id, 'pide algo que su sala no tiene'); continue; }
  if (p.vista !== 'luna-y-sol' && !MODOS[p.vista].includes(p.v) || p.vista !== 'caer' && (!IDS.includes(p.p) || !vale(p.t || '')) || 'h' in p && !enPaso(p.h, CAIDA)) fail('la parada', p.id, 'pone algo que no vale');
}
if (RECORRIDO.map(p => VISTAS.indexOf(p.vista)).some((v, i, l) => i && v < l[i - 1]) || RECORRIDO[0].id !== 'clavada') fail('el recorrido no va de sala en sala, o no empieza por la Tierra clavada');
/* cada parada enseña lo que cuenta su texto: su manera de mirar, su puerto y, en el reloj de ese puerto, su día y su hora */
const ENSENA = { clavada: 'clavada', suelta: 'suelta', tierra: 'tierra', vivas: 'cadiz 24-12-2026 2:30', muertas: 'cadiz 17-12-2026 7:00', empate: 'port-adelaide 15-5-2027 12:00', dibujo: 'dibujo cadiz 24-12-2026 2:00', real: 'real cadiz 24-12-2026 2:00', acierto: 'acierto cadiz 24-12-2026 6:00', panama: 'real colon 24-12-2026 15:00', compas: 'real alicante 24-12-2026 13:00' };
if (!same(RECORRIDO.map(p => p.id), Object.keys(ENSENA))) fail('las paradas no son las que esta comprobación tiene tecleadas');
for (const p of RECORRIDO) { let v = [p.v, p.p].filter(Boolean).join(' '); if (p.t && IDS.includes(p.p)) { const q = partes(Date.parse(p.t + 'Z'), PUERTOS.find(x => x.id === p.p).tz); v += ` ${q.day}-${q.month}-${q.year} ${q.hour}:${String(q.minute).padStart(2, '0')}`; } if ('h' in p) v += ' ' + p.h; if (v !== ENSENA[p.id]) fail('la parada', p.id, 'ya no enseña lo que cuenta su texto:', v); }
/* y no acaba en que la Luna no pinta nada: la última parada dice que el ritmo es suyo */
if (RECORRIDO[RECORRIDO.length - 1].id !== 'compas') fail('el recorrido no acaba en el ritmo que pone la Luna');

/* ---------- 5. lo que dicen los textos, vuelto a calcular ---------- */
/* La marea de un día: de medianoche a medianoche en el puerto, lo más que hay entre una pleamar y la bajamar vecina, mirando la curva
   minuto a minuto */
const medianoche = (y, m, d, tz) => { const l = Date.UTC(y, m - 1, d); let u = l; for (let i = 0; i < 3; i++) u = l - adelanto(u, tz); return u; }, husoDe = id => PUERTOS.find(p => p.id === id).tz;
const delDia = (id, y, m, d) => { const tz = husoDe(id), a = medianoche(y, m, d, tz), b = medianoche(y, m, d + 1, tz), E = vueltas(curva(id), a - 2 * DIA, b + 2 * DIA); let r = 0; for (let i = 1; i < E.length; i++) if (E[i][0] > a && E[i - 1][0] < b) r = Math.max(r, Math.abs(E[i][1] - E[i - 1][1])); return r; }, cm = x => Math.round(100 * x);
/* las mareas de un año, de pleamar a bajamar: la mayor de cada día del año */
const delAno = (id, f = x => x) => { const E = MAREA.extremos(curva(id), Date.UTC(2026, 11, 1), Date.UTC(2027, 11, 1)); return E.slice(1).map((e, i) => [Math.floor(e[0] / DIA), Math.abs(e[1] - E[i][1])]).filter(e => f(e[1])); };
const N24 = id => delDia(id, 2026, 12, 24), CADIZ = N24('cadiz'), CADIZ17 = delDia('cadiz', 2026, 12, 17), ADELAIDA = [7, 15].map(d => delDia('port-adelaide', 2027, 5, d)), COLON = N24('colon'), BALBOA = N24('balboa'), TASIUJAQ = N24('tasiujaq'), KM_PANAMA = grados(sitio('balboa').lat, sitio('balboa').lon, sitio('colon').lat, sitio('colon').lon) * RAD * RT;
/* el dibujo en las paradas de las mareas vivas y de las muertas: con el ángulo de verdad entre la Luna y el Sol, y con la cuenta de la página */
const dibujoEn = id => { const t = Date.parse(RECORRIDO.find(p => p.id === id).t + 'Z'), F = ASTRO.frame(t), e = Math.acos(F.moon.vec.reduce((s, x, i) => s + x * F.sun.vec[i], 0)) / RAD, g = (F.sub.moon[1] - F.sub.sun[1]), a = MAREA.recorrido(F.moon.dist, F.sun.dist, e), b = MAREA.recorrido(F.moon.dist, F.sun.dist, g); if (cm(a) !== cm(b)) fail('en la parada', id, 'el dibujo cambia según cómo se mida el ángulo:', a, b); return { cm: cm(b), e: ((F.elong % 360) + 360) % 360, dia: t }; }, VIVAS = dibujoEn('vivas'), MUERTAS = dibujoEn('muertas');
if (Math.abs(VIVAS.e - 180) > 1 || Math.abs(MUERTAS.e - 90) > 1.5) fail('en las paradas de las mareas vivas y las muertas la Luna no está llena, o en su cuarto:', VIVAS.e, MUERTAS.e); if (Math.round((VIVAS.dia - MUERTAS.dia) / DIA) !== 7) fail('de las muertas a las vivas ya no va una semana');
/* los días de en medio, el Sol ayuda o estorba según se compare con la Luna sola: la víspera de la luna llena, ayuda casi del todo, y la
   del cuarto, estorba. La página lo decide con los centímetros que enseña */
{ const con = iso => { const F = ASTRO.frame(Date.parse(iso)), g = F.sub.moon[1] - F.sub.sun[1], l = MAREA.sube('luna', F.moon.dist), s = MAREA.sube('sol', F.sun.dist); let a = 9, b = -9; for (let t = 0; t < 360; t += .05) { const z = 1.5 * (l * Math.cos(t * RAD) ** 2 + s * Math.cos((t - g) * RAD) ** 2); a = Math.min(a, z); b = Math.max(b, z); } return [cm(b - a), cm(1.5 * l)]; };
  const dias = { '2026-12-16T11:00Z': -1, '2026-12-19T11:00Z': -1, '2026-12-23T11:00Z': 1, '2026-12-25T11:00Z': 1 }; for (const [t, si] of Object.entries(dias)) { const [a, l] = con(t); if (Math.sign(a - l) !== si) fail('el', t, 'el Sol ya no hace lo que se espera: con él,', a, 'cm, y sin él,', l); } }
if (!/que = \['nueva', 'llena'\]\.includes\(k\) \? 'juntos' : k\.startsWith\('cuarto'\) \? 'cruzados' : \['resta', 'igual', 'suma'\]\[1 \+ Math\.sign\(round\(100 \* a\) - round\(100 \* l\)\)\];/.test(read('mareas-app.js')) || !read('mareas-app.js').includes("l = 1.5 * MAREA.sube('luna', c.A.dl);") || !read('mareas-app.js').includes('T.f.lecDibujo(T.fases[k], que, enCm(a), enCm(l))')) fail('mareas-app.js no compara la marea del dibujo con la que haría la Luna sola para decir si el Sol ayuda o estorba');
const VECES_SOL = GM.sol / UA ** 2 / (GM.luna / DL ** 2), PARTE_SOL = MAREA.sube('sol', UA) / MAREA.sube('luna', DL), MEDIO = 1.5 * MAREA.sube('luna', DL), UNA_DE = [-1, 1].map(x => GM.tierra / RT ** 2 / Math.abs(GM.luna / (DL + x * RT) ** 2 - GM.luna / DL ** 2)), VUELVE = 360 / GRADOS.M2, HM = [Math.floor(VUELVE), Math.round(VUELVE % 1 * 60)], CORRE = 6378137 * 14.4920521 * RAD / 3600, G0 = GM.tierra / RT ** 2 * 1000, HONDO = 3682, OLA = Math.sqrt(G0 * HONDO), HARIA = CORRE ** 2 / G0;
const formaEn = m => (altoDe(m, 'K1') + altoDe(m, 'O1')) / (altoDe(m, 'M2') + altoDe(m, 'S2')), forma = id => MAREA.forma(ondas(id)), UNA_AL_DIA = area(MAR_REAL, m => formaEn(m) > 3), DE_LA_LUNA = area(MAR_REAL, m => formaEn(m) < 1.5), MAX_ONDAS = mayor(IDS.map(id => Object.keys(ondas(id)).length)), CIEN = 100;
const creer = (que, si, ...v) => { if (!si) fail('ya no es verdad que', que + ':', ...v); };
creer('la marea del Sol no llega a la mitad de la de la Luna', PARTE_SOL < .5, PARTE_SOL); creer('el estirón de la Luna es una parte de cada 9 millones, delante y detrás', UNA_DE.every(x => cifras(x, 1) === 9e6), UNA_DE); creer('en el dibujo la Luna mueve el mar medio metro', Math.abs(MEDIO - .5) < .05, MEDIO); creer('en Cádiz las muertas son la mitad que las vivas', Math.abs(CADIZ17 / CADIZ - .5) < .05, CADIZ17 / CADIZ);
creer('en Balboa la marea es diez veces la de Colón', Math.abs(BALBOA / COLON - 10) < .5 && delAno('balboa').length > 600, BALBOA / COLON); creer('en Tasiujaq pasa de 13 m ese día', TASIUJAQ > 13 && TASIUJAQ < 14, TASIUJAQ);
creer('el mar no puede seguir a la Luna, y harían falta más de 20 km de agua', OLA < CORRE && HARIA > 20000 && HARIA < 21000, OLA, CORRE, HARIA); creer('casi todas las costas tienen dos mareas al día', IDS.filter(id => forma(id) < 1.5).length >= .85 * CUANTOS && DE_LA_LUNA > .85, IDS.filter(id => forma(id) < 1.5).length, DE_LA_LUNA);
creer('la pleamar llega con la Luna donde tocaría por azar', Math.abs(VERDE - AL_AZAR) < .005, VERDE, AL_AZAR); creer('en el golfo de México, el de Tonkín y el mar de Java hay una al día', [[25, -92], [19.5, 107], [-5.5, 111.5]].every(([a, b]) => formaEn(cerca(a, b)[1]) > 3), [[25, -92], [19.5, 107], [-5.5, 111.5]].map(([a, b]) => formaEn(cerca(a, b)[1])));
/* las mayores, un día o dos después de la luna llena o la nueva: lo que tardan en ponerse de acuerdo la onda de la Luna y la del Sol */
const EDAD = IDS.filter(id => forma(id) < 1.5 && ondas(id).S2).map(id => vuelta(ondas(id).S2[1] - ondas(id).M2[1]) / (GRADOS.S2 - GRADOS.M2) / 24).sort((a, b) => a - b); creer('las mayores suelen llegar un día o dos después de la luna llena o de la nueva', EDAD[EDAD.length >> 1] > 1 && EDAD[EDAD.length >> 1] < 2 && EDAD.filter(x => x > 0 && x < 3).length > .85 * EDAD.length, EDAD[EDAD.length >> 1], EDAD.filter(x => x > 0 && x < 3).length, EDAD.length);
/* lo que se cuenta de cada puerto en su ficha */
const VA = id => MAREA.retraso(ondas(id), sitio(id).lon), alto = (id, k) => (ondas(id)[k] || [0])[0], MEDITERRANEO = ['malaga', 'alicante', 'valencia', 'barcelona', 'palma', 'marsella', 'napoles', 'alejandria'], grandes = id => suma(['M2', 'S2', 'K1', 'O1'].map(k => alto(id, k)));
creer('en Las Palmas la pleamar llega casi a la vez que la Luna, y que hay pocos así', Math.abs(VA('las-palmas')) < .25 && IDS.filter(id => Math.abs(VA(id)) < .25).length < 10 && Math.abs(alto('las-palmas', 'M2') * 2 / MEDIO - 1) > .3, VA('las-palmas'), IDS.filter(id => Math.abs(VA(id)) < .25));
creer('en Venecia se nota más que en el resto del Mediterráneo', MEDITERRANEO.every(id => grandes(id) < grandes('venecia')), MEDITERRANEO.map(grandes), grandes('venecia')); creer('la mayor del año en Estocolmo es de unos 3 cm', Math.round(100 * mayor(delAno('estocolmo').map(e => e[1]))) === 3, mayor(delAno('estocolmo').map(e => e[1])));
{ const d = new Set(delAno('avonmouth', x => x > 13).map(e => e[0])).size; creer('en Avonmouth pasa de 13 m algunos días del año', d > 5 && d < 60, d); } creer('en Tasiujaq está la marea más alta de la lista', (() => { const T = mayor(delAno('tasiujaq').map(e => e[1])); return IDS.every(id => id === 'tasiujaq' || 2.4 * suma(Object.values(ondas(id)).map(w => w[0])) < T || mayor(delAno(id).map(e => e[1])) < T); })());
creer('en Pensacola y en Hon Dau hay una al día, y en Pensacola es pequeña', forma('pensacola') > 3 && forma('hon-dau') > 3 && mayor(delAno('pensacola').map(e => e[1])) < 1, forma('pensacola'), forma('hon-dau')); creer('en Port Adelaide el Sol mueve el mar tanto como la Luna', Math.abs(alto('port-adelaide', 'S2') / alto('port-adelaide', 'M2') - 1) < .03);
creer('en Papeete el Sol mueve el mar tanto como la Luna', Math.abs(alto('papeete', 'S2') / alto('papeete', 'M2') - 1) < .1); { const E = MAREA.extremos(curva('papeete'), Date.UTC(2026, 11, 1), Date.UTC(2027, 11, 1)).filter(e => e[2] > 0), si = E.filter(e => { const h = (e[0] / HORA + sitio('papeete').lon / 15) % 12; return Math.min(h, 12 - h) < 3; }).length / E.length; creer('en Papeete la pleamar cae casi siempre cerca del mediodía o de la medianoche', si > .9, si); }
/* lo del suelo: el número de Love de la Tierra (h, .6078, de la norma del IERS) por lo que subiría el mar del dibujo; y un hectopascal, un
   centímetro: lo que pesa esa agua */
const SUELO = [.6078 * MEDIO, .6078 * 1.5 * (MAREA.sube('luna', DL) + MAREA.sube('sol', UA))]; creer('el suelo sube unos 30 cm con la Luna y cerca de medio metro con el Sol', Math.round(10 * SUELO[0]) === 3 && Math.abs(SUELO[1] - .5) < .05, SUELO); creer('un hectopascal es cerca de 1 cm', Math.round(100 * 100 / (1025 * G0)) === 1);
/* Armario, Oliva y Jiménez-Tenorio (2022): de 111 estudiantes, 23,4 % ningún bulto, 71,2 % uno y 5,4 % los dos */
const ARMARIO = [23.4, 71.2, 5.4]; if (!igual(suma(ARMARIO), 100, .11)) fail('lo que dibujaron los estudiantes no suma cien');

/* ---------- 6. plantilla y lógica ---------- */
const tpl = read('mareas-template.html'), app = read('mareas-app.js'), css = read('mareas-styles.css'), build = read('mareas-build.js'), codigo = app.replace(/\/\*[\s\S]*?\*\//g, '');
const MARCAS = ['BASE', 'TEXTOS', 'MAT', 'DATA', 'APP'];
for (const m of MARCAS.concat('CSS', 'NOTAS', 'CABECERA', 'IDIOMA')) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">') || tpl.split('{{ERRORES}}').length !== 3) fail('la plantilla debe declarar el idioma y llevar el aviso de errores en sus dos ventanas');
if (MARCAS.some((m, i) => i && tpl.indexOf('{{' + m + '}}') < tpl.indexOf('{{' + MARCAS[i - 1] + '}}'))) fail('la plantilla debe cargar en este orden:', MARCAS.join(', '));
for (const v of VISTAS) if (!tpl.includes('id="t-' + v + '"')) fail('la plantilla debe tener la pestaña de la sala', v);
if (!/MAT: \['\.\.\/luna\/luna-astro\.js', '\.\.\/luna\/luna-mapa\.js', 'mareas-mat\.js', 'mareas-mapa\.js'\],/.test(build) || !/DATA: \['mareas-mar\.js', 'mareas-puertos\.js', 'mareas-data\.js'\],/.test(build) || !/vecinas: \['luna', 'ondas', 'mapa'\]/.test(build)) fail('mareas-build.js debe tomar la astronomía y las costas de «La misma Luna», poner el atlas, los puertos y los datos, y declarar a sus tres vecinas');
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que pide la lógica: los que nombra y los que salen de una clave calculada, que van aquí uno a uno */
const CALCULADAS = {
  'T.ui[k]': ['cv.navega', 'cv.atlas'], "T.ui[k + '.c']": ['cv.navega.c', 'cv.atlas.c'], "T.ui[q.atlas ? 'lec.atlas' : 'lec.navega']": ['lec.atlas', 'lec.navega'], "T.ui[S.juega ? 'para' : 'anda.' + S.vista]": ['para', ...VISTAS.map(v => 'anda.' + v)], "T.ui['escena.' + S.vista]": VISTAS.map(v => 'escena.' + v),
  "T.ui[k + (S.vista === 'mar' ? '.dia' : '.mes')]": ['antes.dia', 'antes.mes', 'luego.dia', 'luego.mes'], "T.ui['fi.' + k]": ['tipo', 'retraso', 'mayor', 'anos', 'lejos', 'luna', 'sol', 'distancia', 'mar', 'azar', 'tropico'].map(k => 'fi.' + k),
}, FRASES = { 'T.f[f]': ['cvDeLuna', 'cvDeSol', 'cvDeAmbos'] };
const pide = [...codigo.matchAll(/T\.ui\[(?:'([^']+)'|(?:[^\[\]]|\[[^\]]*\])+?)\]/g)].map(m => [m[0], /^T\.ui\['[^']+'\]$/.test(m[0]) ? m[1] : null]);
for (const x of new Set(pide.filter(q => q[1] === null).map(q => q[0]))) if (!(x in CALCULADAS)) fail('mareas-app.js pide un texto con una clave calculada que esta comprobación no sigue:', x);
for (const x of Object.keys(CALCULADAS)) if (!pide.some(q => q[0] === x)) fail('mareas-app.js ya no pide textos con', x);
for (const [que, l] of [['fi.', CALCULADAS["T.ui['fi.' + k]"]], ['', FRASES['T.f[f]']], ['', ['cv.navega', 'cv.atlas', 'antes', 'luego']]]) for (const k of l) if (!codigo.includes("'" + k.slice(que.length) + "'")) fail('mareas-app.js no enseña', k);
if (/=\s*T\.(ui|f)\s*[,;]/.test(codigo) || [...codigo.matchAll(/T\.f\[[^\]]*\]/g)].some(m => !(m[0] in FRASES))) fail('mareas-app.js pide textos de una manera que esta comprobación no sigue');
const uiApp = [...new Set(pide.map(q => q[1]).filter(Boolean).concat(...Object.values(CALCULADAS)))], fApp = [...new Set([...codigo.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]).concat(...Object.values(FRASES)))];
for (const nombre of ['mareas-app.js', 'mareas-mat.js', 'mareas-mapa.js', 'mareas-data.js', 'mareas-mar.js']) if (/[áéíóúñ¿¡]/i.test(read(nombre).replace(/\/\*[\s\S]*?\*\//g, ''))) fail(nombre, 'parece llevar texto en español fuera de los comentarios (va en mareas-textos.<idioma>.js)');
/* y sin tildes: ninguna cadena de la lógica empieza como una frase ni lleva dos palabras seguidas, salvo los nombres de las teclas y las letras */
for (const [, a, b] of codigo.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)) { const s = (a === undefined ? b.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, '§').replace(/<[^<>]*>/g, ' ') : a.replace(/<[^<>]*>/g, ' ')).trim(); if (a !== undefined && /^(use strict|"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif|Escape|Enter|Arrow(Left|Right)|Page(Down|Up)?)$/.test(s)) continue; if (/^\p{Lu}\p{Ll}{2,}/u.test(s) || a !== undefined && /\p{L}{2,} \p{L}{2,}/u.test(s)) fail('mareas-app.js parece llevar texto (va en mareas-textos.<idioma>.js):', s.slice(0, 60)); }
/* fuera de los marcadores, de los scripts y de los estilos, la plantilla no lleva más letras que los nombres de las teclas
   (<kbd>) y los números de las salas; y los rótulos que no se ven (aria-label, title…) son marcadores */
{ const limpio = tpl.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<kbd>[^<]*<\/kbd>/g, '');
  for (const m of limpio.replace(/\{\{[^{}]*\}\}/g, '').matchAll(/>([^<]*)</g)) if (/\p{L}/u.test(m[1])) fail('la plantilla lleva texto fuera de los marcadores:', m[1].trim());
  for (const m of limpio.matchAll(/\s(aria-label|title|alt|placeholder)="([^"]*)"/g)) if (/\p{L}/u.test(m[2].replace(/\{\{[^{}]*\}\}/g, ''))) fail('la plantilla lleva un rótulo sin marcador:', m[0].trim()); }
/* cualquier selector por id que escriba la lógica tiene que existir en la plantilla (los colores, que también empiezan por
   «#», no cuentan; «t-» y «v-» se completan con la sala) */
{ const color = /^([0-9a-f]{3}|[0-9a-f]{6})$/, ids = [...new Set([...app.matchAll(/['"`]#([a-z][\w-]*)(?=['"`\s>.,:\[])/g)].map(m => m[1]))].filter(id => !color.test(id));
  if (ids.length < 35) fail('la comprobación ya no encuentra los ids que busca mareas-app.js:', ids.length);
  for (const id of ids) if (!/-$/.test(id) && !tpl.includes('id="' + id + '"')) fail('mareas-app.js busca #' + id + ' y la plantilla no lo tiene'); }
/* la memoria, siempre dentro de try/catch; y lo que trae un enlace se busca en catálogos sin prototipo («p=constructor» no es un
   puerto) y sus números, entre sus límites */
{ const usos = (codigo.match(/localStorage\./g) || []).length, guardados = (codigo.match(/try\s*\{[^{}]*localStorage\./g) || []).length;
  if (usos < 2 || usos !== guardados) fail('mareas-app.js debe usar localStorage dentro de try/catch, para leer y para guardar:', usos, guardados);
  if (!/const porId = l => \{ const o = Object\.create\(null\);/.test(app) || !/const PUERTO = porId\(PUERTOS\), FICHA = porId\(FICHAS\);/.test(app)) fail('mareas-app.js debe buscar lo que trae un enlace en catálogos sin prototipo');
  if (!/\nfunction leer\(str\) \{[\s\S]*?if \(!VISTAS\.includes\(v\)\) return null;[\s\S]*?const o = Object\.create\(null\);[\s\S]*?\n\}\n/.test(app)) fail('mareas-app.js debe leer el enlace en un objeto sin prototipo');
  for (const trozo of ['o.p in PUERTO ? o.p : INICIAL.p', "o.vista === 'caer' && MODOS.caer.includes(o.v) ? o.v : INICIAL.caer", "o.vista === 'mar' && MODOS.mar.includes(o.v) ? o.v : INICIAL.mar", 'num(o.h, 0, CAIDA.max, CAIDA.paso, INICIAL.h)', 'num(o.d, LEJOS.min, LEJOS.max, LEJOS.paso, INICIAL.d)', "/^\\d{1,6}$/.test(s || '') && +s >= a && +s <= b ?", '!(t >= T0 && t <= T1)']) if (!codigo.includes(trozo)) fail('mareas-app.js ya no valida lo que trae el enlace, o lo hace de otra manera: revisar esta comprobación:', trozo); }
/* y una manera de mirar abre su sala con ella puesta; lo que no es ni una cosa ni otra no abre nada */
{ const f = (/\nfunction leer\(str\) \{[\s\S]*?\n\}\n/.exec(app) || [''])[0], leer = vm.runInNewContext(`(() => { const VISTAS = ${j(VISTAS)}, MODOS = ${j(MODOS)}; ${f} return s => { const o = leer(s); return o && Object.assign({}, o); }; })()`);
  for (const [s, o] of [['caer', { vista: 'caer' }], ['caer&v=tierra&h=60', { vista: 'caer', v: 'tierra', h: '60' }], ['suelta', { vista: 'caer', v: 'suelta' }], ['dibujo&p=brest', { vista: 'mar', p: 'brest', v: 'dibujo' }], ['acierto&v=real', { vista: 'mar', v: 'acierto' }], ['', null], ['xyz', null], ['caer2', null], ['constructor', null], ['__proto__', null], ['&v=suelta', null]])
    if (j(leer(s)) !== j(o)) fail('mareas-app.js: el enlace', j(s), 'se lee', j(leer(s)), 'y debería ser', j(o));
  for (const m of [...MODOS.caer, ...MODOS.mar]) if ((leer(m) || {}).v !== m || VISTAS.includes(m)) fail('mareas-app.js: la manera de mirar', m, 'no abre su sala');
  if (!/ partes: 'modos',/.test(build)) fail('mareas-build.js debe dar el nombre de cada manera de mirar, para que también la abra'); }
/* con algo en marcha, el enlace pasa a ser el de la escena nueva en cuanto cambia, sin esperar a que pare; la hora que corre no cuenta */
{ const trozo = (/\nconst escena = [^\n]*\nconst toca = [^\n]*\n/.exec(app) || [''])[0];
  if (!trozo || !/\n  if \(toca\(t\)\) guardar\(\);\n/.test(app)) fail('mareas-app.js: no encuentro «escena» y «toca», que deciden cuándo se escribe el enlace');
  else { const toca = vm.runInNewContext(`(() => { let s = ''; const S = {}, estado = () => s; ${trozo} return (hash, e, juega, guardar = 5) => { S.hash = hash; s = e; S.juega = juega; S.guardar = guardar; return toca(9); }; })()`);
    for (const [que, r, ...x] of [['parado, se guarda', true, 'mar', 'mar&t=2026-12-24T05:00', false], ['en marcha no se guarda cada instante', false, 'mar&t=2026-12-24T05:00', 'mar&t=2026-12-24T09:30', true], ['en marcha se guarda la escena nueva', true, 'mar&t=2026-12-24T05:00', 'mar&p=brest&t=2026-12-24T05:00', true],
      ['ni la caída cuenta', false, 'caer&v=suelta&h=10', 'caer&v=suelta&h=80', true], ['sin enlace todavía, se escribe', true, null, 'caer&v=suelta&h=10', true], ['sin nada que guardar, no', false, 'mar', 'caer', true, 0]]) if (toca(...x) !== r) fail('mareas-app.js: el enlace no se escribe cuando debe (' + que + ')'); } }
/* Lo que la página hace por su cuenta no escribe el enlace: al arrancar despliega el atlas y vuelve a medir, y la hora de ahora mismo
   corre. Con ello, una primera visita acababa en «#caer» sin que nadie tocara nada, medio segundo después de abrirse. Y lo que
   estuviera esperando para guardarse, de un cambio de quien visita, sigue esperando igual */
{ const linea = (/\nconst sinGuardar = [^\n]*\n/.exec(app) || [''])[0];
  if (!linea) fail('mareas-app.js: no encuentro «sinGuardar», con que la página hace lo suyo sin escribir el enlace');
  else { const prueba = vm.runInNewContext(`(() => { const S = {}; ${linea} return (antes, pone) => { S.guardar = antes; let dentro; sinGuardar(() => { dentro = S.guardar; S.guardar = pone; }); return [dentro, S.guardar]; }; })()`);
    for (const [antes, pone] of [[0, 1234], [777, 1234], [777, 0]]) { const [dentro, despues] = prueba(antes, pone); if (dentro !== antes || despues !== antes) fail('mareas-app.js: «sinGuardar» debe dejar como estaba lo que esperaba para guardarse:', antes, pone, despues); } }
  if (!/\n  if \(S\.vivo && !S\.juega && t > minuto\) \{ minuto = t \+ 5000; const n = ahora\(\); if \(n !== S\.t\) \{ S\.t = n; sinGuardar\(recalc\); \} \}/.test(codigo)) fail('mareas-app.js: la hora de ahora mismo, al correr, no debe escribir el enlace: su «recalc» va dentro de «sinGuardar»');
  /* al arrancar, después de «S.listo = true» nada vuelve a medir ni a calcular si no es dentro de «sinGuardar» */
  const arranque = (/\n  if \(pide\) corregirHash\(pide\); S\.listo = true;\n([\s\S]*?)\n\}\)\(\);\n/.exec(codigo) || [])[1];
  if (arranque == null) fail('mareas-app.js: no encuentro el final del arranque, tras «S.listo = true»');
  else { if (!/sinGuardar\(\(\) => \{ desplegar\(\); [^\n]*rehacer\(\); \}\)/.test(arranque)) fail('mareas-app.js: al arrancar, desplegar el atlas y volver a medir van dentro de «sinGuardar»: si no, escriben el enlace');
    const fuera = arranque.replace(/sinGuardar\(\(\) => \{[^\n]*?\}\)/g, ''); if (/\b(rehacer|recalc|setVista|guardarLuego|guardar)\(/.test(fuera)) fail('mareas-app.js: tras «S.listo = true», el arranque hace algo que escribe el enlace sin que nadie toque nada:', fuera.trim().slice(0, 160)); } }
/* El toque en el visor. En una pantalla táctil el navegador manda detrás un «mousedown» y un «click» al mismo punto, y ahí puede haber ya
   otra cosa: el visor los anula en el «touchend» y, por si llegan, el click que no cae en él se descarta. Y el visor, que ocupa toda
   la ventana, no escucha el «click»: con ese listener el navegador deja de corregir el toque que cae junto a un botón. */
{ const fin = (/\nfunction finArr\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '', quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/if \(e\.pointerType !== 'touch'\) return;[\s\S]*atendido = performance\.now\(\);\s*$/.test(fin) || !/\nstage\.addEventListener\('pointerup', finArr\); stage\.addEventListener\('pointercancel', finArr\);/.test(app)) fail('mareas-app.js: el visor debe acabar el toque en «pointerup» y en «pointercancel» y, si es un dedo, apuntar la hora en «atendido»');
  if (/(cv|stage|\$\('#stage'\)|\$\('#scene'\))\.addEventListener\('click'/.test(app)) fail('mareas-app.js: el visor no debe escuchar «click»');
  /* un peso de letra que solo usa el dibujo llega cuando ya está pintado: sin esto, algún rótulo se queda con la letra del sistema */
  if (!/document\.fonts\.ready\.then\(\(\) => \{ measure\(\); \}\)/.test(app) || !/document\.fonts\.addEventListener\('loadingdone', \(\) => \{ measure\(\); \}\)/.test(app) || !/clave = \[[^\]]*\bletras\]/.test(app) || !/\bletras\+\+;/.test(app)) fail('mareas-app.js debe volver a pintar cuando llega una tipografía, también lo que guarda ya dibujado');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(atendido && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app) || !/\naddEventListener\('pointerdown', \(\) => \{\s*atendido = 0;\s*\}, true\)/.test(app)) fail('mareas-app.js: falta anular lo que el navegador manda detrás de un toque ya atendido, o ponerlo a cero con cada toque nuevo');
  /* el rótulo del puerto que señala el ratón se quita pintando: si solo se borra, se queda puesto cuando el ratón ya se ha ido */
  if (!/\nfunction sinRaton\(\) \{ if \(S\.raton\) \{ S\.raton = null; S\.dirty = true; \} \}\n/.test(app) || (codigo.match(/S\.raton = null/g) || []).length !== 2 || !/setPointerCapture\(e\.pointerId\); quitarPista\(\); sinRaton\(\);/.test(app) || !/\nstage\.addEventListener\('pointerleave', sinRaton\);/.test(app)) fail('mareas-app.js: lo que señala el ratón se quita con sinRaton(), que vuelve a pintar');
  if (!/if \(arr\.va && !p\) llevar\(e\)/.test(app) || !/if \(a\.va\) \{ if \(a\.z\.q !== 'puerto'\) soltarla\(a\); \}\n\s*else if \(e\.type === 'pointerup'\)/.test(app)) fail('mareas-app.js: arrastrar por el mapa no debe elegir un puerto');
  if (!/atendido = 0;/.test(quita) || !/e\.target !== stage/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('mareas-app.js: falta el «click» en captura que descarta el que llega tras un toque atendido y no cae en el visor'); }
/* los pasos de aprieto y sus mínimos: cada clase existe en los estilos, y los mínimos bajan */
{ const m = /const APRIETO = \[([^\]]*)\], MINIMO = \{([^}]*)\}, BAJO = \[([\d, ]+)\]/.exec(app), clases = m ? [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1]) : [], bajan = s => { const n = (s || '').split(',').map(Number); return n.length === clases.length && n.every((x, i) => x > 0 && (!i || x < n[i - 1])); };
  if (clases.length < 3 || clases.some(c => !css.includes('.' + c + ' ') && !css.includes('.' + c + '.'))) fail('mareas-app.js y mareas-styles.css no hablan de los mismos pasos de aprieto');
  for (const v of VISTAS) if (!m || !bajan((new RegExp("'?" + v + "'?: \\[([\\d, ]+)\\]").exec(m[2]) || [])[1])) fail('los mínimos de la sala', v, 'deben ser uno por paso y de más a menos'); if (!m || !bajan(m[3])) fail('los mínimos de la disposición baja deben ser uno por paso y de más a menos'); }
/* las cifras de la altura se escriben después de su curva: si no, la curva las tacha, y en un móvil no se leen */
for (const [f, curva] of [['dibMes', 'ctx.drawImage(hoja.c,'], ['dibTira', 'ctx.stroke(esta);']]) { const c = (new RegExp('\\nfunction ' + f + '\\(\\) \\{([\\s\\S]*?)\\n\\}\\n').exec(app) || [])[1] || '', i = c.indexOf(curva), j = c.indexOf('cifrasReja(eje);'); if (i < 0 || j < i) fail('mareas-app.js, ' + f + '(): las cifras de la altura van después de la curva'); }
/* debajo de cada curva se dice siempre que no sirve para navegar, y las que salen del atlas dicen que salen de él */
if (!/const n = prose\(otra \|\| ''\), k = P\(\)\.atlas \? 'cv\.atlas' : 'cv\.navega'/.test(app) || (codigo.match(/\baviso\(o\b/g) || []).length !== 3 || !/s\.push\(T\.ui\[q\.atlas \? 'lec\.atlas' : 'lec\.navega'\]\)/.test(app)) fail('mareas-app.js debe decir debajo de cada curva que no sirve para navegar y, si sale del atlas, decirlo');
/* y en la lectura de las dos salas con puerto: en la 2, antes de lo que se puede perder, porque las frases se quitan por el final */
if (!/m2\(m\.muerta\[1\]\), q\.atlas\), T\.ui\[q\.atlas \? 'lec\.atlas' : 'lec\.navega'\], T\.ui\['lec\.tarda'\]\];/.test(app) || !/de = S\.mar === 'dibujo' \? 'dibujo' : q\.atlas \? 'atlas' : 'cuenta'/.test(app)) fail('mareas-app.js debe decir en la lectura de las salas 2 y 3 si la marea sale de una cuenta o de los satélites');
/* las notas del sitio conocen esta exposición con las rutas del ensamblado, y aceptan los enlaces que escribe mareas-app.js (estado()) y
   ninguno que no valga */
{
  const NOTASLIB = require('../notas/notas-lib.js'), EX = NOTASLIB.datos().EXPOS.mareas, rutas = (/routes: (\{[^}]*\})/.exec(build) || [])[1];
  if (!EX) fail('notas-data.js no conoce esta exposición');
  else {
    if (!rutas || j(EX.rutas) !== j(new Function('return ' + rutas)()) || !/notas: 'mareas'/.test(build)) fail('las rutas de la exposición en notas-data.js no son las de mareas-build.js');
    const d = NOTASLIB.expo('mareas');
    const si = ['caer', 'caer&v=suelta', 'caer&v=tierra&h=60', 'caer&v=tierra&h=0&d=356400', 'caer&d=406700', 'luna-y-sol', 'luna-y-sol&t=2026-12-24', 'luna-y-sol&p=port-adelaide&t=2027-05-15T02:30', 'mar', 'mar&p=brest', 'mar&v=dibujo', 'mar&p=hong-kong&t=2050-12-29&v=acierto'];
    const no = ['', 'nada', 'mareas', 'caer&h=60', 'caer&v=clavada&h=60', 'caer&v=suelta&h=61', 'caer&v=suelta&h=185', 'caer&d=356300', 'caer&d=384450', 'caer&p=cadiz', 'caer&v=dibujo', 'caer&__proto__=1', 'luna-y-sol&p=atlantis', 'luna-y-sol&p=constructor', 'luna-y-sol&v=real', 'luna-y-sol&t=2026-13-01', 'luna-y-sol&t=2026-02-30', 'luna-y-sol&t=1999-12-31', 'mar&t=2026-12-24T05:03', 'mar&t=2051-01-01', 'mar&v=suelta', 'mar&h=60', 'mar&p'];
    for (const h of si) if (!EX.vale(d, h)) fail('notas-data.js rechaza un enlace que vale:', h);
    for (const h of no) if (EX.vale(d, h)) fail('notas-data.js acepta un enlace que no vale:', h);
  }
  /* y cada vecina se abre por lo que dice el enlace, dos veces: en el pie y en la ayuda */
  for (const [id, h, ida] of [['luna', '', 'luna-y-sol'], ['ondas', 'curva', 'mar'], ['mapa', 'precio&amp;m=equalearth', 'mar']]) {
    if (tpl.split('href="{{EXPO:' + id + '}}' + (h ? '#' + h : '') + '"').length !== 3) fail('los dos enlaces con', id, 'deben abrirla en', h || 'su entrada');
    if (h && !NOTASLIB.datos().EXPOS[id].vale(NOTASLIB.expo(id), h.replace('&amp;', '&'))) fail(id, 'no entiende el enlace', h);
    /* y enlaza de vuelta, desde su ayuda, con una vista que existe aquí */
    const vuelta = (/<p class="lee">[^\n]*href="\{\{EXPO:mareas\}\}#([^"]*)"/.exec(read('../' + id + '/' + id + '-template.html')) || [])[1];
    if (vuelta !== ida || !EX || !EX.vale(NOTASLIB.expo('mareas'), vuelta)) fail(id, 'no enlaza de vuelta con una vista de esta exposición:', vuelta);
  }
}

/* ---------- 7. textos: un archivo por idioma; el español es la referencia ---------- */
const bctx = {}; vm.createContext(bctx);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', bctx);
const langs = fs.readdirSync(here).map(f => (f.match(/^mareas-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
if (langs[0] !== 'es') fail('falta mareas-textos.es.js');
/* Las cifras que dice cada texto, vueltas a calcular o tecleadas otra vez de su fuente. Son todas: un texto que diga una cifra
   que no esté aquí es un error. Los nombres propios llevan las suyas (EOT20, FES2014, DE440) */
const DOS = 2, NOCHEBUENA = [24, 2026], ACIERTA = Math.round(CIEN * VERDE), PANAMA = [Math.round(KM_PANAMA), Math.round(BALBOA / COLON)], SOL = Math.round(VECES_SOL), EOT20 = [20, 2021], metros = x => redondo(x, 2);
const DEBE = {
  'ui «titulo»': [DOS], 'ui «descripcion»': [DOS, ACIERTA, CIEN], 'ui «fi.tropico»': [30], 'ui «cv.mareas»': [DOS], 'ui «lec.tarda»': [Math.ceil(EDAD[EDAD.length >> 1])], 'ui «ayuda.tocar.que»': [CUANTOS],
  'tipos.dos': [DOS], 'tipos.mixta': [DOS], 'tipos.casi': [DOS],
  'historias.tarifa': [...NOCHEBUENA, metros(CADIZ), metros(N24('tarifa')), cm(N24('malaga'))], 'historias.estocolmo': [cm(mayor(delAno('estocolmo').map(e => e[1])))], 'historias.avonmouth': [13], 'historias.balboa': PANAMA, 'historias.colon': PANAMA,
  'historias.spencers-island': [16],                                                                   /* Servicio Hidrográfico de Canadá: 16 m en la cuenca de Minas */
  'historias.hon-dau': [1678, DOS],                                                                    /* Davenport (1678), en Wakefield, «Halley’s Quest» (2005) */
  'fichas.caida.d': [RT, cifras(UNA_DE[0], 1), redondo(MAREA.clavada(DL), 1), Math.round(DL / (2 * RT))], 'fichas.caida.f': [440], 'fichas.dibujo.d': [DOS, SOL], 'fichas.puerto.d': [DOS],
  'fichas.atlas.d': [20, 11, 1992, 2019, MAR.ondas.split(' ').length, 66, 2014], 'fichas.atlas.f': EOT20, 'fichas.acierto.d': HM, 'fichas.acierto.f': EOT20,
  'notas.navegar': [1], 'notas.centrifuga': [DOS], 'notas.maestros': [2022, 111, CIEN, ...ARMARIO.map(x => Math.round(x)), DOS], 'notas.galileo': [], 'notas.canal': [redondo(CORRE), HONDO, redondo(OLA), Math.floor(HARIA / 1000)],
  'notas.fundy': [13, 16],                                                                             /* Servicio Hidrográfico de Canadá: unas 13 horas y 16 m; en el modelo de Karsten y otros (2008), 12,85 h */
  'notas.una': [DOS, Math.round(CIEN * UNA_AL_DIA), CIEN], 'notas.suelo': [10 * Math.round(10 * SUELO[0])], 'notas.kelvin': [1872, 1873, 10, MAX_ONDAS], 'notas.satelites': [], 'notas.relojes': [5, 3], 'notas.fuera': [],
  'pasos.clavada.d': [DOS], 'pasos.tierra.d': [DOS], 'pasos.vivas.d': [DOS, SOL], 'pasos.muertas.d': [MUERTAS.cm, VIVAS.cm, metros(CADIZ17), metros(CADIZ)], 'pasos.empate.d': [15, 2027, cm(ADELAIDA[1]), 15 - 7, metros(ADELAIDA[0])],
  'pasos.acierto.d': [ACIERTA, CIEN], 'pasos.panama.n': [DOS], 'pasos.panama.d': [...NOCHEBUENA, cm(COLON), metros(BALBOA), ...PANAMA], 'pasos.compas.d': [cm(N24('alicante')), Math.floor(TASIUJAQ), ...HM],
};
/* Dos juegos de argumentos por frase, ya escritos como los escribe la página en cada idioma: con uno solo, una cifra tecleada en una
   traducción que coincidiera con la de prueba pasaría por buena. Lo que decide cómo se dice (si sube, si va detrás de la Luna) va sin
   escribir, y hay un caso para cada manera. Las horas de la una llevan otro artículo en español */
const ARGS = (F, T) => {
  const m = (x, d = 0) => F.withUnit(F.fixed(x, d), 'm'), c = x => F.withUnit(F.fixed(x, 0), 'cm'), km = x => F.withUnit(F.fixed(x, 0), 'km'), a = T.puertos.cadiz[0], b = T.puertos.brest[0], h = '1 h 35 min', r = '20 min';
  return {
    paso: [[3, 11], [10, 12]], vozHora: [['14:35', '24'], ['1:20', '3']],
    cvMarea: [[m(43)], [m(50)]], cvLuna: [[km(384400)], [km(356400)]], cvDeLuna: [[c(54)], [c(62)]], cvDeSol: [[c(25)], [c(24)]], cvDeAmbos: [[c(93)], [c(25)]], cvMas: [[m(65.8, 1)], [m(21.5, 1)]], cvMenos: [[m(62.6, 1)], [m(21.5, 1)]], cvEscala: [[m(500)], [m(50)]],
    cvDe: [['16'], ['5']], cvAcierto: [['16'], ['5']], cvAciertoC: [['16'], ['5']], cvHoy: [[a], [b]], cvUna: [[a], [b]], cvRetraso: [[a, true], [b, false]], cvAhora: [[a, true], [b, false]], cvVa: [['14:35', true], ['1:20', false]],
    lecClavada: [[m(43)], [m(50)]], lecUna: [[m(21.5, 1)], [m(25, 1)]], lecSuelta: [['3 h', m(1935), m(2001), m(1872)], [h, m(540), m(558), m(522)]], lecTierra: [['3 h', m(65.8, 1), m(62.6, 1)], [h, m(18.4, 1), m(17.5, 1)]],
    lecDibujo: [[T.fases.llena, 'juntos', c(93), c(67)], [T.fases.cuarto1, 'cruzados', c(25), c(49)], [T.fases.crece2, 'suma', c(84), c(66)], [T.fases.crece1, 'resta', c(39), c(51)], [T.fases.mengua1, 'igual', c(60), c(60)]],
    lecDibujoC: [[T.fases.llena, 'juntos', c(93)], [T.fases.cuarto1, 'cruzados', c(25)], [T.fases.crece2, 'suma', c(84)], [T.fases.crece1, 'resta', c(39)], [T.fases.mengua1, 'igual', c(60)]], lecMes: [[a, m(3.16, 2), '26', m(3.37, 2), '18', m(1.53, 2), false], [b, m(6.08, 2), '1', m(7.11, 2), '23', m(2.42, 2), true]],
    lecAcierto: [['16'], ['5']], lecRetraso: [[a, h, 95], [b, r, -20], [a, r, 0]], lecUnaAlDia: [[a], [b]], lecAltura: [[a, m(1.2, 2), 1, true, 'cuenta'], [b, m(2.05, 2), -1, false, 'dibujo'], [a, m(1.2, 2), -1, false, 'atlas'], [b, m(.3, 2), 1, true, 'dibujo'], [a, m(0, 2), 0, false, 'cuenta'], [b, m(0, 2), 0, true, 'atlas']],
    lecAlturaC: [[m(1.2, 2), 1, 'cuenta'], [m(2.05, 2), -1, 'dibujo'], [m(1.2, 2), -1, 'atlas'], [m(.3, 2), 1, 'dibujo'], [m(0, 2), 0, 'cuenta'], [m(0, 2), 0, 'atlas']], lecVa: [['14:35', h, 95], ['1:20', r, -20], ['14:35', r, 0]],
    retraso: [[h, 95], [r, -20], [r, 0]], mayor: [[m(3.69, 2), '26'], [m(6.71, 2), '3']], anos: [[1990, 2018], [2005, 2021]], midio: [[QUIEN.IEO], [QUIEN.BOM]],
  };
};
/* las cifras que una frase pone por su cuenta, además de las que recibe escritas; y las que recibe y no dice: el retraso, cuando la
   pleamar llega con la Luna */
const PONE = { paso: (i, n) => [i, n], cvDe: () => [CIEN], cvAcierto: () => [CIEN], cvAciertoC: () => [CIEN], lecAcierto: () => [CIEN], lecSuelta: () => [DOS], lecTierra: () => [DOS], anos: (a, b) => [a, b], midio: () => [4, 2025] };
const CALLA = { lecDibujo: a => ['suma', 'resta'].includes(a[1]) ? [a[2], a[3]] : [a[2]], lecRetraso: a => a[2] === 0 ? [] : a, lecAltura: a => a[2] === 0 ? [] : [a[1]], lecAlturaC: a => a[1] === 0 ? [] : [a[0]], lecVa: a => a[2] === 0 ? [a[0]] : a, retraso: a => a[1] === 0 ? [] : a };
/* lo mismo dicho de más largo a más corto: el dibujo, y la lectura si no le cabe ni la primera frase, ponen lo primero que cabe */
const CORTAS = [['ui', 'cv.navega', 'cv.navega.c'], ['ui', 'cv.atlas', 'cv.atlas.c'], ['ui', 'cv.pleamar', 'cv.pleamar.c'], ['ui', 'cv.quieto', 'cv.quieto.c'], ['f', 'cvAcierto', 'cvAciertoC'], ['f', 'lecDibujo', 'lecDibujoC'], ['f', 'lecAltura', 'lecAlturaC']];
/* lo que no puede faltar por mucho que se acorte: que no sirve para navegar, que la curva es de satélite y, en la misma frase que una cifra, de
   dónde sale, porque la lectura se queda con la primera donde falta sitio; y lo que hace el Sol cada día. DE: de qué sale cada frase con cifras */
const DE = { cvMarea: () => 'cuenta', lecClavada: () => 'cuenta', lecSuelta: () => 'cuenta', lecTierra: () => 'cuenta', lecDibujo: () => 'dibujo', lecDibujoC: () => 'dibujo', lecMes: a => a[6] ? 'satelite' : 'cuenta', lecAcierto: () => 'satelite', lecAltura: a => a[4] === 'atlas' ? 'satelite' : a[4], lecAlturaC: a => a[2] === 'atlas' ? 'satelite' : a[2] };
const DICE = { es: { cuenta: /la cuenta/i, dibujo: /dibujo/, navegar: /no sirve para navegar/i, satelite: /satélite/, luna: /con la Luna/, suma: /el Sol ayuda a la Luna/, resta: /el Sol estorba a la Luna/, igual: /el Sol ni ayuda ni estorba a la Luna/ }, en: { cuenta: /calculation/i, dibujo: /drawing/, navegar: /not for navigation/i, satelite: /satellite/, luna: /with the Moon/, suma: /the Sun helps it:/, resta: /the Sun hinders it:/, igual: /the Sun neither helps nor hinders it:/ } };
/* los puertos que nombra cada texto, en los dos idiomas los mismos; si nombra uno que no está aquí, o deja de nombrarlo, se dice */
const NOMBRA = { 'historias.alicante': 'alicante', 'historias.tarifa': 'cadiz malaga', 'historias.balboa': 'colon', 'historias.colon': 'balboa', 'notas.maestros.d': 'cadiz', 'notas.relojes.d': 'alicante hong-kong ijmuiden san-felipe vigo', 'pasos.muertas.d': 'cadiz', 'pasos.empate.d': 'port-adelaide', 'pasos.panama.d': 'balboa colon', 'pasos.compas.d': 'alicante tasiujaq' };
/* las cuentas dichas con palabras, que no se ven como cifras: en qué textos están. Son las que «creer» acaba de repasar */
const PALABRAS = { es: [[/medio metro/i, 'ui «lec.metros»', 'fichas.caida.d', 'notas.suelo.d'], [/la mitad/i, 'fichas.dibujo.d', 'pasos.vivas.d', 'pasos.muertas.d']], en: [[/half a metre/i, 'ui «lec.metros»', 'fichas.caida.d', 'notas.suelo.d'], [/\bhalf\b(?! a metre| an hour)/i, 'fichas.dibujo.d', 'pasos.vivas.d', 'pasos.muertas.d']] };
/* de quién son los datos y con qué licencia: sin esto no se pueden usar */
const DE_QUIEN = [['fichas.atlas.f', /EOT20.*Hart-Davis.*2021.*Creative Commons.*\(CC BY\).*Natural Earth/], ['fichas.acierto.f', /EOT20.*Hart-Davis.*2021/], ['f.midio (caso 1)', /TICON-4.*Hart-Davis.*2025.*Creative Commons.*\(CC BY\)/], ['fichas.caida.f', /DE440.*JPL|JPL.*DE440/]];
const texts = {}, summary = [], figSummary = [], junto = d => [].concat(d).join(' | ');
for (const lang of langs) {
  const file = 'mareas-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es, err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!bctx.BASEFMT.REG[lang] || !DICE[lang]) { err('falta su configuración regional, en base-fmt.js, o lo que debe decir, en mareas-check.js:', lang); continue; }
  if (typeof T.locale !== 'string' || T.locale.split('-')[0] !== lang || !Intl.DateTimeFormat.supportedLocalesOf([T.locale]).length) err('locale debe ser una configuración regional de', lang, 'que Intl conozca:', T.locale);
  const F = bctx.BASEFMT(lang), todos = [];
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if ((v !== v.trim() && what !== 'ui «coma»') || / {2}/.test(v)) err(what, 'tiene espacios de más'); todos.push([what, v]); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('mareas-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (typeof T.f[k] !== 'function') err('mareas-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) err('tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) err('tiene una frase que nadie usa:', k);
  const claves = (g, ids) => same(Object.keys(T[g] || {}), ids) || err(g, 'no coincide con los datos:', j(Object.keys(T[g] || {}).filter(k => !ids.includes(k)).concat(ids.filter(k => !(k in (T[g] || {}))))));
  const grupo = (g, ids, campos, min = 1) => { if (claves(g, ids) !== true) return;
    for (const id of ids) { const v = T[g][id], C = typeof campos === 'function' ? campos(id) : campos; if (!C) { str(v, g + '.' + id, min); continue; } if (!same(Object.keys(v), C)) { err(g + '.' + id, 'debe tener', C.join(', ')); continue; }
      for (const k of C) { if (Array.isArray(v[k]) && (g !== 'fichas' || k !== 'd' || !v[k].length)) err(`${g}.${id}.${k}`, 'no puede ser una lista'); [].concat(v[k]).forEach(s => { if (typeof s !== 'string' || s !== s.trim()) err(`${g}.${id}.${k}`, 'tiene un párrafo vacío o con espacios de más'); }); str(junto(v[k]), `${g}.${id}.${k}`, k === 'd' ? min : 1); } } };
  grupo('modos', ['clavada', 'suelta', 'tierra', 'dibujo', 'real', 'acierto']); if (!same(MODOS.caer.concat(MODOS.mar), Object.keys(T.modos))) err('modos no son los de los datos');
  grupo('fases', ['nueva', 'crece1', 'cuarto1', 'crece2', 'llena', 'mengua1', 'cuarto2', 'mengua2']); grupo('tipos', ['dos', 'mixta', 'casi', 'una']); grupo('ondas', ['M2', 'S2', 'K1', 'O1']); grupo('grupos', Object.keys(HUSOS));
  for (const g of ['fases', 'tipos']) for (const k of Object.keys(T[g])) if (!codigo.includes("'" + k + "'")) err(g + '.' + k, 'no lo pide mareas-app.js');
  /* cada puerto, con su nombre y su sitio: el país, o la isla; en España y en Singapur puede no hacer falta */
  if (claves('puertos', IDS) === true) { for (const id of IDS) { const v = T.puertos[id]; if (!Array.isArray(v) || v.length !== 2 || typeof v[1] !== 'string' || v[1] !== v[1].trim()) { err('puertos.' + id, 'debe ser [nombre, dónde está]'); continue; } str(v[0], 'puertos.' + id); if (!v[1] && id !== 'singapur' && PUERTOS.find(p => p.id === id).g !== 'es') err('puertos.' + id, 'no dice dónde está'); if (v[1]) todos.push(['puertos.' + id + ', el sitio', v[1]]); }
    if (new Set(IDS.map(id => T.puertos[id][0])).size !== CUANTOS) err('hay dos puertos con el mismo nombre'); if (tref && T !== tref) for (const id of IDS) if (!T.puertos[id][1] !== !tref.puertos[id][1]) err('puertos.' + id, 'dice dónde está en un idioma y en el otro no'); }
  for (const id of Object.keys(T.historias)) if (!IDS.includes(id)) err('historias.' + id, 'no es un puerto'); else str(T.historias[id], 'historias.' + id, 40);
  grupo('fichas', FICHAS.map(f => f.id), id => id === 'puerto' ? ['d', 'atlas'] : ['n', 'd', 'f'], 60); grupo('notas', NOTAS.map(o => o.id), ['n', 'd'], 60); grupo('pasos', RECORRIDO.map(p => p.id), ['n', 'd'], 60);
  if (claves('cert', CERTEZAS) === true) for (const [k, v] of Object.entries(T.cert)) { if (!Array.isArray(v) || v.length !== 2) err('cert.' + k, 'debe ser [nombre, qué significa]'); else { str(v[0], 'cert.' + k + '0'); str(v[1], 'cert.' + k + '1', 15); } }
  if (bad) continue;
  const args = ARGS(F, T), iguales = (a, b) => a.length === b.length && a.every((x, i) => typeof x === 'string' ? x === b[i] : typeof b[i] === 'number' && rel(x, b[i])), enOrden = l => l.filter(x => typeof x === 'number').sort((a, b) => a - b).concat(l.filter(x => typeof x === 'string').sort());
  const otro = v => typeof v === 'string' ? '§' : typeof v === 'boolean' ? !v : v === 0 ? 1 : -v;
  for (const k of Object.keys(T.f)) {
    if (!args[k]) { err('mareas-check.js no tiene argumentos de prueba para la frase', k); continue; }
    if (T.f[k].length !== args[k][0].length) err('f.' + k, 'no recibe', args[k][0].length, 'datos'); const usados = new Set();
    args[k].forEach((a, i) => { const s = T.f[k](...a); if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object|null/.test(s)) err('f.' + k, 'no da un texto válido:', s); todos.push([`f.${k} (caso ${i + 1})`, s]);
      a.forEach((v, n) => { const b = a.slice(); b[n] = otro(v); if (T.f[k](...b) !== s) usados.add(n); });
      if (DE[k] && !DICE[lang][DE[k](a)].test(s)) err('f.' + k, 'no dice de dónde sale su cifra (' + DE[k](a) + '):', s);
      /* no dice más cifras que las que recibe y las que le tocan */
      const recibe = CALLA[k] ? CALLA[k](a) : a, dice = figures(s, lang), quiere = enOrden(recibe.flatMap(v => typeof v === 'string' ? figures(v, lang) : []).concat(PONE[k] ? PONE[k](...a) : [])); if (!iguales([...new Set(dice)], [...new Set(quiere)])) err('f.' + k, 'dice', j(dice), 'y debería decir', j(quiere)); });
    /* usa todos sus argumentos: en algún caso, si se le cambia uno, la frase cambia */
    args[k][0].forEach((_, n) => { if (!usados.has(n)) err('f.' + k, 'no usa su argumento número', n + 1); });
  }
  for (const [g, ...ks] of CORTAS) { const l = ks.map(k => g === 'ui' ? T.ui[k] : T.f[k](...args[k][0])); if (l.some((s, i) => i && s.length >= l[i - 1].length)) err(ks.join(', '), 'deben ir de más largo a más corto'); }
  if (T.f.cvLuna(...args.cvLuna[0]).length <= T.ui['cv.luna'].length) err('f.cvLuna debe ser más larga que «cv.luna», que va detrás');
  for (const k of ['cv.navega', 'cv.navega.c', 'cv.atlas', 'cv.atlas.c', 'lec.navega', 'lec.atlas']) if (!DICE[lang].navegar.test(T.ui[k])) err('ui «' + k + '» no dice que no sirve para navegar');
  for (const k of ['cv.atlas', 'cv.atlas.c', 'lec.atlas']) if (!DICE[lang].satelite.test(T.ui[k])) err('ui «' + k + '» no dice que la curva sale de los satélites');
  for (const k of ['cvAcierto', 'cvAciertoC']) if (!DICE[lang].luna.test(T.f[k]('9'))) err('f.' + k, 'no dice que la pleamar llega con la Luna');
  for (const f of ['lecDibujo', 'lecDibujoC']) for (const k of ['suma', 'resta', 'igual']) if (!DICE[lang][k].test(T.f[f](T.fases.crece1, k, ...['9', '5'].slice(0, T.f[f].length - 2)))) err('f.' + f, 'no dice lo que hace el Sol cuando', k);
  for (const k of Object.keys(DE)) if (!(k in T.f)) err('ya no hay una frase', k, 'que diga de dónde sale su cifra');
  if (!/naveg|navig/.test(T.ui['ayuda.rigor'])) err('la ayuda no dice que no sirve para navegar');
  /* las horas y los ordinales: «la 1:20» y «las 14:35»; «1st», «2nd», «3rd», «11th»… */
  if (lang === 'es') { for (const [f, de] of [[h => T.f.cvVa(h, true), 'de '], [h => T.f.lecVa(h, '20 min', 20), 'a ']]) for (const [h, l] of [['1:05', 'la 1:05'], ['14:35', 'las 14:35'], ['0:10', 'las 0:10'], ['10:00', 'las 10:00'], ['21:15', 'las 21:15']]) if (!f(h).includes(de + l)) err('una hora no lleva su artículo:', f(h)); }
  if (lang === 'en') for (let d = 1; d <= 31; d++) { const fin = d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th', s = T.f.lecMes('A', '1 m', String(d), '2 m', String(d), '3 m'); if (s.split('the ' + d + fin).length !== 3) err('un día no lleva su terminación:', s); }
  T.todos = Object.fromEntries(todos);
  /* cada texto dice las cifras que salen de los datos, y ninguna más. De cada nota, el título y el texto juntos */
  const cabe = (x, n) => typeof x === typeof n && (typeof x === 'string' ? x === n : rel(x, n)), mira = (what, s, nums) => { const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => cabe(x, n))) err(what, 'debería decir la cifra', n, 'y dice', j(figs));
    for (const x of figs) if (!nums.some(n => cabe(x, n))) err(what, 'dice una cifra que esta comprobación no calcula:', x); };
  for (const what of Object.keys(DEBE)) if (!/^notas\.\w+$/.test(what) && !(what in T.todos)) err('no existe el texto', what);
  for (const [what, s] of todos) if (typeof s === 'string' && !/^(f|notas)\./.test(what)) mira(what, s, DEBE[what] || []);
  { const limpio = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), nombra = s => IDS.filter(id => new RegExp('(?<![\\p{L}-])' + limpio(T.puertos[id][0]) + '(?![\\p{L}-])', 'u').test(s)).sort();
    for (const [what, s] of todos) { if (typeof s !== 'string' || /^(f|puertos)\.|^historias\.(?!alicante|tarifa|balboa|colon)/.test(what)) continue; const n = nombra(s).join(' '); if (n !== (NOMBRA[what] || '')) err(what, 'nombra', n || 'ningún puerto', 'y debería nombrar', NOMBRA[what] || 'ninguno'); }
    for (const [re, ...donde] of PALABRAS[lang]) { const hay = todos.filter(q => typeof q[1] === 'string' && re.test(q[1])).map(q => q[0]); if (!same(hay, donde)) err('lo que se dice con palabras ha cambiado de sitio:', String(re), j(hay)); }
    for (const [what, re] of DE_QUIEN) if (!re.test(T.todos[what] || '')) err(what, 'no dice de quién son los datos, o con qué licencia'); }
  for (const o of NOTAS) mira('notas.' + o.id, T.notas[o.id].n + ' | ' + T.notas[o.id].d, DEBE['notas.' + o.id] || [NaN]);
  for (const [what, s] of todos) {
    if (typeof s !== 'string') continue;
    /* el mapa, la curva, la lectura y los botones cambian de sitio con la pantalla: ningún texto puede decir dónde están. Lo que está por
       encima o por debajo de su nivel medio es el mar, y eso sí se dice */
    if (/\b(a la (izquierda|derecha)|al lado del|(on|to) the (left|right)|(left|right)-hand|next to|beside)\b/i.test(s) || /(dibujo|mapa|curvas?|lectura|cifras?|botón|botones|mandos?|lista|rayas?|círculos?|rótulos?) (de |más )?(arriba|abajo|encima|debajo|al lado)/i.test(s) || /\b(above|below|under|beneath) the (drawing|map|curves?|reading|figures?|buttons?|sliders?|list|lines?|circles?|labels?)\b|\b(drawing|map|curves?|reading|figures?|buttons?|sliders?|list|lines?|circles?|labels?) (above|below)\b/i.test(s)) err(what, 'dice dónde está algo, y eso cambia con la pantalla');
    if (/\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
    if (lang === 'es' && /(?<!\p{L})(de|a) el(?!\p{L})/iu.test(s)) err(what, 'dice «de el» o «a el» en vez de «del» o «al»');
    if (/["']/.test(s)) err(what, 'lleva comillas o apóstrofos rectos');
    if (lang === 'en' && /\b(centers?|meters?|(kilo|centi)meters?|colors?|colored|gray|favor(ite)?|neighbors?|harbors?|traveled|modeled|labeled|analyze[ds]?)\b/i.test(s)) err(what, 'no lleva la ortografía británica');
    /* aquí se cae: la fuerza centrífuga solo sale en la nota que dice por qué no hace falta */
    if (/centr[ií]fug/i.test(s) && !what.startsWith('notas.centrifuga.')) err(what, 'habla de la fuerza centrífuga, y el segundo bulto no se explica con ella');
  }
  if (tref && T !== tref) {
    for (const g of ['ui', 'f', 'historias']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const f of FICHAS) if ([].concat(T.fichas[f.id].d).length !== [].concat(tref.fichas[f.id].d).length) err('fichas.' + f.id, 'no tiene los mismos párrafos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos || {})) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang); if (d) err(what, 'no dice las mismas cifras que en español:', j(d[0]), 'frente a', j(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.historias).length} historias, ${FICHAS.length} fichas, ${NOTAS.length} notas, ${RECORRIDO.length} paradas)`);
}

const ex = x => x.toExponential(1), LL = Object.values(LLEVA).sort((a, b) => a - b);
console.log(`cuentas: frente a hacerlas de otra manera, ${ex(peor.caida)} en la caída, ${ex(peor.clavada)} con la Tierra clavada y ${ex(peor.sube)} en el mar del dibujo; las ocho ondas mayores del dibujo, ${(100 * peor.ondaAlto).toFixed(1)} % en lo que miden y ${peor.ondaHora.toFixed(1)}° en su hora`);
console.log(`puertos: ${CUANTOS} (${Object.keys(MEDIDOS).length} con mareógrafo y ${Object.keys(ATLAS).length} del atlas); frente a la NOAA, ${peor.noaaHora.toFixed(0)} minutos y ${(100 * peor.noaaAlto).toFixed(0)} cm como mucho; cada mareógrafo y el atlas se llevan ${LL[LL.length >> 1].toFixed(0)} minutos en la mitad de los casos`);
console.log(`mapa: ${MAR.celdas} celdas; la pleamar va con la Luna en el ${(100 * VERDE).toFixed(1)} % del mar (por azar, ${(100 * AL_AZAR).toFixed(1)}; entre 30° N y 30° S, ${(100 * TROPICO).toFixed(1)}); una al día en el ${(100 * UNA_AL_DIA).toFixed(1)} %; ${QUIETOS.length} puntos sin marea de la Luna`);
console.log(`mareas: Cádiz ${CADIZ.toFixed(2)} m el 24-12-2026 y ${CADIZ17.toFixed(2)} el 17; Balboa ${BALBOA.toFixed(2)} y Colón ${COLON.toFixed(2)}; Tasiujaq ${TASIUJAQ.toFixed(2)}; Port Adelaide ${ADELAIDA.map(x => x.toFixed(2)).join(' y ')}; el dibujo, ${VIVAS.cm} y ${MUERTAS.cm} cm`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
