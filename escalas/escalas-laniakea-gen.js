/* Herramienta de desarrollo: las líneas de corriente del icono de Laniakea (`LANIAKEA` en escalas-data.js).

   Uso:  node escalas-laniakea-gen.js CF4_new_64-z008_velocity.fits CF4_new_128-z008_BoA.fits

   Los dos archivos son de Cosmicflows-4 (https://projets.ip2i.in2p3.fr/cosmicflows/): el campo de velocidades
   reconstruido (Courtois et al., 2023, A&A 670, L15) y las cuencas de atracción (Dupuy y Courtois, 2023, A&A 678, A176;
   van en CF4_new_128-z008_watersheds-fits.zip). Las dos rejillas cubren un cubo de 1 000 Mpc/h centrado en nosotros.

   Qué hace: siembra una red regular de puntos dentro de la cuenca 1, que es Laniakea, y deja que cada uno siga el campo
   de velocidades hasta que se para. Todas las líneas acaban en el mismo sitio: eso es lo que define la cuenca. Luego
   las proyecta sobre el plano supergaláctico (SGX a la derecha, SGY arriba) a la escala del icono, con el cuadro de
   100 unidades centrado en el centro de la cuenca.

   Comprobado al escribirla, porque los archivos no lo dicen:
   - La rejilla de velocidades va indexada [componente][SGX][SGY][SGZ] y las componentes son (vx, vy, vz): los máximos
     de densidad de la rejilla hermana (delta) caen en Shapley (−148, 70, −8), Coma (−8, 86, 8) y Perseo-Piscis
     (55, −23, −23) Mpc/h, y la velocidad en el origen sale (−400, 350, −100) km/s, la dirección del dipolo.
   - La rejilla de cuencas va al revés, [SGZ][SGY][SGX]: es la única de las 48 orientaciones posibles en la que una
     línea de corriente no cambia de cuenca por el camino (101 de 121 de prueba; la siguiente, 72).
   - El factor 52 que pide la página para pasar a km/s no hace falta: aquí solo importa la dirección.

   Salida: cada línea es una cadena de pares de caracteres en base 36, x e y en medias unidades desde −60, del punto
   sembrado al atractor; las líneas van separadas por espacios. `mw` y `atractor` son nuestro sitio y el punto donde
   acaban las líneas, en unidades del icono. */
const LAN_PAR = { lado: 4.9e24 / 3.0857e22 * 0.746, paso: 26, h: 2, tol: 0.35, borde: 60, cuenca: 1 };   // lado en Mpc/h (H₀ = 74,6, el de Cosmicflows-4)

function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }

function leerFits(buf) {
  const td = new TextDecoder(), h = {}; let off = 0;
  for (let fin = false; !fin;) {
    const blk = td.decode(new Uint8Array(buf, off, 2880)); off += 2880;
    for (let i = 0; i < 36; i++) { const c = blk.slice(i * 80, i * 80 + 80); if (c.startsWith('END')) { fin = true; break; } const m = c.match(/^(\S+)\s*=\s*([^\/]+)/); if (m) h[m[1]] = m[2].trim(); }
  }
  const bp = +h.BITPIX, N = [1, 2, 3, 4].reduce((p, k) => p * (+h['NAXIS' + k] || 1), 1), dv = new DataView(buf, off), a = new Float32Array(N);
  for (let i = 0; i < N; i++) a[i] = bp === -32 ? dv.getFloat32(i * 4) : bp === -64 ? dv.getFloat64(i * 8) : dv.getInt32(i * 4);
  return { n: +h.NAXIS1, a };
}

