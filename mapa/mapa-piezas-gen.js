/* Herramienta de desarrollo de «El mapa que miente»: escribe mapa-piezas.js. No entra en el HTML.

   Las piezas que se arrastran por el mapa son siluetas de Natural Earth (naturalearthdata.com), que es de dominio
   público. Sus archivos no están en el repositorio: esta herramienta los lee de una carpeta donde se hayan bajado,
   se queda con las siluetas del catálogo (PIEZAS), las simplifica y escribe el resultado, que es lo único que entra.
   Hacen falta dos archivos de la escala 1:50m, de la versión que dice VERSION:

     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson
     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_antarctic_ice_shelves_polys.geojson

   Qué hace con cada pieza:
     1. Toma los polígonos de uno o de varios países (`de`), todos o los que caen en una caja (`caja`), quita los que
        contienen un punto dado (`sin`) y añade los de otro país que contienen otro (`mas`).
     2. Si la pieza junta varios países (`funde`), borra las fronteras de dentro: un lado que aparece en dos
        polígonos, recorrido en sentidos opuestos, es interior y se quita; lo que queda son las costas. Eso vale
        cuando los polígonos comparten sus vértices, como los países entre sí. La Antártida y sus plataformas de
        hielo son dos capas dibujadas por separado, que se pisan y se separan unos cientos de metros a lo largo de
        la costa: ahí (`une`) las dos se pintan juntas en una rejilla fina, sobre un plano centrado en el polo sur,
        y la silueta es el contorno de lo pintado.
     3. Simplifica cada anillo (Douglas y Peucker, con una tolerancia en grados medidos sobre el terreno, es decir,
        con la longitud encogida por el coseno de la latitud), quita los anillos menores de cierto tamaño y redondea
        a centésimas de grado. Las piezas pequeñas se simplifican menos que las grandes (FINURA): el mismo margen
        les quita más parte de su superficie, y con el de las grandes Noruega, con sus fiordos y sus islas, o
        Indonesia se quedarían fuera del 2 % que se les exige frente a su superficie de referencia.
     4. Mide la silueta que queda, sobre una esfera de radio RADIO: su superficie, su centro (el de su superficie,
        no el de sus vértices) y lo que se aparta de él su punto más lejano.
   Un lado de un anillo es una recta en el plano de la longitud y la latitud, que es como se dibujan estos datos: de
   ahí sale la superficie exacta de cada anillo (la integral de sen φ dλ, lado a lado). Con los mismos archivos da
   siempre el mismo resultado: no escribe ni la fecha ni nada que cambie de una vez a otra.

   Natural Earth dibuja cada país con el territorio que administra de hecho. Por eso a Rusia se le quita aquí el
   polígono de Crimea y a Ucrania se le añade: la superficie de referencia con que se compara cada silueta (la de la
   tabla de la ONU, en mapa-data.js) no la cuenta en Rusia y sí en Ucrania. Qué piezas entran y por qué, en
   mapa-NOTAS.md.

   Uso:  node mapa-piezas-gen.js <carpeta>             calcula, compara con el mapa-piezas.js que haya y no escribe
         node mapa-piezas-gen.js <carpeta> --escribe   escribe mapa-piezas.js
   <carpeta> es donde están los dos archivos, con los nombres de ARCHIVOS. */
'use strict';
const fs = require('fs'), path = require('path');

const VERSION = '5.1.2';
const ARCHIVOS = { paises: 'ne_50m_admin_0_countries.geojson', hielo: 'ne_50m_antarctic_ice_shelves_polys.geojson' };
const RADIO = 6371.0088;          /* km: el radio medio de la Tierra (IUGG), el mismo de mapa-geo.js */
/* Cuánto se simplifica: tol, grados sobre el terreno que puede apartarse la silueta de la original (0,05° son unos
   5,6 km); min, km² por debajo de los cuales un anillo (un islote, una laguna) no entra. Una pieza es pequeña si
   mide, sin simplificar, menos de `hasta` km². */
const FINURA = { hasta: 3e6, pequena: { tol: 0.02, min: 20 }, grande: { tol: 0.05, min: 150 } };
const RAD = Math.PI / 180;

