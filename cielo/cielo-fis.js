/* Física de «Por qué el cielo es azul». Funciones puras, sin DOM: las cargan el navegador y cielo-check.js.
   Necesita ATM76 (base/base-atm.js), la atmósfera de referencia, y recibe las tablas espectrales (cielo-tablas.js).
   Longitudes de onda en nm; altitudes y distancias en km; densidades en moléculas por m³; columnas (lo que un rayo
   lleva cruzado) en moléculas por m²; secciones eficaces en m² por molécula; ángulos en grados.

   Qué calcula, y con qué:
   - Cuánto desvía el aire cada color: la sección eficaz de Rayleigh como la calculan Bodhaine, Wood, Dutton y Slusser
     (1999), a partir del índice de refracción del aire (Peck y Reeder, 1972) y de la corrección de King de sus gases.
   - Dónde está el aire: U.S. Standard Atmosphere 1976, hasta 86 km. Dónde está el ozono: una curva logística (la
     forma que propuso Green en 1964), con el máximo a 22 km, donde lo pone el modelo de latitudes medias de Krueger
     y Minzner (1976), una escala de 4,6 km y 300 unidades Dobson en total (ese modelo lleva 345). La escala y el
     total son un convenio.
   - Cuánto aire y cuánto ozono cruza un rayo en una Tierra esférica, en línea recta: se tabula una vez lo que cruza
     un rayo que sube desde cada altitud con cada inclinación, y de ahí sale cualquier otro, también el que baja,
     roza la Tierra y vuelve a subir.
   - El color del cielo en cada dirección: la luz del Sol que el aire desvía hacia quien mira a lo largo de la línea
     de visión, contando lo que se pierde antes y después de la desviación. Solo la primera desviación: es un
     modelo, y le falta la luz que llega tras desviarse dos veces o más (cielo-NOTAS.md dice cuánta).
   - El color para el ojo y para la pantalla: observador CIE 1931 y sRGB (IEC 61966-2-1), cuya matriz se deduce aquí
     de sus primarios y de su blanco. */
