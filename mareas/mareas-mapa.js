/* El mar entero en movimiento, para «Dos mareas al día». Funciones puras, sin DOM: rellenan listas de números y de píxeles que
   mareas-app.js pone en la pantalla, y valen igual en Node (mareas-check.js). Usa MAREA (mareas-mat.js) y el atlas comprimido
   de mareas-mar.js.
     abre       despliega el atlas: la cuenta de mareas-mar-gen.py, al revés
     prepara    lo deja listo para sumar ondas, y averigua qué mar está lejos de la costa
     mapa       la proyección Equal Earth, que conserva las superficies: en un mapa donde se cuenta qué parte del mar acierta, un
                trozo tiene que verse tan grande como es. mareas-check.js la compara con la de «El mapa que miente»
     alturas    lo que mide el mar en cada celda en un instante, y lo que sube o baja por hora: el del dibujo o el de verdad
     crestas    dónde es pleamar en ese instante: la raya donde el mar deja de subir y empieza a bajar
     costas     la tierra, que se dibuja encima
     colorea    las alturas, en píxeles; coincide, en qué mar va la pleamar con la Luna
     quietos    los puntos donde la onda de la Luna no se nota y a cuyo alrededor da vueltas
   Celdas de un grado: la fila 0 es la del norte y la columna 0, la de 180° a 179° O. */