/* El catálogo. de: el código de tres letras de Natural Earth (ADM0_A3) o, con `continente`, todos los países que
   Natural Earth pone en él. caja: [oeste, sur, este, norte], una o varias; entran los polígonos que caben enteros en
   alguna. sin: puntos [lon, lat]; se quita el polígono que contenga alguno. mas: { de, en }; se añade, del país `de`,
   el polígono que contenga cada punto de `en`. hielo: se añaden las plataformas de hielo. funde: se borran las
   fronteras interiores. une: se pintan juntas las capas y se saca el contorno. */
const PIEZAS = [
  { id: 'groenlandia', de: 'GRL' },
  { id: 'africa', continente: 'Africa', funde: true },
  { id: 'antartida', de: 'ATA', hielo: true, une: true },
  { id: 'rusia', de: 'RUS', sin: [[34.1, 45.3]] },                                /* sin Crimea */
  { id: 'canada', de: 'CAN' },
  { id: 'alaska', de: 'USA', caja: [[-180, 50, -129, 72], [170, 50, 180, 60]] },
  { id: 'eeuu', de: 'USA' },
  { id: 'brasil', de: 'BRA' },
  { id: 'australia', de: 'AUS' },
  { id: 'mexico', de: 'MEX' },
  { id: 'rdcongo', de: 'COD' },
  { id: 'kazajistan', de: 'KAZ' },
  { id: 'indonesia', de: 'IDN' },
  { id: 'mongolia', de: 'MNG' },
  { id: 'peru', de: 'PER' },
  { id: 'colombia', de: 'COL' },
  { id: 'sudafrica', de: 'ZAF' },
  { id: 'madagascar', de: 'MDG' },
  { id: 'espana', de: 'ESP' },
  { id: 'francia', de: 'FRA', caja: [[-6, 41, 10, 52]] },                         /* la metropolitana, con Córcega */
  { id: 'alemania', de: 'DEU' },
  { id: 'italia', de: 'ITA' },
  { id: 'noruega', de: 'NOR', caja: [[3, 57, 32, 72]] },                          /* sin Svalbard ni Jan Mayen */
  { id: 'suecia', de: 'SWE' },
  { id: 'finlandia', de: 'FIN' },
  { id: 'nuevazelanda', de: 'NZL' },
  { id: 'china', de: 'CHN' },
  { id: 'india', de: 'IND' },
  { id: 'argelia', de: 'DZA' },
  { id: 'chile', de: 'CHL', caja: [[-77, -57, -66, -17]] },                       /* sin sus islas del Pacífico: Pascua, Juan Fernández */
  { id: 'ucrania', de: 'UKR', mas: { de: 'RUS', en: [[34.1, 45.3]] }, funde: true },   /* con Crimea */
  { id: 'filipinas', de: 'PHL' },
  { id: 'reinounido', de: 'GBR' },
  { id: 'islandia', de: 'ISL' },
];

/* ---------- geometría ---------- */
/* la integral de sen φ dλ a lo largo de un anillo cerrado, con cada lado recto en el plano (λ, φ), en estereorradianes:
   su valor absoluto es la superficie que encierra; su signo, el sentido en que se recorre */
function integral(ring) {
  let s = 0;
  for (let i = 0, n = ring.length; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], dl = (b[0] - a[0]) * RAD, f1 = a[1] * RAD, f2 = b[1] * RAD, df = f2 - f1;
    s += Math.abs(df) < 1e-12 ? dl * Math.sin(f1) : dl * (Math.cos(f1) - Math.cos(f2)) / df;
  }
  return s;
}
const km2 = ring => Math.abs(integral(ring)) * RADIO * RADIO;
/* ¿está el punto dentro del anillo? (cruces de una semirrecta, en el plano) */
function dentro(ring, p) {
  let c = false;
  for (let i = 0, n = ring.length, j = n - 1; i < n; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < a[0] + (p[1] - a[1]) / (b[1] - a[1]) * (b[0] - a[0])) c = !c;
  }
  return c;
}
/* un polígono de GeoJSON, como lista de anillos sin el punto final repetido: el contorno, recorrido de modo que su
   integral sea positiva, y los huecos, al revés */