const CIELO = (() => {
const R = ATM76.R0, TOP = ATM76.TOP;                /* radio de la Tierra de la norma y techo del aire que se cuenta, km */
const NS = 2.546899e25;                              /* moléculas por m³ a 288,15 K y 1013,25 hPa: donde se mide el índice */
const CO2 = 360e-6;                                  /* el CO₂ de la tabla 3 de Bodhaine y otros, en volumen */
const DU = 2.6867e20;                                /* moléculas por m² en una unidad Dobson */
const OZONO = { du: 300, pico: 22, escala: 4.6 };    /* columna total, altitud del máximo y escala, km */
const OMEGA_SOL = 6.794e-5;                          /* ángulo sólido del disco del Sol a una unidad astronómica, sr */
const KM = 1000, RAD = Math.PI / 180, CD = 683;      /* m por km; radianes por grado; lúmenes por vatio a 555 nm */

/* ---------- el aire: cuánto desvía cada color ---------- */
/* n − 1 del aire seco a 288,15 K y 1013,25 hPa; um, longitud de onda en micrómetros */
function indice(um, co2 = CO2) {
  const s = 1 / (um * um);
  return (8060.51 + 2480990 / (132.274 - s) + 17455.7 / (39.32957 - s)) * 1e-8 * (1 + 0.54 * (co2 - 300e-6));
}
/* corrección de King del aire: lo que añade a la desviación que sus moléculas no sean esferas */
function king(um, co2 = CO2) {
  const s = 1 / (um * um), c = co2 * 100;
  const n2 = 1.034 + 3.17e-4 * s, o2 = 1.096 + 1.385e-3 * s + 1.448e-4 * s * s;
  return (78.084 * n2 + 20.946 * o2 + 0.934 + c * 1.15) / (78.084 + 20.946 + 0.934 + c);
}
/* sección eficaz de Rayleigh de una molécula de aire, m² */
function sigma(nm, co2 = CO2) {
  const um = nm / 1000, n2 = (1 + indice(um, co2)) ** 2, cm = nm * 1e-7, ns = NS * 1e-6;
  return 24 * Math.PI ** 3 * (n2 - 1) ** 2 / (cm ** 4 * ns * ns * (n2 + 2) ** 2) * king(um, co2) * 1e-4;
}
/* el ajuste de Bucholtz (1995), σ = A·λ^−(B + C·λ + D/λ), para comparar (cielo-check.js); m² */
function sigmaBucholtz(nm) {
  const l = nm / 1000, [a, b, c, d] = l < 0.5 ? [3.01577e-28, 3.55212, 1.35579, 0.11563] : [4.01061e-28, 3.99668, 1.10298e-3, 2.71393e-2];
  return a * Math.pow(l, -(b + c * l + d / l)) * 1e-4;
}
/* Hacia dónde se desvía: la función de fase de Rayleigh con la despolarización que corresponde a la corrección de
   King (F = (6 + 3ρ)/(6 − 7ρ)); c, coseno del ángulo entre el rayo y la luz desviada. Su media en la esfera es 1. */
const despol = nm => { const f = king(nm / 1000); return 6 * (f - 1) / (3 + 7 * f); };
const RHO = despol(550), GAM = RHO / (2 - RHO);
const fase = c => 3 / (4 * (1 + 2 * GAM)) * ((1 + 3 * GAM) + (1 - GAM) * c * c);

/* ---------- dónde está el aire y dónde el ozono ---------- */
const DZ = 0.05, NZ = Math.round(TOP / DZ) + 1, DENS = new Float64Array(NZ + 1);
for (let i = 0; i < NZ; i++) DENS[i] = ATM76.density(Math.min(TOP, i * DZ));
/* moléculas de aire por m³ a z km; por encima del techo no se cuenta ninguna (queda menos de una parte en 250 000) */
function aire(z) {
  if (z >= TOP) return 0; if (z <= 0) return DENS[0];
  const x = z / DZ, i = x | 0; return DENS[i] + (DENS[i + 1] - DENS[i]) * (x - i);
}
/* moléculas de ozono por m³ a z km, con OZONO.du unidades Dobson en total: la derivada de una logística */
function perfilOzono(z) {
  if (z >= TOP) return 0;
  const e = Math.exp((z - OZONO.pico) / OZONO.escala);
  return OZONO.du * DU * (1 + Math.exp(-OZONO.pico / OZONO.escala)) * e / (OZONO.escala * KM * (1 + e) * (1 + e));
}
const OZD = new Float64Array(NZ + 1);
for (let i = 0; i < NZ; i++) OZD[i] = perfilOzono(Math.min(TOP, i * DZ));
/* lo mismo, de una tabla (como el aire), que es lo que se usa al integrar */
function ozono(z) {
  if (z >= TOP) return 0; if (z <= 0) return OZD[0];
  const x = z / DZ, i = x | 0; return OZD[i] + (OZD[i + 1] - OZD[i]) * (x - i);
}

/* ---------- lo que cruza un rayo ---------- */
/* Columnas de aire y de ozono de un rayo que sale de z km con coseno cenital mu ≥ 0 y sube hasta el techo. Los pasos
   se aprietan cerca de la salida, donde hay más aire. */
function subida(z, mu, pasos = 400) {
  const r0 = R + z, tMax = -r0 * mu + Math.sqrt(r0 * r0 * (mu * mu - 1) + (R + TOP) ** 2);
  let a = 0, o = 0;
  for (let i = 0; i < pasos; i++) {
    const u0 = i / pasos, u1 = (i + 1) / pasos, um = (u0 + u1) / 2, t = tMax * um * um, dt = tMax * (u1 * u1 - u0 * u0);
    const zz = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * mu) - R;
    a += aire(zz) * dt; o += ozono(zz) * dt;
  }
  return [a * KM, o * KM];
}
/* La tabla: subida() desde cada altitud (cada DZT km) y con cada inclinación (NU valores, repartidos por la raíz
   del coseno, para que haya más cerca de la horizontal). Se calcula la primera vez que hace falta. */
const DZT = 0.5, NZT = Math.round(TOP / DZT) + 1, NU = 65;
let TA = null, TO = null;
function tabla() {
  if (TA) return;
  TA = new Float64Array(NZT * NU); TO = new Float64Array(NZT * NU);
  for (let i = 0; i < NZT; i++) for (let j = 0; j < NU; j++) {
    const u = j / (NU - 1), c = subida(Math.min(TOP, i * DZT), u * u, 96);
    TA[i * NU + j] = c[0]; TO[i * NU + j] = c[1];
  }
}
/* de la tabla, lo que cruza un rayo que sube desde z con coseno mu ≥ 0; i = 0, el aire; 1, el ozono */
function sube(T, z, mu) {
  const zi = z / DZT; let iz = zi | 0; if (iz > NZT - 2) iz = NZT - 2; const fz = zi - iz;
  const u = Math.sqrt(mu) * (NU - 1); let iu = u | 0; if (iu > NU - 2) iu = NU - 2; const fu = u - iu, p = iz * NU + iu;
  return (T[p] * (1 - fu) + T[p + 1] * fu) * (1 - fz) + (T[p + NU] * (1 - fu) + T[p + NU + 1] * fu) * fz;
}
/* Columnas [aire, ozono] de un rayo cualquiera que sale de z con coseno cenital mu, o null si choca con el suelo.
   El que baja (mu < 0) pasa por su punto más bajo, a zp km, y vuelve a subir: por simetría, cruza dos veces lo de
   un rayo horizontal que saliera de zp, menos lo de uno que subiera desde z con la misma inclinación. */
function columna(z, mu) {
  tabla();
  if (mu >= 0) return [sube(TA, z, mu), sube(TO, z, mu)];
  const zp = (R + z) * Math.sqrt(1 - mu * mu) - R; if (zp < 0) return null;
  return [2 * sube(TA, zp, 0) - sube(TA, z, -mu), 2 * sube(TO, zp, 0) - sube(TO, z, -mu)];
}
const N0 = subida(0, 1, 4000)[0];                    /* el aire que hay sobre nuestras cabezas, moléculas por m² */
/* a qué altitud queda encima la fracción f del aire (0 < f ≤ 1) */
function altitudDe(f) {
  if (f >= 1) return 0; if (f <= 0) return TOP;
  let a = 0, b = TOP;
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (subida(m, 1, 300)[0] / N0 > f) a = m; else b = m; }
  return (a + b) / 2;
}
/* Masa de aire: lo que cruza la luz que llega con una altura `elev` sobre el horizonte, en veces lo que cruza la
   que llega del cenit. En línea recta: */