const MAPA = (() => {
'use strict';
const RAD = Math.PI / 180, NX = 360, NY = 180, N = NX * NY, { sin, cos, sqrt, floor, round, min, max, abs } = Math;

/* ---------- el atlas ---------- */
const MADRE = [-1, 0, 0, 1, -1, 4, 4, 5], TOPE = 15, NIVEL = Array.from({ length: 200 }, (_, a) => min(11, floor(Math.log2(a + 1) * 1.5)));
function abre(D) {
  const txt = atob(D.b), b = new Uint8Array(txt.length); for (let i = 0; i < b.length; i++) b[i] = txt.charCodeAt(i);
  /* el decodificador: cada decisión lleva dos cuentas de lo probable que es un 0, una deprisa y otra despacio */
  const CUENTA = 16 * 12 * 16, L = CUENTA + 32, B = L + 16, S = B + 16, A = new Uint16Array(S + 144).fill(32768), Z = new Uint16Array(S + 144).fill(32768);
  let pos = 0, rango = 4294967295, cod = 0; for (let i = 0; i < 4; i++) cod = (cod << 8 | b[pos++]) >>> 0;
  function bit(c) {
    const a = A[c], z = Z[c], lim = (rango >>> 12) * max(1, a + z >> 5); let r = 0;
    if (cod < lim) { rango = lim; A[c] = a + (65536 - a >> 4); Z[c] = z + (65536 - z >> 7); } else { r = 1; cod -= lim; rango -= lim; A[c] = a - (a >> 4); Z[c] = z - (z >> 7); }
    while (rango < 16777216) { rango = rango * 256; cod = (cod * 256) + (pos < b.length ? b[pos++] : 0); }
    return r;
  }
  const ok = new Uint8Array(N);
  for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) {
    const o = i ? ok[k - 1] : 0, n = j ? ok[k - NX] : 0, no = j ? ok[i ? k - NX - 1 : k - 1] : 0, ne = j ? ok[i < NX - 1 ? k - NX + 1 : k - 2 * NX + 1] : 0;
    ok[k] = bit(CUENTA + o + 2 * n + 4 * no + 8 * ne + 16 * (i > 1 ? ok[k - 2] : 0));
  }
  /* cada mitad de cada onda: lo que se predice con lo que ya se sabe, más lo que falla la predicción */
  const F = [], cero = new Int16Array(N + 2 * NX), res = new Int16Array(N);
  for (let s = 0; s < 16; s++) {
    const k = s >> 1, c = s & 1, f = new Int16Array(N), q = D.coef[s], X = [f], de = [6]; if (c) { X.push(F[s - 1]); de.push(-4); } if (MADRE[k] >= 0) { X.push(F[2 * MADRE[k]], F[2 * MADRE[k] + 1]); de.push(-3, -3); }
    for (let j = 0, m = 0; j < NY; j++) for (let i = 0; i < NX; i++, m++) {
      if (!ok[m]) { f[m] = i ? f[m - 1] : j ? f[m - NX] : 0; res[m] = 0; continue; }
      let p = 2048, u = 0;
      for (let x = 0; x < X.length; x++) {
        const a = X[x], n = j ? a[m - NX] : 0, o = i ? a[m - 1] : n; if (x) p += q[u++] * a[m];
        p += q[u++] * o + q[u++] * n + q[u++] * (j ? a[i ? m - NX - 1 : m - 1] : 0); if (de[x] === -3) continue;
        p += q[u++] * (j ? a[i < NX - 1 ? m - NX + 1 : m - 2 * NX + 1] : 0); if (de[x] < 0) continue;
        p += q[u++] * (i > 1 ? a[m - 2] : o) + q[u++] * (j > 1 ? a[m - 2 * NX] : 0);
      }
      const o = i ? res[m - 1] : 0, n = j ? res[m - NX] : 0, ne = j ? res[i < NX - 1 ? m - NX + 1 : m - 2 * NX + 1] : 0, t = abs(o) + abs(n) + abs(ne), w = (s * 12 + (t < 200 ? NIVEL[t] : 11)) * 16;
      let v = 0; while (v < TOPE && bit(w + v)) v++;
      if (v === TOPE) { let h = 0, e = 1; while (bit(L + h)) h++; for (let x = h - 1; x >= 0; x--) e = 2 * e + bit(B + x); v = TOPE + e - 1; }
      if (v && bit(S + s * 9 + (Math.sign(o) + 1) * 3 + Math.sign(n) + 1)) v = -v;
      res[m] = v; f[m] = floor(p / 4096) + v;
    }
    F.push(f);
  }
  return { ok, F };
}

/* ---------- el mar ---------- */
/* Las ondas de cada celda, en metros y seguidas, para leer la memoria en orden. El mar se alarga tres celdas tierra adentro, con la
   media de sus vecinas, para que al dibujar la costa no quede un hueco. hondo: las celdas a tres o más de cualquier tierra */
function prepara(D) {
  const { ok, F } = abre(D), K = F.length, paso = D.paso / 1000, V = F.map(f => Float32Array.from(f, (x, m) => ok[m] ? x * paso : 0)), hay = Uint8Array.from(ok);
  for (let vez = 0; vez < 3; vez++) {
    const nuevas = [];
    for (let m = 0; m < N; m++) if (!hay[m]) {
      const j = floor(m / NX), i = m % NX, l = []; for (let y = max(0, j - 1); y <= min(NY - 1, j + 1); y++) for (const x of [i ? i - 1 : NX - 1, i, i < NX - 1 ? i + 1 : 0]) if (hay[y * NX + x]) l.push(y * NX + x);
      if (l.length) { nuevas.push(m); for (const v of V) { let a = 0; for (const c of l) a += v[c]; v[m] = a / l.length; } }
    }
    for (const m of nuevas) hay[m] = 1;
  }
  /* cuánta tierra hay en cada fila hasta cada columna: con eso se cuenta de una vez la que rodea a cada celda */
  const T = new Uint16Array(NY * (NX + 1)); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) T[j * (NX + 1) + i + 1] = T[j * (NX + 1) + i] + 1 - ok[j * NX + i];
  const hondo = new Uint8Array(N); for (let j = 0; j < NY; j++) {
    const r = min(12, round(3 / max(.1, cos((89.5 - j) * RAD)))), tierra = (y, a, b) => T[y * (NX + 1) + b] - T[y * (NX + 1) + a];
    for (let i = 0; i < NX; i++) { let n = 0; for (let y = max(0, j - 3); y <= min(NY - 1, j + 3); y++) { const a = i - r, b = i + r + 1; n += tierra(y, max(0, a), min(NX, b)) + (a < 0 ? tierra(y, NX + a, NX) : 0) + (b > NX ? tierra(y, 0, b - NX) : 0); } hondo[j * NX + i] = n ? 0 : 1; }
  }
  const IX = []; for (let m = 0; m < N; m++) if (hay[m]) IX.push(m);
  const U = new Float32Array(IX.length * K); for (let i = 0; i < IX.length; i++) for (let s = 0; s < K; s++) U[i * K + s] = V[s][IX[i]];
  return { ok, hondo, ondas: D.ondas.split(' '), IX: Int32Array.from(IX), U, K, Z: new Float32Array(N), D: new Float32Array(N) };
}
/* La altura del mar de verdad en cada celda (M.Z, metros) y lo que sube por hora (M.D). Las ocho ondas valen dentro de un tramo en
   el que las correcciones del nodo no cambian. Donde el atlas no tiene mar, cero: el dibujo cubre también la tierra, y sin esto el mar
   Caspio, que en estas costas es un hueco, se quedaba con el color que él le hubiera puesto */
