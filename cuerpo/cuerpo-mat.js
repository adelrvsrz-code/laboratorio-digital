/* Las cuentas de «El censo de tu cuerpo»: qué parte de las células que tienes hoy ya estaba hace un tiempo. Funciones puras,
   sin DOM ni texto: se cargan igual en el navegador y en Node (cuerpo-partes.js, cuerpo-check.js).
   Las duraciones de cuerpo-data.js son medidas; esto no: es el modelo que las convierte en cuántas quedan. Supone un cuerpo
   adulto que repone lo que pierde, siempre con el mismo número de células. No vale para los años en que se crece.

   Una duración (v) es una de estas; las listas van de la más corta a la más larga que dan los estudios, con la central en
   medio, y `i` dice cuál se toma (0, 1 o 2):
     { k: 'fija', d: [a, b, c], cv }     viven todas unos d días y se van al llegar a viejas; cv, cuánto se apartan de una a otra
     { k: 'azar', r: [a, b, c] }         cada año se cambia una parte r, le toque a la que le toque
     { k: 'edad', m: [a, b, c], T, C }   lo medido es su edad media, m años, en gente de T; crecen por igual hasta los C años y
                                         después se cambian al azar. De ahí sale r
     { k: 'baja', r: [x, y], e: [p, q] } al azar, pero cada vez menos: x al año a los p de edad, y a los q
     { k: 'siempre' }                    no se cambian
     { k: 'mezcla', de: [[peso, v], …] } de varias clases, cada una en su proporción
     { k: 'entre', de: [v, w] }          dos medidas que no coinciden: la corta, la larga y, en medio, su media
     null                                nadie lo ha medido en personas */