function poligono(coords) {
  return coords.map((r, i) => {
    const ring = r.slice(0, r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1] ? -1 : undefined).map(p => [p[0], p[1]]);
    const pos = integral(ring) > 0;
    return pos === (i === 0) ? ring : ring.reverse();
  });
}
const poligonos = geom => (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).map(poligono);

/* Borra los lados interiores de un conjunto de polígonos y devuelve los anillos que quedan. Un lado interior está
   dos veces, una en cada sentido. */
function fundir(polys) {
  const lados = new Map(), k = p => p[0] + ',' + p[1];
  for (const poly of polys) for (const ring of poly) for (let i = 0, n = ring.length; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], ka = k(a), kb = k(b); if (ka === kb) continue;
    const inv = kb + '|' + ka;
    if (lados.has(inv)) { const l = lados.get(inv); if (--l.n === 0) lados.delete(inv); }
    else { const dir = ka + '|' + kb, l = lados.get(dir); if (l) l.n++; else lados.set(dir, { a, b, ka, kb, n: 1 }); }
  }
  /* de cada vértice, los lados que salen de él */
  const sale = new Map();
  for (const l of lados.values()) for (let i = 0; i < l.n; i++) { if (!sale.has(l.ka)) sale.set(l.ka, []); sale.get(l.ka).push(l); }
  const rings = [];
  for (const [k0, lista] of sale) while (lista.length) {
    const ring = []; let l = lista.pop();
    for (;;) {
      ring.push(l.a);
      if (l.kb === k0) break;
      const sig = sale.get(l.kb); if (!sig || !sig.length) throw new Error('al fundir, un contorno no se cierra en ' + l.kb);
      l = sig.pop();
    }
    rings.push(ring);
  }
  return rings;
}

/* Junta polígonos que se pisan o se quedan a un paso unos de otros (la Antártida y sus plataformas de hielo) y
   devuelve el contorno del conjunto. Se hace con píxeles: sobre el plano de la proyección estereográfica centrada en
   el polo sur (que conserva las formas y no tiene costuras allí), cada polígono se rellena en una rejilla de LADO
   celdas de lado; se tapan las rendijas de una celda (unos 2 km) que quedan entre una capa y otra; se recorre el
   borde de lo relleno; se simplifica en ese mismo plano, y se vuelve a longitud y latitud. El anillo que da la
   vuelta al polo se abre por el meridiano de 180° y se cierra por el polo, que es como se escribe en el plano de la
   longitud y la latitud una figura que lo rodea; los demás, si cruzan ese meridiano, siguen con la longitud más allá
   de 180°. tol, en grados sobre el terreno; min, km². */