const masaRecta = (elev, z = 0) => subida(z, Math.sin(elev * RAD), 20000)[0] / N0;
/* Con la refracción del aire, que curva el rayo: a lo largo de él, índice × radio × seno del ángulo cenital no
   cambia. elev es la altura a la que se ve el astro. El aire se recorre en x = √z para que el rayo rasante no dé
   problemas. */
function masaRefractada(elev, nm = 550, pasos = 20000) {
  const k = indice(nm / 1000) / NS, n0 = 1 + k * aire(0), c = n0 * R * Math.cos(elev * RAD), xMax = Math.sqrt(TOP);
  let a = 0;
  for (let i = 0; i < pasos; i++) {
    const x = (i + 0.5) / pasos * xMax, z = x * x, n = aire(z), s = c / ((1 + k * n) * (R + z));
    a += n * 2 * x * (xMax / pasos) / Math.sqrt(Math.max(1e-12, 1 - s * s));
  }
  return a * KM / N0;
}
/* la fórmula de Kasten y Young (1989), que resume sus tablas */
const kastenYoung = elev => 1 / (Math.sin(elev * RAD) + 0.50572 * Math.pow(elev + 6.07995, -1.6364));
/* y al revés: a qué altura se ve el Sol cuando su luz cruza m veces el aire del cenit (con refracción) */
function alturaDeMasa(m, nm = 550) {
  if (m <= 1) return 90;
  let a = 0, b = 90; if (m >= masaRefractada(0, nm, 4000)) return 0;
  for (let i = 0; i < 40; i++) { const e = (a + b) / 2; if (masaRefractada(e, nm, 4000) > m) a = e; else b = e; }
  return (a + b) / 2;
}

/* ---------- bandas ---------- */
/* Las tablas espectrales vienen en bandas estrechas (T, de cielo-tablas.js). Aquí se agrupan de k en k y se les
   añade lo que el aire desvía en cada una. opt.plano: un Sol que diera lo mismo en todos los colores (la media del
   de verdad); opt.gris: un aire que los desviara todos por igual (lo que desvía el verde de 550 nm).
   Devuelve vectores por banda: lam (centro), E (irradiancia del Sol, W m⁻² nm⁻¹), sR y sO (secciones eficaces del
   aire y del ozono), x, y, z (observador CIE 1931), l, m, s (los tres conos); d, el ancho de banda. */
function bandas(T, k = 1, opt = {}) {
  const n = Math.floor(T.n / k), B = { n, d: T.paso * k, k };
  const med = (v, i) => { let s = 0; for (let j = 0; j < k; j++) s += v[i * k + j]; return s / k; };
  for (const c of ['lam', 'E', 'sR', 'sO', 'x', 'y', 'z', 'l', 'm', 's']) B[c] = new Float64Array(n);
  const lam = i => T.desde + T.paso * (i + 0.5), sr = T.sol.map((e, i) => opt.gris ? sigma(550) : sigma(lam(i)));
  const plano = T.sol.reduce((a, b) => a + b, 0) / T.n;
  for (let i = 0; i < n; i++) {
    B.lam[i] = T.desde + B.d * (i + 0.5); B.E[i] = opt.plano ? plano : med(T.sol, i); B.sR[i] = med(sr, i); B.sO[i] = med(T.o3, i) * 1e-25;
    for (const c of ['x', 'y', 'z', 'l', 'm', 's']) B[c][i] = med(T[c], i);
  }
  return B;
}