const CUE = (() => {
const ANO = 365.25;                                  /* días */

/* la normal: su altura en z y la parte que queda por encima (Abramowitz y Stegun, 26.2.17: error menor que 7,5·10⁻⁸) */
const altura = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function cola(z) {
  const t = 1 / (1 + .2316419 * Math.abs(z)), p = altura(z) * t * (.319381530 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? p : 1 - p;
}
/* Viven todas unos L días. Como cada día se va una tanda y entra otra, las hay de todas las edades por igual, y de hace t
   días queda 1 − t/L. Si unas duran algo más que otras (cv), el final se redondea: es el área, a partir de t, de la parte que
   llega a cada edad, entre L */
function fija(t, L, cv) {
  if (t <= 0) return 1; if (!cv) return Math.max(0, 1 - t / L);
  const s = cv * L, z = (t - L) / s; return Math.min(1, Math.max(0, s * (altura(z) - z * cola(z)) / L));
}
const azar = (t, r) => Math.exp(-r * t / ANO);
/* el recambio al año baja con la edad como una exponencial: x a los p años, y a los q */
const alAno = (v, edad) => v.r[0] * (v.r[1] / v.r[0]) ** ((edad - v.e[0]) / (v.e[1] - v.e[0]));
function baja(t, edad, v) {
  const k = Math.log(v.r[0] / v.r[1]) / (v.e[1] - v.e[0]);
  return Math.exp(-(alAno(v, edad - t / ANO) - alAno(v, edad)) / k);
}
/* La edad media, a los T años, de las células de un tejido que ha crecido por igual hasta los C y ha cambiado siempre una
   parte r al año: la suma, para cada edad a, de la parte que ya la tiene, que es e^(−ra) y, si a pasa de T − C, además lo que
   había crecido entonces, (T − a)/C. Con r = 0 es T − C/2 */
function edadMedia(r, T, C) {
  const q = T - C; if (r < 1e-9) return T - C / 2;
  return (1 - Math.exp(-r * q)) / r + Math.exp(-r * T) * ((C / r) * Math.exp(r * C) - (Math.exp(r * C) - 1) / (r * r)) / C;
}
/* y al revés: el recambio al año que da esa edad media */
const yaVistas = new Map();
function tasa(m, T, C) {
  const clave = m + '|' + T + '|' + C; if (yaVistas.has(clave)) return yaVistas.get(clave);
  let a = 0, b = 2; for (let i = 0; i < 90; i++) { const x = (a + b) / 2; if (edadMedia(x, T, C) > m) a = x; else b = x; }
  yaVistas.set(clave, (a + b) / 2); return (a + b) / 2;
}

/* qué parte de las células de hoy ya estaba hace t días, a los `edad` años; null si nadie lo ha medido */
function queda(v, t, edad, i) {
  if (!v) return null;
  switch (v.k) {
    case 'siempre': return 1;
    case 'fija': return fija(t, v.d[i], v.cv || 0);
    case 'azar': return azar(t, v.r[i]);
    case 'edad': return azar(t, tasa(v.m[i], v.T, v.C));
    case 'baja': return baja(t, edad, v);
    case 'mezcla': return v.de.reduce((s, [p, w]) => s + p * queda(w, t, edad, i), 0);
    case 'entre': return i === 1 ? (queda(v.de[0], t, edad, 1) + queda(v.de[1], t, edad, 1)) / 2 : queda(v.de[i / 2], t, edad, i);
  }
  throw new Error('duración desconocida: ' + v.k);
}
/* qué parte se cambia cada día */
function alDia(v, edad, i) {
  if (!v || v.k === 'siempre') return 0;
  switch (v.k) {
    case 'fija': return 1 / v.d[i];
    case 'azar': return v.r[i] / ANO;
    case 'edad': return tasa(v.m[i], v.T, v.C) / ANO;
    case 'baja': return alAno(v, edad) / ANO;
    case 'mezcla': return v.de.reduce((s, [p, w]) => s + p * alDia(w, edad, i), 0);
    case 'entre': return i === 1 ? (alDia(v.de[0], edad, 1) + alDia(v.de[1], edad, 1)) / 2 : alDia(v.de[i / 2], edad, i);
  }
}

/* Una parte del cuerpo lleva n (billones de células), kg (lo que pesan), v (cuánto duran) y, si por peso no es lo mismo que
   por número, vkg. modo: 'contar' o 'pesar' */
const tanto = (p, modo) => modo === 'pesar' ? p.kg : p.n;
const dura = (p, modo) => modo === 'pesar' && 'vkg' in p ? p.vkg : p.v;
/* Todo el cuerpo, de hace t días: de cada cien células, o de cada cien kilos de células, cuántas ya estaban con las duraciones
   más cortas, con las centrales y con las más largas (q), y cuántas son de tejidos que nadie ha medido (sin), que no se
   cuentan en ninguna de las tres */
function cuerpo(partes, modo, t, edad) {
  const q = [0, 0, 0]; let todo = 0, sin = 0;
  for (const p of partes) {
    const w = tanto(p, modo), v = dura(p, modo); todo += w;
    if (v) for (let i = 0; i < 3; i++) q[i] += w * queda(v, t, edad, i); else sin += w;
  }
  return { q: q.map(x => 100 * x / todo), sin: 100 * sin / todo };
}
/* Lo mismo, de cuando se era niño: ahí no llega el modelo, solo lo que se ha medido. p.nino: la parte que se sabe que sigue; 0,
   si se sabe que no queda nada; null, si no se sabe */
function infancia(partes, modo) {
  let todo = 0, q = 0, sin = 0;
  for (const p of partes) { const w = tanto(p, modo); todo += w; if (p.nino === null) sin += w; else q += w * p.nino; }
  return { q: [q, q, q].map(x => 100 * x / todo), sin: 100 * sin / todo };
}
/* billones de células nuevas al día */
const nuevas = (partes, edad) => partes.reduce((s, p) => s + p.n * alDia(p.v, edad, 1), 0);

/* Reparte `total` granos según lo que mide cada parte (pesos, positivos): a cada una los enteros que le tocan, y los que
   faltan, a las de mayor resto */
function reparto(pesos, total) {
  const suma = pesos.reduce((s, x) => s + x, 0), q = pesos.map(x => x / suma * total), n = q.map(Math.floor);
  const faltan = total - n.reduce((s, x) => s + x, 0), orden = q.map((x, i) => [x - n[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; k < faltan; k++) n[orden[k][1]]++;
  return n;
}
/* de n granos ordenados por cuándo se renuevan, los que siguen si queda la parte f */
const siguen = (n, f) => Math.round(n * f);

return { ANO, cola, fija, azar, baja, alAno, edadMedia, tasa, queda, alDia, tanto, dura, cuerpo, infancia, nuevas, reparto, siguen };
})();
