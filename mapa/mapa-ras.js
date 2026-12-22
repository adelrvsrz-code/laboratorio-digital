/* Rasterizadores de «El mapa que miente»: convierten geometría en píxeles sin tocar el DOM. Usan la geometría de
   mapa-geo.js (GEO) y el muestreo de la máscara de tierra de «La misma Luna» (RENDER.sample, de luna-render.js).

   Por qué píxeles y no trazos: una figura que se arrastra por un mapa puede pasar por encima de un polo o del borde
   por donde el mapa está cortado, y entonces su contorno se parte, se abre o da la vuelta al mapa. Preguntarle a
   cada píxel del mapa «¿qué punto de la Tierra eres?, ¿cae dentro de la figura?» no tiene casos especiales: vale
   igual para todos los mapas, con la figura donde sea.

     mascara   una figura, guardada una vez en su marco propio como un campo de distancias a su borde
     factor    cuánto agranda un mapa la superficie de la figura, puesta en un sitio
     rejilla   de cada píxel de un mapa, a qué punto de la Tierra corresponde
     fondo     la tierra y el mar de un mapa
     pieza     la figura sobre un mapa, puesta en un sitio
     globo     la Tierra como esfera, vista de frente a un punto; globoPieza, la figura sobre ella
     aplanado  un casquete puesto plano: estirado o cortado en gajos
   Devuelven o rellenan arrays de píxeles (RGBA) que mapa-app.js convierte en mapas de bits y dibuja con drawImage. */
