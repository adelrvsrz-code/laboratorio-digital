/* Matemáticas de «Suma de ondas»: transformada, síntesis, muestreo, plegado y la rueda que graba una cámara.
   Funciones puras, sin DOM: se cargan igual en el navegador y en Node (ondas-check.js).
   Un «espectro» es { n, media, A, F }: describe una curva periódica que, en la fracción de ciclo x (de 0 a 1), vale
     media + Σ A[k] · sin(2π·k·x + F[k]),   k = 1 … n/2
   A (amplitudes) y F (fases) son Float64Array de n/2 + 1 posiciones; la posición 0 no se usa. Con n puntos por ciclo
   hay n/2 armónicos, y la suma de todos pasa exactamente por los n puntos. */
const MAT = (() => {
const TAU = Math.PI * 2;
const CERO = 1e-9;                       /* por debajo de esto una amplitud es cero y su fase no significa nada */

/* transformada rápida de Fourier, in situ. re, im: partes real e imaginaria; longitud potencia de dos */
function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1;
    for (let k = 0; k < half; k++) {
      const ang = -TAU * k / len, cr = Math.cos(ang), ci = Math.sin(ang);
      for (let a = k; a < n; a += len) {
        const b = a + half, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
      }
    }
  }
}

/* de (a·cos + b·sin) a amplitud y fase de A·sin(… + F) */
function polar(a, b, A, F, k) {
  const amp = Math.hypot(a, b);
  A[k] = amp < CERO ? 0 : amp; F[k] = A[k] ? Math.atan2(a, b) : 0;
}

/* análisis: de los n puntos de un ciclo (n potencia de dos) a su espectro */
function analizar(y) {
  const n = y.length, h = n >> 1, re = Float64Array.from(y), im = new Float64Array(n);
  fft(re, im);
  const A = new Float64Array(h + 1), F = new Float64Array(h + 1);
  for (let k = 1; k < h; k++) polar(re[k] * 2 / n, -im[k] * 2 / n, A, F, k);
  polar(re[h] / n, 0, A, F, h);          /* el último armónico solo tiene parte coseno: alterna +, −, +, − */
  return { n, media: re[0] / n, A, F };
}

/* síntesis: los n puntos del ciclo que suman los armónicos encendidos (on[k] ≠ 0; sin on, todos) */
function sintetizar(esp, on) {
  const n = esp.n, h = n >> 1, re = new Float64Array(n), im = new Float64Array(n);
  re[0] = esp.media * n;
  for (let k = 1; k <= h; k++) {
    const A = esp.A[k]; if (!A || (on && !on[k])) continue;
    const a = A * Math.sin(esp.F[k]), b = A * Math.cos(esp.F[k]);
    if (k === h) { re[h] = a * n; continue; }
    re[k] = re[n - k] = a * n / 2; im[k] = b * n / 2; im[n - k] = -b * n / 2;      /* ya conjugado: la inversa es fft(conj) */
  }
  fft(re, im);
  const y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = re[i] / n;
  return y;
}

/* valor de la suma en la fracción de ciclo x, armónico a armónico; hasta: último armónico que cuenta */
function valor(esp, on, x, hasta) {
  const h = Math.min(hasta == null ? esp.A.length - 1 : hasta, esp.A.length - 1);
  let s = esp.media;
  for (let k = 1; k <= h; k++) { const A = esp.A[k]; if (A && !(on && !on[k])) s += A * Math.sin(TAU * k * x + esp.F[k]); }
  return s;
}

/* parte de la energía del trazo (media aparte) que recogen los armónicos encendidos, de 0 a 1.
   La energía es la media de los cuadrados: cada armónico aporta A²/2, y el último, que alterna, A². */
function energia(esp, on) {
  const h = esp.A.length - 1, par = esp.n === 2 * h; let tot = 0, got = 0;
  for (let k = 1; k <= h; k++) { const e = esp.A[k] * esp.A[k] * (par && k === h ? 2 : 1); tot += e; if (!on || on[k]) got += e; }
  return tot > 0 ? got / tot : 1;
}

/* Un tono de frecuencia r (en unidades del ritmo de muestreo) deja las mismas muestras que otro de frecuencia
   aparente(r), siempre entre 0 y ½. sentido(r): +1 si la onda aparente avanza como la real, −1 si va al revés. */