function alturas(M, ms) {
  const f = MAREA.fases(ms), { IX, U, K, Z, D } = M, C = new Float32Array(K), E = new Float32Array(K); Z.fill(0); D.fill(0);
  M.ondas.forEach((o, k) => { const [v, q] = f[o], w = MAREA.VEL[o]; C[2 * k] = q * cos(v); C[2 * k + 1] = q * sin(v); E[2 * k] = -w * q * sin(v); E[2 * k + 1] = w * q * cos(v); });
  for (let i = 0, p = 0; i < IX.length; i++) { let z = 0, d = 0; for (let k = 0; k < K; k++, p++) { const u = U[p]; z += u * C[k]; d += u * E[k]; } Z[IX[i]] = z; D[IX[i]] = d; }
}
/* Lo mismo con el mar del dibujo, que cubre también la tierra */
const COL = Array.from({ length: NX }, (_, i) => [cos((i - 179.5) * RAD), sin((i - 179.5) * RAD)]);
function alturasDibujo(M, ms) {
  const DT = 600000, a = MAREA.astros(ms), b = MAREA.astros(ms + DT), kl = 1.5 * MAREA.sube('luna', a.dl), ks = 1.5 * MAREA.sube('sol', a.ds), c0 = -(kl + ks) / 3, h = MAREA.HORA / DT, { Z, D } = M;
  for (let j = 0, m = 0; j < NY; j++) {
    const la = (89.5 - j) * RAD, c = cos(la), s = sin(la), lz = a.luna[2] * s, sz = a.sol[2] * s, lz1 = b.luna[2] * s, sz1 = b.sol[2] * s;
    for (let i = 0; i < NX; i++, m++) {
      const x = c * COL[i][0], y = c * COL[i][1], l = x * a.luna[0] + y * a.luna[1] + lz, q = x * a.sol[0] + y * a.sol[1] + sz, l1 = x * b.luna[0] + y * b.luna[1] + lz1, q1 = x * b.sol[0] + y * b.sol[1] + sz1, z = c0 + kl * l * l + ks * q * q;
      Z[m] = z; D[m] = (c0 + kl * l1 * l1 + ks * q1 * q1 - z) * h;
    }
  }
}

