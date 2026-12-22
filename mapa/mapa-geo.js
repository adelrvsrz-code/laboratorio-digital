/* Geometría de «El mapa que miente»: una esfera, los mapas planos que se hacen de ella y lo que cada uno le hace a
   una figura. Funciones puras, sin DOM: se cargan igual en el navegador y en Node (mapa-check.js, que las mide
   contra casos con solución exacta y contra los valores de PROJ, y las notas del sitio).

   La Tierra es aquí una esfera de radio R, el radio medio de la IUGG. Los ángulos van en radianes: longitud λ hacia
   el este, latitud φ hacia el norte. Un punto es también un vector unitario (x hacia λ = 0 en el ecuador, y hacia
   λ = 90° E, z hacia el polo norte). En un mapa, x crece hacia la derecha e y hacia arriba, en radios de la esfera:
   una unidad del mapa es un radio terrestre a la escala nominal del mapa.

   Los mapas (cada uno, un objeto con la misma forma, descrita en `cilindrico`):
     - la familia cilíndrica: x = λ, y = ∫ cos^p φ dφ. El exponente p dice cuánto se estira un meridiano a cada
       latitud (cos^p φ), mientras que un paralelo se estira siempre lo mismo, 1/cos φ, porque todos se dibujan igual
       de largos que el ecuador. Con p = 1 las dos cosas se compensan y el mapa conserva las superficies (Lambert,
       1772); con p = 0 los meridianos conservan su longitud (equirrectangular); con p = −1 el meridiano se estira
       lo mismo que el paralelo y el mapa conserva las formas (Mercator, 1569);
     - Gall-Peters, el cilíndrico que conserva las superficies con la escala justa a 45°;
     - Equal Earth (Šavrič, Patterson y Jenny, 2018), que conserva las superficies con los meridianos curvos;
     - el acimutal equidistante centrado en el polo norte, que conserva las distancias y los rumbos desde su centro;
     - Winkel Tripel (1921), que no conserva nada exactamente: la media del equirrectangular y el de Aitoff.
   Lo que un mapa agranda una figura se mide de dos maneras: por su borde, sin aproximar (`medida`), en los mapas que
   tratan igual a todas las longitudes; y sumando sobre una muestra de sus puntos (RAS.factor, en mapa-ras.js), que
   vale para cualquiera y sirve además para comprobar la primera. */
const GEO = (() => {
'use strict';
const PI = Math.PI, TAU = 2 * PI, MEDIO = PI / 2, RAD = PI / 180;
const R = 6371.0088;                                   /* km: radio medio de la Tierra (IUGG) */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- la esfera ---------- */
const vec = (lon, lat) => { const c = Math.cos(lat); return [c * Math.cos(lon), c * Math.sin(lon), Math.sin(lat)]; };
const lonlat = v => [Math.atan2(v[1], v[0]), Math.asin(clamp(v[2], -1, 1))];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/* el ángulo entre dos vectores unitarios, sin perder cifras cuando casi coinciden */
function angulo(a, b) {
  const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0];
  return Math.atan2(Math.sqrt(x * x + y * y + z * z), dot(a, b));
}
/* El giro que lleva el punto (λ = 0, φ = 0) al punto (lon, lat) dejando el norte arriba: Rz(lon)·Ry(−lat). Sus
   columnas son, en ese punto, el vector del punto, el este y el norte. Es una matriz 3 × 3 escrita por filas. Mover
   una figura de un centro a otro «con el norte arriba» es deshacer el giro de su centro y hacer el del nuevo. */
function giro(lon, lat) {
  const cl = Math.cos(lat), sl = Math.sin(lat), co = Math.cos(lon), so = Math.sin(lon);
  return [cl * co, -so, -sl * co, cl * so, co, -sl * so, sl, 0, cl];
}
const lleva = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const trae = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
/* Dónde hay que poner el centro de una figura para que su punto o (un vector en el marco propio de la figura, donde
   el centro es (1, 0, 0)) caiga sobre el punto q de la esfera: es lo que hace falta para arrastrarla cogida por
   cualquier sitio. La latitud del centro sale de la tercera componente (o_x sen φ + o_z cos φ = q_z) y la longitud,
   de lo que falta por girar. Si q queda más cerca del polo de lo que la figura puede llevar ese punto, se queda en
   lo más cerca que llega. */
function centroPara(o, q) {
  const A = Math.hypot(o[0], o[2]), alfa = Math.atan2(o[2], o[0]);
  const lat = clamp(Math.asin(clamp(q[2] / (A || 1), -1, 1)) - alfa, -MEDIO, MEDIO);
  const wx = o[0] * Math.cos(lat) - o[2] * Math.sin(lat);
  return [envuelve(Math.atan2(q[1], q[0]) - Math.atan2(o[1], wx)), lat];
}
/* una longitud, llevada a (−π, π] */
function envuelve(l) { l = (l + PI) % TAU; return (l <= 0 ? l + TAU : l) - PI; }

/* ---------- superficies ---------- */
/* La integral de sen φ dλ a lo largo de un anillo cerrado cuyos lados son rectas en el plano (λ, φ), que es como se
   dan las siluetas: su valor absoluto es la superficie que encierra, en estereorradianes. Cada lado tiene integral
   exacta. El anillo es una lista de pares [lon, lat] en grados. */
function integralAnillo(ring) {
  let s = 0;
  for (let i = 0, n = ring.length; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], dl = (b[0] - a[0]) * RAD, f1 = a[1] * RAD, f2 = b[1] * RAD, df = f2 - f1;
    s += Math.abs(df) < 1e-12 ? dl * Math.sin(f1) : dl * (Math.cos(f1) - Math.cos(f2)) / df;
  }
  return s;
}
/* la superficie de una silueta (todos sus anillos; un hueco se recorre al revés y resta), en estereorradianes */
const superficie = rings => Math.abs(rings.reduce((s, r) => s + integralAnillo(r), 0));
/* los anillos de una silueta de mapa-piezas.js, como listas de pares [lon, lat] en grados */
function anillos(sil) {
  return sil.p.map(txt => {
    const out = []; let x = 0, y = 0;
    txt.split(' ').forEach((par, i) => { const c = par.split(','); if (i) { x += +c[0]; y += +c[1]; } else { x = +c[0]; y = +c[1]; } out.push([x / 100, y / 100]); });
    return out;
  });
}
/* Una silueta en su marco propio, el que tiene su centro en (1, 0, 0) con el norte arriba, y aplanada con la
   proyección estereográfica desde el punto opuesto al centro (X = 2y/(1 + x), Y = 2z/(1 + x)), que conserva las
   formas: así se guarda la figura una vez y se lleva adonde haga falta con un giro. Los lados largos se parten
   primero (cada `paso` grados), porque una recta del plano (λ, φ) no es una recta al otro lado del giro. Devuelve los
   anillos como listas planas [X, Y, X, Y, …]; lo que se aparta del centro el punto más lejano, en esas unidades; y,
   por cada punto de cada anillo, si el lado que sale de él es una costura: un lado que va por el meridiano de 180° o
   por un polo no es costa, sino el corte por donde los datos abren una figura que cruza ese meridiano o rodea el
   polo. En la esfera las dos orillas del corte coinciden, y el borde de la figura no pasa por ahí. */