const aparente = r => Math.abs(r - Math.round(r));
const sentido = r => Math.sign(r - Math.round(r));
/* con m muestras por ciclo, el armónico k deja las mismas muestras que el armónico plegar(k, m), entre 0 y m/2 */
function plegar(k, m) { const a = k % m; return a > m / 2 ? m - a : a; }
/* último armónico que m muestras por ciclo distinguen sin ambigüedad: el mayor por debajo de m/2 */
const tope = m => Math.ceil(m / 2) - 1;

/* Sala 3, la rueda y la cámara: la misma cuenta, con otras unidades. Una rueda de n palas iguales da f vueltas por
   segundo y una cámara le hace F fotos por segundo. Entre dos fotos pasan por un punto fijo pasos(n, f, F) palas: es
   la «r» de la sala 2, con el hueco entre dos palas en el papel del ciclo y la foto en el de la muestra. En el vídeo,
   cada pala se junta con la que queda más cerca en la foto anterior, así que la rueda parece avanzar corto(r) huecos por
   foto, de −½ a ½: es aparente(r) con el signo de sentido(r). Con r entero, cada pala cae donde estaba otra y la rueda
   parece parada; con medio hueco, tan cerca queda de una como de otra y no hay un giro que ver.
   Una marca en una sola pala es otra rueda, de una pala: para ella n = 1. */
const pasos = (n, f, F) => n * f / F;
const corto = r => r - Math.round(r);
/* vueltas por segundo que da la rueda del vídeo; negativas, al revés */
const giroVisto = (n, f, F) => corto(pasos(n, f, F)) * F / n;
/* la parada número k: vueltas por segundo con las que pasan justo k palas entre dos fotos */
const parada = (k, n, F) => k * F / n;
/* la parada, si f queda a menos de tol de una; si no, f. Es el imán del mando: al arrastrarlo, las paradas tiran de él */
function aParada(f, n, F, tol) { const k = Math.round(pasos(n, f, F)), p = parada(k, n, F); return k >= 1 && Math.abs(p - f) < tol ? p : f; }
/* un valor del mando, llevado a su casilla: los múltiplos de paso, que tiene dos decimales como mucho */
const rejilla = (v, paso) => +(Math.round(v / paso) * paso).toFixed(2);
/* Las vueltas por segundo que da de verdad lo que gira cuando el mando marca v. El mando va en su unidad (porUnidad
   vueltas por segundo cada una) y a saltos de paso, así que casi ninguna parada cae en una casilla: se da por parada
   la casilla que le queda más cerca, y solo esa. Así, el «34,3 km/h» de un enlace o de las flechas del teclado es la
   parada justa y no un giro lentísimo, y las casillas vecinas siguen siendo lo que marcan */
function vueltasDe(v, paso, porUnidad, n, F) {
  const f = v * porUnidad, k = Math.round(pasos(n, f, F)), p = parada(k, n, F);
  return k >= 1 && rejilla(p / porUnidad, paso) === v ? p : f;
}
/* Una foto que dura lo suyo promedia lo que pasa mientras tanto. De un dibujo que se repite cada hueco, y que barre x
   huecos durante la foto, queda de su onda más lenta |sin(πx) / (πx)|: entera si no se mueve y nada si barre justo
   un hueco, o dos. Es el filtro de la sala 2 hecho con el obturador: promediar antes de medir. */
function contraste(x) { const a = Math.PI * Math.abs(x); return a < 1e-9 ? 1 : Math.abs(Math.sin(a) / a); }
/* contorno de un neumático, en metros, a partir de su medida: ancho en mm, perfil en % del ancho y llanta en pulgadas */
const contorno = R => Math.PI * (R.llanta * 25.4 + 2 * R.ancho * R.perfil / 100) / 1000;

/* Muestreo: m muestras por ciclo, a intervalos iguales. Devuelve las muestras (y), el último armónico que pasó
   (lim) y el espectro de la única curva con armónicos hasta m/2 que pasa por todas ellas (rec): es la que
   devolvería una reconstrucción ideal. Con filtrar, antes de medir se quitan los armónicos desde m/2. */
function muestrear(esp, m, filtrar) {
  const lim = filtrar ? tope(m) : esp.A.length - 1, y = new Float64Array(m);
  let media = 0;
  for (let j = 0; j < m; j++) { y[j] = valor(esp, null, j / m, lim); media += y[j] / m; }
  const hm = m >> 1, par = m % 2 === 0, A = new Float64Array(hm + 1), F = new Float64Array(hm + 1);
  for (let k = 1; k <= hm; k++) {
    let a = 0, b = 0;
    for (let j = 0; j < m; j++) { const t = TAU * k * j / m; a += y[j] * Math.cos(t); b += y[j] * Math.sin(t); }
    if (par && k === hm) polar(a / m, 0, A, F, k); else polar(a * 2 / m, b * 2 / m, A, F, k);
  }
  return { y, lim, rec: { n: m, media, A, F } };
}