/* ---------- el mapa ---------- */
/* Equal Earth (Šavrič, Patterson y Jenny, 2018), con el meridiano LON0 en el centro: el borde cae en el estrecho de Bering, y no parte ni Siberia ni Alaska */
const EE = [1.340264, -0.081106, 0.000893, 0.003796], EM = sqrt(3) / 2, XM = 2.7066299836960748, YM = 1.3173627591574133, LON0 = 11;
const yDe = t => { const q = t * t, r = q * q * q; return t * (EE[0] + EE[1] * q + r * (EE[2] + EE[3] * q)); }, dy = t => { const q = t * t, r = q * q * q; return EE[0] + 3 * EE[1] * q + r * (7 * EE[2] + 9 * EE[3] * q); };
const angulo = y => { let t = y / EE[0]; for (let i = 0; i < 9; i++) t -= (yDe(t) - y) / dy(t); return t; };
/* de latitud y longitud contada desde el centro, a fracciones del ancho y del alto; con un grado de más o de menos, el borde */
function plano(lat, l) { const t = Math.asin(EM * sin(lat * RAD)); return [(l * RAD * cos(t) / (EM * dy(t)) / XM + 1) / 2, (1 - yDe(t) / YM) / 2]; }
const envuelve = l => ((l + 180) % 360 + 360) % 360 - 180, ASPECTO = XM / YM;
const donde = (lat, lon) => plano(lat, envuelve(lon - LON0));
/* y al revés; null si cae fuera del mapa */
function lugar(x, y) {
  const Y = (1 - 2 * y) * YM; if (abs(Y) > YM) return null; const t = angulo(Y), l = (2 * x - 1) * XM * EM * dy(t) / cos(t) / RAD; if (abs(l) > 180) return null;
  return [Math.asin(max(-1, min(1, sin(t) / EM))) / RAD, envuelve(l + LON0)];
}
/* De cada píxel de un mapa de w × h, entre qué cuatro celdas cae y dónde. c vale -1 fuera del mapa, con un píxel de margen */
function lienzo(w, h) {
  const c = new Int32Array(w * h).fill(-1), fx = new Float32Array(w * h), fy = new Float32Array(w * h);
  for (let j = 0; j < h; j++) {
    const t = angulo((1 - 2 * (j + .5) / h) * YM), lat = Math.asin(max(-1, min(1, sin(t) / EM))) / RAD, k = XM * EM * dy(t) / cos(t) / RAD, orla = 180 + 3 * k / w, gy = max(0, min(NY - 1.001, 89.5 - lat)), y0 = floor(gy);
    for (let i = 0; i < w; i++) { let l = (2 * (i + .5) / w - 1) * k; if (abs(l) > orla) continue; l = max(-180, min(180, l)); const gx = (l + LON0 + 179.5 + 360) % 360, x0 = floor(gx), p = j * w + i; c[p] = y0 * NX + x0; fx[p] = gx - x0; fy[p] = gy - y0; }
  }
  return { w, h, c, fx, fy };
}
/* Las costas (LAND, el archivo de «La misma Luna»), anillo a anillo: [lat, lon, lat, lon, …] */
const costas = LAND => LAND.flatMap(p => p.split('|').map(r => { let x = 0, y = 0; return r.split(' ').flatMap((q, i) => { const [a, b] = q.split(',').map(Number); x = i ? x + a : a; y = i ? y + b : b; return [y / 10, x / 10]; }); }));
/* Los colores del mar: por encima de su nivel medio, cian; por debajo, naranja; del metro en adelante ya no cambia */
const TONOS = [[-1, 255, 224, 207], [-.75, 255, 154, 106], [-.35, 164, 86, 58], [-.12, 69, 48, 61], [0, 26, 33, 64], [.12, 29, 70, 99], [.35, 42, 134, 168], [.75, 94, 224, 255], [1, 216, 248, 255]], VERDE = [126, 232, 162], CALMA = [30, 38, 74];
const tono = v => { v = max(-1, min(1, v)); let j = 0; while (j < TONOS.length - 2 && v > TONOS[j + 1][0]) j++; const a = TONOS[j], b = TONOS[j + 1], f = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(n => round(a[n] + f * (b[n] - a[n]))); };
const TABLA = Uint32Array.from({ length: 513 }, (_, i) => { const [r, g, b] = tono(i / 256 - 1); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; });
function colorea(Q, Z, px) {
  const { c, fx, fy } = Q;
  for (let p = 0; p < c.length; p++) {
    const m = c[p]; if (m < 0) continue; const e = (m + 1) % NX ? m + 1 : m + 1 - NX, x = fx[p], a = Z[m] + (Z[e] - Z[m]) * x, b = Z[m + NX] + (Z[e + NX] - Z[m + NX]) * x, v = (a + (b - a) * fy[p] + 1) * 256;
    px[p] = TABLA[v < 0 ? 0 : v > 512 ? 512 : v | 0];
  }
}
/* Cuánto va la pleamar de una celda con la Luna: el coseno de su retraso. La onda de la Luna, contada desde que pasa por encima de
   ese sitio (o por el lado opuesto) y no desde Greenwich */
const HORAS = 1, LIMITE = cos(HORAS * MAREA.VEL.M2);
function conLaLuna(M) {
  const a = new Float32Array(N), b = new Float32Array(N); M.IX.forEach((m, i) => { const g = 2 * ((m % NX) - 179.5) * RAD, u = M.U[i * M.K], v = M.U[i * M.K + 1]; a[m] = u * cos(g) - v * sin(g); b[m] = u * sin(g) + v * cos(g); }); return [a, b];
}
function coincide(Q, M, px) {
  const [A, B] = conLaLuna(M), { c, fx, fy, w } = Q, en = (Z, p, m, e) => { const a = Z[m] + (Z[e] - Z[m]) * fx[p], b = Z[m + NX] + (Z[e + NX] - Z[m + NX]) * fx[p]; return a + (b - a) * fy[p]; };
  for (let p = 0; p < c.length; p++) {
    const m = c[p]; if (m < 0) continue; const e = (m + 1) % NX ? m + 1 : m + 1 - NX, a = en(A, p, m, e), b = en(B, p, m, e), f = max(0, min(1, (a / (Math.hypot(a, b) || 1) - LIMITE) * w / 40 + .5));
    px[p] = (255 << 24 | round(CALMA[2] + (VERDE[2] - CALMA[2]) * f) << 16 | round(CALMA[1] + (VERDE[1] - CALMA[1]) * f) << 8 | round(CALMA[0] + (VERDE[0] - CALMA[0]) * f)) >>> 0;
  }
}
/* Qué parte del mar, por superficie, tiene la pleamar a menos de una hora del paso de la Luna; vale: qué filas cuentan */
function parte(M, vale = () => true) {
  const [A, B] = conLaLuna(M); let si = 0, todo = 0;
  for (let m = 0; m < N; m++) if (M.ok[m]) { const la = 89.5 - floor(m / NX); if (!vale(la)) continue; const w = cos(la * RAD); todo += w; if (A[m] > LIMITE * Math.hypot(A[m], B[m])) si += w; }
  return si / todo;
}