function propia(rings, centro, paso = 1) {
  const m = giro(centro[0], centro[1]); let ext = 0; const costuras = [];
  const out = rings.map(r => {
    const P = [], C = [];
    for (let i = 0, n = r.length; i < n; i++) {
      const a = r[i], b = r[(i + 1) % n], k = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / paso));
      const cos = (Math.abs(a[0]) === 180 && Math.abs(b[0]) === 180 && a[0] === b[0]) || (Math.abs(a[1]) === 90 && a[1] === b[1]) ? 1 : 0;
      for (let j = 0; j < k; j++) {
        const o = trae(m, vec((a[0] + (b[0] - a[0]) * j / k) * RAD, (a[1] + (b[1] - a[1]) * j / k) * RAD)), d = 1 + o[0];
        if (d < 1e-9) continue;                                      /* el punto opuesto al centro no tiene sitio en el plano */
        const X = 2 * o[1] / d, Y = 2 * o[2] / d; P.push(X, Y); C.push(cos); ext = Math.max(ext, Math.hypot(X, Y));
      }
    }
    costuras.push(C);
    return P;
  });
  return { rings: out, costuras, ext };
}
/* un círculo de radio a (un ángulo) alrededor del centro, ya en el marco propio y aplanado: otro círculo. Va
   recorrido en el mismo sentido que el contorno de las siluetas, con lo de dentro a la derecha */
function circuloPropio(a, n = 180) {
  const r = 2 * Math.tan(a / 2), P = [];
  for (let i = 0; i < n; i++) P.push(r * Math.cos(TAU * i / n), -r * Math.sin(TAU * i / n));
  return { rings: [P], ext: r };
}
/* del plano estereográfico al vector del marco propio, y cuánta superficie de la esfera hay en una unidad de ese
   plano alrededor del punto */
function dePlano(X, Y) { const q = X * X + Y * Y, d = 4 + q; return [(4 - q) / d, 4 * X / d, 4 * Y / d]; }
const pesoPlano = (X, Y) => { const d = 4 + X * X + Y * Y; return 16 / (d * d); };

