/* Lo que el ensamblado de «El censo de tu cuerpo» tiene que generar, porque no es un archivo fuente tal cual. Es un módulo
   de Node: lo usan cuerpo-build.js (para ensamblar) y cuerpo-check.js (para comprobarlo). No entra en el HTML.
     granos()   una línea de JavaScript que define GRANOS: el sitio de cada grano de los tres dibujos (tu cuerpo contado, tu
                cuerpo pesado y tus bacterias) y el contorno del cuerpo
     bomba()    una línea que define BOMBA: el carbono 14 del aire, año a año. No se copia: se lee de los archivos de «Cuánto
                tarda en irse el CO₂»
   El cuerpo es una silueta propia, de frente: cápsulas y elipses fundidas, en centímetros, de 170 de alto. Cuántos granos hay
   de cada parte sale del censo; en qué sitio del cuerpo van es orientativo. Todo lleva semilla (SEMILLAS, en cuerpo-data.js):
   el mismo enlace enseña siempre el mismo cuerpo. Las distancias se calculan con Math.sqrt y no con Math.hypot, que no
   redondea igual en todas las versiones de Node. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const leer = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
function cargar(files, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}
const D = cargar(['cuerpo-mat.js', 'cuerpo-data.js'], ['CUE', 'PARTES', 'GRANO', 'HOMBRE', 'BACTERIAS', 'SEMILLAS']);
const largo = (x, y) => Math.sqrt(x * x + y * y);

/* azar con semilla (mulberry32) */
const azar = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- la silueta ---------- */
/* dist: cuánto falta para el borde, negativo dentro. funde: el menor de dos, con la esquina redondeada en k */
const funde = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
const capsula = (x, y, ax, ay, bx, by, ra, rb) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return largo(x - ax - t * dx, y - ay - t * dy) - (ra + (rb - ra) * t); };
const elipse = (x, y, cx, cy, rx, ry) => { const px = (x - cx) / rx, py = (y - cy) / ry, k = largo(px, py); return k < 1e-6 ? -Math.min(rx, ry) : (k - 1) * k / largo(px / rx, py / ry); };
const PIERNA = [[8.4, 86, 9.4, 124, 9, 5.5], [9.4, 122, 9.8, 134, 5.5, 5.4], [9.8, 134, 10.4, 159, 5.4, 3.2]], PIE = [10.8, 164, 14, 166.9, 3.7, 2.9];
const BRAZO = [[18, 37.5, 23.2, 62, 5.4, 4.2], [23.2, 62, 27.4, 82, 4.4, 2.9], [27.8, 85.5, 29, 94, 3.7, 2.7]];
function dist(x, y) {
  const X = Math.abs(x);
  let tronco = elipse(X, y, 0, 45, 18, 15.5);
  tronco = funde(tronco, elipse(X, y, 0, 64, 14.6, 16), 7); tronco = funde(tronco, elipse(X, y, 0, 82, 16.8, 11), 7);
  tronco = funde(tronco, capsula(X, y, 0, 30.5, 16.6, 36.4, 4.6, 5.4), 4);
  let d = funde(tronco, capsula(X, y, 0, 18, 0, 31, 5.1, 5.9), 5); d = funde(d, elipse(X, y, 0, 11.6, 7.9, 11.4), 2.5);
  d = funde(d, BRAZO.reduce((s, c) => funde(s, capsula(X, y, ...c), 1.8), 1e9), 2.2);
  return funde(d, funde(PIERNA.reduce((s, c) => funde(s, capsula(X, y, ...c), 3), 1e9), capsula(X, y, ...PIE), 3), 3);
}
/* a cuánto queda el hueso más cercano, contando los largos, la columna, las clavículas y la cadera */
const HUESOS = [[0, 30, 0, 84], [0, 84, 8.2, 88], [8.2, 88, 9.2, 123], [9.2, 123, 10.2, 161], [3, 35, 17.5, 35.5], [18, 37.5, 23.2, 62], [23.2, 62, 27.6, 86], [0, 20, 0, 30]];
const alHueso = (x, y) => Math.min(...HUESOS.map(h => capsula(Math.abs(x), y, ...h, 0, 0)));