/* formas de partida, de −1 a 1 en función de la fracción de ciclo. En un salto valen el punto medio, que es
   adonde converge la suma. Sus series exactas (ondas-check.js las compara con el análisis):
     cuadrada    4/π · Σ sin(2πkx)/k,                    k impar
     sierra     −2/π · Σ sin(2πkx)/k
     triángulo   8/π² · Σ (−1)^((k−1)/2) · sin(2πkx)/k²,  k impar
   «rizada» es una onda lenta con un rizo rápido encima: solo los armónicos 1 y RIZO. */
const RIZO = 11;
const FORMA = {
  seno: x => Math.sin(TAU * x),
  cuadrada: x => { const s = Math.sin(TAU * x); return Math.abs(s) < 1e-9 ? 0 : Math.sign(s); },
  sierra: x => x === 0 ? 0 : 2 * x - 1,
  triangulo: x => x < .25 ? 4 * x : x < .75 ? 2 - 4 * x : 4 * x - 4,
  rizada: x => .75 * Math.sin(TAU * x) + .3 * Math.sin(TAU * RIZO * x),
};
function forma(id, n, amp) {
  const f = FORMA[id], y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = amp * f(i / n);
  return y;
}

/* trazo a partir de unos pocos puntos [x, y] (x de 0 a 1, creciente; el primero y el último, a la misma altura):
   poligonal con las esquinas redondeadas, para que parezca dibujada a mano */
function desdePuntos(P, n) {
  const y = new Float64Array(n);
  for (let i = 0, j = 1; i < n; i++) {
    const x = i / n; while (P[j][0] < x) j++;
    const [x0, y0] = P[j - 1], [x1, y1] = P[j], t = (x - x0) / (x1 - x0), s = t * t * (3 - 2 * t);
    y[i] = y0 + (y1 - y0) * (.35 * t + .65 * s);
  }
  return y;
}

/* El trazo viaja en el enlace: PTS puntos (cada uno, la media de su tramo) con 256 niveles entre −TOPE y TOPE,
   en base64 para URL. Es una copia reconocible, no idéntica: al leerla se unen los puntos con rectas. */
const PTS = 128, TOPE = 1.1, B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function codificar(y) {
  const g = y.length / PTS, by = [];
  for (let p = 0; p < PTS; p++) {
    let s = 0; for (let i = 0; i < g; i++) s += y[p * g + i];
    by.push(Math.max(0, Math.min(255, Math.round((s / g / TOPE + 1) * 127.5))));
  }
  let out = '';
  for (let i = 0; i < PTS; i += 3) {
    const more = [i + 1 < PTS, i + 2 < PTS], v = by[i] << 16 | (more[0] ? by[i + 1] : 0) << 8 | (more[1] ? by[i + 2] : 0);
    out += B64[v >> 18] + B64[v >> 12 & 63] + (more[0] ? B64[v >> 6 & 63] : '') + (more[1] ? B64[v & 63] : '');
  }
  return out;
}
const LARGO = Math.ceil(PTS * 4 / 3);     /* caracteres que ocupa un trazo codificado */
function decodificar(str, n) {
  if (typeof str !== 'string' || str.length !== LARGO) return null;
  const v = [];
  for (const c of str) { const i = B64.indexOf(c); if (i < 0) return null; v.push(i); }
  const by = [];
  for (let i = 0; i < v.length; i += 4) {
    const q = v[i] << 18 | v[i + 1] << 12 | (v[i + 2] || 0) << 6 | (v[i + 3] || 0);
    by.push(q >> 16, q >> 8 & 255, q & 255);
  }
  const p = by.slice(0, PTS).map(b => (b / 127.5 - 1) * TOPE), y = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n * PTS - .5, a = Math.floor(u), t = u - a;
    y[i] = p[(a + PTS) % PTS] * (1 - t) + p[(a + 1) % PTS] * t;
  }
  return y;
}

return { TAU, fft, analizar, sintetizar, valor, energia, aparente, sentido, plegar, tope, pasos, corto, giroVisto, parada, aParada, rejilla, vueltasDe, contraste, contorno, muestrear, FORMA, RIZO, forma, desdePuntos, codificar, decodificar, PTS, TOPE, LARGO };
})();
