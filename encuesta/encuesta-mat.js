/* Cuentas de «Cuánto margen tiene una encuesta». Funciones puras, sin DOM ni texto: se cargan igual en el navegador y en Node
   (encuesta-check.js, encuesta-tablas-gen.js y las notas). Necesitan BASEAZAR (base-azar.js).

   La moneda. Una serie es una cadena de ceros y unos: 0, cara; 1, cruz.
     ENC.serie(semilla, i, n)       la serie i de esa semilla: n tiradas de una moneda sin trucar
     ENC.rachas(s, min)             los tramos seguidos de la misma cara, de `min` tiradas o más: [desde, hasta]
     ENC.larga(s), ENC.cruces(s)    su racha más larga; cuántas cruces lleva
     ENC.pLarga(n, k)               de n tiradas, probabilidad de una racha de k o más
     ENC.pmf(n, k, p)               probabilidad de k aciertos en n intentos
   La encuesta. Todo en puntos de porcentaje; p, de 0 a 1.
     ENC.margen(p, n, N)            el margen de 95 de cada 100 al preguntar a n personas en un país de N
     ENC.encuesta(semilla, i, K, N) la encuesta i de esa semilla: pregunta de una en una, sin repetir a nadie, en un país de N
                                    personas en el que K dicen que sí
   Dos encuestas.
     ENC.tabla(n, p), ENC.saca(t, u)    la binomial de una encuesta entera, para sacarla con un solo número al azar
     ENC.separa(a, b, d)            si el país no cambia, probabilidad de que dos encuestas se separen d puntos o más
     ENC.pares(semilla, a, b, v)    la separación de v pares de encuestas en un país que no cambia
     ENC.sesgo(p, r)                cuánto se va una encuesta si los del sí contestan r veces más
     ENC.vale(p, e)                 el tamaño de una muestra perfecta que se equivoca lo mismo
     ENC.normal(z)                  la normal acumulada: qué parte de los casos queda por debajo de z desviaciones
   Los datos.
     ENC.urnas(s), ENC.cuentas(s)   lo que guardan las tablas de encuesta-tablas.js */