/* ---------- sala 1: un rayo ---------- */
/* Un rayo de sol que cruza m veces el aire que hay sobre nuestras cabezas, sin ozono: por banda, lo que entra, lo
   que sigue recto y lo que el aire ha desviado por el camino; y tau, su profundidad óptica. */
function rayo(B, m) {
  const o = { entra: B.E, recto: new Float64Array(B.n), desviado: new Float64Array(B.n), tau: new Float64Array(B.n) };
  for (let i = 0; i < B.n; i++) { o.tau[i] = B.sR[i] * N0 * m; o.recto[i] = B.E[i] * Math.exp(-o.tau[i]); o.desviado[i] = B.E[i] - o.recto[i]; }
  return o;
}

/* ---------- sala 2: el cielo ---------- */
/* Un cielo es: las bandas; cuánto aire queda encima (f: 1 al nivel del mar; menos, el de una altitud; más, una
   atmósfera con f veces más aire) y cuánto ozono (oz: 1, las 300 unidades Dobson; 0, ninguno). */
function modelo(B, opt = {}) {
  const f = opt.aire == null ? 1 : opt.aire;
  tabla();
  return { B, f, z0: f < 1 ? altitudDe(f) : 0, k: f > 1 ? f : 1, oz: opt.ozono == null ? 1 : opt.ozono, pasos: opt.pasos || 40, filas: {} };
}
/* La línea de visión de cada fila de una imagen de H filas (o de una sola altura, con H = −elev): P puntos, más
   juntos cerca de quien mira. De cada uno: t, distancia; r, radio; z, altitud; w, el aire que representa (moléculas
   por m²); aV y oV, el aire y el ozono cruzados desde él hasta quien mira. */
function lineas(mod, elevs) {
  const P = mod.pasos, n = elevs.length, g = { t: new Float64Array(n * P), r: new Float64Array(n * P), z: new Float64Array(n * P), w: new Float64Array(n * P), aV: new Float64Array(n * P), oV: new Float64Array(n * P) };
  const r0 = R + mod.z0;
  elevs.forEach((ev, j) => {
    const mu = Math.sin(ev * RAD), tMax = -r0 * mu + Math.sqrt(r0 * r0 * (mu * mu - 1) + (R + TOP) ** 2);
    let a = 0, o = 0;
    for (let k = 0; k < P; k++) {
      const u0 = k / P, u1 = (k + 1) / P, um = (u0 + u1) / 2, t = tMax * um * um, dt = tMax * (u1 * u1 - u0 * u0) * KM;
      const r = Math.sqrt(r0 * r0 + t * t + 2 * r0 * t * mu), z = Math.min(TOP, Math.max(0, r - R)), da = aire(z) * mod.k * dt, dO = ozono(z) * mod.oz * dt, p = j * P + k;
      g.t[p] = t; g.r[p] = r; g.z[p] = z; g.w[p] = da; g.aV[p] = a + da / 2; g.oV[p] = o + dO / 2;
      a += da; o += dO;
    }
  });
  return g;
}
/* Lo que llega de una dirección: acumula en acc, por banda, la suma a lo largo de la línea de visión j de g de
   (aire del punto) × (lo que sobrevive del Sol al punto y del punto a quien mira). cg: coseno del ángulo entre la
   dirección y el Sol; ses: seno de la altura del Sol. Los puntos a la sombra de la Tierra no suman. */