/* ---------- lo que un mapa agranda una figura, medido por su borde ---------- */
/* En un mapa que trata igual a todas las longitudes (los cilíndricos, el acimutal centrado en un polo), la
   superficie que ocupa una figura sale de recorrer su borde: si un trocito de Tierra de dλ por dφ ocupa en el mapa
   g(φ) dλ dφ, y G es la primitiva de g, la superficie de la figura en el mapa es la integral de G(φ) dλ a lo largo
   del borde, recorrido con lo de dentro a la derecha (el teorema de Green). Con G = sen φ sale la superficie de
   verdad, sobre la esfera. Si la figura tiene dentro un polo, el borde le da una vuelta entera y falta sumar lo que
   vale G en ese polo: gN en el norte y gS en el sur.
   fig, la figura en su marco propio (GEO.propia o GEO.circuloPropio); m, el giro que pone su centro donde está. Entre
   dos puntos del borde se va por la recta que los une en el plano propio, y cada tramo se parte en dos hasta que
   partirlo otra vez no cambia la cuenta: así no importa que el borde pase junto a un polo o por donde el mapa crece
   deprisa. Las costuras se recorren como lo demás: sus dos orillas se anulan. */
function contorno(fig, m, G, gN, gS) {
  let s = 0, vueltas = 0;
  const P = [0, 0];
  /* la longitud y el valor de G en un punto del plano propio; en un polo la longitud no existe (NaN) */
  const en = (X, Y) => {
    const q = X * X + Y * Y, d = 4 + q, ox = (4 - q) / d, oy = 4 * X / d, oz = 4 * Y / d;
    const x = m[0] * ox + m[1] * oy + m[2] * oz, y = m[3] * ox + m[4] * oy + m[5] * oz, z = m[6] * ox + m[7] * oy + m[8] * oz;
    P[0] = x * x + y * y < 1e-24 ? NaN : Math.atan2(y, x); P[1] = G(Math.asin(clamp(z, -1, 1)));
  };
  /* Un tramo: se mide entero y partido en dos; si las dos cuentas no coinciden, o si abarca mucha longitud (pasa
     junto a un polo), se parte y se repite en cada mitad. Un punto que cae en un polo se queda con la longitud del
     anterior: el salto de longitud se cuenta al salir de él, donde G vale lo que vale en el polo. */
  function tramo(Xa, Ya, la, ga, Xb, Yb, lb, gb, nivel) {
    const Xm = (Xa + Xb) / 2, Ym = (Ya + Yb) / 2; en(Xm, Ym); const lm = P[0] === P[0] ? P[0] : la, gm = P[1];
    const d1 = envuelve(lm - la), d2 = envuelve(lb - lm), una = (ga + gb) / 2 * envuelve(lb - la), dos = (ga + gm) / 2 * d1 + (gm + gb) / 2 * d2;
    if (nivel < 16 && (Math.abs(dos - una) > FINO || Math.abs(d1) + Math.abs(d2) > .5)) { tramo(Xa, Ya, la, ga, Xm, Ym, lm, gm, nivel + 1); tramo(Xm, Ym, lm, gm, Xb, Yb, lb, gb, nivel + 1); return; }
    s += dos + (dos - una) / 3; vueltas += d1 + d2;
  }
  for (const r of fig.rings) {
    const n = r.length; if (n < 6) continue;
    let i0 = -1; for (let i = 0; i < n && i0 < 0; i += 2) { en(r[i], r[i + 1]); if (P[0] === P[0]) i0 = i; }
    if (i0 < 0) continue;
    let la = P[0], ga = P[1], j = i0;
    for (let k = 2; k <= n; k += 2) {
      const i = (i0 + k) % n; en(r[i], r[i + 1]); const lb = P[0] === P[0] ? P[0] : la, gb = P[1];
      tramo(r[j], r[j + 1], la, ga, r[i], r[i + 1], lb, gb, 0); la = lb; ga = gb; j = i;
    }
  }
  const w = Math.round(vueltas / TAU);                 /* −1 por el polo norte dentro, +1 por el polo sur */
  return s + (w < 0 ? -w * TAU * gN : w > 0 ? -w * TAU * gS : 0);
}
const FINO = 2e-7;                                     /* lo que pueden diferir las dos cuentas de un tramo para darlo por bueno */
const QUIETO = [1, 0, 0, 0, 1, 0, 0, 0, 1];
/* Lo que un mapa hace con una figura puesta en su sitio. f, cuánto agranda su superficie: la que ocupa en el mapa
   partida por la que le tocaría a la escala nominal del mapa. fuera, la parte de la figura que cae más allá de
   donde el mapa se corta y no se dibuja (no cuenta en f). Sale del borde, sin aproximar la figura. Devuelve null si
   el mapa no trata igual a todas las longitudes: entonces hay que medirlo por muestreo (RAS.factor). */
function medida(fig, m, mapa) {
  if (!fig.sr) fig.sr = contorno(fig, QUIETO, Math.sin, 1, -1);
  if (mapa.igual) return { f: 1, fuera: 0 };
  if (!mapa.G) return null;
  let fuera = 0;
  /* solo hay algo fuera si la figura, con su centro donde está, llega más allá del corte */
  if (Math.abs(Math.asin(clamp(m[6], -1, 1))) + 2 * Math.atan(fig.ext / 2) > mapa.fmax) { const sf = Math.sin(mapa.fmax); fuera = 1 - contorno(fig, m, f => clamp(Math.sin(f), -sf, sf), sf, -sf) / fig.sr; if (fuera < 1e-9) fuera = 0; }
  return { f: contorno(fig, m, mapa.G, mapa.gN, mapa.gS) / fig.sr, fuera };
}