const RAS = (() => {
'use strict';
const { PI, TAU, MEDIO } = GEO;
const ORILLA = .04;                       /* el margen de la máscara alrededor de la figura, en partes de su lado */
const CERCA = 2;                          /* celdas a cada lado del borde en las que la distancia se mide lado a lado */

/* Una figura (los anillos de GEO.propia o GEO.circuloPropio, en el plano estereográfico de su marco propio) como
   campo de distancias con signo en una rejilla de `lado` celdas de lado: negativa dentro y positiva fuera. Dentro es
   lo que queda dentro de un número impar de anillos; las costuras (ver GEO.propia) cuentan para eso, pero no son
   borde. Junto al borde la distancia es la exacta al lado más cercano, así que el borde se puede dibujar liso aunque
   el mapa lo agrande mucho; más lejos se propaga de celda en celda, y vale para dibujarlo liso también cuando el
   mapa encoge la figura hasta unos pocos píxeles. Fuera de la rejilla la distancia es `tope`, mayor que cualquiera
   de dentro. Lleva también una lista de muestras de la figura (mo, el vector de cada una en el marco propio; mw, la
   superficie de esfera que representa) para medir lo que un mapa hace con ella cuando no se puede medir por el
   borde (GEO.medida). */
function mascara(fig, lado) {
  const n = lado, medio = fig.ext / (1 - 2 * ORILLA), px = 2 * medio / n, tope = Math.fround(4 * medio), cerca = CERCA * px;   /* tope se guarda en arrays de 32 bits: que quepa justo */
  const dentro = new Uint8Array(n * n), d2 = new Float32Array(n * n).fill(Infinity), vx = new Float32Array(n * n), vy = new Float32Array(n * n), xs = [];
  for (let j = 0; j < n; j++) {
    const yc = -medio + (j + .5) * px; xs.length = 0;
    for (const r of fig.rings) for (let i = 0, m = r.length; i < m; i += 2) {
      const ax = r[i], ay = r[i + 1], bx = r[(i + 2) % m], by = r[(i + 3) % m];
      if ((ay <= yc) !== (by <= yc)) xs.push(ax + (yc - ay) / (by - ay) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.max(0, Math.ceil((xs[k] + medio) / px - .5)), b = Math.min(n - 1, Math.ceil((xs[k + 1] + medio) / px - .5) - 1);
      if (b >= a) dentro.fill(1, j * n + a, j * n + b + 1);
    }
  }
  /* junto al borde: la distancia al lado más cercano, sin contar las costuras, que no son borde. De cada celda se
     guarda también el vector que va de ese punto del borde a ella (vx, vy) */
  fig.rings.forEach((r, q0) => { for (let i = 0, m = r.length; i < m; i += 2) {
    if (fig.costuras && fig.costuras[q0][i >> 1]) continue;
    const ax = r[i], ay = r[i + 1], bx = r[(i + 2) % m], by = r[(i + 3) % m], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - cerca + medio) / px - .5)), i1 = Math.min(n - 1, Math.ceil((Math.max(ax, bx) + cerca + medio) / px - .5));
    const j0 = Math.max(0, Math.floor((Math.min(ay, by) - cerca + medio) / px - .5)), j1 = Math.min(n - 1, Math.ceil((Math.max(ay, by) + cerca + medio) / px - .5));
    for (let j = j0; j <= j1; j++) {
      const y = -medio + (j + .5) * px - ay;
      for (let q = i0; q <= i1; q++) {
        const x = -medio + (q + .5) * px - ax, t = L ? Math.max(0, Math.min(1, (x * dx + y * dy) / L)) : 0, ex = x - t * dx, ey = y - t * dy, e = ex * ex + ey * ey, k = j * n + q;
        if (e < d2[k]) { d2[k] = e; vx[k] = ex; vy[k] = ey; }
      }
    }
  } });
  /* más lejos: el punto del borde más cercano a una celda es, casi siempre, el más cercano a alguna de sus ocho
     vecinas. Dos pasadas, una en cada sentido, llevan esos vectores a toda la rejilla */
  const prueba = (k, q, ox, oy) => { if (d2[q] === Infinity) return; const x = vx[q] + ox, y = vy[q] + oy, e = x * x + y * y; if (e < d2[k]) { d2[k] = e; vx[k] = x; vy[k] = y; } };
  for (let j = 0; j < n; j++) {
    for (let i = 0, k = j * n; i < n; i++, k++) { if (i) prueba(k, k - 1, px, 0); if (j) { prueba(k, k - n, 0, px); if (i) prueba(k, k - n - 1, px, px); if (i < n - 1) prueba(k, k - n + 1, -px, px); } }
    for (let i = n - 2, k = j * n + n - 2; i >= 0; i--, k--) prueba(k, k + 1, -px, 0);
  }
  for (let j = n - 1; j >= 0; j--) {
    for (let i = n - 1, k = j * n + n - 1; i >= 0; i--, k--) { if (i < n - 1) prueba(k, k + 1, -px, 0); if (j < n - 1) { prueba(k, k + n, 0, -px); if (i < n - 1) prueba(k, k + n + 1, -px, -px); if (i) prueba(k, k + n - 1, px, -px); } }
    for (let i = 1, k = j * n + 1; i < n; i++, k++) prueba(k, k - 1, px, 0);
  }
  const d = new Float32Array(n * n); let cuantas = 0;
  for (let k = 0; k < n * n; k++) { d[k] = Math.min(tope / 2, Math.sqrt(d2[k])) * (dentro[k] ? -1 : 1); if (d[k] < px / 2) cuantas++; }
  /* las muestras: una celda de cada `salto` en cada dirección, para que no pasen de unas doce mil */
  const salto = Math.max(1, Math.ceil(Math.sqrt(cuantas / 12000))), mo = [], mw = []; let total = 0;
  for (let j = 0; j < n; j += salto) for (let i = 0; i < n; i += salto) {
    const cub = Math.max(0, Math.min(1, .5 - d[j * n + i] / px)); if (!cub) continue;
    const X = -medio + (i + .5) * px, Y = -medio + (j + .5) * px, o = GEO.dePlano(X, Y), w = cub * GEO.pesoPlano(X, Y);
    mo.push(o[0], o[1], o[2]); mw.push(w); total += w;
  }
  /* el ángulo, visto desde el centro de la esfera, más allá del cual no hay figura: el de la esquina de la rejilla */
  return { n, medio, px, tope, d, mo: new Float32Array(mo), mw: new Float32Array(mw), total, cosLim: Math.cos(2 * Math.atan(medio * Math.SQRT2 / 2)), radio: 2 * Math.atan(fig.ext / 2) };
}
/* la distancia con signo de la máscara en un punto del plano propio (interpolada entre las cuatro celdas vecinas);
   fuera de la rejilla, el tope */
function distancia(mk, X, Y) {
  const n = mk.n, u = (X + mk.medio) / mk.px - .5, v = (Y + mk.medio) / mk.px - .5;
  if (!(u >= 0 && v >= 0 && u <= n - 1 && v <= n - 1)) return mk.tope;
  const i = Math.min(n - 2, u | 0), j = Math.min(n - 2, v | 0), fu = u - i, fv = v - j, k = j * n + i, d = mk.d;
  return (d[k] * (1 - fu) + d[k + 1] * fu) * (1 - fv) + (d[k + n] * (1 - fu) + d[k + n + 1] * fu) * fv;
}

