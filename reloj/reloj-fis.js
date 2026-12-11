/* Física de «El reloj que adelanta»: a qué ritmo marcha un reloj en órbita respecto a uno en tierra, y qué le pasa a
   una posición calculada con relojes que no van a la par. Funciones puras, sin DOM y sin leer los datos: se cargan
   igual en el navegador y en Node (reloj-check.js). Unidades del SI: metros, segundos, radianes.

   El ritmo. Un reloj a distancia r del centro de la Tierra, que se mueve a velocidad v (medida sin girar con ella),
   marcha respecto a uno en reposo sobre el geoide a un ritmo que se aparta de 1 en
       LG − GM/(r·c²) − v²/(2·c²)
   a primer orden en 1/c² (Ashby, «Relativity in the Global Positioning System», Living Reviews in Relativity 6,
   2003). El segundo término es la gravedad: cuanto más arriba, menos hondo se está en su pozo, y el reloj adelanta. El tercero es la velocidad:
   atrasa. LG reúne lo que atrasa al reloj de tierra, el potencial de la gravedad en el geoide y el giro de la Tierra,
   que juntos valen lo mismo en todo el nivel del mar. En una órbita circular de radio a, v² = GM/a, y el ritmo queda
   en LG − 3·GM/(2·a·c²): negativo cerca de la Tierra, positivo lejos. */
