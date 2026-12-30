/* El átomo de «Los pisos», calculado. No viaja en la página: lo usan la herramienta que hace la tabla de las nubes
   (atomo-nube-gen.js) y la comprobación (atomo-check.js), que repite la cuenta. Funciones puras, sin DOM y sin texto.

   Un átomo calculado de dos maneras, las dos de campo medio y sin relatividad. Con exclusión, la aproximación local de la
   densidad (LDA: intercambio de Dirac y correlación de Vosko, Wilk y Nusair), con cada capa promediada en todas las
   direcciones y sin polarizar el espín, que es la cuenta que el NIST publica como referencia para validar programas
   («Atomic Reference Data for Electronic Structure Calculations», Kotochigova, Levine, Shirley, Stiles y Clark). Sin
   exclusión, el átomo de Hartree con todos los electrones en la misma órbita: cada uno nota el núcleo y la nube de los
   demás. Con uno o dos electrones las dos cuentas tienen que ser la misma, porque en el primer piso caben dos: el
   hidrógeno es exacto y el helio es el de Hartree en las dos. Unidades atómicas: longitudes en radios de Bohr y energías
   en hartrees. */
const SCF = (() => {
  'use strict';

  /* ---------- sala 2: campo autoconsistente en una malla logarítmica ---------- */
  /* r_i = r0·e^(i·h). Con P(r) = √r·y(x) y x = ln r, la ecuación radial es y'' = g·y, g = (l + ½)² + 2r²(V − E), sin
     primera derivada: se integra con Numerov. */
  function malla(Z, N, rmax) {
    N = N || 2600; rmax = rmax || 60; const r0 = 1e-6 / Z, h = Math.log(rmax / r0) / (N - 1), r = new Float64Array(N);
    for (let i = 0; i < N; i++) r[i] = r0 * Math.exp(i * h);
    return { r, h, N };
  }
  /* integra hacia fuera y cuenta los nodos: hay tantos como estados por debajo de E */
  function nodos(m, V, l, E) {
    const { r, h, N } = m, k = h * h / 12, L2 = (l + .5) * (l + .5);
    let g0 = L2 + 2 * r[0] * r[0] * (V[0] - E), g1 = L2 + 2 * r[1] * r[1] * (V[1] - E);
    let y0 = Math.pow(r[0], l + .5), y1 = Math.pow(r[1], l + .5), c = 0, dentro = false, s = 0;
    for (let i = 1; i < N - 1; i++) {
      const g2 = L2 + 2 * r[i + 1] * r[i + 1] * (V[i + 1] - E);
      let y2 = (2 * y1 * (1 + 5 * k * g1) - y0 * (1 - k * g0)) / (1 - k * g2);
      if (y2 * y1 < 0) c++;
      if (Math.abs(y2) > 1e150) { y1 *= 1e-150; y2 *= 1e-150; }
      y0 = y1; y1 = y2; g0 = g1; g1 = g2;
      /* pasado el último sitio en que el electrón cabe, la solución ya solo crece: más allá no hay nodos que contar, y con
         un paso tan grande para esa caída Numerov los inventaría */
      if (g2 < 0) { dentro = true; s = 0; } else if (dentro) { s += Math.sqrt(g2) * h; if (s > 40) break; }
    }
    return c;
  }
  /* el estado con `nod` nodos de momento angular l en el potencial V: su energía, por bisección, y P(r), normalizada */
  function estado(m, V, l, nod, Emin) {
    const { r, h, N } = m, k = h * h / 12, L2 = (l + .5) * (l + .5);
    let a = Emin, b = 0;
    if (nodos(m, V, l, b) <= nod) return null;                    /* no está ligado */
    for (let i = 0; i < 80 && b - a > 1e-13 * Math.max(1, Math.abs(a)); i++) { const e = (a + b) / 2; if (nodos(m, V, l, e) > nod) b = e; else a = e; }
    const E = (a + b) / 2, g = new Float64Array(N), y = new Float64Array(N);
    for (let i = 0; i < N; i++) g[i] = L2 + 2 * r[i] * r[i] * (V[i] - E);
    let im = N - 3; while (im > 2 && g[im] > 0) im--;             /* el último punto en que el electrón cabe con esa energía */
    im = Math.min(im + 1, N - 3);
    y[0] = Math.pow(r[0], l + .5); y[1] = Math.pow(r[1], l + .5);
    for (let i = 1; i < im; i++) y[i + 1] = (2 * y[i] * (1 + 5 * k * g[i]) - y[i - 1] * (1 - k * g[i - 1])) / (1 - k * g[i + 1]);
    const fuera = y[im];
    /* hacia dentro, desde donde ya no queda nada */
    let fin = N - 1; { let s = 0; for (let i = im; i < N - 1; i++) { s += Math.sqrt(Math.max(0, g[i])) * h; if (s > 45) { fin = i; break; } } }
    y[fin] = 1e-30; y[fin - 1] = y[fin] * Math.exp(Math.sqrt(Math.max(0, g[fin - 1])) * h);
    for (let i = fin - 1; i > im; i--) y[i - 1] = (2 * y[i] * (1 + 5 * k * g[i]) - y[i + 1] * (1 - k * g[i + 1])) / (1 - k * g[i - 1]);
    const f = fuera / y[im]; for (let i = im; i <= fin; i++) y[i] *= f; for (let i = fin + 1; i < N; i++) y[i] = 0;
    const P = new Float64Array(N); let s = 0;
    for (let i = 0; i < N; i++) { P[i] = Math.sqrt(r[i]) * y[i]; s += P[i] * P[i] * r[i]; }
    s = Math.sqrt(s * h); for (let i = 0; i < N; i++) P[i] /= s;
    return { E, P };
  }
  /* la integral acumulada de f·dr en la malla (f·r·dx), de orden cuatro */
  function acumula(m, f) {
    const { r, h, N } = m, F = new Float64Array(N), w = i => f[i] * r[i];
    F[0] = f[0] * r[0] / 2;                                       /* de 0 a r0: f ≈ f0·(s/r0) como mucho; no pesa */
    for (let i = 0; i < N - 1; i++) {
      const d = i === 0 ? (5 * w(0) + 8 * w(1) - w(2)) / 12 : i === N - 2 ? (5 * w(N - 1) + 8 * w(N - 2) - w(N - 3)) / 12 : (-w(i - 1) + 13 * w(i) + 13 * w(i + 1) - w(i + 2)) / 24;
      F[i + 1] = F[i] + d * h;
    }
    return F;
  }
  /* el potencial de la nube de carga (Hartree) de una densidad dada por D(r) = 4πr²ρ: Q(r)/r + ∫_r^∞ D/s ds */
  function hartree(m, D) {
    const { r, N } = m, Q = acumula(m, D), f = new Float64Array(N); for (let i = 0; i < N; i++) f[i] = D[i] / r[i];
    const G = acumula(m, f), V = new Float64Array(N); for (let i = 0; i < N; i++) V[i] = Q[i] / r[i] + (G[N - 1] - G[i]);
    return V;
  }
  /* intercambio y correlación locales, por electrón (e) y su potencial (v), para una densidad rho. Intercambio de Dirac;
     correlación de Vosko, Wilk y Nusair (1980), el ajuste a Ceperley y Alder sin polarizar. */
  const VWN = { A: .0310907, x0: -.10498, b: 3.72744, c: 12.9352 };
  function xc(rho) {
    if (!(rho > 1e-300)) return { e: 0, v: 0 };
    const ex = -.7385587663820224 * Math.cbrt(rho), rs = Math.cbrt(3 / (4 * Math.PI * rho)), x = Math.sqrt(rs);
    const { A, x0, b, c } = VWN, X = x * x + b * x + c, X0 = x0 * x0 + b * x0 + c, Q = Math.sqrt(4 * c - b * b), at = Math.atan(Q / (2 * x + b)), q2 = Q * Q + (2 * x + b) * (2 * x + b);
    const ec = A * (Math.log(x * x / X) + 2 * b / Q * at - b * x0 / X0 * (Math.log((x - x0) * (x - x0) / X) + 2 * (b + 2 * x0) / Q * at));
    const dec = A * (2 / x - (2 * x + b) / X - 4 * b / q2 - b * x0 / X0 * (2 / (x - x0) - (2 * x + b) / X - 4 * (b + 2 * x0) / q2));
    return { e: ex + ec, v: 4 / 3 * ex + ec - x / 6 * dec };
  }
  /* Las capas de un átomo neutro de Z electrones en su estado fundamental, hasta el zinc: [n, l, electrones]. El orden de
     llenado es 1s 2s 2p 3s 3p 4s 3d, con las dos excepciones de siempre (cromo y cobre). */
  function capas(Z) {
    const orden = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2]], c = []; let q = Z;
    for (const [nn, l] of orden) { const cabe = 2 * (2 * l + 1), k = Math.min(q, cabe); if (k > 0) c.push([nn, l, k]); q -= k; }
    if (q > 0) throw new Error('capas(): solo hasta Z = 30');
    if (Z === 24 || Z === 29) { c.find(o => o[0] === 4)[2] = 1; c.find(o => o[0] === 3 && o[1] === 2)[2]++; }
    return c.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  /* El campo autoconsistente. modo 'lda': las capas de `conf`, cada electrón en el campo del núcleo, de toda la nube y del
     intercambio y la correlación locales. modo 'hartree': todos los electrones (N) en la misma órbita 1s, cada uno en el
     campo del núcleo y de los otros N − 1. Devuelve la energía total, las de cada órbita, la malla, D(r) = 4πr²ρ de cada
     capa y la del átomo entero. */
  function scf(Z, conf, modo, opt) {
    opt = opt || {}; const m = malla(Z, opt.N, opt.rmax), { r, h, N } = m, Ne = conf.reduce((s, o) => s + o[2], 0), mezcla = opt.mezcla || .35;
    /* para empezar, el átomo de Thomas y Fermi (con el ajuste de Latter a su función de apantallamiento): solo es el punto
       de partida, y lo que sale no depende de él */
    let V = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const x = r[i] * Math.cbrt(Z) / .8853, q = Math.sqrt(x), fi = 1 / (1 + .02747 * q + 1.243 * x - .1486 * x * q + .2302 * x * x + .007298 * x * x * q + .006944 * x * x * x);
      V[i] = -(1 + (Z - 1) * fi) / r[i];
    }
    let orb = null, D = null, VH = null, Eant = 0, E = 0, vueltas = 0;
    const propio = modo === 'hartree' ? (Ne - 1) / Ne : 1;
    for (; vueltas < (opt.vueltas || 300); vueltas++) {
      orb = conf.map(([nn, l]) => estado(m, V, l, nn - l - 1, -Z * Z / (2 * nn * nn) * 1.2 - 2));
      if (orb.some(o => !o)) throw new Error('scf(): una órbita no queda ligada, Z = ' + Z);
      D = new Float64Array(N); conf.forEach(([, , q], j) => { const P = orb[j].P; for (let i = 0; i < N; i++) D[i] += q * P[i] * P[i]; });
      VH = hartree(m, D);
      const Vs = new Float64Array(N); let eH = 0, eV = 0, eXC = 0;
      for (let i = 0; i < N; i++) {
        const rho = D[i] / (4 * Math.PI * r[i] * r[i]), f = modo === 'lda' ? xc(rho) : { e: 0, v: 0 }, w = D[i] * r[i] * h;
        Vs[i] = -Z / r[i] + propio * VH[i] + f.v; eH += w * VH[i]; eV += w * f.v; eXC += w * f.e;
      }
      const suma = conf.reduce((s, [, , q], j) => s + q * orb[j].E, 0);
      /* la energía se saca con el potencial de entrada, que es con el que se han calculado las órbitas */
      let eEnt = 0; for (let i = 0; i < N; i++) eEnt += D[i] * r[i] * h * (V[i] + Z / r[i]);
      E = suma - eEnt + propio * eH / 2 + eXC;
      let dif = 0; for (let i = 0; i < N; i++) { dif = Math.max(dif, Math.abs(Vs[i] - V[i]) * r[i]); V[i] += mezcla * (Vs[i] - V[i]); }
      if (dif < (opt.tol || 1e-9) && Math.abs(E - Eant) < 1e-10) break;
      Eant = E;
    }
    const porCapa = conf.map(([, , q], j) => { const P = orb[j].P, d = new Float64Array(N); for (let i = 0; i < N; i++) d[i] = q * P[i] * P[i]; return d; });
    return { Z, conf, E, eps: orb.map(o => o.E), m, D, porCapa, vueltas };
  }
  const lda = (Z, opt) => scf(Z, capas(Z), 'lda', opt);
  const sinExclusion = (Z, N, opt) => scf(Z, [[1, 0, N === undefined ? Z : N]], 'hartree', opt);

  /* Dónde acaba la nube: el radio, de fuera adentro, en que la densidad sube a `corte` electrones por radio de Bohr al cubo */
  function borde(m, D, corte) {
    const { r, N } = m, rho = i => D[i] / (4 * Math.PI * r[i] * r[i]);
    for (let i = N - 2; i >= 0; i--) if (rho(i) >= corte) { const a = Math.log(rho(i)), b = Math.log(Math.max(rho(i + 1), 1e-300)); return r[i] * Math.pow(r[i + 1] / r[i], (a - Math.log(corte)) / (a - b)); }
    return 0;
  }
  /* K radios que parten en K partes iguales los electrones de una distribución D(r): el radio que deja dentro (j + ½)/K */
  function cuantiles(m, D, K) {
    const F = acumula(m, D), tot = F[m.N - 1], q = []; let i = 0;
    for (let j = 0; j < K; j++) { const t = (j + .5) / K * tot; while (i < m.N - 2 && F[i + 1] < t) i++; q.push(m.r[i] + (m.r[i + 1] - m.r[i]) * (t - F[i]) / (F[i + 1] - F[i])); }
    return q;
  }
  return { VWN, malla, nodos, estado, acumula, hartree, xc, capas, scf, lda, sinExclusion, borde, cuantiles };
})();
if (typeof module !== 'undefined') module.exports = SCF;