/* ---------- la familia cilíndrica ---------- */
/* y(φ) = ∫₀^φ cos^p t dt y su inversa. Para los tres exponentes con nombre hay fórmula; para los demás se integra
   una vez y se guarda en una tabla. La variable de la tabla es u, con φ = (π/2)(1 − (1 − u)⁴): así, cuando p es
   negativo y cos^p φ se dispara junto al polo, lo que se integra sigue siendo suave (vale mientras p > −3/4; por
   debajo el mapa se corta antes de llegar al polo y la tabla no llega tan lejos). El mapa se corta donde y = π, para
   que no sea más alto que ancho: con p = −1 eso son los 85,05° de los mapas de internet; si y no llega a π en el
   polo, el mapa llega hasta él. Devuelve y(φ), lat(y), tope (la y del borde) y fmax (su latitud). */
const PASOS = 4096, EXPO = 4;
function alturas(p, numerico) {
  if (!numerico) {
    if (p === 1) return { y: Math.sin, lat: y => Math.asin(clamp(y, -1, 1)), tope: 1, fmax: MEDIO };
    if (p === 0) return { y: f => f, lat: y => y, tope: MEDIO, fmax: MEDIO };
    if (p === -1) return { y: f => Math.asinh(Math.tan(f)), lat: y => Math.atan(Math.sinh(y)), tope: PI, fmax: Math.atan(Math.sinh(PI)) };
  }
  const fi = u => MEDIO * (1 - Math.pow(1 - u, EXPO));
  const g = u => { if (u >= 1) return 0; const v = Math.pow(Math.cos(fi(u)), p) * MEDIO * EXPO * Math.pow(1 - u, EXPO - 1); return isFinite(v) ? v : 0; };
  const Y = new Float64Array(PASOS + 1), G = new Float64Array(PASOS + 1), h = 1 / PASOS;
  let n = PASOS; G[0] = g(0);
  for (let i = 0; i < PASOS; i++) {
    G[i + 1] = g((i + 1) * h); Y[i + 1] = Y[i] + h / 6 * (G[i] + 4 * g((i + .5) * h) + G[i + 1]);
    if (Y[i + 1] >= PI) { n = i + 1; break; }
  }
  /* entre dos nudos, el polinomio cúbico que pasa por los dos con sus dos pendientes */
  const enU = u => {
    const t0 = clamp(u, 0, n * h) / h, i = Math.min(n - 1, Math.floor(t0)), t = t0 - i, a = Y[i], b = Y[i + 1], da = G[i] * h, db = G[i + 1] * h;
    return a + t * (da + t * ((3 * (b - a) - 2 * da - db) + t * (da + db - 2 * (b - a))));
  };
  const uDe = f => 1 - Math.pow(Math.max(0, 1 - f / MEDIO), 1 / EXPO);
  const tope = Math.min(Y[n], PI), y = f => f < 0 ? -enU(uDe(-f)) : enU(uDe(f));
  function lat(v) {
    const s = v < 0 ? -1 : 1, a = Math.min(Math.abs(v), tope);
    let lo = 0, hi = n; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (Y[mid] <= a) lo = mid; else hi = mid; }
    let u = (lo + (a - Y[lo]) / ((Y[hi] - Y[lo]) || 1)) * h;
    for (let k = 0; k < 4; k++) { const d = g(u); if (!(d > 0)) break; u = clamp(u - (enU(u) - a) / d, lo * h, hi * h); }
    return s * fi(u);
  }
  return { y, lat, tope, fmax: Y[n] >= PI ? lat(PI) : MEDIO };
}

/* Un mapa es un objeto con:
     id          su nombre en los datos; W, H, medio ancho y medio alto, en radios
     fwd(λ, φ, o)   deja en o[0], o[1] el punto del mapa; false si ese punto de la Tierra no sale en él
     inv(x, y, o)   deja en o[0], o[1] la longitud y la latitud; false si ahí no hay mapa
     tipo        'sep' si la longitud solo depende de x y la latitud de y; 'filas' si la latitud solo depende de y;
                 'libre' si no. Con los dos primeros hay latY(y) y lonX(x, φ), para rellenar deprisa
     area(λ, φ)  cuánto agranda las superficies en ese punto, respecto a su escala nominal; areaZ(z), lo mismo a
                 partir del seno de la latitud, cuando no depende de la longitud
     fmax        la latitud a la que se corta
     contorno(n) el borde del mapa, como lista de puntos [x, y]
     igual       si conserva las superficies; si no, y trata igual a todas las longitudes, G(φ), gN y gS: la
                 primitiva de lo que ocupa en el mapa un trocito de dλ por dφ y lo que vale en cada polo (ver
                 `contorno`, más arriba) */