const FIS = (() => {
'use strict';
const C = 299792458;                 /* velocidad de la luz, m/s: exacta por definición del metro */
const GM = 3.986004418e14;           /* constante gravitatoria geocéntrica, m³/s² (WGS 84; la que usa Ashby) */
const LG = 6.969290134e-10;          /* potencial del geoide entre c², sin dimensiones: constante de definición de la UAI
                                        (resolución B1.9 de 2000), la que liga el tiempo terrestre con el geocéntrico */
const RE = 6378137;                  /* radio ecuatorial, m (WGS 84): las alturas se cuentan desde él */
const OMEGA = 7.2921151467e-5;       /* velocidad de giro de la Tierra, rad/s (WGS 84) */
const J2 = 1.08263e-3;               /* achatamiento dinámico: solo para comprobar LG contra sus componentes */
const DIA_SID = 2 * Math.PI / OMEGA; /* lo que tarda la Tierra en dar una vuelta respecto a las estrellas, s */

/* ---------- órbitas circulares ---------- */
const velocidad = a => Math.sqrt(GM / a);
const periodo = a => 2 * Math.PI * Math.sqrt(a * a * a / GM);
const radioDe = T => Math.cbrt(GM * (T / (2 * Math.PI)) ** 2);           /* el radio que da ese periodo */

/* ---------- el ritmo del reloj ---------- */
/* ritmoEn(r, v): lo que se aparta de 1 el ritmo de un reloj a distancia r y velocidad v respecto al de tierra,
   separado en sus dos causas. grav, por la gravedad (y por lo que ya atrasa el reloj de tierra); vel, por la
   velocidad; neto, la suma. Positivo: adelanta. */
function ritmoEn(r, v) {
  const grav = LG - GM / (r * C * C), vel = -v * v / (2 * C * C);
  return { grav, vel, neto: grav + vel };
}
/* lo mismo para una órbita circular de radio a */
const ritmo = a => ritmoEn(a, velocidad(a));
/* el radio en el que los dos efectos se anulan, y el ritmo de un reloj en reposo muy lejos de la Tierra */
const CRUCE = 1.5 * GM / (C * C * LG), LEJOS = LG;
/* En una órbita de excentricidad e y semieje a, el reloj adelanta y atrasa además una vez por vuelta, porque sube y
   frena, baja y acelera. excentrica(a, e) es la amplitud de ese vaivén, en segundos: 2·√(GM·a)·e/c². */
const excentrica = (a, e) => 2 * Math.sqrt(GM * a) * e / (C * C);
/* Lo que se desajustan los relojes al sincronizarlos con señales alrededor de un circuito que gira con la Tierra
   (efecto Sagnac): 2·ω·A/c², con A el área que encierra el circuito proyectada sobre el ecuador, en m². */
const sagnac = area => 2 * OMEGA * area / (C * C);

/* ---------- la posición, en un corte plano ---------- */
/* El modelo de la sala 2 es un corte: el centro de la Tierra en (0, 0), el receptor en lo alto, en (0, RE), y cada
   satélite en la órbita de radio a, a un ángulo fi de la vertical del receptor (positivo hacia la derecha). Tres
   satélites y tres incógnitas (dos de posición y el reloj del receptor) hacen aquí el papel de los cuatro satélites
   y las cuatro incógnitas del espacio.

   medir(a, lista, dt): lo que tiene delante el receptor cuando los relojes de los satélites van dt segundos
   adelantados y nadie lo ha descontado. lista: [{ fi, s }], con s = ±1, el sentido en que gira cada satélite.
     P       dónde está de verdad el receptor
     verdad  dónde estaba cada satélite al emitir
     sats    dónde lo cree el receptor: donde estará dt después, porque busca en las efemérides la hora que dice el
             satélite
     rhos    la distancia que mide a cada uno con un reloj propio perfecto: la real menos c·dt, porque la señal
             parece haber salido más tarde de lo que salió */
function medir(a, lista, dt) {
  const w = velocidad(a) / a * dt, P = [0, RE], en = f => [a * Math.sin(f), a * Math.cos(f)];
  const verdad = lista.map(o => en(o.fi));
  return { P, verdad, sats: lista.map(o => en(o.fi + o.s * w)), rhos: verdad.map(q => Math.hypot(q[0] - P[0], q[1] - P[1]) - C * dt) };
}
/* altura de un satélite sobre el horizonte del receptor */
const elevacion = q => Math.atan2(q[1] - RE, Math.abs(q[0]));

/* resuelve A·x = g para m = 2 o 3 incógnitas (eliminación con pivote) */
function resolver(A, g, m) {
  const M = A.slice(0, m).map((f, i) => f.slice(0, m).concat(g[i]));
  for (let k = 0; k < m; k++) {
    let p = k; for (let i = k + 1; i < m; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    [M[k], M[p]] = [M[p], M[k]];
    for (let i = k + 1; i < m; i++) { const f = M[i][k] / M[k][k]; for (let j = k; j <= m; j++) M[i][j] -= f * M[k][j]; }
  }
  const x = [0, 0, 0];
  for (let k = m - 1; k >= 0; k--) { let s = M[k][m]; for (let j = k + 1; j < m; j++) s -= M[k][j] * x[j]; x[k] = s / M[k][k]; }
  return x;
}
/* fijar(sats, rhos, conReloj, ini): la posición que mejor casa con las distancias medidas, por mínimos cuadrados
   (Gauss-Newton), partiendo de ini. Con conReloj se busca además el error b del reloj del receptor, que suma c·b a
   todas las distancias: es lo que hace un receptor de verdad. Devuelve p, la posición; b, en segundos (negativo: el
   receptor concluye que su reloj atrasa); res, lo que queda sin casar (raíz de la media de los cuadrados, m); it, las
   vueltas que ha dado. */
function fijar(sats, rhos, conReloj, ini) {
  const n = sats.length, m = conReloj ? 3 : 2;
  let x = ini[0], z = ini[1], b = 0, it = 0;
  const resto = i => Math.hypot(x - sats[i][0], z - sats[i][1]) + b - rhos[i];
  while (it < 60) {
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], g = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const dx = x - sats[i][0], dz = z - sats[i][1], d = Math.hypot(dx, dz), J = [dx / d, dz / d, 1], r = d + b - rhos[i];
      for (let p = 0; p < m; p++) { g[p] += J[p] * r; for (let q = 0; q < m; q++) A[p][q] += J[p] * J[q]; }
    }
    const s = resolver(A, g, m);
    x -= s[0]; z -= s[1]; if (conReloj) b -= s[2];
    it++;
    if (Math.hypot(s[0], s[1], conReloj ? s[2] : 0) < 1e-7) break;
  }
  let q = 0; for (let i = 0; i < n; i++) q += resto(i) ** 2;
  return { p: [x, z], b: b / C, res: Math.sqrt(q / n), it };
}

return { C, GM, LG, RE, OMEGA, J2, DIA_SID, velocidad, periodo, radioDe, ritmoEn, ritmo, CRUCE, LEJOS, excentrica, sagnac, medir, elevacion, fijar };
})();