/* ---------- los sitios ---------- */
/* Reparte N granos por dentro de la silueta, todos a la misma distancia más o menos: una red de triángulos con un temblor, que
   después se deja asentar empujándose cada grano con sus vecinos sin salirse del borde. Devuelve los sitios y el paso entre
   dos granos, en cm */
const SUPERFICIE = (() => { const Q = .5; let s = 0; for (let y = 0; y < 172; y += Q) for (let x = -40; x < 40; x += Q) if (dist(x, y) < 0) s += Q * Q; return s; })();          /* de la figura, en cm² */
function sitios(N, semilla, vueltas = 80) {
  const az = azar(semilla), paso = Math.sqrt(SUPERFICIE / N * 2 / Math.sqrt(3)), borde = paso * .42;
  const red = q => { const l = []; for (let j = 0, y = 0; y < 172; y += q * Math.sqrt(3) / 2, j++) for (let x = -40 + (j % 2) * q / 2; x < 40; x += q) if (dist(x, y) < -borde * .6) l.push([x, y]); return l; };
  let a = paso * .7, b = paso * 1.3; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (red(m).length > N) a = m; else b = m; }
  const base = red(a); while (base.length > N) base.splice(Math.floor(az() * base.length), 1);
  while (base.length < N) { const x = az() * 80 - 40, y = az() * 172; if (dist(x, y) < -borde) base.push([x, y]); }
  const P = base.map(p => [p[0] + (az() - .5) * paso * .6, p[1] + (az() - .5) * paso * .6]);
  const R = paso * 1.28, W = Math.ceil(84 / R) + 2, H = Math.ceil(176 / R) + 2, col = x => Math.floor((x + 42) / R), fil = y => Math.floor((y + 2) / R);
  for (let v = 0; v < vueltas; v++) {
    const caja = Array.from({ length: W * H }, () => []); P.forEach((p, i) => caja[col(p[0]) + W * fil(p[1])].push(i));
    const f = .45 * (1 - .5 * v / vueltas), F = P.map((p, i) => {
      let fx = 0, fy = 0; const cx = col(p[0]), cy = fil(p[1]);
      for (let gy = Math.max(0, cy - 1); gy <= Math.min(H - 1, cy + 1); gy++) for (let gx = Math.max(0, cx - 1); gx <= Math.min(W - 1, cx + 1); gx++) for (const j of caja[gx + W * gy]) {
        if (j === i) continue; const dx = p[0] - P[j][0], dy = p[1] - P[j][1], d = largo(dx, dy) || 1e-3;
        if (d < R) { const g = (1 - d / R) * paso * f / d; fx += dx * g; fy += dy * g; }
      }
      return [fx, fy];
    });
    P.forEach((p, i) => {
      p[0] += F[i][0]; p[1] += F[i][1]; let d = dist(p[0], p[1]) + borde;
      for (let k = 0; d > 0 && k < 6; k++) { const e = .05, gx = (dist(p[0] + e, p[1]) - dist(p[0] - e, p[1])) / (2 * e), gy = (dist(p[0], p[1] + e) - dist(p[0], p[1] - e)) / (2 * e), n = largo(gx, gy) || 1; p[0] -= gx / n * d; p[1] -= gy / n * d; d = dist(p[0], p[1]) + borde; }
    });
  }
  return { P, paso };
}

/* ---------- qué es cada grano ---------- */
/* A cada parte le tocan los sitios libres con la nota más baja: dentro de su órgano, junto al hueso, junto a la piel… y, a las
   que están por todas partes, cualquiera. El orden importa: primero, las que tienen sitio propio. */