function cilindrico(p, numerico) {
  const t = alturas(p, numerico), e = (p - 1) / 2;
  return {
    id: 'cil', p, W: PI, H: t.tope, fmax: t.fmax, tipo: 'sep',
    fwd(lon, lat, o) { if (Math.abs(lat) > t.fmax + 1e-9) return false; o[0] = lon; o[1] = t.y(clamp(lat, -t.fmax, t.fmax)); return true; },
    inv(x, y, o) { if (Math.abs(x) > PI || Math.abs(y) > t.tope) return false; o[0] = x; o[1] = t.lat(y); return true; },
    latY: y => Math.abs(y) > t.tope ? NaN : t.lat(y), lonX: x => x,
    y: t.y,
    area: (lon, lat) => Math.abs(lat) > t.fmax ? 0 : Math.pow(Math.cos(lat), p - 1),
    areaZ: z => { const c2 = 1 - z * z; return Math.abs(z) > Math.sin(t.fmax) ? 0 : p === 1 ? 1 : Math.pow(c2, e); },
    igual: p === 1, G: f => t.y(clamp(f, -t.fmax, t.fmax)), gN: t.tope, gS: -t.tope,
    contorno: () => [[-PI, -t.tope], [PI, -t.tope], [PI, t.tope], [-PI, t.tope]],
  };
}
/* Gall-Peters: el cilíndrico que conserva las superficies con los paralelos de 45° a su escala; el de Lambert,
   encogido de lado y estirado de alto por la raíz de dos */
function gallPeters() {
  const q = Math.SQRT2;
  return {
    id: 'gallpeters', W: PI / q, H: q, fmax: MEDIO, tipo: 'sep',
    fwd(lon, lat, o) { o[0] = lon / q; o[1] = q * Math.sin(lat); return true; },
    inv(x, y, o) { if (Math.abs(x) > PI / q || Math.abs(y) > q) return false; o[0] = x * q; o[1] = Math.asin(clamp(y / q, -1, 1)); return true; },
    latY: y => Math.abs(y) > q ? NaN : Math.asin(y / q), lonX: x => x * q,
    area: () => 1, areaZ: () => 1, igual: true,
    contorno: () => [[-PI / q, -q], [PI / q, -q], [PI / q, q], [-PI / q, q]],
  };
}
/* Equal Earth. Con sen θ = (√3/2) sen φ:  x = 2√3 λ cos θ / (3 (9 A4 θ⁸ + 7 A3 θ⁶ + 3 A2 θ² + A1)),
   y = A4 θ⁹ + A3 θ⁷ + A2 θ³ + A1 θ. Los cuatro coeficientes son los del artículo de sus autores (Šavrič, Patterson y
   Jenny, 2018); aquí se cotejan con lo que da PROJ, que es donde se han leído. */
const EE = [1.340264, -0.081106, 0.000893, 0.003796], EM = Math.sqrt(3) / 2;
function equalEarth() {
  const yDe = t => { const t2 = t * t, t6 = t2 * t2 * t2; return t * (EE[0] + EE[1] * t2 + t6 * (EE[2] + EE[3] * t2)); };
  const dy = t => { const t2 = t * t, t6 = t2 * t2 * t2; return EE[0] + 3 * EE[1] * t2 + t6 * (7 * EE[2] + 9 * EE[3] * t2); };
  const tMax = Math.asin(EM), H = yDe(tMax), W = PI * 2 / (Math.sqrt(3) * dy(0));
  const theta = y => { let t = y / EE[0]; for (let k = 0; k < 8; k++) { const d = (yDe(t) - y) / dy(t); t -= d; if (Math.abs(d) < 1e-12) break; } return t; };
  const latY = y => Math.abs(y) > H ? NaN : Math.asin(clamp(Math.sin(theta(y)) / EM, -1, 1));
  const lonX = (x, lat) => { const t = Math.asin(EM * Math.sin(lat)); return x * Math.sqrt(3) * dy(t) / (2 * Math.cos(t)); };
  const lado = (s, n) => Array.from({ length: n + 1 }, (q, i) => { const lat = -MEDIO + PI * i / n, o = [0, 0]; fwd(s * PI, lat, o); return o; });
  function fwd(lon, lat, o) { const t = Math.asin(EM * Math.sin(lat)); o[0] = 2 * lon * Math.cos(t) / (Math.sqrt(3) * dy(t)); o[1] = yDe(t); return true; }
  return {
    id: 'equalearth', W, H, fmax: MEDIO, tipo: 'filas', fwd,
    inv(x, y, o) { const lat = latY(y); if (lat !== lat) return false; const lon = lonX(x, lat); if (Math.abs(lon) > PI + 1e-9) return false; o[0] = lon; o[1] = lat; return true; },
    latY, lonX, area: () => 1, areaZ: () => 1, igual: true,
    contorno: (n = 60) => lado(1, n).concat(lado(-1, n).reverse()),
  };
}
/* Acimutal equidistante centrado en el polo norte, con el meridiano de Greenwich hacia abajo: la distancia al centro
   es la que hay sobre la Tierra hasta el polo, y el ángulo, la longitud. El polo sur es todo el borde. */
