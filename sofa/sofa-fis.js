/* Cuentas de «Sin moverte del sofá». Funciones puras, sin DOM y sin texto: las usan la página, la comprobación
   (sofa-check.js) y la nota del sitio. Los datos, cada uno con su fuente, están en sofa-data.js.

   Sala 1, «Respecto a qué». Una velocidad lo es respecto a algo, y cada referencia nueva añade una flecha: el giro de la
   Tierra, su órbita, la vuelta del Sol a la galaxia y el movimiento de la galaxia respecto al fondo de microondas. Las
   flechas son vectores de tres componentes y se suman como tales. Aquí van todas en ejes galácticos: x, hacia el centro
   de la galaxia; y, hacia donde gira (longitud 90°); z, hacia su polo norte. Velocidades en km/s.
     · El giro depende de la latitud: la distancia al eje, sobre el elipsoide, por la velocidad angular.
     · La órbita sale de la elipse de Kepler del centro de masas de la Tierra y la Luna, con sus elementos medios: la
       velocidad es un vector del plano de la eclíptica que da una vuelta al año.
     · La del Sol respecto al fondo de microondas es una medida, y la del Sol en la galaxia, otra: la de la galaxia
       respecto al fondo sale de restarlas.
   Sala 2, «Por qué no lo notas». Lo que se nota no es la velocidad sino lo que cambia, y aquí se compara con el peso: lo
   que el giro quita a la vertical, lo que tira el Sol (que no se nota, porque la Tierra cae con uno; queda la marea) y lo
   que tira la galaxia. El día más corto es un modelo: una Tierra rígida, con la forma de hoy. */