function laniakeaGen(bufVel, bufBoa, p = LAN_PAR) {
  const V = leerFits(bufVel), B = leerFits(bufBoa), L = 1000;
  const vel = (x, y, z) => {
    const n = V.n, c = L / n, fi = x / c + (n - 1) / 2, fj = y / c + (n - 1) / 2, fk = z / c + (n - 1) / 2;
    if (fi < 0 || fj < 0 || fk < 0 || fi > n - 1 || fj > n - 1 || fk > n - 1) return null;
    const i = Math.min(n - 2, Math.floor(fi)), j = Math.min(n - 2, Math.floor(fj)), k = Math.min(n - 2, Math.floor(fk)), a = fi - i, b = fj - j, d = fk - k, o = [0, 0, 0];
    for (let cc = 0; cc < 3; cc++) { let s = 0; for (let q = 0; q < 8; q++) { const u = q & 1, v = q >> 1 & 1, w = q >> 2; s += V.a[((cc * n + i + u) * n + j + v) * n + k + w] * (u ? a : 1 - a) * (v ? b : 1 - b) * (w ? d : 1 - d); } o[cc] = s; }
    return o;
  };
  const cuenca = (x, y, z) => { const n = B.n, c = L / n, q = [z, y, x].map(v => Math.round(v / c + (n - 1) / 2)); return q.some(v => v < 0 || v >= n) ? -1 : B.a[(q[0] * n + q[1]) * n + q[2]]; };
  const dir = q => { const v = vel(q[0], q[1], q[2]); if (!v) return null; const m = Math.hypot(v[0], v[1], v[2]); return m < 1e-4 ? null : [v[0] / m, v[1] / m, v[2] / m]; };
  const linea = q0 => {
    const pts = [q0]; let q = q0;
    for (let s = 0; s < 3000; s++) {
      const d1 = dir(q); if (!d1) break;
      const d2 = dir([q[0] + d1[0] * p.h / 2, q[1] + d1[1] * p.h / 2, q[2] + d1[2] * p.h / 2]) || d1;
      const nq = [q[0] + d2[0] * p.h, q[1] + d2[1] * p.h, q[2] + d2[2] * p.h];
      if (pts.length > 3 && Math.hypot(nq[0] - pts[pts.length - 2][0], nq[1] - pts[pts.length - 2][1], nq[2] - pts[pts.length - 2][2]) < p.h * .5) break;   // llegó: va y viene alrededor del atractor
      pts.push(q = nq);
    }
    return pts;
  };
  // centro de la cuenca (para centrar el cuadro) y volumen
  let nv = 0, cx = 0, cy = 0; const c = L / B.n;
  for (let i = 0; i < B.n; i++) for (let j = 0; j < B.n; j++) for (let k = 0; k < B.n; k++) if (B.a[(i * B.n + j) * B.n + k] === p.cuenca) { nv++; cx += (k - (B.n - 1) / 2) * c; cy += (j - (B.n - 1) / 2) * c; }
  cx /= nv; cy /= nv;
  const u = 100 / p.lado, X = x => 50 + (x - cx) * u, Y = y => 50 - (y - cy) * u;
  // simplificar (Douglas-Peucker) en unidades del icono
  const dp = (P, tol) => {
    const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const st = [[0, P.length - 1]];
    while (st.length) { const [a, b] = st.pop(); let m = 0, im = -1; const dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((P[i][0] - P[a][0]) * dy - (P[i][1] - P[a][1]) * dx) / l; if (d > m) { m = d; im = i; } } if (m > tol) { keep[im] = 1; st.push([a, im], [im, b]); } }
    return P.filter((_, i) => keep[i]);
  };
  const cod = v => Math.max(0, Math.min(1295, Math.round((v + p.borde) * 2))).toString(36).padStart(2, '0');
  const lineas = [], fin = [0, 0, 0]; let n = 0;
  const m = Math.ceil(500 / p.paso);
  for (let a = -m; a <= m; a++) for (let b = -m; b <= m; b++) for (let d = -m; d <= m; d++) {
    const q = [(a + .5) * p.paso, (b + .5) * p.paso, (d + .5) * p.paso];
    if (cuenca(q[0], q[1], q[2]) !== p.cuenca) continue;
    const P = linea(q), e = P[P.length - 1];
    if (cuenca(e[0], e[1], e[2]) !== p.cuenca) continue;   // las pocas que se escapan por el borde de la cuenca no se dibujan
    n++; fin[0] += e[0]; fin[1] += e[1]; fin[2] += e[2];
    const S = dp(P.map(r => [X(r[0]), Y(r[1])]), p.tol);
    let s = '', ant = ''; for (const r of S) { const t = cod(r[0]) + cod(r[1]); if (t !== ant) s += t; ant = t; }
    if (s.length >= 8) lineas.push(s);
  }
  lineas.sort();
  const r1 = v => Math.round(v * 10) / 10, txt = lineas.join(' ');
  return { voxeles: nv, volumen: nv * c * c * c, centro: [r1(cx), r1(cy)], atractor3d: fin.map(v => r1(v / n)), mw: [r1(X(0)), r1(Y(0))], atractor: [r1(X(fin[0] / n)), r1(Y(fin[1] / n))], n: lineas.length, lineas: txt, suma: fnv(txt) };
}

if (typeof module !== 'undefined' && require.main === module) {
  const fs = require('fs'), ab = f => { const b = fs.readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
  const r = laniakeaGen(ab(process.argv[2]), ab(process.argv[3]));
  console.log(`// cuenca de ${r.voxeles} vóxeles (${(r.volumen / 1e6).toFixed(2)} millones de (Mpc/h)³), centro (${r.centro}) Mpc/h, atractor (${r.atractor3d}) Mpc/h, ${r.n} líneas, suma ${r.suma}`);
  console.log(`const LANIAKEA = { mw: [${r.mw}], atractor: [${r.atractor}], lineas: '${r.lineas}' };`);
}