/* Cuánto agranda un mapa la superficie de la figura cuando su centro está donde dice el giro m (GEO.giro): la media,
   sobre la figura, de lo que el mapa agranda en cada punto. f, esa media: la superficie que ocupa en el mapa
   partida por la que le tocaría a la escala nominal. fuera, la parte de la figura que cae donde el mapa está cortado
   y no se dibuja (cuenta como cero). infinito, si alguna parte cae donde el mapa agranda sin límite. */
function factor(mk, m, mapa) {
  const o = mk.mo, w = mk.mw; let s = 0, fuera = 0, infinito = false;
  for (let k = 0, i = 0; k < w.length; k++, i += 3) {
    const x = m[0] * o[i] + m[1] * o[i + 1] + m[2] * o[i + 2], y = m[3] * o[i] + m[4] * o[i + 1] + m[5] * o[i + 2], z = m[6] * o[i] + m[7] * o[i + 1] + m[8] * o[i + 2];
    const a = mapa.areaZ ? mapa.areaZ(z) : mapa.area(Math.atan2(y, x), Math.asin(Math.max(-1, Math.min(1, z))));
    if (a === 0) fuera += w[k]; else if (!isFinite(a)) infinito = true; else s += w[k] * a;
  }
  return { f: s / mk.total, fuera: fuera / mk.total, infinito };
}

/* De cada píxel de un mapa, a qué punto de la Tierra corresponde. El mapa se dibuja en una caja de w × h píxeles; su
   punto (x0, y0) cae en la esquina de arriba a la izquierda y u son los píxeles por radio. Si el mapa es de los que
   separan (la longitud solo depende de la columna y la latitud de la fila) basta una lista por columnas y otra por
   filas; si no, se guarda el vector de cada píxel (v; el primero vale NaN donde no hay mapa). */
function rejilla(mapa, w, h, x0, y0, u) {
  const g = { w, h, sep: mapa.tipo === 'sep' };
  if (g.sep) {
    g.lon = new Float32Array(w); g.cx = new Float32Array(w); g.sx = new Float32Array(w); g.lat = new Float32Array(h); g.cy = new Float32Array(h); g.sy = new Float32Array(h);
    for (let i = 0; i < w; i++) { const x = x0 + (i + .5) / u, l = Math.abs(x) > mapa.W ? NaN : mapa.lonX(x); g.lon[i] = l; g.cx[i] = Math.cos(l); g.sx[i] = Math.sin(l); }
    for (let j = 0; j < h; j++) { const f = mapa.latY(y0 - (j + .5) / u); g.lat[j] = f; g.cy[j] = Math.cos(f); g.sy[j] = Math.sin(f); }
    return g;
  }
  const v = g.v = new Float32Array(3 * w * h), o = [0, 0];
  for (let j = 0, k = 0; j < h; j++) {
    const y = y0 - (j + .5) / u;
    if (mapa.tipo === 'filas') {
      const f = mapa.latY(y), cf = Math.cos(f), sf = Math.sin(f);
      for (let i = 0; i < w; i++, k += 3) { const l = f === f ? mapa.lonX(x0 + (i + .5) / u, f) : NaN; if (Math.abs(l) <= PI) { v[k] = cf * Math.cos(l); v[k + 1] = cf * Math.sin(l); v[k + 2] = sf; } else v[k] = NaN; }
      continue;
    }
    let hay = false; const rapida = mapa.invRapida;
    for (let i = 0; i < w; i++, k += 3) {
      /* si el mapa tiene una inversa para rellenar deprisa, esa; si no, la suya, y el píxel de al lado es una buena primera idea */
      hay = rapida ? rapida(x0 + (i + .5) / u, y, o) : hay ? mapa.inv(x0 + (i + .5) / u, y, o, o[0], o[1]) : mapa.inv(x0 + (i + .5) / u, y, o);
      if (hay) { const cf = Math.cos(o[1]); v[k] = cf * Math.cos(o[0]); v[k + 1] = cf * Math.sin(o[0]); v[k + 2] = Math.sin(o[1]); } else v[k] = NaN;
    }
  }
  return g;
}
/* la misma rejilla con la mitad de píxeles por lado: para dibujar deprisa mientras algo se mueve */
function gruesa(g) {
  const w = g.w >> 1, h = g.h >> 1, c = { w, h, sep: g.sep };
  if (g.sep) { for (const k of ['lon', 'cx', 'sx']) c[k] = g[k].filter((x, i) => i % 2 === 1).slice(0, w); for (const k of ['lat', 'cy', 'sy']) c[k] = g[k].filter((x, i) => i % 2 === 1).slice(0, h); return c; }
  const v = c.v = new Float32Array(3 * w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = 3 * ((2 * j + 1) * g.w + 2 * i + 1), b = 3 * (j * w + i); v[b] = g.v[a]; v[b + 1] = g.v[a + 1]; v[b + 2] = g.v[a + 2]; }
  return c;
}