/* La raya de pleamar, en trozos de una celda: [lat, lon, lat, lon, …]. En el mar de verdad, solo lejos de la costa y donde la marea
   levanta algo; en los dos, lejos de los polos */
function crestas(M, real) {
  const { Z, D, hondo } = M, L = [], lim = real ? 66 : 74;
  for (let j = 90 - lim; j < 90 + lim - 1; j++) for (let i = 0; i < NX; i++) {
    const a = j * NX + i, b = j * NX + (i + 1) % NX, c = b + NX, d = a + NX, A = D[a], B = D[b], C = D[c], E = D[d], n = (A > 0) + (B > 0) + (C > 0) + (E > 0);
    if (n === 0 || n === 4 || Z[a] < .03 || real && !(hondo[a] && hondo[b] && hondo[c] && hondo[d])) continue;
    const P = [], lado = (u, v, la, lo, dla, dlo) => { if ((u > 0) !== (v > 0)) { const f = u / (u - v); P.push(la + dla * f, lo + dlo * f); } }, la = 89.5 - j, lo = i - 179.5;
    lado(A, B, la, lo, 0, 1); lado(B, C, la, lo + 1, -1, 0); lado(E, C, la - 1, lo, 0, 1); lado(A, E, la, lo, -1, 0);
    if (P.length >= 4) L.push(P[0], P[1], P[2], P[3]);
  }
  return L;
}
/* Los puntos sin marea de la onda de la Luna, en mar abierto: allí donde, al dar una vuelta alrededor de una celda, la hora de la
   pleamar recorre las doce. [lat, lon, 1 si gira como las agujas del reloj y -1 si al revés, visto en el mapa] */
const ANILLO = r => { const l = []; for (let k = -r; k < r; k++) l.push([-r, k]); for (let k = -r; k < r; k++) l.push([k, r]); for (let k = r; k > -r; k--) l.push([r, k]); for (let k = r; k > -r; k--) l.push([k, -r]); return l; };
function quietos(M) {
  const re = new Float32Array(N), im = new Float32Array(N), L = []; M.IX.forEach((m, i) => { re[m] = M.U[i * M.K]; im[m] = M.U[i * M.K + 1]; });
  const cerca = ANILLO(1), en = (j, i, l) => l.map(([y, x]) => (j + y) * NX + (i + x + NX) % NX);
  const giros = l => { let v = 0; for (let k = 0; k < l.length; k++) { const a = l[k], b = l[(k + 1) % l.length]; v += Math.atan2(re[a] * im[b] - im[a] * re[b], re[a] * re[b] + im[a] * im[b]); } return round(v / (2 * Math.PI)); };
  for (let j = 90 - 66; j < 90 + 66; j++) for (let i = 0; i < NX; i++) {
    if (!M.hondo[j * NX + i]) continue; const q = en(j, i, cerca), v = giros(q); if (!v) continue;
    /* el sitio exacto: donde se anulan los dos planos que mejor pasan por las dos mitades de la onda en esas nueve celdas */
    const plan = Z => { let s = Z[j * NX + i], x = 0, y = 0; cerca.forEach((o, k) => { s += Z[q[k]]; y += o[0] * Z[q[k]]; x += o[1] * Z[q[k]]; }); return [s / 9, x / 6, y / 6]; }, [a, ax, ay] = plan(re), [b, bx, by] = plan(im), d = ax * by - ay * bx;
    L.push([89.5 - j - max(-1.5, min(1.5, (bx * a - ax * b) / d)), i - 179.5 + max(-1.5, min(1.5, (ay * b - a * by) / d)), v]);
  }
  const lejos = (a, b) => Math.hypot(a[0] - b[0], envuelve(a[1] - b[1]) * cos(a[0] * RAD)), P = [];
  for (const q of L) { const p = P.find(o => o[0][2] === q[2] && lejos(o[0], q) < 2.5); if (p) p.push(q); else P.push([q]); }
  /* A tres celdas tiene que seguir dando la vuelta: así caen los saltos entre dos mares que separa una tierra estrecha, y también dos
     vecinos que giran al contrario, que se anulan */
  return P.map(l => [0, 1, 2].map(k => l.reduce((a, q) => a + q[k], 0) / l.length)).filter(q => giros(en(floor(90 - q[0]), floor(q[1] + 180), ANILLO(3))) === q[2]);
}

return { NX, NY, LON0, ASPECTO, abre, prepara, alturas, alturasDibujo, donde, plano, lugar, lienzo, costas, envuelve, tono, colorea, coincide, parte, crestas, quietos, HORAS };
})();