function acimutal() {
  return {
    id: 'acimutal', W: PI, H: PI, fmax: MEDIO, tipo: 'libre',
    fwd(lon, lat, o) { const r = MEDIO - lat; o[0] = r * Math.sin(lon); o[1] = -r * Math.cos(lon); return true; },
    inv(x, y, o) { const r = Math.hypot(x, y); if (r > PI) return false; o[0] = r ? Math.atan2(x, -y) : 0; o[1] = MEDIO - r; return true; },
    area: (lon, lat) => { const r = MEDIO - lat, c = Math.cos(lat); return r < 1e-9 ? 1 : c < 1e-12 ? Infinity : r / c; },
    areaZ: z => { const lat = Math.asin(clamp(z, -1, 1)), r = MEDIO - lat, c = Math.sqrt(Math.max(0, 1 - z * z)); return r < 1e-9 ? 1 : c < 1e-12 ? Infinity : r / c; },
    /* un trocito de dλ por dφ ocupa r dλ dφ, con r = π/2 − φ: la primitiva es −r²/2 */
    igual: false, G: f => -(MEDIO - f) * (MEDIO - f) / 2, gN: 0, gS: -PI * PI / 2,
    contorno: (n = 120) => Array.from({ length: n }, (q, i) => [PI * Math.cos(TAU * i / n), PI * Math.sin(TAU * i / n)]),
  };
}
/* Winkel Tripel: la media, punto a punto, del equirrectangular con la escala justa en la latitud φ1 = arccos(2/π) y
   del mapa de Aitoff. Con α = arccos(cos φ cos(λ/2)):  x = (λ cos φ1 + 2 cos φ sen(λ/2) α/sen α)/2,
   y = (φ + sen φ α/sen α)/2. No tiene inversa con fórmula: se busca por Newton, con la pendiente medida. */