/* La tierra y el mar de un mapa: land, la máscara de RENDER.landMask; mar y tierra, sus colores [r, g, b]. Donde no
   hay mapa, transparente. */
function fondo(g, land, out, mar, tierra) {
  const { w, h } = g, W = land.w, H = land.h, D = land.data, dr = tierra[0] - mar[0], dg = tierra[1] - mar[1], db = tierra[2] - mar[2];
  if (g.sep) {
    const iu = new Int32Array(w), fu = new Float32Array(w);
    for (let i = 0; i < w; i++) { let u = (g.lon[i] / PI + 1) * .5 * W - .5; if (u < 0) u += W; iu[i] = u === u ? Math.floor(u) : -1; fu[i] = u - iu[i]; }
    for (let j = 0, k = 0; j < h; j++) {
      const f = g.lat[j];
      if (f !== f) { for (let i = 0; i < w; i++, k += 4) out[k + 3] = 0; continue; }
      let v = (.5 - f / PI) * H - .5; if (v < 0) v = 0; else if (v > H - 1.001) v = H - 1.001;
      const j0 = Math.floor(v), fv = v - j0, r0 = j0 * W, r1 = r0 + W;
      for (let i = 0; i < w; i++, k += 4) {
        const i0 = iu[i]; if (i0 < 0) { out[k + 3] = 0; continue; }
        const i1 = (i0 + 1) % W, a = D[r0 + i0], b = D[r0 + i1], c = D[r1 + i0], e = D[r1 + i1], t = ((a + (b - a) * fu[i]) * (1 - fv) + (c + (e - c) * fu[i]) * fv) / 255;
        out[k] = mar[0] + dr * t; out[k + 1] = mar[1] + dg * t; out[k + 2] = mar[2] + db * t; out[k + 3] = 255;
      }
    }
    return;
  }
  const v = g.v;
  for (let p = 0, k = 0, n = w * h; p < n; p++, k += 4) {
    const q = 3 * p; if (v[q] !== v[q]) { out[k + 3] = 0; continue; }
    const t = RENDER.sample(land, v[q], v[q + 1], v[q + 2]) / 255;
    out[k] = mar[0] + dr * t; out[k + 1] = mar[1] + dg * t; out[k + 2] = mar[2] + db * t; out[k + 3] = 255;
  }
}

/* De distancias a píxeles: buf tiene, de cada píxel de la caja [i0, j0, i1, j1] de una imagen de w × h, la distancia
   con signo al borde de la figura (tope, donde no la hay). La distancia se pasa a píxeles dividiéndola por lo que
   cambia de un píxel al de al lado, así que el relleno y la línea del borde salen lisos y con su grosor en
   cualquier mapa y a cualquier tamaño. De los dos vecinos de cada dirección cuenta el que más cambia: en un
   estrecho o en un istmo de menos de dos píxeles manda el borde que está cerca, no la media de los dos.
   est: { relleno: [r, g, b, a], linea: [r, g, b, a], grosor } (a de 0 a 1; grosor en píxeles). */