function suma(mod, g, j, cg, ses, acc) {
  const B = mod.B, nb = B.n, sR = B.sR, sO = B.sO, P = mod.pasos, r0 = R + mod.z0, ka = mod.k, ko = mod.oz, o = j * P;
  acc.fill(0);
  for (let q = 0; q < P; q++) {
    const p = o + q, r = g.r[p], z = g.z[p], mus = (g.t[p] * cg + r0 * ses) / r;
    const zi = z / DZT; let iz = zi | 0; if (iz > NZT - 2) iz = NZT - 2; const fz = zi - iz;
    const u = Math.sqrt(mus < 0 ? -mus : mus) * (NU - 1); let iu = u | 0; if (iu > NU - 2) iu = NU - 2; const fu = u - iu, c = iz * NU + iu;
    let aS = (TA[c] * (1 - fu) + TA[c + 1] * fu) * (1 - fz) + (TA[c + NU] * (1 - fu) + TA[c + NU + 1] * fu) * fz;
    let oS = (TO[c] * (1 - fu) + TO[c + 1] * fu) * (1 - fz) + (TO[c + NU] * (1 - fu) + TO[c + NU + 1] * fu) * fz;
    if (mus < 0) {
      const zp = r * Math.sqrt(1 - mus * mus) - R; if (zp < 0) continue;
      const zq = zp / DZT; let iq = zq | 0; if (iq > NZT - 2) iq = NZT - 2; const fq = zq - iq;
      aS = 2 * (TA[iq * NU] * (1 - fq) + TA[(iq + 1) * NU] * fq) - aS; oS = 2 * (TO[iq * NU] * (1 - fq) + TO[(iq + 1) * NU] * fq) - oS;
    }
    const aT = g.aV[p] + ka * aS, oT = g.oV[p] + ko * oS, w = g.w[p];
    for (let b = 0; b < nb; b++) acc[b] += w * Math.exp(-sR[b] * aT - sO[b] * oT);
  }
}
/* Radiancia del cielo, por banda (W m⁻² sr⁻¹ nm⁻¹), en la dirección de altura `elev` y acimut `az` contado desde el
   del Sol, con el Sol a `elevSol` (negativa si está bajo el horizonte) */
function radiancia(mod, elevSol, elev, az) {
  const B = mod.B, g = lineas(mod, [elev]), es = elevSol * RAD, ev = elev * RAD;
  const cg = Math.cos(ev) * Math.cos(az * RAD) * Math.cos(es) + Math.sin(ev) * Math.sin(es), acc = new Float64Array(B.n), L = new Float64Array(B.n);
  suma(mod, g, 0, cg, Math.sin(es), acc);
  const ph = fase(cg) / (4 * Math.PI);
  for (let b = 0; b < B.n; b++) L[b] = B.E[b] * B.sR[b] * ph * acc[b];
  return L;
}
/* El disco del Sol: su luz directa repartida en su ángulo sólido; null si la Tierra lo tapa. Con masa, cuánto aire
   ha cruzado, en veces el que hay sobre el nivel del mar. */
function disco(mod, elevSol) {
  const B = mod.B, c = columna(mod.z0, Math.sin(elevSol * RAD)); if (!c) return null;
  const L = new Float64Array(B.n);
  for (let b = 0; b < B.n; b++) L[b] = B.E[b] * Math.exp(-B.sR[b] * mod.k * c[0] - B.sO[b] * mod.oz * c[1]) / OMEGA_SOL;
  return { L, masa: mod.k * c[0] / N0 };
}
/* El aire que cruza la línea de visión de altura `elev`, en veces el que hay sobre el nivel del mar */
const masaVista = (mod, elev) => mod.k * columna(mod.z0, Math.sin(elev * RAD))[0] / N0;
/* La imagen del cielo: media bóveda, la que mira al Sol. W columnas (acimut de −90° a 90° desde el del Sol; W par)
   por H filas, de arriba abajo. Las filas no van repartidas por igual: hay más junto al horizonte, donde el cielo
   cambia deprisa (alturaFila). Cada celda, en su centro. Escribe en out, celda a celda, X, Y, Z del observador CIE
   1931 (Y × 683 = cd/m²). Con j0 y j1 calcula solo esas filas, para ir por partes. */
const POT = 1.7;
const alturaFila = (j, H) => 90 * Math.pow(1 - (j + 0.5) / H, POT);
function imagen(mod, elevSol, W, H, out, j0 = 0, j1 = H) {
  const B = mod.B, nb = B.n, clave = String(H);
  const g = mod.filas[clave] || (mod.filas[clave] = lineas(mod, Array.from({ length: H }, (x, j) => alturaFila(j, H))));
  const es = elevSol * RAD, ses = Math.sin(es), ces = Math.cos(es), acc = new Float64Array(nb), mitad = W >> 1;
  const eS = new Float64Array(nb), cx = new Float64Array(nb), cy = new Float64Array(nb), cz = new Float64Array(nb);
  for (let b = 0; b < nb; b++) { eS[b] = B.E[b] * B.sR[b] / (4 * Math.PI); cx[b] = B.x[b] * B.d; cy[b] = B.y[b] * B.d; cz[b] = B.z[b] * B.d; }
  for (let j = j0; j < j1; j++) {
    const ev = alturaFila(j, H) * RAD, sev = Math.sin(ev), cev = Math.cos(ev);
    for (let i = mitad; i < W; i++) {
      const az = ((i + 0.5) * 180 / W - 90) * RAD, cg = cev * Math.cos(az) * ces + sev * ses;
      suma(mod, g, j, cg, ses, acc);
      const ph = fase(cg); let X = 0, Y = 0, Z = 0;
      for (let b = 0; b < nb; b++) { const l = eS[b] * ph * acc[b]; X += l * cx[b]; Y += l * cy[b]; Z += l * cz[b]; }
      const p = (j * W + i) * 3, q = (j * W + W - 1 - i) * 3;
      out[p] = out[q] = X; out[p + 1] = out[q + 1] = Y; out[p + 2] = out[q + 2] = Z;
    }
  }
  return out;
}
/* La mediana de la luminancia (cd/m²) de esa media bóveda, tomada en una rejilla pareja de 8 acimutes por 12
   alturas: lo que una cámara mediría para decidir la exposición. */