const SOFA = (() => {
  const RAD = Math.PI / 180, TAU = Math.PI * 2, AU = 1.495978707e11, DIA = 86400;
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], modulo = a => Math.hypot(a[0], a[1], a[2]);
  const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k], unidad = a => por(a, 1 / modulo(a));
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  /* un vector de módulo v hacia la longitud l y la latitud b, en grados */
  const hacia = (v, l, b) => [v * Math.cos(b * RAD) * Math.cos(l * RAD), v * Math.cos(b * RAD) * Math.sin(l * RAD), v * Math.sin(b * RAD)];
  /* y al revés: [módulo, longitud, latitud] */
  const rumbo = a => { const v = modulo(a); return [v, (Math.atan2(a[1], a[0]) / RAD + 360) % 360, Math.asin(a[2] / v) / RAD]; };

  /* ---------- la Tierra que gira ---------- */
  /* E: el elipsoide (a, el radio en el ecuador, en metros; f, el achatamiento; w, la velocidad angular, en radianes por
     segundo; ge y gp, la gravedad en el ecuador y en los polos). La distancia al eje de un punto de latitud geográfica
     lat, al nivel del mar */
  function alEje(lat, E) { if (Math.abs(lat) >= 90) return 0; const e2 = E.f * (2 - E.f), s = Math.sin(lat * RAD); return E.a / Math.sqrt(1 - e2 * s * s) * Math.cos(lat * RAD); }      /* en un polo, cero justo: el coseno de 90 grados no lo da */
  /* lo que tarda en dar una vuelta respecto a las estrellas, en segundos */
  const vuelta = E => TAU / E.w;
  /* la velocidad del giro, en m/s, con una vuelta cada T segundos (si no se dice, la de verdad) */
  const giro = (lat, E, T) => alEje(lat, E) * TAU / (T || vuelta(E));
  /* La gravedad a una latitud, en m/s², como se mide: ya lleva restado lo que quita el giro de hoy (fórmula de Somigliana) */
  function gravedad(lat, E) {
    const e2 = E.f * (2 - E.f), s2 = Math.sin(lat * RAD) ** 2, k = (1 - E.f) * E.gp / E.ge - 1;
    return E.ge * (1 + k * s2) / Math.sqrt(1 - e2 * s2);
  }
  /* lo que el giro quita a la vertical, en m/s²: la aceleración hacia el eje, w²·r, por el coseno de la latitud */
  const quita = (lat, E, T) => { const w = TAU / (T || vuelta(E)); return w * w * alEje(lat, E) * Math.cos(lat * RAD); };
  /* Qué parte del peso quita el giro con una vuelta cada T segundos. El peso es el que habría sin giro: la gravedad de hoy
     más lo que el giro de hoy le quita. Con el giro de verdad es un cálculo; con otro, un modelo: la Tierra no cambia de
     forma. De 0 a 1 en el ecuador; pasado de 1, uno saldría despedido */
  const partePeso = (lat, E, T) => quita(lat, E, T) / (gravedad(lat, E) + quita(lat, E));
  /* la vuelta con la que no se pesaría nada en el ecuador, en segundos */
  const vueltaSinPeso = E => TAU * Math.sqrt(E.a / (E.ge + E.w * E.w * E.a));

  /* ---------- la órbita ---------- */
  /* O: los elementos medios (a, en unidades astronómicas; e; L, la longitud media, y peri, la del perihelio, en grados, con
     lo que cambian por siglo: [valor, cambio]; gm, la constante del Sol, en m³/s²; ecl, la oblicuidad, en grados).
     dias: días desde el mediodía del 1 de enero de 2000. Devuelve la velocidad en ejes de la eclíptica, en km/s. */
  function kepler(M, e) { let E = M + e * Math.sin(M); for (let i = 0; i < 8; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); return E; }
  function orbitaEcl(dias, O) {
    const t = dias / 36525, e = O.e[0] + O.e[1] * t, peri = (O.peri[0] + O.peri[1] * t) * RAD, M = (O.L[0] + O.L[1] * t) * RAD - peri;
    const E = kepler(M % TAU, e), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
    const k = Math.sqrt(O.gm / (O.a * AU * (1 - e * e))) / 1e3, vx = -k * Math.sin(nu), vy = k * (e + Math.cos(nu)), c = Math.cos(peri), s = Math.sin(peri);
    return [vx * c - vy * s, vx * s + vy * c, 0];
  }
  /* de la eclíptica al ecuador, y del ecuador a la galaxia (GAL: la matriz, que es un convenio) */
  function aGalaxia(v, O, GAL) {
    const c = Math.cos(O.ecl * RAD), s = Math.sin(O.ecl * RAD), q = [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
    return GAL.map(f => punto(f, q));
  }
  /* El día del año, de 1 a 365, en el año de la cuenta: los días desde 2000 de su mediodía */
  const diasDe = (dia, O) => O.ano0 + dia - 1;
  const orbita = (dia, O, GAL) => aGalaxia(orbitaEcl(diasDe(dia, O), O), O, GAL);
  /* la velocidad media de la órbita en el tiempo, de una elipse: la de una circunferencia del mismo semieje, por lo poco que
     la aparta la excentricidad (desarrollo en serie hasta e⁴) */
  const orbitaMedia = O => { const e = O.e[0]; return Math.sqrt(O.gm / (O.a * AU)) / 1e3 * (1 - e * e / 4 - 3 * e ** 4 / 64); };
  /* cuánto inclina la luz de las estrellas una velocidad v, en km/s: en segundos de arco */
  const aberracion = (v, c) => v / c / RAD * 3600;

  /* ---------- las flechas grandes ---------- */
  /* G: sol.fondo [v, l, b], lo que mide el dipolo; sol.galaxia [U, V, W], hacia el centro, hacia donde gira y hacia el polo.
     Devuelve los tres vectores: el Sol respecto al fondo (sf), el Sol en la galaxia (sg) y la galaxia respecto al fondo (gf) */
  function grandes(G) { const sf = hacia(...G.fondo), sg = G.sol.slice(); return { sf, sg, gf: resta(sf, sg) }; }
  /* Las flechas de una referencia, de la más grande a la más pequeña, para el día `dia`. Cada una: id y v, su vector.
     El giro no lleva vector: su dirección cambia con la hora, y aquí no hay hora */
  function cadena(ref, dia, G, O, GAL) {
    const g = grandes(G), o = orbita(dia, O, GAL), l = [];
    if (ref === 'fondo') l.push({ id: 'galaxia', v: g.gf });
    if (ref === 'fondo' || ref === 'galaxia') l.push({ id: 'sol', v: g.sg });
    if (ref !== 'eje' && ref !== 'suelo') l.push({ id: 'orbita', v: o });
    return l;
  }
  /* la velocidad de la Tierra respecto a una referencia ese día, en km/s: el módulo de la suma */
  const tierra = (ref, dia, G, O, GAL) => modulo(cadena(ref, dia, G, O, GAL).reduce((s, f) => suma(s, f.v), [0, 0, 0]));
  /* A lo largo del año: la menor y la mayor, con su día, y la del Sol, que no cambia */
  function alAno(ref, G, O, GAL) {
    let min = [Infinity, 0], max = [-Infinity, 0];
    for (let d = 1; d <= 365; d++) { const v = tierra(ref, d, G, O, GAL); if (v < min[0]) min = [v, d]; if (v > max[0]) max = [v, d]; }
    const g = grandes(G);
    return { min, max, sol: ref === 'fondo' ? modulo(g.sf) : ref === 'galaxia' ? modulo(g.sg) : 0 };
  }
  /* El plano en que se dibuja cada referencia: dos ejes perpendiculares de módulo 1. Con el fondo o la galaxia, el que
     contiene las dos flechas grandes (la primera, a lo largo de la galaxia respecto al fondo); con el Sol, el de la
     eclíptica, visto desde su norte. Lo que se sale del plano no se dibuja: se dice. */
  function plano(ref, G, O, GAL) {
    if (ref === 'fondo' || ref === 'galaxia') { const g = grandes(G), e1 = unidad(g.gf), e2 = unidad(resta(g.sg, por(e1, punto(g.sg, e1)))); return [e1, e2]; }
    return [aGalaxia([1, 0, 0], O, GAL), aGalaxia([0, 1, 0], O, GAL)];
  }
  const proyecta = (v, p) => [punto(v, p[0]), punto(v, p[1])];
  /* cómo cae la flecha del Sol sobre la de la galaxia: cuánto va en contra, cuánto de través y el ángulo entre las dos */
  function contra(G) {
    const g = grandes(G), e = unidad(g.gf), a = punto(g.sg, e), t = Math.sqrt(Math.max(0, punto(g.sg, g.sg) - a * a));
    return { contra: -a, traves: t, angulo: Math.acos(a / modulo(g.sg)) / RAD };
  }

  /* ---------- lo que se nota ---------- */
  /* lo que tira el Sol a la distancia media de la Tierra, en m/s², y lo que cambia de un lado a otro de la Tierra: la marea */
  const tiraSol = O => O.gm / (O.a * AU) ** 2;
  const mareaSol = (O, E) => 2 * O.gm * E.a / (O.a * AU) ** 3;
  /* una aceleración dada en km/s por cada millón de años, en m/s² */
  const porMillon = (x, ANO) => x * 1e3 / (1e6 * ANO);

  /* ---------- el día ---------- */
  /* El día del año (1 a 365) de una fecha del calendario: mes de 1 a 12. El 29 de febrero cuenta como el 28 */
  const MESES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  function diaDe(mes, d) { let n = Math.min(d, MESES[mes - 1]); for (let m = 1; m < mes; m++) n += MESES[m - 1]; return n; }
  function fechaDe(dia) { let m = 0, d = dia; while (d > MESES[m]) { d -= MESES[m]; m++; } return [m + 1, d]; }

  return { RAD, AU, DIA, suma, resta, punto, modulo, por, unidad, cruz, hacia, rumbo, alEje, vuelta, giro, gravedad, quita, partePeso, vueltaSinPeso,
    kepler, orbitaEcl, aGalaxia, diasDe, orbita, orbitaMedia, aberracion, grandes, cadena, tierra, alAno, plano, proyecta, contra, tiraSol, mareaSol, porMillon, diaDe, fechaDe };
})();
if (typeof module !== 'undefined') module.exports = SOFA;