const LADO = 3600;
function unir(polys, tol, min) {
  const plano = p => { const r = 2 * Math.tan((90 + p[1]) * RAD / 2); return [r * Math.sin(p[0] * RAD), r * Math.cos(p[0] * RAD)]; };
  const dePlano = q => [Math.atan2(q[0], q[1]) / RAD, 2 * Math.atan(Math.hypot(q[0], q[1]) / 2) / RAD - 90];
  /* cada polígono, en el plano, con los lados largos partidos: una recta en (λ, φ) no lo es en el plano */
  const P = polys.map(poly => poly.map(ring => {
    const out = [];
    for (let i = 0, n = ring.length; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n], k = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / 0.2));
      for (let j = 0; j < k; j++) out.push(plano([a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]));
    }
    return out;
  }));
  let ext = 0; for (const poly of P) for (const r of poly) for (const q of r) ext = Math.max(ext, Math.abs(q[0]), Math.abs(q[1]));
  const n = LADO, medio = ext * 1.01, px = 2 * medio / n;
  let g = new Uint8Array(n * n); const xs = [];
  for (const poly of P) {
    let y0 = Infinity, y1 = -Infinity; for (const r of poly) for (const q of r) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    const j0 = Math.max(0, Math.floor((y0 + medio) / px - .5)), j1 = Math.min(n - 1, Math.ceil((y1 + medio) / px - .5));
    for (let j = j0; j <= j1; j++) {
      const yc = -medio + (j + .5) * px; xs.length = 0;
      for (const r of poly) for (let i = 0, m = r.length; i < m; i++) { const a = r[i], b = r[(i + 1) % m]; if ((a[1] <= yc) !== (b[1] <= yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.max(0, Math.ceil((xs[k] + medio) / px - .5)), b = Math.min(n - 1, Math.ceil((xs[k + 1] + medio) / px - .5) - 1); if (b >= a) g.fill(1, j * n + a, j * n + b + 1); }
    }
  }
  /* tapar las rendijas: se ensancha una celda y se vuelve a encoger */
  const paso = (src, v) => { const out = src.slice(); for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { const k = j * n + i; if (src[k] !== v && (src[k - 1] === v || src[k + 1] === v || src[k - n] === v || src[k + n] === v)) out[k] = v; } return out; };
  g = paso(paso(g, 1), 0);
  /* el borde: los lados de celda con relleno a un lado y vacío al otro, recorridos con el relleno a la izquierda */
  const sale = new Map(), N1 = n + 1, pon = (a, b) => { if (!sale.has(a)) sale.set(a, []); sale.get(a).push(b); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    if (!g[j * n + i]) continue;
    if (j === 0 || !g[(j - 1) * n + i]) pon(j * N1 + i, j * N1 + i + 1);
    if (i === n - 1 || !g[j * n + i + 1]) pon(j * N1 + i + 1, (j + 1) * N1 + i + 1);
    if (j === n - 1 || !g[(j + 1) * n + i]) pon((j + 1) * N1 + i + 1, (j + 1) * N1 + i);
    if (i === 0 || !g[j * n + i - 1]) pon((j + 1) * N1 + i, j * N1 + i);
  }
  const rings = [];
  for (const [k0, lista] of sale) while (lista.length) {
    const ring = []; let a = k0, b = lista.pop();
    for (;;) { ring.push([-medio + (a % N1) * px, -medio + Math.floor(a / N1) * px]); if (b === k0) break; a = b; const sig = sale.get(a); if (!sig || !sig.length) throw new Error('al unir, un contorno no se cierra'); b = sig.pop(); }
    rings.push(ring);
  }
  const out = [];
  for (const ring of rings) {
    const simple = simplificarPlano(ring, tol * RAD); if (simple.length < 3) continue;
    const ll = simple.map(dePlano);
    /* ¿da la vuelta al polo? La suma de los saltos de longitud, cada uno por su lado corto, vale entonces ±360° */
    let giro = 0; const d = i => { let x = ll[(i + 1) % ll.length][0] - ll[i][0]; if (x > 180) x -= 360; else if (x < -180) x += 360; return x; };
    for (let i = 0; i < ll.length; i++) giro += d(i);
    let res;
    if (Math.abs(giro) > 180) {
      const cruces = ll.map((p, i) => i).filter(i => Math.abs(ll[(i + 1) % ll.length][0] - ll[i][0]) > 180);
      if (cruces.length !== 1) throw new Error('el contorno que rodea el polo cruza el meridiano de 180° ' + cruces.length + ' veces: esta herramienta solo sabe abrirlo si lo cruza una');
      const i = cruces[0], a = ll[i], b = ll[(i + 1) % ll.length], sa = a[0] > 0 ? 180 : -180, t = (sa - a[0]) / d(i), fi = a[1] + t * (b[1] - a[1]);
      res = [[-sa, fi]]; for (let k = 1; k <= ll.length; k++) res.push(ll[(i + k) % ll.length]);
      res.push([sa, fi], [sa, -90], [-sa, -90]);
    } else { res = [ll[0]]; for (let i = 0; i + 1 < ll.length; i++) res.push([res[i][0] + d(i), ll[i + 1][1]]); }
    if (km2(res) >= min) out.push(integral(res) > 0 ? res : res.reverse());
  }
  return out;
}
/* Douglas y Peucker sobre un anillo cerrado en un plano donde las distancias ya son las del terreno */
function simplificarPlano(ring, tol) {
  const n = ring.length; if (n < 5) return ring;
  let far = 0, dmax = -1;
  for (let i = 1; i < n; i++) { const d = (ring[i][0] - ring[0][0]) ** 2 + (ring[i][1] - ring[0][1]) ** 2; if (d > dmax) { dmax = d; far = i; } }
  const queda = new Uint8Array(n + 1); queda[0] = queda[far] = 1;
  const pila = [[0, far], [far, n]];
  while (pila.length) {
    const [i, j] = pila.pop(); if (j - i < 2) continue;
    const a = ring[i % n], b = ring[j % n], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    let m = -1, md = tol * tol;
    for (let q = i + 1; q < j; q++) {
      const p = ring[q % n], t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0, d = (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2;
      if (d > md) { md = d; m = q; }
    }
    if (m >= 0) { queda[m] = 1; pila.push([i, m], [m, j]); }
  }
  return ring.filter((p, i) => queda[i]);
}

/* Douglas y Peucker sobre un anillo cerrado: se parte en el vértice 0 y en el más alejado de él, y se simplifica
   cada mitad. La distancia se mide en grados sobre el terreno, a la latitud media del anillo. */
function simplificar(ring, tol) {
  const n = ring.length; if (n < 5) return ring;
  const cl = Math.cos(ring.reduce((s, p) => s + p[1], 0) / n * RAD), P = ring.map(p => [p[0] * cl, p[1]]);
  let far = 0, dmax = -1;
  for (let i = 1; i < n; i++) { const d = (P[i][0] - P[0][0]) ** 2 + (P[i][1] - P[0][1]) ** 2; if (d > dmax) { dmax = d; far = i; } }
  const queda = new Uint8Array(n + 1); queda[0] = queda[far] = queda[n] = 1;
  const at = i => P[i % n];
  const pila = [[0, far], [far, n]];
  while (pila.length) {
    const [i, j] = pila.pop(); if (j - i < 2) continue;
    const a = at(i), b = at(j), dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    let m = -1, md = tol * tol;
    for (let q = i + 1; q < j; q++) {
      const p = at(q); let d;
      if (L === 0) d = (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
      else { const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)); d = (p[0] - a[0] - t * dx) ** 2 + (p[1] - a[1] - t * dy) ** 2; }
      if (d > md) { md = d; m = q; }
    }
    if (m >= 0) { queda[m] = 1; pila.push([i, m], [m, j]); }
  }
  return ring.filter((p, i) => queda[i]);
}
const centesimas = x => Math.round(x * 100);
/* un anillo, a centésimas de grado y sin puntos repetidos seguidos */
function redondear(ring) {
  const out = [];
  for (const p of ring) { const q = [centesimas(p[0]), centesimas(p[1])], u = out[out.length - 1]; if (!u || u[0] !== q[0] || u[1] !== q[1]) out.push(q); }
  while (out.length > 1 && out[0][0] === out[out.length - 1][0] && out[0][1] === out[out.length - 1][1]) out.pop();
  return out;
}
const grados = ring => ring.map(p => [p[0] / 100, p[1] / 100]);

/* El centro de una silueta: la dirección de la suma de los vectores de todos sus puntos, pesados por su superficie.
   Se barre por filas de latitud, como al rellenar un polígono; rmax, lo que dista del centro el vértice más lejano. */
function centro(rings) {
  const PASO = 0.05, v = [0, 0, 0], xs = [];
  for (let lat = -90 + PASO / 2; lat < 90; lat += PASO) {
    xs.length = 0;
    for (const r of rings) for (let i = 0, n = r.length; i < n; i++) {
      const a = r[i], b = r[(i + 1) % n];
      if ((a[1] <= lat) !== (b[1] <= lat)) xs.push(a[0] + (lat - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((a, b) => a - b);
    const cf = Math.cos(lat * RAD), sf = Math.sin(lat * RAD);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const l1 = xs[k] * RAD, l2 = xs[k + 1] * RAD;                     /* la integral de (cos λ, sen λ, 1) entre l1 y l2 */
      v[0] += cf * cf * (Math.sin(l2) - Math.sin(l1)); v[1] += cf * cf * (Math.cos(l1) - Math.cos(l2)); v[2] += cf * sf * (l2 - l1);
    }
  }
  const m = Math.hypot(v[0], v[1], v[2]), c = [Math.atan2(v[1], v[0]) / RAD, Math.asin(v[2] / m) / RAD].map(x => Math.round(x * 100) / 100);
  const u = [Math.cos(c[1] * RAD) * Math.cos(c[0] * RAD), Math.cos(c[1] * RAD) * Math.sin(c[0] * RAD), Math.sin(c[1] * RAD)];
  let rmax = 0;
  for (const r of rings) for (const p of r) {
    const d = Math.acos(Math.max(-1, Math.min(1, Math.cos(p[1] * RAD) * Math.cos(p[0] * RAD) * u[0] + Math.cos(p[1] * RAD) * Math.sin(p[0] * RAD) * u[1] + Math.sin(p[1] * RAD) * u[2]))) / RAD;
    if (d > rmax) rmax = d;
  }
  return { c, r: Math.ceil(rmax * 10) / 10 };
}

/* ---------- una pieza ---------- */
function pieza(def, paises, hielo) {
  const fs_ = paises.features.filter(f => def.continente ? f.properties.CONTINENT === def.continente : f.properties.ADM0_A3 === def.de);
  if (!fs_.length) throw new Error('Natural Earth no tiene ' + (def.de || def.continente));
  let polys = fs_.flatMap(f => poligonos(f.geometry));
  if (def.hielo) polys = polys.concat(hielo.features.flatMap(f => poligonos(f.geometry)));
  if (def.caja) polys = polys.filter(poly => def.caja.some(c => poly[0].every(p => p[0] >= c[0] && p[0] <= c[2] && p[1] >= c[1] && p[1] <= c[3])));
  if (def.sin) { const n = polys.length; polys = polys.filter(poly => !def.sin.some(p => dentro(poly[0], p))); if (polys.length !== n - def.sin.length) throw new Error(def.id + ': no se ha quitado un polígono por cada punto de «sin»'); }
  if (def.mas) {
    const otros = paises.features.filter(f => f.properties.ADM0_A3 === def.mas.de).flatMap(f => poligonos(f.geometry)).filter(poly => def.mas.en.some(p => dentro(poly[0], p)));
    if (otros.length !== def.mas.en.length) throw new Error(def.id + ': no se ha añadido un polígono por cada punto de «mas»');
    polys = polys.concat(otros);
  }
  const bruta = polys.reduce((s, poly) => s + poly.reduce((t, r, i) => t + (i ? -1 : 1) * km2(r), 0), 0);
  const fin = bruta < FINURA.hasta ? FINURA.pequena : FINURA.grande;
  let rings = def.une ? unir(polys, fin.tol, fin.min) : def.funde ? fundir(polys) : polys.flat();
  const fundida = Math.abs(rings.reduce((s, r) => s + integral(r), 0)) * RADIO * RADIO;
  if (!def.une && Math.abs(fundida / bruta - 1) > 1e-9) throw new Error(def.id + ': al fundir cambia la superficie (' + bruta + ' → ' + fundida + ')');
  const antes = polys.reduce((s, poly) => s + poly.reduce((t, r) => t + r.length, 0), 0);
  rings = rings.filter(r => km2(r) >= fin.min).map(r => redondear(def.une ? r : simplificar(r, fin.tol))).filter(r => r.length >= 3 && km2(grados(r)) >= fin.min);
  /* los mayores, primero: el orden no cambia el dibujo y así el archivo no depende del orden en que salgan al fundir */
  rings.sort((a, b) => km2(grados(b)) - km2(grados(a)) || a[0][0] - b[0][0] || a[0][1] - b[0][1]);
  const G = rings.map(grados), area = Math.abs(G.reduce((s, r) => s + integral(r), 0)) * RADIO * RADIO, { c, r } = centro(G);
  return { id: def.id, c, r, km2: Math.round(area), rings, bruta, antes, vertices: rings.reduce((s, x) => s + x.length, 0), paises: fs_.length };
}
/* un anillo como «lon,lat dlon,dlat …» en centésimas de grado: el primer par es absoluto y los demás, incrementos */
const codificar = ring => ring.map((p, i) => i ? (p[0] - ring[i - 1][0]) + ',' + (p[1] - ring[i - 1][1]) : p[0] + ',' + p[1]).join(' ');

const dec = x => String(x).replace('.', ',');
function generar(dir) {
  const lee = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const paises = lee(ARCHIVOS.paises), hielo = lee(ARCHIVOS.hielo);
  const piezas = PIEZAS.map(d => pieza(d, paises, hielo));
  const cab = `/* Siluetas de «El mapa que miente». No se edita a mano: lo escribe mapa-piezas-gen.js.
   Son datos, no código: contornos tomados de Natural Earth (naturalearthdata.com), escala 1:50m, versión ${VERSION}, que
   es de dominio público («Made with Natural Earth»). De sus archivos, que no están en el repositorio, entran solo
   las siluetas de este catálogo, simplificadas y redondeadas a centésimas de grado: las de menos de ${FINURA.hasta / 1e6} millones de
   km², con ${dec(FINURA.pequena.tol)}° de tolerancia sobre el terreno y sin anillos de menos de ${FINURA.pequena.min} km²; las mayores, con ${dec(FINURA.grande.tol)}° y sin
   anillos de menos de ${FINURA.grande.min} km². Natural Earth dibuja cada país con el territorio que administra de hecho; a Rusia se
   le ha quitado el polígono de Crimea y a Ucrania se le ha añadido, África es la suma de los países que Natural
   Earth pone en ese continente, sin fronteras, y la Antártida es el contorno de su tierra y sus plataformas de hielo
   juntas (más, en mapa-NOTAS.md).
     c     el centro de la silueta, [longitud, latitud], en grados: el de su superficie
     r     grados que se aparta de él su punto más lejano
     km2   la superficie de la silueta sobre una esfera de ${dec(RADIO)} km de radio; mapa-check.js la vuelve a medir y
           la compara con la superficie de referencia de la pieza
     p     los anillos: «lon,lat dlon,dlat …» en centésimas de grado; el primer par es absoluto y los demás,
           incrementos. Un lado es una recta en el plano de la longitud y la latitud. Lo de dentro de un número impar
           de anillos es la pieza (así un hueco es un anillo más) */
`;
  const cuerpo = 'const SILUETAS = {\n' + piezas.map(p => `${p.id}: { c: [${p.c.join(', ')}], r: ${p.r}, km2: ${p.km2}, p: [\n${p.rings.map(r => "'" + codificar(r) + "'").join(',\n')}] },`).join('\n') + '\n};\n';
  return { txt: cab + cuerpo, cab, cuerpo, piezas };
}

if (require.main === module) {
  const args = process.argv.slice(2), dir = args.find(a => !a.startsWith('--'));
  if (!dir) { console.log('uso: node mapa-piezas-gen.js <carpeta con los archivos de Natural Earth> [--escribe]'); process.exit(1); }
  const { txt, cuerpo, piezas } = generar(dir), destino = path.join(__dirname, 'mapa-piezas.js');
  for (const p of piezas) console.log(`${p.id.padEnd(13)} ${String(p.km2).padStart(9)} km² (sin simplificar, ${Math.round(p.bruta)}; ${((p.km2 / p.bruta - 1) * 100).toFixed(2)} %)  ${String(p.rings.length).padStart(3)} anillos, ${String(p.vertices).padStart(5)} vértices de ${p.antes}  centro ${p.c.join(', ')}  radio ${p.r}°`);
  console.log(`${piezas.length} piezas, ${piezas.reduce((s, p) => s + p.vertices, 0)} vértices, ${txt.length} caracteres; sha256 de los datos: ${require('crypto').createHash('sha256').update(cuerpo).digest('hex')}`);
  const hay = fs.existsSync(destino) ? fs.readFileSync(destino, 'utf8') : null;
  if (args.includes('--escribe')) { fs.writeFileSync(destino, txt); console.log('escrito', destino); }
  else console.log(hay === txt ? 'mapa-piezas.js está al día' : hay === null ? 'no hay mapa-piezas.js: --escribe lo escribe' : 'mapa-piezas.js NO coincide con lo calculado: --escribe lo escribe');
}
module.exports = { generar, PIEZAS, VERSION, RADIO, FINURA };