function medianaCielo(mod, elevSol) {
  const NA = 8, NE = 12, B = mod.B, nb = B.n, g = mod.gMed || (mod.gMed = lineas(mod, Array.from({ length: NE }, (x, j) => (j + 0.5) * 90 / NE)));
  const es = elevSol * RAD, ses = Math.sin(es), ces = Math.cos(es), acc = new Float64Array(nb), v = new Float64Array(NA * NE);
  for (let j = 0; j < NE; j++) {
    const ev = (j + 0.5) * 90 / NE * RAD;
    for (let i = 0; i < NA; i++) {
      const cg = Math.cos(ev) * Math.cos((i + 0.5) * 90 / NA * RAD) * ces + Math.sin(ev) * ses; suma(mod, g, j, cg, ses, acc);
      let Y = 0; for (let b = 0; b < nb; b++) Y += B.E[b] * B.sR[b] * acc[b] * B.y[b];
      v[j * NA + i] = Y * B.d * fase(cg) / (4 * Math.PI) * CD;
    }
  }
  v.sort(); return (v[NA * NE / 2 - 1] + v[NA * NE / 2]) / 2;
}

/* ---------- color ---------- */
/* de un espectro por banda a X, Y, Z (CIE 1931); si L es radiancia, 683·Y son cd/m² */
function xyz(B, L) { let X = 0, Y = 0, Z = 0; for (let i = 0; i < B.n; i++) { const w = L[i] * B.d; X += w * B.x[i]; Y += w * B.y[i]; Z += w * B.z[i]; } return [X, Y, Z]; }
/* lo que excita a cada cono: [L, M, S] */
function conos(B, L) { let l = 0, m = 0, s = 0; for (let i = 0; i < B.n; i++) { const w = L[i] * B.d; l += w * B.l[i]; m += w * B.m[i]; s += w * B.s[i]; } return [l, m, s]; }
const crom = ([X, Y, Z]) => [X / (X + Y + Z), Y / (X + Y + Z)];
/* sRGB: de las coordenadas de sus tres primarios y de su blanco (D65) sale la matriz que pasa de RGB lineal a XYZ,
   y su inversa */
const SRGB = (() => {
  const P = [[0.64, 0.33], [0.30, 0.60], [0.15, 0.06]], W = [0.3127, 0.3290];
  const col = ([x, y]) => [x / y, 1, (1 - x - y) / y], m = P.map(col), w = col(W);
  const det = a => a[0][0] * (a[1][1] * a[2][2] - a[1][2] * a[2][1]) - a[0][1] * (a[1][0] * a[2][2] - a[1][2] * a[2][0]) + a[0][2] * (a[1][0] * a[2][1] - a[1][1] * a[2][0]);
  const inv = a => { const d = det(a), c = (i, j) => a[(i + 1) % 3][(j + 1) % 3] * a[(i + 2) % 3][(j + 2) % 3] - a[(i + 1) % 3][(j + 2) % 3] * a[(i + 2) % 3][(j + 1) % 3]; return [0, 1, 2].map(i => [0, 1, 2].map(j => c(j, i) / d)); };
  const A = [0, 1, 2].map(i => [0, 1, 2].map(j => m[j][i])), Ai = inv(A), s = Ai.map(f => f[0] * w[0] + f[1] * w[1] + f[2] * w[2]);
  const aXYZ = A.map(f => f.map((v, j) => v * s[j]));
  return { aXYZ, deXYZ: inv(aXYZ), blanco: w };
})();
const M = SRGB.deXYZ;
const curva = c => c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
/* Del color a la pantalla. La luminancia, ya multiplicada por la exposición (1 = el blanco de la pantalla), pasa
   por una curva que comprime las luces sin tocar el color: el blanco se alcanza en TOPE. */