const ENC = (() => {
const { azar } = BASEAZAR, { sqrt, abs, min, max, round, floor } = Math;

/* ---------- la moneda ---------- */
/* cada serie, y cada encuesta, gasta su propio tramo de la serie de la semilla: así no cambia si cambia cuántas hay o cuánto
   dura la de al lado. TRAMO son más números de los que pide la más larga */
const TRAMO = 131072;
function serie(semilla, i, n) { const r = azar(semilla, i * TRAMO); let s = ''; for (let k = 0; k < n; k++) s += r() < .5 ? '0' : '1'; return s; }
function rachas(s, minimo = 1) {
  const l = []; let a = 0;
  for (let k = 1; k <= s.length; k++) if (k === s.length || s[k] !== s[a]) { if (k - a >= minimo) l.push([a, k - 1]); a = k; }
  return l;
}
const larga = s => rachas(s).reduce((m, [a, b]) => max(m, b - a + 1), 0), cruces = s => [...s].filter(c => c === '1').length;
/* v[j]: probabilidad de llegar hasta aquí sin ninguna racha de k y con una de j en marcha */
function pLarga(n, k) {
  if (k <= 1) return n > 0 ? 1 : 0; if (k > n) return 0;
  let v = Array(k).fill(0); v[1] = 1;
  for (let i = 1; i < n; i++) { const w = Array(k).fill(0); for (let j = 1; j < k; j++) { w[1] += v[j] / 2; if (j + 1 < k) w[j + 1] += v[j] / 2; } v = w; }
  return 1 - v.reduce((a, b) => a + b, 0);
}

/* ---------- la encuesta ---------- */
const Z = 1.96;                                                        /* las desviaciones que abarcan 95 de cada 100 casos */
/* el último factor es lo que se gana por no repetir a nadie: solo cuenta si se pregunta a una parte grande del país */
const margen = (p, n, N = Infinity) => 100 * Z * sqrt(p * (1 - p) / n * (N === Infinity ? 1 : max(0, N - n) / (N - 1)));

/* CORTES: a cuántas personas se puede parar, los números de dos cifras significativas de 10 a 100 000. REJILLA: dónde se
   apunta cómo va la encuesta, para dibujar su hilo: todos los CORTES, las primeras 300 personas de una en una y, desde ahí, 400
   puntos cada vez que la muestra se multiplica por diez */
const CORTES = []; for (let d = 1; d <= 1000; d *= 10) for (let k = 10; k < 100; k++) CORTES.push(k * d); CORTES.push(100000);
const REJILLA = (() => {
  const l = new Set(CORTES); for (let n = 9; n <= 300; n++) l.add(n); for (let i = 0; i <= 2000; i++) { const n = round(10 ** (i / 400)); if (n > 300) l.add(n); }
  return [...l].sort((a, b) => a - b);
})();
const PUESTO = new Map(REJILLA.map((n, i) => [n, i]));
/* v[j]: cuántas han dicho que sí de las primeras REJILLA[j]. Se pregunta de una en una, y la probabilidad de que la siguiente
   diga que sí son los síes que quedan por preguntar entre toda la gente que queda. `sigue(n)` la lleva hasta n personas, o hasta
   que no queda nadie; lo ya preguntado no se repite */
function encuesta(semilla, i, K, N) {
  const r = azar(semilla, i * TRAMO), v = new Uint32Array(REJILLA.length); let a = 0, k = 0, j = 0;
  return {
    v, get hechos() { return j; },
    sigue(n) { for (; j < REJILLA.length && REJILLA[j] <= n && REJILLA[j] <= N; j++) { for (const h = REJILLA[j]; a < h; a++) if (r() < (K - k) / (N - a)) k++; v[j] = k; } return j; },
  };
}

/* ---------- binomial ---------- */
/* Los valores que pueden salir, a menos de nueve desviaciones de la media, con lo que llevan acumulado. Se parte del más
   probable y se va a los lados multiplicando; al final se reparte para que sumen 1, así que no hace falta ningún factorial */
function tabla(n, p) {
  const m = min(n, floor((n + 1) * p)), d = Math.ceil(9 * sqrt(n * p * (1 - p))) + 2, k0 = max(0, m - d), k1 = min(n, m + d), c = new Float64Array(k1 - k0 + 1), o = p / (1 - p);
  c[m - k0] = 1; for (let k = m; k < k1; k++) c[k + 1 - k0] = c[k - k0] * o * (n - k) / (k + 1); for (let k = m; k > k0; k--) c[k - 1 - k0] = c[k - k0] * k / (n - k + 1) / o;
  let s = 0; for (const x of c) s += x; let t = 0; for (let i = 0; i < c.length; i++) { t += c[i] / s; c[i] = t; }
  c[c.length - 1] = 1; return { n, k0, c };
}
function saca(t, u) { let a = 0, b = t.c.length - 1; while (a < b) { const m = (a + b) >> 1; if (t.c[m] > u) b = m; else a = m + 1; } return t.k0 + a; }
const hasta = (t, k) => k < t.k0 ? 0 : k >= t.k0 + t.c.length ? 1 : t.c[k - t.k0];                           /* probabilidad de k o menos */
const pmf = (n, k, p) => { const t = tabla(n, p); return hasta(t, k) - hasta(t, k - 1); };
/* la normal acumulada: cerca del centro, la serie de potencias; en las colas, la fracción continua */
function normal(z) {
  const x = abs(z), d = Math.exp(-x * x / 2) / sqrt(2 * Math.PI); let s;
  if (x < 3) { let t = x, u = x; for (let k = 3; t > 1e-17 * u; k += 2) u += t *= x * x / k; s = .5 + d * u; }
  else { let f = 0; for (let k = 60; k > 0; k--) f = k / (x + f); s = 1 - d / (x + f); }
  return z < 0 ? 1 - s : s;
}

/* ---------- dos encuestas ---------- */
/* a, b: { n, p }. El país que no cambia de idea es el que reúne a las dos: su porcentaje es el de todas las respuestas juntas */
const junta = (a, b) => (a.n * a.p + b.n * b.p) / (a.n + b.n);
function separa(a, b, d) {
  const q = junta(a, b), A = tabla(a.n, q), B = tabla(b.n, q), e = 1e-9; let s = 0;
  for (let i = 0; i < A.c.length; i++) {
    const x = (A.k0 + i) / a.n, w = A.c[i] - (i ? A.c[i - 1] : 0);
    s += w * (hasta(B, floor((x - d / 100) * b.n + e)) + 1 - hasta(B, Math.ceil((x + d / 100) * b.n - e) - 1));
  }
  return s;
}
function pares(semilla, a, b, veces) {
  const q = junta(a, b), A = tabla(a.n, q), B = tabla(b.n, q), r = azar(semilla), l = [];
  for (let i = 0; i < veces; i++) { const x = saca(A, r()) / a.n, y = saca(B, r()) / b.n; l.push(100 * (y - x)); }
  return l;
}
/* de cada 100 personas, 100·p son del sí; si contestan r veces más que las otras, en la encuesta pesan r veces más */
const sesgo = (p, r) => 100 * (p * r / (p * r + 1 - p) - p), veces = (p, q) => q / (1 - q) / (p / (1 - p));
const vale = (p, e) => p * (1 - p) / (e / 100) ** 2;

/* ---------- los datos ---------- */
/* Los signos con que se escriben: los de base 64, seis bits cada uno */
const SIGNOS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function bytes(s) { const l = []; let v = 0, n = 0; for (const c of s) { const k = SIGNOS.indexOf(c); if (k < 0) break; v = (v << 6 | k) & 0xffff; n += 6; if (n >= 8) { n -= 8; l.push(v >> n & 255); } } return l; }
/* Las encuestas que se pudieron comprobar, de menos a más gente. De cada una, cuánta gente contó más que la anterior (en grupos
   de siete bits, el último sin marca) y, en dos bytes, los puntos de más o de menos en centésimas */
function urnas(s) {
  const b = bytes(s), m = [], e = []; let i = 0, ya = 0;
  while (i < b.length) { let d = 0, k = 1, x; do { x = b[i++]; d += (x & 127) * k; k *= 128; } while (x > 127); ya += d; const y = b[i++] << 8 | b[i++]; m.push(ya); e.push((y > 32767 ? y - 65536 : y) / 100); }
  return { m: Uint32Array.from(m), e: Float32Array.from(e), n: m.length };
}
/* una lista de números de 0 a 4 095, con dos signos cada uno */
const cuentas = s => { const l = []; for (let i = 0; i < s.length; i += 2) l.push(SIGNOS.indexOf(s[i]) * 64 + SIGNOS.indexOf(s[i + 1])); return l; };
const escribe = l => l.map(x => SIGNOS[x >> 6] + SIGNOS[x & 63]).join('');

return { TRAMO, Z, CORTES, REJILLA, PUESTO, serie, rachas, larga, cruces, pLarga, pmf, normal, margen, encuesta, tabla, saca, hasta, junta, separa, pares, sesgo, veces, vale, urnas, cuentas, escribe };
})();