const en = (cx, cy, rx, ry) => p => elipse(p[0], p[1], cx, cy, rx, ry);
const ORGANO = { cerebro: en(0, 9, 5.4, 6), pulmon: p => Math.min(en(-7.6, 43, 4.6, 8.5)(p), en(7.6, 43, 4.6, 8.5)(p)), corazon: en(2.8, 48.5, 2.6, 3.2), higado: en(-5.6, 57.5, 6.6, 3), tripa: en(0, 72, 8, 6), rinon: p => Math.min(en(-6, 64, 1.6, 2.6)(p), en(6, 64, 1.6, 2.6)(p)) };
function reparte(P, cuota, modo, az) {
  const de = Array(P.length).fill(null), piel = P.map(p => -dist(p[0], p[1])), hueso = P.map(p => alHueso(p[0], p[1])), pesar = modo === 'pesar';
  const pon = (id, nota) => { const n = cuota[id] || 0, l = []; P.forEach((p, i) => { if (de[i] === null) l.push([nota(p, i), i]); }); l.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, n).forEach(x => { de[x[1]] = id; }); };
  const cerca = (f, r) => p => Math.max(0, f(p)) + az() * r, donde = () => az();
  const cerebro = pesar ? en(0, 8.8, 4.2, 4.6) : ORGANO.cerebro;
  pon('neuronas', cerca(cerebro, 1)); pon('glia', cerca(cerebro, 1)); pon('corazon', cerca(ORGANO.corazon, .5)); pon('higado', cerca(ORGANO.higado, 1)); pon('rinon', cerca(ORGANO.rinon, .4));
  if (pesar) {
    pon('liquido', donde);
    pon('solido', (p, i) => hueso[i] + (Math.abs(p[0]) < 7 && p[1] < 21 ? -.4 + Math.abs(piel[i] - 2) * .8 : 0) + az() * .6);
  }
  pon('pulmon', cerca(ORGANO.pulmon, 1.6)); pon('intestino', cerca(ORGANO.tripa, 3));
  pon('medula', (p, i) => (p[1] < 104 && p[1] > 32 && Math.abs(p[0]) < 17 ? hueso[i] : 60) + az() * 3);
  pon('epidermis', (p, i) => piel[i] + (piel[i] > 1 ? 50 : 0) + az() * 3); pon('dermis', (p, i) => (piel[i] > 1 ? 50 : 0) + az());
  if (pesar) {
    pon('otras', p => (Math.abs(p[0]) < 13 && p[1] > 36 && p[1] < 92 ? 0 : 9) + Math.abs(p[1] - 66) * .11 + Math.abs(p[0]) * .22 + az() * 2.4);
    pon('grasa', (p, i) => piel[i] * 1.05 - (p[1] > 58 && p[1] < 100 ? 2.4 : 0) + (p[1] < 24 ? 3 : 0) + (Math.abs(p[0]) > 17 && p[1] > 40 && p[1] < 98 ? 1.1 : 0) + (p[1] > 120 ? .9 : 0) + az() * .7);
  } else pon('grasa', (p, i) => (p[1] > 60 && p[1] < 98 && piel[i] < 3 ? 0 : 9) + az());
  for (const id of ['vasos', 'linfocitos', 'plaquetas', 'otras', 'rojos', 'musculo']) if (id !== 'otras' || !pesar) pon(id, donde);
  return de;
}
/* El orden en que se renuevan los granos de una parte, de los que más duran a los que menos: cada uno, el más alejado de los ya
   puestos de entre doce sacados al azar. Así, queden los que queden, están repartidos por toda ella y se ve de un vistazo
   cuántos son */
function orden(L, P, az) {
  const libres = L.slice(), puestos = [];
  while (libres.length) {
    let mejor = -1, lejos = -1;
    for (let k = 0; k < Math.min(12, libres.length); k++) { const c = Math.floor(az() * libres.length), p = P[libres[c]]; let d = 1e9; for (const i of puestos) { const e = (p[0] - P[i][0]) ** 2 + (p[1] - P[i][1]) ** 2; if (e < d) d = e; } if (d > lejos) { lejos = d; mejor = c; } }
    puestos.push(libres[mejor]); libres[mejor] = libres[libres.length - 1]; libres.pop();
  }
  return puestos;
}