function winkel() {
  const c1 = 2 / PI, o2 = [0, 0], oa = [0, 0], ob = [0, 0];
  function fwd(lon, lat, o) {
    const cf = Math.cos(lat), a = Math.acos(clamp(cf * Math.cos(lon / 2), -1, 1)), q = a < 1e-9 ? 1 : a / Math.sin(a);
    o[0] = (lon * c1 + 2 * cf * Math.sin(lon / 2) * q) / 2; o[1] = (lat + Math.sin(lat) * q) / 2; return true;
  }
  const W = (2 + PI) / 2, H = MEDIO, E = 1e-6;
  /* desde (l, f), o desde una primera idea si no se da, hasta el punto cuyo mapa es (x, y) */
  function inv(x, y, o, l, f) {
    if (Math.abs(y) > H + 1e-9 || Math.abs(x) > W + 1e-9) return false;
    if (l === undefined || l !== l) { f = clamp(y, -MEDIO, MEDIO); l = clamp(x / ((c1 + Math.cos(f)) / 2 + .2), -PI, PI); }
    for (let k = 0; k < 40; k++) {
      fwd(l, f, o2); const ex = o2[0] - x, ey = o2[1] - y;
      if (Math.abs(ex) < 1e-10 && Math.abs(ey) < 1e-10) break;
      fwd(l + E, f, oa); fwd(l, f + E, ob);
      const xl = (oa[0] - o2[0]) / E, yl = (oa[1] - o2[1]) / E, xf = (ob[0] - o2[0]) / E, yf = (ob[1] - o2[1]) / E, det = xl * yf - xf * yl;
      if (!(Math.abs(det) > 1e-12)) break;
      l = clamp(l - (ex * yf - ey * xf) / det, -PI - .2, PI + .2); f = clamp(f - (ey * xl - ex * yl) / det, -MEDIO, MEDIO);
    }
    fwd(l, f, o2);
    if (Math.abs(o2[0] - x) > 1e-6 || Math.abs(o2[1] - y) > 1e-6 || Math.abs(l) > PI + 1e-7) return false;
    o[0] = l; o[1] = f; return true;
  }
  const lado = (s, n) => Array.from({ length: n + 1 }, (q, i) => { const o = [0, 0]; fwd(s * PI, -MEDIO + PI * i / n, o); return o; });
  /* El borde del mapa son los meridianos de 180°: ahí α = π/2, y queda x = ±(1 + (π/2) cos φ), y = (φ + (π/2) sen φ)/2.
     medioAncho(y): lo que mide de medio ancho el mapa a la altura y, y la latitud del borde a esa altura. */
  function borde(y, o) {
    let f = clamp(y, -MEDIO, MEDIO);
    for (let k = 0; k < 30; k++) { const d = (f + MEDIO * Math.sin(f) - 2 * y) / (1 + MEDIO * Math.cos(f)); f = clamp(f - d, -MEDIO, MEDIO); if (Math.abs(d) < 1e-13) break; }
    o[0] = 1 + MEDIO * Math.cos(f); o[1] = f;
  }
  /* Buscar la inversa por Newton en cada píxel de un mapa de dos millones de píxeles tarda segundos. Para rellenar
     el mapa se hace una vez en una red de NT × NY nudos y, entre ellos, se interpola. La red no va en (x, y) sino en
     (t, y), con t = x partido por el medio ancho del mapa a esa altura: así todos sus nudos caen dentro del mapa y
     el borde, t = ±1, es exacto. Para saber qué punto se señala con el dedo se sigue usando la de Newton. */
  const NT = 193, NY = 129; let red = null, yUlt = NaN, xB = 1, jUlt = 0, fvUlt = 0;
  function hacerRed() {
    const lon = new Float32Array(NT * NY), lat = new Float32Array(NT * NY), b = [0, 0], o = [0, 0], c = (NT - 1) / 2;
    for (let j = 0; j < NY; j++) {
      const y = -H + 2 * H * j / (NY - 1), fila = j * NT; borde(y, b);
      if (j === 0 || j === NY - 1) { for (let i = 0; i < NT; i++) { lon[fila + i] = PI * (i - c) / c; lat[fila + i] = y < 0 ? -MEDIO : MEDIO; } continue; }
      lon[fila + c] = 0; lat[fila + c] = y;                                   /* en el meridiano central, y = φ */
      for (const s of [1, -1]) {
        let l = 0, f = y;
        for (let k = 1; k < c; k++) { const i = c + s * k; if (inv(s * k / c * b[0], y, o, l, f)) { l = o[0]; f = o[1]; } lon[fila + i] = l; lat[fila + i] = f; }
        lon[fila + c + s * c] = s * PI; lat[fila + c + s * c] = b[1];
      }
    }
    red = { lon, lat };
  }
  function invRapida(x, y, o) {
    if (Math.abs(y) > H) return false;
    if (!red) hacerRed();
    if (y !== yUlt) { const b = [0, 0]; borde(y, b); xB = b[0]; yUlt = y; const v = (y + H) / (2 * H) * (NY - 1); jUlt = Math.min(NY - 2, Math.floor(v)); fvUlt = v - jUlt; }
    const t = x / xB; if (Math.abs(t) > 1) return false;
    const u = (t + 1) / 2 * (NT - 1), i = Math.min(NT - 2, Math.floor(u)), fu = u - i, k = jUlt * NT + i, L = red.lon, F = red.lat;
    o[0] = (L[k] * (1 - fu) + L[k + 1] * fu) * (1 - fvUlt) + (L[k + NT] * (1 - fu) + L[k + NT + 1] * fu) * fvUlt;
    o[1] = (F[k] * (1 - fu) + F[k + 1] * fu) * (1 - fvUlt) + (F[k + NT] * (1 - fu) + F[k + NT + 1] * fu) * fvUlt;
    return true;
  }
  const m = { id: 'winkel', W, H, fmax: MEDIO, tipo: 'libre', fwd, inv, invRapida, igual: false, contorno: (n = 60) => lado(1, n).concat(lado(-1, n).reverse()) };
  /* lo que agranda las superficies no tiene fórmula corta: se mide una vez en una rejilla de 2° y luego se interpola */
  const NL = 181, NF = 91, tabla = new Float64Array(NL * NF);
  for (let j = 0; j < NF; j++) for (let i = 0; i < NL; i++) tabla[j * NL + i] = escala(m, (-180 + 2 * i) * RAD, clamp(-90 + 2 * j, -89.5, 89.5) * RAD).s;
  m.area = (lon, lat) => {
    const u = clamp((lon / RAD + 180) / 2, 0, NL - 1.000001), v = clamp((lat / RAD + 90) / 2, 0, NF - 1.000001), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, k = j * NL + i;
    return (tabla[k] * (1 - fu) + tabla[k + 1] * fu) * (1 - fv) + (tabla[k + NL] * (1 - fu) + tabla[k + NL + 1] * fu) * fv;
  };
  return m;
}

/* ---------- lo que un mapa le hace a un punto ---------- */
/* La deformación de un mapa en un punto (Tissot): un círculo muy pequeño de la Tierra sale en el mapa como una
   elipse. h y k, cuánto estira a lo largo del meridiano y del paralelo; a y b, los semiejes de esa elipse, que son
   lo más y lo menos que estira en cualquier dirección; s = a·b, cuánto agranda las superficies; om, lo más que
   tuerce un ángulo, en radianes. Todo sale de las cuatro pendientes del mapa, medidas con diferencias. */