function tinta(buf, w, h, caja, tope, out, est) {
  const [i0, j0, i1, j1] = caja, R = est.relleno, Ln = est.linea, gr = est.grosor / 2 + .5;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const p = j * w + i, k = p * 4, d = buf[p];
    if (d >= tope) { out[k + 3] = 0; continue; }
    let gx = 0, gy = 0, v;
    if (i > 0 && (v = buf[p - 1]) < tope) gx = d - v;
    if (i < w - 1 && (v = buf[p + 1]) < tope && Math.abs(v - d) > Math.abs(gx)) gx = v - d;
    if (j > 0 && (v = buf[p - w]) < tope) gy = d - v;
    if (j < h - 1 && (v = buf[p + w]) < tope && Math.abs(v - d) > Math.abs(gy)) gy = v - d;
    const gm = Math.sqrt(gx * gx + gy * gy), dp = gm > 0 ? d / gm : d > 0 ? 9 : -9;
    const af = Math.max(0, Math.min(1, .5 - dp)) * R[3], al = Math.max(0, Math.min(1, gr - Math.abs(dp))) * Ln[3];
    const a = af + al * (1 - af); if (a <= 0) { out[k + 3] = 0; continue; }
    const t = al / a;
    out[k] = R[0] + (Ln[0] - R[0]) * t; out[k + 1] = R[1] + (Ln[1] - R[1]) * t; out[k + 2] = R[2] + (Ln[2] - R[2]) * t; out[k + 3] = a * 255;
  }
}

/* La figura sobre un mapa, con su centro donde dice el giro m y en lon, lat. buf es un array de trabajo con un número
   por píxel; out, los píxeles. Borra primero lo que pintó la vez anterior (antes: la caja que devolvió entonces) y
   devuelve la caja que ha pintado ahora, o null si la figura no sale en el mapa. */
function pieza(g, mk, m, lon, lat, buf, out, est, antes) {
  const { w, h } = g, n = mk.n, D = mk.d, medio = mk.medio, px = mk.px, tope = mk.tope, lim = mk.cosLim;
  if (antes) for (let j = antes[1]; j <= antes[3]; j++) out.fill(0, (j * w + antes[0]) * 4, (j * w + antes[2] + 1) * 4);
  let i0 = w, i1 = -1, j0 = h, j1 = -1;
  const una = (x, y, z, p, i, j) => {
    const ox = m[0] * x + m[3] * y + m[6] * z; if (ox < lim) { buf[p] = tope; return; }
    const q = 2 / (1 + ox), u = ((m[1] * x + m[4] * y + m[7] * z) * q + medio) / px - .5, v = ((m[2] * x + m[5] * y + m[8] * z) * q + medio) / px - .5;
    if (!(u >= 0 && v >= 0 && u <= n - 1 && v <= n - 1)) { buf[p] = tope; return; }
    const a = Math.min(n - 2, u | 0), b = Math.min(n - 2, v | 0), fu = u - a, fv = v - b, k = b * n + a, d = (D[k] * (1 - fu) + D[k + 1] * fu) * (1 - fv) + (D[k + n] * (1 - fu) + D[k + n + 1] * fu) * fv;
    buf[p] = d;
    if (d < px) { if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; }
  };
  if (g.sep) {
    /* las filas y las columnas donde puede caer la figura: las que distan de su centro menos que su radio */
    const rad = Math.acos(lim), cols = new Uint8Array(w), todo = Math.abs(lat) + rad >= MEDIO, cd = todo ? -2 : Math.cos(Math.asin(Math.min(1, Math.sin(rad) / Math.cos(lat))));
    for (let i = 0; i < w; i++) cols[i] = g.lon[i] === g.lon[i] && (todo || Math.cos(g.lon[i] - lon) >= cd) ? 1 : 0;
    for (let j = 0; j < h; j++) {
      const f = g.lat[j], fila = j * w;
      if (f !== f || Math.abs(f - lat) > rad) { buf.fill(tope, fila, fila + w); continue; }
      const cy = g.cy[j], sy = g.sy[j];
      for (let i = 0; i < w; i++) { if (cols[i]) una(cy * g.cx[i], cy * g.sx[i], sy, fila + i, i, j); else buf[fila + i] = tope; }
    }
  } else {
    const v = g.v;
    for (let j = 0, p = 0; j < h; j++) for (let i = 0; i < w; i++, p++) { const q = 3 * p; if (v[q] !== v[q]) buf[p] = tope; else una(v[q], v[q + 1], v[q + 2], p, i, j); }
  }
  if (i1 < 0) return null;
  const caja = [Math.max(0, i0 - 3), Math.max(0, j0 - 3), Math.min(w - 1, i1 + 3), Math.min(h - 1, j1 + 3)];
  tinta(buf, w, h, caja, tope, out, est);
  return caja;
}

/* La Tierra como esfera, vista de frente al punto que dice el giro m, en un cuadrado de `lado` píxeles: la tierra y
   el mar, algo más oscuros hacia el borde para que se lea como una bola. */