const TOPE = 16, CLAVE = 0.55;
const comprime = Y0 => Math.min(1, Y0 * (1 + Y0 / (TOPE * TOPE)) / (1 + Y0));
/* Lleva un color a la luminancia de pantalla Yl (de 0 a 1) y lo mete en lo que la pantalla puede dar. Un color más
   puro de lo que da la pantalla se acerca al gris de la misma luminancia hasta que cabe. Uno demasiado luminoso
   para su pureza (el naranja del horizonte en el crepúsculo) cede a medias: la mitad en brillo y la mitad en pureza;
   si cediera solo en pureza saldría blanco, y solo en brillo, más oscuro que el cielo que tiene encima. Escribe en
   o[p], o[p + 1] y o[p + 2] el rojo, el verde y el azul lineales, de 0 a 1 (falta la curva de sRGB). */
function encaja(X, Y, Z, Yl, o, p) {
  const e = Yl / Y;
  let r = (M[0][0] * X + M[0][1] * Y + M[0][2] * Z) * e, g = (M[1][0] * X + M[1][1] * Y + M[1][2] * Z) * e, b = (M[2][0] * X + M[2][1] * Y + M[2][2] * Z) * e;
  const mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
  if (mn < 0) { const f = Yl / (Yl - mn); r = Yl + (r - Yl) * f; g = Yl + (g - Yl) * f; b = Yl + (b - Yl) * f; }
  const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
  if (mx > 1) { const f = (1 - Yl) / (mx - Yl), h = 0.5 / mx; r = r * h + (Yl + (r - Yl) * f) / 2; g = g * h + (Yl + (g - Yl) * f) / 2; b = b * h + (Yl + (b - Yl) * f) / 2; }
  o[p] = r > 0 ? r : 0; o[p + 1] = g > 0 ? g : 0; o[p + 2] = b > 0 ? b : 0;
}
/* un color con la exposición k (lo que multiplica a Y): [r, g, b] de 0 a 1 */
function pantalla(X, Y, Z, k) { const o = [0, 0, 0]; if (Y * k > 0) encaja(X, Y, Z, comprime(Y * k), o, 0); return o.map(curva); }
/* Un color sin su brillo: su tono con toda la luz que la pantalla puede darle (por `nivel`, de 0 a 1). Sirve para
   enseñar de qué color es algo demasiado oscuro o demasiado brillante para la pantalla. */
function muestra(c, nivel = 1) {
  const X = c[0], Y = c[1], Z = c[2]; if (!(Y > 0)) return [0, 0, 0];
  let r = (M[0][0] * X + M[0][1] * Y + M[0][2] * Z) / Y, g = (M[1][0] * X + M[1][1] * Y + M[1][2] * Z) / Y, b = (M[2][0] * X + M[2][1] * Y + M[2][2] * Z) / Y;
  const mn = Math.min(r, g, b); if (mn < 0) { const f = 1 / (1 - mn); r = 1 + (r - 1) * f; g = 1 + (g - 1) * f; b = 1 + (b - 1) * f; }
  const k = nivel / Math.max(r, g, b);
  return [curva(Math.max(0, r * k)), curva(Math.max(0, g * k)), curva(Math.max(0, b * k))];
}
/* La exposición con que se enseña un cielo con el Sol a esa altura: la que lleva a CLAVE la mediana del cielo de
   referencia `ref` (un modelo al nivel del mar y con su ozono). Es por cd/m². Como no depende de los mandos, quitar
   el ozono o subir se ve como lo que es: más o menos luz. */
const exposicion = (ref, elevSol) => CLAVE / medianaCielo(ref, elevSol);
/* Pinta una imagen de imagen() (W por H celdas) en un mapa de Wo por Ho píxeles RGBA, con las alturas ya repartidas
   por igual (de 90° arriba a 0° abajo) y la exposición k (por cd/m²). Entre celdas, interpola. */