function escala(m, lon, lat) {
  const e = 1e-5, A = [0, 0], B = [0, 0], f = clamp(lat, -MEDIO + 2 * e, MEDIO - 2 * e), c = Math.cos(f);
  m.fwd(lon, f + e, A); m.fwd(lon, f - e, B); const xf = (A[0] - B[0]) / (2 * e), yf = (A[1] - B[1]) / (2 * e);
  m.fwd(lon + e, f, A); m.fwd(lon - e, f, B); const xl = (A[0] - B[0]) / (2 * e), yl = (A[1] - B[1]) / (2 * e);
  const h = Math.hypot(xf, yf), k = Math.hypot(xl, yl) / c, s = (xl * yf - yl * xf) / c;
  const mas = Math.sqrt(Math.max(0, h * h + k * k + 2 * s)), menos = Math.sqrt(Math.max(0, h * h + k * k - 2 * s)), a = (mas + menos) / 2, b = (mas - menos) / 2;
  return { h, k, s, a, b, om: 2 * Math.asin(clamp((a - b) / (a + b), 0, 1)) };
}

/* ---------- dos caminos entre dos puntos ---------- */
/* El más corto, por el círculo máximo. d, lo que mide (un ángulo); rumbo, con el que sale, desde el norte y hacia el
   este; latMax, la latitud más alta del círculo entero, que el camino alcanza si pasa por ese punto; punto(t), dónde
   se está a la parte t del camino. */
function ortodromica(a, b) {
  const A = vec(a[0], a[1]), B = vec(b[0], b[1]), d = angulo(A, B), sd = Math.sin(d);
  const punto = t => { if (sd < 1e-12) return a.slice(); const p = Math.sin((1 - t) * d) / sd, q = Math.sin(t * d) / sd; return lonlat([p * A[0] + q * B[0], p * A[1] + q * B[1], p * A[2] + q * B[2]]); };
  const dl = b[0] - a[0], rumbo = Math.atan2(Math.sin(dl) * Math.cos(b[1]), Math.cos(a[1]) * Math.sin(b[1]) - Math.sin(a[1]) * Math.cos(b[1]) * Math.cos(dl));
  /* el polo del círculo es A × B; el punto más al norte del círculo dista de él 90° */
  const nz = A[0] * B[1] - A[1] * B[0], nn = Math.hypot(A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], nz);
  return { d, rumbo, latMax: nn ? Math.acos(clamp(Math.abs(nz) / nn, 0, 1)) : MEDIO, punto };
}
/* El de rumbo fijo (la loxodrómica), que en el mapa de Mercator es una recta: se va del uno al otro sin cambiar el
   ángulo con el norte. d, lo que mide; rumbo, ese ángulo; punto(t). Va por el lado corto de la diferencia de
   longitudes. */
function loxodromica(a, b) {
  const psi = f => Math.asinh(Math.tan(f)), dl = envuelve(b[0] - a[0]), df = b[1] - a[1], dp = psi(b[1]) - psi(a[1]);
  const rumbo = Math.atan2(dl, dp), q = Math.abs(df) > 1e-12 ? df / dp : Math.cos(a[1]);
  const d = Math.hypot(df, q * dl);
  const punto = t => { const f = a[1] + t * df; return [a[0] + (Math.abs(df) > 1e-12 ? (psi(f) - psi(a[1])) / dp : t) * dl, f]; };
  return { d, rumbo, punto };
}

/* ---------- aplanar un casquete ---------- */
/* Un casquete de radio r (medido sobre la superficie, en las mismas unidades que R) no se puede poner plano sin
   cortarlo o estirarlo: su borde mide menos que la circunferencia de un círculo plano del mismo radio. a, el ángulo
   que abarca; borde, lo que mide el borde en la esfera, 2πR sen a; plano, lo que mediría en el plano, 2πr; falta,
   la diferencia; estira, lo que hay que estirar el borde, a/sen a − 1; hueco, la parte del borde plano que queda
   vacía si se corta en gajos, 1 − sen a/a; superficie, la del casquete. La diferencia a − sen a no se calcula
   restando cuando a es pequeño (a 10 km se perderían nueve cifras): se suma su serie. */
function casquete(r, radio = R) {
  const a = r / radio, s = Math.sin(a);
  let dif;
  if (a < .3) { dif = 0; let t = a * a * a / 6; for (let k = 1; k < 12 && Math.abs(t) > 1e-30; k++) { dif += t; t *= -a * a / ((2 * k + 2) * (2 * k + 3)); } } else dif = a - s;
  return { a, borde: TAU * radio * s, plano: TAU * r, falta: TAU * radio * dif, estira: dif / s, hueco: dif / a, superficie: TAU * radio * radio * 2 * Math.sin(a / 2) ** 2 };
}

return {
  PI, TAU, MEDIO, RAD, R, clamp, vec, lonlat, dot, angulo, giro, lleva, trae, centroPara, envuelve,
  integralAnillo, superficie, anillos, propia, circuloPropio, dePlano, pesoPlano, contorno, medida,
  alturas, cilindrico, gallPeters, equalEarth, acimutal, winkel, escala, ortodromica, loxodromica, casquete,
};
})();
