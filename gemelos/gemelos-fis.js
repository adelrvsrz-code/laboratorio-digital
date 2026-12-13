/* Física de «El gemelo que vuelve más joven»: relatividad especial, exacta. Cuánto más despacio marcha un reloj que
   se mueve, y qué marcan dos relojes que se separan y vuelven a juntarse. Funciones puras, sin DOM y sin leer los
   datos: se cargan igual en el navegador y en Node (gemelos-check.js).

   La física de «El reloj que adelanta» (reloj-fis.js) es de primer orden en 1/c²: para la velocidad usa v²/(2c²),
   que vale en un satélite y no a 0,8 c. Aquí va la fórmula entera, y la comprobación exige que las dos coincidan
   donde deben.

   Precisión. A 10 m/s, γ − 1 vale 6 × 10⁻¹⁶, menos de lo que un número de doble precisión distingue al restar de 1;
   y junto a la velocidad de la luz pasa lo mismo con 1 − v/c. Por eso una velocidad no se guarda como v/c sino como
   g1 = γ − 1, y de él salen sin restas que cancelen v/c, lo que falta para c y lo que atrasa el reloj. */
const REL = (() => {
'use strict';
const C = 299792458;                 /* velocidad de la luz, m/s: exacta por definición del metro */
const G0 = 9.80665;                  /* aceleración normal de la gravedad, m/s²: exacta por convenio (CGPM, 1901) */
const ANO = 31557600;                /* año juliano, s: el de los años luz */
const MPH = 0.44704;                 /* una milla por hora, en m/s: exacta por definición de la milla */

/* ---------- el factor ---------- */
/* estado(g1): todo lo que hace falta saber de una velocidad, a partir de g1 = γ − 1.
     gamma   cuánto dura un segundo del reloj que se mueve, medido con el quieto
     beta    v/c
     falta   1 − v/c, sin calcularlo restando: 1 − β² = 1/γ², luego 1 − β = 1/(γ²·(1 + β))
     pierde  la parte de cada segundo del reloj quieto que el otro no llega a marcar: 1 − 1/γ = g1/γ */
function estado(g1) {
  const gamma = 1 + g1, beta = Math.sqrt(g1 * (2 + g1)) / gamma;
  return { g1, gamma, beta, falta: 1 / (gamma * gamma * (1 + beta)), pierde: g1 / gamma };
}
/* γ − 1 a partir de v/c, sin restar de 1: β²/(q·(1 + q)), con q = √(1 − β²) */
function g1DeBeta(b) { const q = Math.sqrt((1 - b) * (1 + b)); return b * b / (q * (1 + q)); }
const deBeta = b => estado(g1DeBeta(b));
const deV = v => deBeta(v / C);                               /* de una velocidad en m/s */
const deGamma = g => estado(g - 1);                           /* del factor publicado */
const deEnergia = (E, m) => estado(E / m - 1);                /* de la energía total y la masa, en la misma unidad */
/* lo que da para γ − 1 la fórmula de primer orden, la de los satélites: v²/(2c²) */
const lento = b => b * b / 2;
/* y al revés: la velocidad (en unidades de c) que esa fórmula pediría para un γ − 1 dado. Pasa de 1 en g1 = 1/2 */
const betaLenta = g1 => Math.sqrt(2 * g1);

/* El reloj de luz: un destello que va y viene entre dos espejos separados una distancia 1, en un reloj que pasa a
   velocidad beta. zigzag(beta) da, para un trayecto de espejo a espejo visto por quien ve pasar el reloj: t, lo que
   tarda (en unidades de lo que tarda en el reloj quieto); dx, lo que avanza el reloj mientras; camino, lo que recorre
   la luz. Sale de exigir que la luz vaya a la misma velocidad para todos: camino = t, con camino² = 1 + dx² y
   dx = beta·t. Es el teorema de Pitágoras, y t es γ. */
function zigzag(beta) { const t = 1 / Math.sqrt((1 - beta) * (1 + beta)), dx = beta * t; return { t, dx, camino: Math.hypot(1, dx) }; }

/* ---------- cambiar de punto de vista ---------- */
/* Un suceso es [t, x]: cuándo y dónde, con el tiempo en años y la distancia en años luz, de modo que la luz recorre
   una unidad de x por unidad de t. boost(u, e): el mismo suceso para quien se mueve a velocidad u (en unidades de c)
   respecto a quien lo midió: la transformación de Lorentz. */
function boost(u, e) { const g = 1 / Math.sqrt((1 - u) * (1 + u)); return [g * (e[0] - u * e[1]), g * (e[1] - u * e[0])]; }
/* la velocidad de algo que va a v para quien lo ve desde algo que va a u, y al revés: suma(u, v) es la de algo que
   va a v respecto a quien va a u */
const suma = (u, v) => (u + v) / (1 + u * v);
/* la rapidez, que es lo que de verdad se suma al encadenar dos cambios de punto de vista */
const rapidez = b => Math.atanh(b), deRapidez = f => Math.tanh(f);
/* el intervalo entre dos sucesos, Δt² − Δx²: lo que no cambia al cambiar de punto de vista */
const intervalo = (a, b) => (b[0] - a[0]) ** 2 - (b[1] - a[1]) ** 2;
/* el tiempo que marca un reloj que recorre los sucesos de `linea` en orden, en línea recta entre uno y otro */
function propio(linea) { let s = 0; for (let i = 1; i < linea.length; i++) s += Math.sqrt(Math.max(0, intervalo(linea[i - 1], linea[i]))); return s; }

/* ---------- el viaje de ida y vuelta ---------- */
/* viaje(beta, d): una nave sale de casa a velocidad beta hacia una estrella a d años luz, da la vuelta y regresa a la
   misma velocidad. Todo contado desde casa, que está en x = 0.
     A, B, C  salida, media vuelta y regreso
     T        años que pasan en casa; tau, los que pasan a bordo
     dNave    la distancia a la estrella medida desde la nave, en años luz
     k        el factor Doppler: cada cuántos años propios ve llegar cada gemelo los cumpleaños del otro mientras se
              alejan (y cuántos ve por año mientras se acercan)
     antes, despues   el instante de casa que la nave llama «ahora» justo antes y justo después de la media vuelta;
     salto    lo que hay entre los dos: 2·beta·d
     regreso  la velocidad de la nave que vuelve, vista desde la que va (y viceversa, con el signo cambiado) */
function viaje(beta, d) {
  const gamma = 1 / Math.sqrt((1 - beta) * (1 + beta)), T = 2 * d / beta;
  return {
    beta, d, gamma, T, tau: T / gamma, dNave: d / gamma, k: Math.sqrt((1 + beta) / (1 - beta)),
    antes: T / 2 - beta * d, despues: T / 2 + beta * d, salto: 2 * beta * d, regreso: suma(beta, beta),
    A: [0, 0], B: [T / 2, d], C: [T, 0],
  };
}
/* dónde está la nave cuando su reloj marca tau años: el suceso y el tramo (0, la ida; 1, la vuelta) */
function enNave(v, tau) {
  const t = v.gamma * tau, ida = tau <= v.tau / 2;
  return { e: [t, ida ? v.beta * t : v.d - v.beta * (t - v.T / 2)], tramo: ida ? 0 : 1, tau };
}
/* cada cuántos años se pone una marca para que en la línea de casa no haya más de `max`: el menor de `pasos` */
function pasoMarcas(T, max, pasos) { for (const p of pasos) if (T / p <= max) return p; return pasos[pasos.length - 1]; }
/* los cumpleaños de cada gemelo, uno cada `paso` años de su propio reloj: los de casa, sucesos; los de la nave,
   como los da enNave. El del regreso cuenta si cae justo */
function marcas(v, paso) {
  const casa = [], nave = [], eps = 1e-9;
  for (let k = 1; k * paso <= v.T + eps; k++) casa.push([k * paso, 0]);
  for (let j = 1; j * paso <= v.tau + eps; j++) nave.push(enNave(v, Math.min(j * paso, v.tau)));
  return { casa, nave };
}
/* el instante de casa que la nave llama «ahora» cuando está en el suceso e de su tramo: su línea de simultaneidad
   corta la de casa en t − beta·x a la ida y en t + beta·x a la vuelta */
const ahora = (v, e, tramo) => [e[0] + (tramo ? 1 : -1) * v.beta * e[1], 0];
/* Un destello de luz por cumpleaños, de cada gemelo hacia el otro. deCasa: de dónde sale, dónde alcanza a la nave y
   en qué tramo, y qué marca entonces el reloj de a bordo; deNave: lo mismo hacia casa. No entran los que saldrían
   en el reencuentro o después. */
function destellos(v, paso) {
  const deCasa = [], deNave = [], eps = 1e-9, b = v.beta;
  for (let k = 1; k * paso < v.T - eps; k++) {
    const t0 = k * paso, t1 = t0 / (1 - b), ida = t1 <= v.T / 2 + eps, t = ida ? t1 : (t0 + 2 * v.d) / (1 + b);
    deCasa.push({ sale: [t0, 0], llega: [t, t - t0], tramo: ida ? 0 : 1, tau: t / v.gamma });
  }
  for (let j = 1; j * paso < v.tau - eps; j++) {
    const q = enNave(v, j * paso);
    deNave.push({ sale: q.e, llega: [q.e[0] + q.e[1], 0], tramo: q.tramo, tau: q.tau });
  }
  return { deCasa, deNave };
}
/* Una media vuelta de verdad: pasar de +beta a −beta con una aceleración constante a (m/s²) medida a bordo. Dura
   tau segundos de a bordo, 2·(c/a)·atanh(beta), y t segundos de casa, 2·(c/a)·beta·γ. La del dibujo es instantánea. */
function giro(beta, a) { const g = 1 / Math.sqrt((1 - beta) * (1 + beta)); return { tau: 2 * C / a * Math.atanh(beta), t: 2 * C / a * beta * g }; }
/* la aceleración que nota algo que da vueltas a velocidad beta en un círculo de radio r (m): γ²·v²/r, en m/s² */
function centripeta(beta, r) { return (beta * C) ** 2 / ((1 - beta) * (1 + beta) * r); }

return { C, G0, ANO, MPH, estado, g1DeBeta, deBeta, deV, deGamma, deEnergia, lento, betaLenta, zigzag, boost, suma, rapidez, deRapidez, intervalo, propio, viaje, enNave, pasoMarcas, marcas, ahora, destellos, giro, centripeta };
})();