const NIVELES = 4096, OCHO = new Uint8Array(NIVELES + 1);     /* la curva de sRGB, ya en 8 bits, para no calcularla en cada píxel */
for (let i = 0; i <= NIVELES; i++) OCHO[i] = Math.round(curva(i / NIVELES) * 255);
function pinta(xyzs, W, H, k, rgba, Wo, Ho) {
  const ke = k * CD, o = [0, 0, 0], ia = new Int32Array(Wo), ta = new Float64Array(Wo), mitad = Wo >> 1;
  for (let i = 0; i < Wo; i++) { let f = (i + 0.5) * W / Wo - 0.5; if (f < 0) f = 0; if (f > W - 1) f = W - 1; let a = f | 0; if (a > W - 2) a = W - 2; ia[i] = a; ta[i] = f - a; }
  for (let j = 0; j < Ho; j++) {
    let f = (1 - Math.pow(1 - (j + 0.5) / Ho, 1 / POT)) * H - 0.5; if (f < 0) f = 0; if (f > H - 1) f = H - 1;
    let a = f | 0; if (a > H - 2) a = H - 2; const tj = f - a, f0 = a * W, f1 = f0 + W;
    for (let i = mitad; i < Wo; i++) {
      const c = ia[i], ti = ta[i], w00 = (1 - ti) * (1 - tj), w10 = ti * (1 - tj), w01 = (1 - ti) * tj, w11 = ti * tj;
      const p0 = (f0 + c) * 3, p1 = (f1 + c) * 3;
      const X = xyzs[p0] * w00 + xyzs[p0 + 3] * w10 + xyzs[p1] * w01 + xyzs[p1 + 3] * w11;
      const Y = xyzs[p0 + 1] * w00 + xyzs[p0 + 4] * w10 + xyzs[p1 + 1] * w01 + xyzs[p1 + 4] * w11;
      const Z = xyzs[p0 + 2] * w00 + xyzs[p0 + 5] * w10 + xyzs[p1 + 2] * w01 + xyzs[p1 + 5] * w11;
      let r = 0, g = 0, b = 0;
      if (Y * ke > 0) { encaja(X, Y, Z, comprime(Y * ke), o, 0); r = OCHO[(o[0] * NIVELES + 0.5) | 0]; g = OCHO[(o[1] * NIVELES + 0.5) | 0]; b = OCHO[(o[2] * NIVELES + 0.5) | 0]; }
      const q = (j * Wo + i) * 4, q2 = (j * Wo + Wo - 1 - i) * 4;
      rgba[q] = rgba[q2] = r; rgba[q + 1] = rgba[q2 + 1] = g; rgba[q + 2] = rgba[q2 + 2] = b; rgba[q + 3] = rgba[q2 + 3] = 255;
    }
  }
  return rgba;
}

/* El lugar de los colores puros: de cada banda, su longitud de onda y su cromaticidad, hasta `hasta` nm (más allá el
   ojo apenas responde y los puntos se amontonan) */
function lugar(B, hasta = 700) { const o = []; for (let i = 0; i < B.n && B.lam[i] <= hasta; i++) { const s = B.x[i] + B.y[i] + B.z[i]; if (s > 0) o.push([B.lam[i], B.x[i] / s, B.y[i] / s]); } return o; }
/* A qué equivale un color: la longitud de onda del color puro que, mezclado con el blanco, lo iguala (lam), y la
   pureza, la parte del camino del blanco al color puro que recorre (0, blanco; 1, puro). null si la mezcla no es de
   un color puro sino de púrpuras, o si el color es el blanco. */
function dominante(xy, blanco, loc) {
  const dx = xy[0] - blanco[0], dy = xy[1] - blanco[1]; if (Math.hypot(dx, dy) < 1e-9) return null;
  for (let i = 0; i < loc.length - 1; i++) {
    const [l0, x0, y0] = loc[i], [l1, x1, y1] = loc[i + 1], ex = x1 - x0, ey = y1 - y0, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-15) continue;
    const t = ((x0 - blanco[0]) * ey - (y0 - blanco[1]) * ex) / den, s = ((x0 - blanco[0]) * dy - (y0 - blanco[1]) * dx) / den;
    if (t > 0 && s >= 0 && s <= 1) return { lam: l0 + s * (l1 - l0), pureza: 1 / t, xy: [x0 + s * ex, y0 + s * ey] };
  }
  return null;
}
/* De esa mezcla, qué parte del brillo pone el color puro (el resto lo pone el blanco): las luminancias se suman, así
   que sale de la pureza y de la coordenada y del color puro (yPuro) y del blanco (yBlanco). */
const parteDelPuro = (pureza, yPuro, yBlanco) => pureza * yPuro / (pureza * yPuro + (1 - pureza) * yBlanco);

return { R, TOP, NS, CO2, DU, OZONO, OMEGA_SOL, CD, N0, RHO, SRGB, TOPE, CLAVE, POT, indice, king, sigma, sigmaBucholtz, despol, fase, aire, ozono, perfilOzono,
  subida, columna, altitudDe, masaRecta, masaRefractada, kastenYoung, alturaDeMasa, bandas, rayo, modelo, lineas, radiancia, disco, masaVista,
  alturaFila, imagen, medianaCielo, exposicion, xyz, conos, crom, curva, comprime, pantalla, muestra, pinta, lugar, dominante, parteDelPuro };
})();