/* ---------- lo que sale ---------- */
/* cuántos granos le tocan a cada parte, en cada modo: por las cuentas del censo, y que la suma sea la del cuerpo entero */
const LISTA = { contar: D.PARTES.map(p => p.id), pesar: D.PARTES.map(p => p.id).concat('liquido', 'solido') };
function cuotas(modo) {
  const pesar = modo === 'pesar', pesos = D.PARTES.map(p => D.CUE.tanto(p, modo)).concat(pesar ? [D.HOMBRE.fuera - D.HOMBRE.solido, D.HOMBRE.solido] : []);
  return D.CUE.reparto(pesos, Math.round(pesar ? D.HOMBRE.peso / D.GRANO.kg : D.HOMBRE.n / D.GRANO.n));
}
/* cada sitio, en tres octetos: doce bits para la x (de −32 a 32 cm) y doce para la y (de 0 a 172) */
const ESCALA = { x0: -32, w: 64, y0: 0, h: 172 };
const empaca = P => { const b = Buffer.alloc(P.length * 3); P.forEach((p, i) => { const x = Math.round((p[0] - ESCALA.x0) / ESCALA.w * 4095), y = Math.round((p[1] - ESCALA.y0) / ESCALA.h * 4095); b[3 * i] = x >> 4; b[3 * i + 1] = (x & 15) << 4 | y >> 8; b[3 * i + 2] = y & 255; }); return b.toString('base64'); };
/* el contorno: la línea en que dist vale cero, recorrida desde la coronilla, con un punto donde hace falta y ninguno de más */
function contorno() {
  const paso = .5, L = []; let x = 0, y = 0; while (dist(x, y) > 0) y += .01; let dir = 0;                 /* hacia la derecha */
  for (let k = 0; k < 4000; k++) {
    L.push([x, y]); x += Math.cos(dir) * paso; y += Math.sin(dir) * paso;
    for (let i = 0; i < 4; i++) { const e = .02, d = dist(x, y), gx = (dist(x + e, y) - dist(x - e, y)) / (2 * e), gy = (dist(x, y + e) - dist(x, y - e)) / (2 * e), n = gx * gx + gy * gy || 1; x -= gx * d / n; y -= gy * d / n; if (i === 3) dir = Math.atan2(gx, -gy); }
    if (k > 20 && largo(x - L[0][0], y - L[0][1]) < paso * .75) break;
  }
  const quita = (a, b) => { let m = 0, c = -1; const [ax, ay] = L[a], [bx, by] = L[b]; for (let i = a + 1; i < b; i++) { const d = capsula(L[i][0], L[i][1], ax, ay, bx, by, 0, 0); if (d > m) { m = d; c = i; } } return m > .09 ? quita(a, c).concat(quita(c, b).slice(1)) : [a, b]; };
  return quita(0, L.length - 1).map(i => [Math.round(L[i][0] * 10) / 10, Math.round(L[i][1] * 10) / 10]);
}
let hecho = null;
function calcular() {
  if (hecho) return hecho;
  const o = { escala: ESCALA, contorno: contorno().flat() }, S = D.SEMILLAS; let k = 0;
  for (const modo of ['contar', 'pesar']) {
    const n = cuotas(modo), ids = LISTA[modo], { P, paso } = sitios(n.reduce((s, x) => s + x, 0), S[modo]), az = azar(S.partes + k++), de = reparte(P, Object.fromEntries(ids.map((id, i) => [id, n[i]])), modo, az);
    const todos = [].concat(...ids.map(id => orden(de.map((d, i) => d === id ? i : -1).filter(i => i >= 0), P, az)));
    o[modo] = { n, paso: Math.round(paso * 1e3) / 1e3, p: empaca(todos.map(i => P[i])) };
  }
  const nb = Math.round(D.BACTERIAS.n / D.GRANO.n), b = sitios(nb, S.bacterias);
  o.bacterias = { n: [nb], paso: Math.round(b.paso * 1e3) / 1e3, p: empaca(b.P) };
  return hecho = o;
}
const granos = () => 'const GRANOS = ' + JSON.stringify(calcular()) + ';';
/* la curva, de sus archivos */
const curva = () => cargar(['../co2/co2-tablas.js'], ['TABLAS']).TABLAS.bomba;
const bomba = () => 'const BOMBA = ' + JSON.stringify(curva()) + ';';

module.exports = { granos, bomba, calcular, curva, cuotas, LISTA, dist };
