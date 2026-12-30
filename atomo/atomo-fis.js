/* Física de «Vacío para quién». Funciones puras, sin DOM y sin texto: las usan la página, la comprobación (atomo-check.js)
   y la nota del sitio. Lo que la exposición elige enseñar, y cada dato con su fuente, está en atomo-data.js.

   Sala 1, «El muro». Lo que no tiene carga cruza la materia sin enterarse hasta que toca algo, y la fracción que no ha
   tocado nada tras un grosor L es e^(−L/λ), con λ el camino medio: 1/(n·σ) si se conoce la sección eficaz σ de cada
   átomo, o 1/(μ/ρ · ρ) si se conoce el coeficiente de atenuación. Lo que tiene carga no encuentra hueco: pierde energía
   poco a poco y se para tras un alcance.

   Sala 2, «Los pisos». Aquí solo va lo que tiene solución exacta, el átomo de hidrógeno, y cómo se lee la tabla de las
   nubes (atomo-nube.js). La cuenta que hace esa tabla no viaja en la página: está en atomo-scf.js. Longitudes en radios de
   Bohr. */
const ATOMO = (() => {
  'use strict';

  /* ---------- constantes ---------- */
  /* CODATA 2022 (leídas en physics.nist.gov/cuu/Constants/Table/allascii.txt el 30-12-2026). NA, H, C y EV son exactas por
     definición desde 2019; el año luz, también (un año juliano por la velocidad de la luz), y la unidad astronómica. */
  const NA = 6.02214076e23, H = 6.62607015e-34, C = 299792458, EV = 1.602176634e-19;
  const A0 = 5.29177210544e-11;            /* radio de Bohr, m */
  const RP = 8.4075e-16, RP_U = 6.4e-19;   /* radio de carga del protón (cuadrático medio) y su incertidumbre, m */
  const MPME = 1836.152673426;             /* masa del protón entre la del electrón */
  const ME = 0.51099895069;                /* masa del electrón, MeV */
  const GF = 1.1663787e-5;                 /* constante de Fermi, GeV^-2 */
  const KE2 = 1.43996454;                  /* e²/(4πε0), MeV·fm: sale de α·ħc */
  const LY = 9460730472580800;             /* año luz, m */
  const UA = 149597870700, PC = UA * 648000 / Math.PI;      /* unidad astronómica y pársec, m */
  const HBARC = H / (2 * Math.PI) * C / EV;                 /* ħc, eV·m */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- sala 1: el muro ---------- */
  /* Un material: rho, g/cm3; za, el cociente Z/A de su tabla (electrones por unidad de masa atómica); Ze, los electrones de
     su unidad (un átomo, o una molécula de agua). masa, los gramos por mol de esa unidad; n, unidades por metro cúbico;
     hueco, el lado del cubo que le toca a cada una, en metros: con él se cuenta cuántas «de grosor» tiene un muro. */
  const masa = m => m.Ze / m.za;
  const n = m => m.rho * 1e6 * NA / masa(m);
  const hueco = m => Math.cbrt(1 / n(m));
  /* camino medio, en metros: con el coeficiente de atenuación μ/ρ (cm2/g) o con la sección eficaz σ (barns) de cada unidad */
  const caminoMu = (m, muRho) => 1e-2 / (muRho * m.rho);
  const caminoSigma = (m, barns) => 1 / (n(m) * barns * 1e-28);
  /* la fracción que cruza un grosor L sin tocar nada, y la que toca algo: cada una con su fórmula, que restando de 1 se
     perdería la más pequeña de las dos */
  const pasa = (L, lam) => Math.exp(-L / lam);
  const toca = (L, lam) => -Math.expm1(-L / lam);
  /* una recta entre dos puntos medidos [x, y], para leer el valor en x */
  const entre = ([x0, y0], [x1, y1], x) => y0 + (x - x0) / (x1 - x0) * (y1 - y0);

  /* Neutrinos. El espectro de los de la fusión de dos protones tiene la forma permitida de una desintegración beta, sin la
     corrección de Fermi: φ(E) ∝ E²·W·p, con W = Emax + me − E la energía del positrón y p su momento. Devuelve la energía
     media y la media de E², en MeV y MeV². */
  function espectroPP(Emax) {
    let s0 = 0, s1 = 0, s2 = 0; const N = 20000;
    for (let i = 0; i < N; i++) { const E = (i + .5) / N * Emax, W = Emax + ME - E, p = Math.sqrt(Math.max(0, W * W - ME * ME)), w = E * E * W * p; s0 += w; s1 += w * E; s2 += w * E * E; }
    return { media: s1 / s0, e2: s2 / s0 };
  }
  /* El choque de un neutrino con un núcleo entero (coherente): σ = G_F²·Q_W²·E²/(4π), con Q_W = N − (1 − 4·sen²θ_W)·Z, a
     energías en que el núcleo no se distingue por dentro (aquí, menos de 0,5 MeV). En m², con E² en MeV². */
  const cargaDebil = (Z, N, sin2) => N - (1 - 4 * sin2) * Z;
  const sigmaNucleo = (Z, N, e2, sin2) => GF * GF / (4 * Math.PI) * Math.pow(HBARC * 1e-9, 2) * 1e-6 * Math.pow(cargaDebil(Z, N, sin2), 2) * e2;
  /* y con un electrón, sacado de lo que mide un detector: choques por día en una masa con tantos electrones, y el flujo, por
     cm2 y segundo, del que salen. En m² por electrón */
  const sigmaElectron = (porDia, electrones, flujo) => porDia / 86400 / electrones / flujo * 1e-4;
  /* los núcleos de la unidad de un material: [Z, N, cuántos]. Si no los dice, es un solo átomo y N sale de su masa */
  const nucleos = m => m.nucleos || [[m.Ze, masa(m) - m.Ze, 1]];
  /* el camino medio de un neutrino en un material; nu lleva e2 (MeV²), sin2 y sigmaE (m² por electrón). soloE: contando solo
     los choques con electrones, que son los medidos */
  function caminoNu(m, nu) {
    const nuc = nucleos(m).reduce((s, [Z, N, k]) => s + k * sigmaNucleo(Z, N, nu.e2, nu.sin2), 0), el = m.Ze * nu.sigmaE;
    return { nucleo: nuc, electron: el, lam: 1 / (n(m) * (nuc + el)), soloE: 1 / (n(m) * el) };
  }

  /* lo que la cuenta necesita de los neutrinos, de sus datos (NEUTRINO): la energía media y la media de E², sen²θ_W y la
     sección eficaz con un electrón */
  /* El golpe que se lleva un núcleo: su energía de retroceso cuando un neutrino de energía E (MeV) le da de frente, que es
     el mayor posible, 2E²/(M + 2E), en eV. M, la masa del núcleo, de su número de unidades de masa atómica; la unidad, de
     un gramo por mol, que se aparta de la de CODATA en la décima cifra. Es lo que tendría que registrar un detector. */
  const UMA = 1e-3 / NA * C * C / EV / 1e6;                 /* MeV */
  const retroceso = (E, A) => 2 * E * E / (A * UMA + 2 * E) * 1e6;
  const neutrinos = d => { const s = espectroPP(d.emax); return { media: s.media, e2: s.e2, sin2: d.sin2, sigmaE: sigmaElectron(d.porDia, d.electrones, d.flujo) }; };
  /* la sección eficaz de un neutrón lento con la unidad de un material, en barns: lo que dispersa más lo que absorbe o, si
     está medida entera, lo que da la recta entre los dos puntos medidos más cercanos a su energía */
  const sigmaNeutron = (c, m) => { const s = c.sigma[m.id]; return s.medida ? entre(s.medida[0], s.medida[1], c.ev) : s.dis + s.abs; };

  /* Lo que tiene carga: llega hasta un alcance R, que su tabla da en g/cm2; entre la densidad, en metros. Las partículas de
     un haz no se paran todas a la misma hondura: aquí se reparten, por igual, entre a·R y b·R (a y b, en `reparto`, que es
     un supuesto de la exposición y no un dato). Devuelve la fracción que cruza un grosor L. */
  const alcance = (c, m) => c.alcance[m.id] / m.rho * 1e-2;
  const cruza = (L, R, [a, b]) => clamp((b * R - L) / ((b - a) * R), 0, 1);

  /* Hasta dónde llega una cosa (COSAS) en un material (MATERIALES), en metros: el camino medio de lo que no tiene carga y
     el alcance de lo que la tiene. Y la fracción que pasa un grosor L: sin tocar nada, lo que no tiene carga; frenado, lo
     que la tiene. nu: lo que da `neutrinos` */
  function camino(c, m, nu) {
    if (c.tipo === 'frena') return alcance(c, m);
    if (c.con === 'mu') return caminoMu(m, c.mu[m.id]);
    if (c.con === 'sigma') return caminoSigma(m, sigmaNeutron(c, m));
    if (c.con === 'nu') return caminoNu(m, nu).lam;
    return 0;
  }
  const fraccion = (c, m, L, nu) => c.tipo === 'libre' ? pasa(L, camino(c, m, nu)) : c.tipo === 'frena' ? cruza(L, alcance(c, m), c.reparto) : 0;

  /* Lo que se enseña «de cada 100» son los granos del dibujo: el grano que ocupa la centésima j del reparto (de 0 a 99)
     cruza si j + ½ < 100·p. Y nunca se dice «100» sin serlo, ni «0» quedando algo. de100 devuelve [tipo, n]: 'mas', más de
     n (99); 'menos', menos de n (1); 'cero', nada (menos de 1 entre NADA); 'n', n de cada 100. */
  const NADA = 1e-30;
  const granosQuePasan = p => clamp(Math.ceil(p * 100 - .5), 0, 100);
  function de100(p) {
    if (!(p >= NADA)) return ['cero', 0];
    const g = granosQuePasan(p);
    return g >= 100 ? ['mas', 99] : g <= 0 ? ['menos', 1] : ['n', g];
  }
  /* Lo que dice una calle: lo de de100, con lo suyo de cada clase. La mano no pasa. Lo que tiene carga y ya no cruza según
     el reparto se da como «menos de 1» hasta `cero` veces su alcance, y solo desde ahí como «0»: el reparto es un supuesto,
     y no dice cuántas se escapan por poco. */
  function dice(c, m, L, nu) {
    if (c.tipo === 'mano') return ['cero', 0];
    const p = fraccion(c, m, L, nu), d = de100(p);
    return c.tipo === 'frena' && d[0] === 'cero' && L < c.cero * alcance(c, m) ? ['menos', 1] : d;
  }
  /* dónde toca algo, o dónde se para, el grano que ocupa la parte q (de 0 a 1) del reparto, en metros desde la cara del muro */
  const dondeToca = (q, lam) => -lam * Math.log1p(-q);
  const dondePara = (q, R, [a, b]) => R * (a + (b - a) * q);

  /* Los grosores del mando: los de una serie redonda (1; 1,25; 1,6; 2…) en cada potencia de diez, en metros, de 10^desde a
     10^hasta, y luego en años luz hasta `al`. La casilla más cercana a cada hito (el diámetro de la Tierra, la distancia a
     una estrella) da el grosor justo del hito. Devuelve los grosores, en metros y de menor a mayor, y en qué casilla cae
     cada hito. */
  function casilla(x, L) {
    let k = 0; for (let i = 1; i < L.length; i++) if (Math.abs(Math.log(x / L[i])) < Math.abs(Math.log(x / L[k]))) k = i;
    return k;
  }
  function casillas(M, hitos) {
    const L = [];
    for (let e = M.desde; e <= M.hasta; e++) for (const s of M.serie) L.push(Number(s + 'e' + e));
    for (let e = 0; Math.pow(10, e) <= M.al; e++) for (const s of M.serie) if (s * Math.pow(10, e) <= M.al) L.push(s * Math.pow(10, e) * LY);
    const de = Object.create(null);
    for (const h of hitos || []) { const k = casilla(h.L, L); L[k] = h.L; de[h.id] = k; }
    return { L, de };
  }
  /* los hitos del mando, de lo que la exposición lee de otras (VECINAS): el diámetro de la Tierra, en metros, y la distancia
     que da la paralaje de Próxima, en milésimas de segundo de arco: 1000/plx pársecs */
  const hitos = v => [{ id: 'tierra', L: v.tierra }, { id: 'proxima', L: 1000 / v.proxima.plx * PC }];
  /* un grosor, como va en un enlace: en metros, con cinco cifras como mucho y su potencia de diez («2e-1», «1.2742e7») */
  const clave = x => { const [m, e] = x.toExponential(4).split('e'); return Number(m) + 'e' + Number(e); };

  /* Rutherford: la fracción de partículas alfa de energía E (MeV) que una lámina de grosor L desvía más de 90°. Con un solo
     choque: n·L·π·(d/2)², y d = Z1·Z2·e²/E, lo más que se acercan de frente. */
  const acercamiento = (Z1, Z2, E) => Z1 * Z2 * KE2 / E * 1e-15;      /* metros */
  const rebota = (m, L, Z1, Z2, E) => n(m) * L * Math.PI * Math.pow(acercamiento(Z1, Z2, E) / 2, 2);

  /* ---------- sala 2: el átomo de hidrógeno, exacto ---------- */
  /* la parte de la nube 1s que queda dentro de un radio x (en radios de Bohr), y el radio que encierra una parte p */
  const dentro1s = x => 1 - Math.exp(-2 * x) * (1 + 2 * x + 2 * x * x);
  const radio1s = p => { let a = 0, b = 60; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (dentro1s(m) < p) a = m; else b = m; } return (a + b) / 2; };
  /* dónde baja a `corte` (electrones por radio de Bohr al cubo) la densidad de N electrones en una órbita 1s de exponente z */
  const borde1s = (N, z, corte) => Math.log(N * z * z * z / (corte * Math.PI)) / (2 * z);
  /* cuánto del volumen de una esfera de ese radio (m) ocupa el protón, tomado como una esfera de radio RP */
  const lleno = radio => Math.pow(RP / radio, 3);
  /* «99,9999999999996 %»: lo que queda de quitarle x al 100 %, escrito sin restar: con los decimales que hacen falta para
     que se vea la primera cifra que no es un nueve. Devuelve [los decimales, sin la coma, y cuántos son]: ['9999999999996', 13] */
  function casiTodo(x) {
    const d = Math.max(0, -Math.floor(Math.log10(x * 100))), falta = Math.round(x * 100 * Math.pow(10, d));
    return [(BigInt(10) ** BigInt(d) - BigInt(falta)).toString().padStart(d, '0'), d];
  }

  /* ---------- sala 2: la tabla de las nubes ---------- */
  /* El radio que toca a la parte u (de 0 a 1) de una tabla de K radios que parten una nube en K partes iguales (el radio j
     deja dentro (j + ½)/K): entre dos de la tabla, en línea recta; antes del primero, como crece una nube junto al núcleo
     (con el cubo del radio); después del último, lo que ya venía creciendo. */
  function radioDe(q, u) {
    const K = q.length, x = u * K - .5;
    if (x <= 0) return q[0] * Math.cbrt(Math.max(0, u * K * 2));
    if (x >= K - 1) return q[K - 1] + (q[K - 1] - q[K - 2]) * (x - (K - 1));
    const i = Math.floor(x); return q[i] + (q[i + 1] - q[i]) * (x - i);
  }
  /* y al revés: la parte de la nube que esa tabla deja dentro de un radio r */
  function dentroDe(q, r) {
    let a = 0, b = 1; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (radioDe(q, m) < r) a = m; else b = m; }
    return (a + b) / 2;
  }

  return { NA, H, C, EV, A0, RP, RP_U, MPME, ME, GF, KE2, LY, UA, PC, HBARC, NADA,
    masa, n, hueco, caminoMu, caminoSigma, pasa, toca, entre, espectroPP, UMA, retroceso, cargaDebil, sigmaNucleo, sigmaElectron, nucleos, caminoNu, neutrinos, sigmaNeutron, alcance, cruza, camino, fraccion,
    granosQuePasan, de100, dice, dondeToca, dondePara, casillas, casilla, hitos, clave, acercamiento, rebota,
    dentro1s, radio1s, borde1s, lleno, casiTodo, radioDe, dentroDe };
})();
if (typeof module !== 'undefined') module.exports = ATOMO;
