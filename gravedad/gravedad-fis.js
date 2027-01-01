/* Física de «Cuánto hay que apretar»: lo que se lee en el suelo de una bola que no gira, con vacío fuera (la solución de
   Schwarzschild de la relatividad general), y por dónde va la luz que sale de él. Funciones puras, sin DOM y sin leer los
   datos: se cargan igual en el navegador y en Node (gravedad-check.js). Unidades del SI.

   La masa entra siempre como gm, la constante de gravitación por la masa, en m³/s²: es lo que se mide de un astro, con
   muchas más cifras que sus kilos. El «radio» R es el del contorno: lo que mide una vuelta a la bola entre 2·pi. Y
   x = rs/R dice lo apretada que está: casi 0 en la Tierra, 1 en el horizonte. Todo lo que sigue es exacto en ese modelo;
   lo que no lo es (la densidad media, la pelota) lo dice. */
const GRAV = (() => {
const C = 299792458;                      /* velocidad de la luz, m/s: exacta, por definición */

/* el radio del horizonte de una masa, en metros */
const rs = gm => 2 * gm / (C * C);

/* Integral elíptica simétrica de Carlson, por duplicación. De ella salen K y F. */
function rf(x, y, z) {
  for (let i = 0; i < 40; i++) {
    const l = Math.sqrt(x * y) + Math.sqrt(y * z) + Math.sqrt(z * x);
    x = (x + l) / 4; y = (y + l) / 4; z = (z + l) / 4;
  }
  return 1 / Math.sqrt((x + y + z) / 3);
}

/* Cuánto se desvía, en radianes, un rayo cuyo punto más cercano al centro es el suelo (x < 2/3; desde ahí no pasa).
   Fórmula cerrada de Darwin (1959); para x muy pequeño, su desarrollo, que no pierde cifras al restar pi. */
function desvio(x) {
  if (x >= 2 / 3) return Infinity;
  if (x < 1e-4) return 2 * x + (15 * Math.PI / 16 - 1) * x * x;
  const P = 1 / x, Q = Math.sqrt((P - 1) * (P + 3)), k2 = (Q - P + 3) / (2 * Q), s2 = (Q - P + 1) / (Q - P + 3);
  const K = rf(0, 1 - k2, 1), F = Math.sqrt(s2) * rf(1 - s2, 1 - k2 * s2, 1);
  return 4 * Math.sqrt(P / Q) * (K - F) - Math.PI;
}

/* Hasta qué inclinación, contada desde la vertical, escapa la luz que sale del suelo (Synge, 1966). Por encima de 1,5
   veces el horizonte escapa toda la que sale hacia arriba. Y la parte del cielo por la que sale: la de la luz que
   escapa, si la linterna la reparte por igual. */
const cono = x => x <= 2 / 3 ? Math.PI / 2 : Math.asin(Math.min(1, 1.5 * Math.sqrt(3) * x * Math.sqrt(1 - x)));
const escapa = x => x <= 2 / 3 ? 1 : 1 - Math.cos(cono(x));

/* El camino de un rayo que sale del suelo inclinado psi desde la vertical, seguido paso a paso (Runge-Kutta de orden 4).
   Con w = rs/r y fi el ángulo recorrido alrededor del centro, w'' = -w + 1,5·w². Devuelve sus puntos, [r/R, fi], y cómo
   acaba: «sale» (llega a `lejos` radios), «cae» (vuelve al suelo) o «gira» (da `vueltas` sin una cosa ni la otra). */
function rayo(x, psi, lejos = 8, vueltas = 6) {
  if (psi < 1e-9) return { pts: [[1, 0], [lejos, 0]], fin: 'sale' };
  let w = x, dw = -x * Math.sqrt(1 - x) / Math.tan(psi), fi = 0;
  const pts = [[1, 0]], wFin = x / lejos, f = w => -w + 1.5 * w * w;
  for (let i = 0; i < 400000; i++) {
    const h = Math.min(0.01, Math.max(1e-6, 0.02 * w / (Math.abs(dw) + 1e-300)));
    const k1 = dw, l1 = f(w), k2 = dw + h / 2 * l1, l2 = f(w + h / 2 * k1), k3 = dw + h / 2 * l2, l3 = f(w + h / 2 * k2),
      k4 = dw + h * l3, l4 = f(w + h * k3);
    w += h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); dw += h / 6 * (l1 + 2 * l2 + 2 * l3 + l4); fi += h;
    if (w <= wFin) { pts.push([lejos, fi]); return { pts, fin: 'sale' }; }
    if (w >= x && dw >= 0) { pts.push([1, fi]); return { pts, fin: 'cae' }; }
    pts.push([x / w, fi]);
    if (fi > vueltas * 2 * Math.PI) return { pts, fin: 'gira' };
  }
  return { pts, fin: 'gira' };
}
/* Las inclinaciones de n rayos que llevan cada uno la misma parte de la luz que sale hacia arriba: el cielo se reparte en
   n franjas de igual superficie y cada rayo sale por el medio de la suya. Contar los que escapan es leer la cifra. */
const reparto = n => Array.from({ length: n }, (_, i) => Math.acos(1 - (i + .5) / n));

/* Lo que se lee en el suelo de una masa gm con radio R. q: cuántas veces el horizonte, si se sabe justo (1,5 o 9/8).
     x       rs/R                                   q      R/rs
     peso    lo que marca una báscula, en m/s²: el de Newton entre la raíz de 1 - x
     beta    la velocidad de escape, medida en el sitio, entre la de la luz (la raíz de x: la misma de Newton)
     atraso  lo que pierde el reloj del suelo por cada segundo de uno lejano; lento, cuántos segundos lejanos dura uno suyo
     rojo    lo que se alarga la onda de la luz que sale, como fracción: por c, la velocidad a la que parecería alejarse
     marea   lo que cambia el tirón por cada metro de alto, en 1/s² (la misma de Newton, para quien cae)
     desvio  lo que se tuerce el rayo que pasa rozando, en radianes, o null si no pasa
     cono    la inclinación hasta la que escapa la luz, en radianes; escapa, la parte de la que sale hacia arriba */
function lecturas(gm, R, q) {
  const r = rs(gm), x = q ? 1 / q : r / R, f = Math.sqrt(1 - x);
  return {
    x, q: q || R / r, rs: r,
    peso: gm / (R * R) / f,
    beta: Math.sqrt(x), vesc: C * Math.sqrt(x),
    atraso: x / (1 + f), lento: 1 / f, rojo: x / (f * (1 + f)),
    marea: 2 * gm / (R * R * R),
    desvio: x < 2 / 3 ? desvio(x) : null, cono: cono(x), escapa: escapa(x),
  };
}
/* Dentro: el tiempo que como mucho pasa, en su propio reloj, para quien cruza el horizonte antes de llegar al centro; y
   el que tarda quien llega cayendo desde muy lejos sin hacer nada, que es menos de la mitad. */
const caida = gm => Math.PI * gm / (C * C * C);
const caidaLibre = gm => 4 / 3 * gm / (C * C * C);
/* De lejos: lo que pesa quien está quieto a una distancia d del centro, en m/s². No depende del tamaño de la bola. */
const tiron = (gm, d) => gm / (d * d) / Math.sqrt(1 - rs(gm) / d);
/* La densidad media, en kg/m³, con el volumen de una bola corriente: un convenio, porque ese volumen no es el de dentro.
   G: la constante de gravitación, para pasar de gm a kilos */
const densidad = (gm, R, G) => gm / G / (4 / 3 * Math.PI * R * R * R);
/* el ancho de la bola que tiene esa densidad media, en metros */
const anchoDe = (gm, ro, G) => 2 * Math.cbrt(3 * gm / G / (4 * Math.PI * ro));
/* Hasta dónde sube una pelota lanzada hacia arriba a v m/s desde el suelo, con el peso del sitio (g, en m/s²): la cuenta de
   Newton, que aquí basta porque la pelota va despacio. null si no vuelve */
function pelota(gm, R, g, v) { const k = v * v * R / (2 * gm); return k >= 1 ? null : v * v / (2 * g) / (1 - k); }

return { C, rs, rf, desvio, cono, escapa, rayo, reparto, lecturas, caida, caidaLibre, tiron, densidad, anchoDe, pelota };
})();
if (typeof module !== 'undefined') module.exports = GRAV;