function globo(lado, m, land, out, mar, tierra) {
  const c = lado / 2, rad = lado / 2 - 1;
  for (let j = 0, k = 0; j < lado; j++) {
    const Y = (c - j - .5) / rad;
    for (let i = 0; i < lado; i++, k += 4) {
      const X = (i + .5 - c) / rad, r2 = X * X + Y * Y;
      if (r2 >= 1.03) { out[k + 3] = 0; continue; }
      const r = Math.sqrt(r2), cub = Math.max(0, Math.min(1, (1 - r) * rad + .5)); if (cub <= 0) { out[k + 3] = 0; continue; }
      const q = r > 1 ? 1 / r : 1, y = X * q, z = Y * q, x = Math.sqrt(Math.max(0, 1 - y * y - z * z));
      const t = RENDER.sample(land, m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z) / 255, luz = .66 + .34 * x;
      out[k] = (mar[0] + (tierra[0] - mar[0]) * t) * luz; out[k + 1] = (mar[1] + (tierra[1] - mar[1]) * t) * luz; out[k + 2] = (mar[2] + (tierra[2] - mar[2]) * t) * luz; out[k + 3] = cub * 255;
    }
  }
}
/* La figura sobre ese globo cuando el globo la mira de frente: su marco propio es el del globo, así que sale siempre
   igual, esté donde esté. Por eso se pinta una sola vez. */
function globoPieza(lado, mk, buf, out, est) {
  const c = lado / 2, rad = lado / 2 - 1;
  for (let j = 0, p = 0; j < lado; j++) {
    const Y = (c - j - .5) / rad;
    for (let i = 0; i < lado; i++, p++) {
      const X = (i + .5 - c) / rad, r2 = X * X + Y * Y;
      if (r2 >= 1) { buf[p] = mk.tope; continue; }
      const x = Math.sqrt(1 - r2), q = 2 / (1 + x);
      buf[p] = x < mk.cosLim ? mk.tope : distancia(mk, X * q, Y * q);
    }
  }
  tinta(buf, lado, lado, [0, 0, lado - 1, lado - 1], mk.tope, out, est);
}

/* Un casquete de radio a (un ángulo) alrededor del punto que dice el giro m, puesto plano en un cuadrado de `lado`
   píxeles. La distancia al centro del dibujo es la que hay sobre la Tierra. Con gajos = 0 se estira: cada punto va
   en su dirección (es el mapa acimutal equidistante) y el borde, que en la Tierra mide menos, se alarga hasta
   cerrar el círculo. Con gajos = n se corta en n gajos por líneas que salen del centro y cada gajo se deja con su
   ancho de verdad: entre uno y otro queda un hueco, que crece hacia el borde. */
function aplanado(lado, m, land, a, gajos, out, mar, tierra) {
  const c = lado / 2, rad = lado / 2 - 1, paso = gajos ? TAU / gajos : 0;
  for (let j = 0, k = 0; j < lado; j++) {
    const Y = (c - j - .5) / rad;
    for (let i = 0; i < lado; i++, k += 4) {
      const X = (i + .5 - c) / rad, r = Math.hypot(X, Y);
      let cub = Math.max(0, Math.min(1, (1 - r) * rad + .5)); if (cub <= 0) { out[k + 3] = 0; continue; }
      const ro = a * Math.min(1, r), sr = Math.sin(ro); let az = Math.atan2(X, Y);
      if (gajos) {
        const eje = Math.round(az / paso) * paso, d = az - eje, ancho = ro > 1e-9 ? sr / ro : 1;      /* el gajo ocupa esa parte de su sector */
        cub *= Math.max(0, Math.min(1, (paso / 2 * ancho - Math.abs(d)) * r * rad + .5)); if (cub <= 0) { out[k + 3] = 0; continue; }
        az = eje + Math.max(-paso / 2, Math.min(paso / 2, d / ancho));
      }
      const x = Math.cos(ro), y = sr * Math.sin(az), z = sr * Math.cos(az);
      const t = RENDER.sample(land, m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z) / 255;
      out[k] = mar[0] + (tierra[0] - mar[0]) * t; out[k + 1] = mar[1] + (tierra[1] - mar[1]) * t; out[k + 2] = mar[2] + (tierra[2] - mar[2]) * t; out[k + 3] = cub * 255;
    }
  }
}

return { ORILLA, mascara, distancia, factor, rejilla, gruesa, fondo, tinta, pieza, globo, globoPieza, aplanado };
})();
