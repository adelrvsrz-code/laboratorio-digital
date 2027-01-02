/* Figuras de las notas: SVG estáticos, dibujados al ensamblar con las matemáticas de la exposición de cada nota.
   Funciones puras. Cada una recibe lo que da la exposición (MAT, REF…), sus rótulos ya escritos en el idioma de la
   página, el formato de números de ese idioma (base-fmt.js), los valores de las cifras de la nota y la nota, y devuelve { w, h, svg }: el tamaño del lienzo y lo que
   va dentro. No llevan texto propio. Los colores son tokens de notas-styles.css (clases f-…), no valores fijos; los de
   las fraguas de «Dónde se forjó cada elemento» son los de sus datos (FRAGUAS), para que la figura y la exposición
   pinten lo mismo. */
const FIGURAS = (() => {
'use strict';
const n = x => Number(x.toFixed(1));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const texto = (x, y, s, cls, anchor) => `<text x="${n(x)}" y="${n(y)}" class="${cls}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;

/* Doce quintas puras llevadas a una sola octava, que es la vuelta entera del círculo. La línea une cada nota con la
   siguiente quinta; la duodécima no cae en el principio, sino una coma pitagórica más allá.
   Rótulos: inicio, fin, hueco. */
function circulo({ MAT }, r) {
  const W = 560, H = 440, cx = 236, cy = 232, R = 152;
  const pt = (k, rad = R) => { const a = MAT.TAU * (k === 12 ? MAT.COMA_PIT : MAT.punto(k)) / MAT.OCTAVA; return [cx + rad * Math.sin(a), cy - rad * Math.cos(a)]; };
  const P = Array.from({ length: 13 }, (_, k) => pt(k));
  let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="f-guia"/>`;
  s += `<path d="${P.map((p, i) => (i ? 'L' : 'M') + n(p[0]) + ' ' + n(p[1])).join('')}" class="f-linea"/>`;
  for (let k = 1; k < 12; k++) {
    const [x, y] = P[k], [tx, ty] = pt(k, R + 22);
    s += `<circle cx="${n(x)}" cy="${n(y)}" r="4.5" class="f-punto"/>` + texto(tx, ty + 6, k, 'f-num', 'middle');
  }
  const [x0, y0] = P[0], [x1, y1] = P[12];
  s += `<circle cx="${n(x0)}" cy="${n(y0)}" r="6.5" class="f-inicio"/><circle cx="${n(x1)}" cy="${n(y1)}" r="6.5" class="f-fin"/>`;
  s += texto(x0 - 16, y0 - 22, r.inicio, 'f-rot', 'end');
  s += texto(x1 + 16, y1 - 38, r.fin, 'f-rot f-acento') + texto(x1 + 16, y1 - 14, r.hueco, 'f-rot f-acento f-fuerte');
  return { w: W, h: H, svg: s };
}

/* Tres afinaciones de doce notas: lo que se aparta de la pura cada una de las doce quintas del círculo, en el orden
   de la cadena (de mi bemol a sol sostenido) y con la que lo cierra al final. Hacia abajo, más corta; hacia arriba,
   más larga. Las tres filas comparten escala.
   Rótulos: pitagorica, mesotonico, igual (nombres de las filas), pura. */
function reparto({ MAT }, r, F) {
  const W = 560, H = 340, x0 = 146, paso = 34, ancho = 24, E = 1.5;        /* E: píxeles por cent */
  const filas = [
    { id: 'pitagorica', d: 0, y: 40, dec: 2 },
    { id: 'mesotonico', d: -MAT.COMA_SIN / 4, y: 196, dec: 2 },
    { id: 'igual', d: -MAT.COMA_PIT / 12, y: 284, dec: 2 },
  ];
  const signo = (v, d) => (v > 0 ? '+' : '') + F.fixed(v, d);
  let s = '';
  for (const f of filas) {
    const af = MAT.afinacion(MAT.QUINTA + f.d);
    const desv = MAT.CADENA.map(tecla => MAT.intervalo(af, tecla, 7) - MAT.QUINTA);
    s += texto(x0 - 20, f.y + 6, r[f.id], 'f-rot', 'end');
    s += `<line x1="${x0 - 8}" y1="${f.y}" x2="${x0 + 12 * paso - (paso - ancho) + 8}" y2="${f.y}" class="f-guia"/>`;
    let vistos = [];
    desv.forEach((v, i) => {
      const x = x0 + i * paso, lobo = i === 11, alto = Math.abs(v) * E;
      if (alto < .75) s += `<rect x="${x}" y="${f.y - 1.5}" width="${ancho}" height="3" rx="1.5" class="f-pura"/>`;
      else s += `<rect x="${x}" y="${n(v > 0 ? f.y - alto : f.y)}" width="${ancho}" height="${n(alto)}" rx="2" class="${lobo && Math.abs(v - desv[0]) > .01 ? 'f-lobo' : 'f-barra'}"/>`;
      /* cada valor distinto lleva su cifra una vez: en la primera barra y, si es otro, en la que cierra */
      const clave = (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3);
      if (!vistos.includes(clave)) {
        vistos.push(clave);
        const rot = alto < .75 ? r.pura : signo(v, Math.abs(v) >= 30 ? 1 : f.dec);
        const cx = x + ancho / 2, y = v > 0 ? f.y - alto - 9 : f.y + alto + 22;
        s += texto(cx, y, rot, 'f-num' + (lobo && vistos.length > 1 ? ' f-acento f-fuerte' : ''), 'middle');
      }
    });
  }
  return { w: W, h: H, svg: s };
}

/* Un tono muestreado casi a su propio ritmo: por los mismos puntos pasan la onda real y otra mucho más lenta, que va
   al revés. Abarca diez intervalos entre muestras. v.real y v.hueco dan cuánto avanza el tono entre dos muestras.
   Rótulos: real, alias. */
function muestras(x, r, F, v) {
  const W = 560, H = 250, x0 = 30, x1 = 530, y0 = 142, A = 78, N = 10, f = v.real / v.hueco, fa = f - Math.round(f);
  const X = t => x0 + (x1 - x0) * t / N, onda = k => { let d = ''; for (let i = 0; i <= 400; i++) { const t = N * i / 400; d += (i ? 'L' : 'M') + n(X(t)) + ' ' + n(y0 - A * Math.sin(2 * Math.PI * k * t)); } return d; };
  let s = `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" class="f-guia"/>`;
  s += `<path d="${onda(f)}" class="f-fina"/><path d="${onda(fa)}" class="f-linea f-gruesa"/>`;
  for (let t = 0; t <= N; t++) s += `<circle cx="${n(X(t))}" cy="${n(y0 - A * Math.sin(2 * Math.PI * f * t))}" r="5" class="f-inicio"/>`;
  s += `<line x1="${x0}" y1="24" x2="${x0 + 30}" y2="24" class="f-fina"/>` + texto(x0 + 38, 30, r.real, 'f-num');
  s += `<line x1="${x0 + 270}" y1="24" x2="${x0 + 300}" y2="24" class="f-linea f-gruesa"/>` + texto(x0 + 308, 30, r.alias, 'f-num');
  return { w: W, h: H, svg: s };
}

/* Lo que parece girar una rueda filmada, según la velocidad del coche: sube con la real hasta que los radios avanzan
   medio hueco por fotograma, salta a girar hacia atrás, se para cuando avanzan un hueco entero y vuelve a empezar.
   Rótulos: adelante, atras, unidad, quieta. */
function plegado({ MAT }, r, F, v) {
  const W = 560, H = 300, x0 = 46, x1 = 540, y0 = 150, vmax = 80, E = 44;       /* E: píxeles por vuelta por segundo */
  const X = k => x0 + (x1 - x0) * k / vmax, porHueco = v.fps / v.radios, ap = k => { const q = k / v.vQuieta; return MAT.sentido(q) * MAT.aparente(q) * porHueco; };
  let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${n(porHueco / 2 * E + 10)}" class="f-area"/>`;
  s += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" class="f-guia"/>`;
  for (let k = 0; k <= vmax; k += 20) s += texto(X(k), H - 12, k, 'f-num', 'middle') + `<line x1="${n(X(k))}" y1="${y0 - 4}" x2="${n(X(k))}" y2="${y0 + 4}" class="f-guia"/>`;
  s += texto(x1, H - 34, r.unidad, 'f-num', 'end');
  /* un tramo por cada medio hueco: de (j − ½) a (j + ½) veces la velocidad a la que se ve quieta */
  for (let j = 0; (j - .5) * v.vQuieta < vmax; j++) {
    const a = Math.max(0, (j - .5) * v.vQuieta + 1e-6), b = Math.min(vmax, (j + .5) * v.vQuieta - 1e-6);
    s += `<path d="M${n(X(a))} ${n(y0 - ap(a) * E)}L${n(X(b))} ${n(y0 - ap(b) * E)}" class="f-linea f-gruesa"/>`;
    if (j && j * v.vQuieta < vmax) s += `<circle cx="${n(X(j * v.vQuieta))}" cy="${y0}" r="5.5" class="f-inicio"/>` + texto(X(j * v.vQuieta), y0 - 14, F.fixed(j * v.vQuieta, 0), 'f-num', 'middle');
  }
  s += `<circle cx="${n(X(v.vAtras))}" cy="${n(y0 - ap(v.vAtras) * E)}" r="6" class="f-fin"/>`;
  s += texto(x0 + 6, 28, r.adelante, 'f-rot') + texto(x0 + 6, y0 + porHueco / 2 * E - 2, r.atras, 'f-rot f-acento');
  s += texto(X(v.vQuieta), y0 - 34, r.quieta, 'f-num', 'middle');
  return { w: W, h: H, svg: s };
}

/* El mismo cuarto creciente visto desde tres lugares, cada disco con la vertical del observador hacia arriba: la parte
   iluminada, el polo norte de la Luna y cuatro mares para reconocerla. La orientación sale de ASTRO.observe: north y
   limb son ángulos «de reloj» desde el cénit. Los mares son un esquema: centro y radio aproximados, sin libración.
   Rótulos: norte, y por lugar (madrid, cabo, quito) un nombre y un momento. */
function discos(x, r, F, v, nota) {
  const W = 560, H = 290, R = 64, cy = 96, c = nota.caso(x), RAD = Math.PI / 180;
  const MARES = [[17, 59, 7], [27.5, 18.5, 10], [9, 30.5, 10], [33, -16.5, 15], [-21, -17, 9], [18, -55, 13]];   /* latitud, longitud, radio en grados */
  let s = '';
  [['madrid', c.oM], ['quito', c.oQ], ['cabo', c.oK]].forEach(([id, o], i) => {
    const cx = 96 + i * 184, N = o.north * RAD, L = o.limb * RAD, k = (1 - 2 * o.frac) * R;
    const dir = a => [Math.sin(a), -Math.cos(a)], nu = dir(N), es = [Math.cos(N), Math.sin(N)];
    s += `<line x1="${cx - R - 14}" y1="${cy + R + 40}" x2="${cx + R + 14}" y2="${cy + R + 40}" class="f-guia"/>`;
    s += `<g><circle cx="${cx}" cy="${cy}" r="${R}" class="f-sombra"/>`;
    /* la parte iluminada, con el limbo brillante hacia +x, y girada después hasta su ángulo */
    s += `<path d="M0 ${-R}A${R} ${R} 0 0 1 0 ${R}A${n(Math.abs(k))} ${R} 0 0 ${k > 0 ? 0 : 1} 0 ${-R}Z" transform="translate(${cx} ${cy}) rotate(${n(o.limb - 90)})" class="f-luz"/>`;
    for (const [la, lo, ra] of MARES) {
      const X = Math.cos(la * RAD) * Math.sin(lo * RAD), Y = Math.sin(la * RAD);
      s += `<circle cx="${n(cx + R * (X * es[0] + Y * nu[0]))}" cy="${n(cy + R * (X * es[1] + Y * nu[1]))}" r="${n(R * Math.sin(ra * RAD))}" class="f-mar"/>`;
    }
    s += `<circle cx="${cx}" cy="${cy}" r="${R}" class="f-guia"/></g>`;
    s += `<line x1="${n(cx + R * nu[0])}" y1="${n(cy + R * nu[1])}" x2="${n(cx + (R + 12) * nu[0])}" y2="${n(cy + (R + 12) * nu[1])}" class="f-polo"/>`;
    s += texto(cx + (R + 24) * nu[0], cy + (R + 24) * nu[1] + 6, r.norte, 'f-num f-acento f-fuerte', 'middle');
    s += texto(cx, cy + R + 68, r[id][0], 'f-rot', 'middle') + texto(cx, cy + R + 90, r[id][1], 'f-num', 'middle');
  });
  return { w: W, h: H, svg: s };
}

/* A qué altitud se queda la luz que llega del espacio, de 0,1 a 100 keV: el perfil de la exposición (FIS.atmAlt), con
   la banda de un telescopio de rayos X sombreada y tres alturas de referencia. El eje de energía es logarítmico.
   Rótulos: banda, gtc, globo, borde, kev, km. */
function altitud({ FIS, ITEMS, ATMOS }, r, F, v) {
  const W = 560, H = 328, x0 = 52, x1 = 540, yb = 270, yt = 24, e0 = -1, e1 = 2, hmax = 125;
  const X = lg => x0 + (x1 - x0) * (lg - e0) / (e1 - e0), Y = km => yb - (yb - yt) * km / hmax;
  const ch = ITEMS.find(o => o.id === 'chandra').f.map(f => Math.log10(FIS.evOf(f) / 1e3)).sort((a, b) => a - b);
  let s = `<rect x="${n(X(Math.max(e0, ch[0])))}" y="${yt}" width="${n(X(ch[1]) - X(Math.max(e0, ch[0])))}" height="${yb - yt}" class="f-area"/>`;
  s += texto((X(Math.max(e0, ch[0])) + X(ch[1])) / 2, yt + 20, r.banda, 'f-num', 'middle');
  s += `<line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" class="f-guia"/>`;
  for (let lg = e0; lg <= e1; lg++) s += texto(X(lg), yb + 28, F.sig(Math.pow(10, lg), 1), 'f-num', 'middle') + `<line x1="${n(X(lg))}" y1="${yb}" x2="${n(X(lg))}" y2="${yb + 5}" class="f-guia"/>`;
  s += texto(x1, yb + 50, r.kev, 'f-num', 'end') + texto(x0 - 8, yt + 4, r.km, 'f-num', 'end');
  /* el rótulo del globo va a la izquierda, bajo la curva: a la derecha la curva pasa por su altura */
  for (const [km, rot, izq] of [[v.gtc, r.gtc], [v.globo, r.globo, true], [ATMOS.marcas.find(m => m[1])[0], r.borde]]) {
    s += `<line x1="${x0}" y1="${n(Y(km))}" x2="${x1}" y2="${n(Y(km))}" class="f-raya"/>` + texto(x0 - 8, Y(km) + 5, F.fixed(km, 0), 'f-num', 'end') + (izq ? texto(x0 + 8, Y(km) - 7, rot, 'f-num') : texto(x1 - 4, Y(km) - 7, rot, 'f-num', 'end'));
  }
  let d = '';
  for (let i = 0; i <= 240; i++) { const lg = e0 + (e1 - e0) * i / 240, km = FIS.atmAlt(Math.log10(FIS.lamOf(FIS.keV(Math.pow(10, lg))))); d += (i ? 'L' : 'M') + n(X(lg)) + ' ' + n(Y(km)); }
  s += `<path d="${d}" class="f-linea f-gruesa"/>`;
  for (const [e, km] of [[1, v.alt1], [10, v.alt10]]) s += `<circle cx="${n(X(Math.log10(e)))}" cy="${n(Y(km))}" r="5.5" class="f-inicio"/>` + texto(X(Math.log10(e)) + 10, Y(km) - 9, F.fixed(km, 0), 'f-rot');
  return { w: W, h: H, svg: s };
}

/* Tres distancias a la materia que emitió el fondo cósmico, a la misma escala: la que había al salir la luz, la que
   la luz ha recorrido y la que hay hoy. La primera no llega a medir un píxel y se dibuja como un punto.
   Rótulos: emision, viaje, hoy. */
function distancias(x, r, F, v) {
  const W = 560, H = 236, x0 = 14, x1 = 546, max = v.radio, X = d => x0 + (x1 - x0) * d / max;
  let s = '';
  [[v.emision, r.emision, 'f-fin', 34], [v.edad, r.viaje, 'f-pura', 108], [v.fondo, r.hoy, 'f-barra', 182]].forEach(([d, rot, cls, y]) => {
    s += texto(x0, y - 8, rot, 'f-rot');
    s += `<line x1="${x0}" y1="${y + 16}" x2="${x1}" y2="${y + 16}" class="f-guia"/>`;
    s += X(d) - x0 < 3 ? `<circle cx="${x0 + 4}" cy="${y + 16}" r="4" class="${cls}"/>` : `<rect x="${x0}" y="${y + 6}" width="${n(X(d) - x0)}" height="20" rx="3" class="${cls}"/>`;
  });
  return { w: W, h: H, svg: s };
}

/* El ritmo de un reloj en órbita circular respecto a uno en tierra, en microsegundos al día, según la altura: lo que
   gana por estar más arriba, lo que pierde por moverse y la suma, que cruza el cero en la órbita del equilibrio. Las
   tres cifras de la órbita del sistema van escritas junto a su vertical.
   Rótulos: gana, pierde, suma (las curvas), iss, cruce, sistema (las órbitas), km, unidad. */
function ritmo({ FIS }, r, F, v) {
  const W = 560, H = 358, x0 = 50, x1 = 544, yt = 30, yb = 300, hmax = 37000, lo = -40, hi = 66, DIA = 86400e6;
  const X = km => x0 + (x1 - x0) * km / hmax, Y = us => yb - (yb - yt) * (us - lo) / (hi - lo);
  const en = km => { const q = FIS.ritmo(FIS.RE + km * 1e3); return { gana: q.grav * DIA, pierde: q.vel * DIA, suma: q.neto * DIA }; };
  const signo = (x, dec) => (x < 0 ? '−' : x > 0 ? '+' : '') + F.fixed(Math.abs(x), dec);
  let s = `<line x1="${x0}" y1="${n(Y(0))}" x2="${x1}" y2="${n(Y(0))}" class="f-guia"/>`;
  for (let us = -20; us <= 60; us += 20) s += texto(x0 - 8, Y(us) + 6, signo(us, 0), 'f-num', 'end') + (us ? `<line x1="${x0}" y1="${n(Y(us))}" x2="${x0 + 6}" y2="${n(Y(us))}" class="f-guia"/>` : '');
  for (let km = 0; km < hmax; km += 10000) s += texto(X(km), yb + 26, F.fixed(km, 0), 'f-num', 'middle') + `<line x1="${n(X(km))}" y1="${n(Y(0) - 4)}" x2="${n(X(km))}" y2="${n(Y(0) + 4)}" class="f-guia"/>`;
  s += texto(x1, yb + 50, r.km, 'f-num', 'end') + texto(x0, yt - 10, r.unidad, 'f-num');
  /* las tres curvas, de la superficie a la altura máxima */
  const curva = (k, cls) => { let d = ''; for (let i = 0; i <= 240; i++) { const km = hmax * i / 240; d += (i ? 'L' : 'M') + n(X(km)) + ' ' + n(Y(en(km)[k])); } return `<path d="${d}" class="${cls}"/>`; };
  s += curva('gana', 'f-fina') + curva('pierde', 'f-fina') + curva('suma', 'f-linea f-gruesa');
  const fin = en(hmax);
  s += texto(x1, Y(fin.gana) - 12, r.gana, 'f-num', 'end') + texto(x1, Y(fin.suma) + 27, r.suma, 'f-rot', 'end') + texto(x1, Y(fin.pierde) + 25, r.pierde, 'f-num', 'end');
  /* la Estación Espacial y el equilibrio, sobre la suma */
  const xi = X(v.hIss), yi = Y(-v.iss);
  s += `<line x1="${n(xi)}" y1="${n(yi + 8)}" x2="${n(xi)}" y2="${yb - 16}" class="f-raya"/><circle cx="${n(xi)}" cy="${n(yi)}" r="5" class="f-inicio"/>` + texto(xi + 8, yb - 8, r.iss, 'f-num');
  s += `<circle cx="${n(X(v.cruce))}" cy="${n(Y(0))}" r="5" class="f-inicio"/>` + texto(X(v.cruce) + 11, Y(0) + 21, r.cruce, 'f-num');
  /* la órbita del sistema: su vertical, los dos efectos y la suma, con sus cifras */
  const xs = X(v.altura), g = Y(v.gana), p = Y(-v.pierde), t = Y(v.neto);
  s += `<line x1="${n(xs)}" y1="${n(g)}" x2="${n(xs)}" y2="${n(p)}" class="f-raya"/>`;
  s += `<circle cx="${n(xs)}" cy="${n(g)}" r="4.5" class="f-inicio"/><circle cx="${n(xs)}" cy="${n(p)}" r="4.5" class="f-inicio"/><circle cx="${n(xs)}" cy="${n(t)}" r="6.5" class="f-fin"/>`;
  s += texto(xs, g - 36, r.sistema, 'f-rot', 'middle') + texto(xs - 10, g - 11, signo(v.gana, 1), 'f-num', 'end');
  s += texto(xs + 13, t + 27, signo(v.neto, 1), 'f-rot f-acento f-fuerte') + texto(xs + 11, p + 24, signo(-v.pierde, 1), 'f-num');
  return { w: W, h: H, svg: s };
}

/* De qué fragua salió un cuerpo, dos veces: por peso y contando átomos. Dos barras a la misma escala, con las fraguas
   en el orden y con los colores de la exposición; el tanto por ciento va dentro de su tramo si cabe. Las cifras son
   las de la nota, que las da con el nombre de la fragua y «Masa» o «Atomos». Una fragua que no pone nada no sale.
   Rótulos: peso, atomos (las barras) y uno por fragua, con su id. */
function cuerpo({ FRAGUAS }, r, F, v) {
  const W = 560, H = 268, x0 = 14, x1 = 546, alto = 46, hueco = 1.5;
  const fr = FRAGUAS.filter(f => v[f.id + 'Masa'] > 0 || v[f.id + 'Atomos'] > 0);
  let s = '';
  [['peso', 'Masa', 36], ['atomos', 'Atomos', 132]].forEach(([id, que, y]) => {
    s += texto(x0, y - 11, r[id], 'f-rot');
    let x = x0;
    for (const f of fr) {
      const q = v[f.id + que] || 0, w = (x1 - x0) * q, t = F.pct(q, 0);
      if (!(q > 0)) continue;
      s += `<rect x="${n(x)}" y="${y}" width="${n(Math.max(w - hueco, .6))}" height="${alto}" rx="2" fill="${f.color}"/>`;
      if (w - hueco > 9.6 * t.length + 5) s += texto(x + (w - hueco) / 2, y + alto / 2 + 6, t, 'f-sobre', 'middle');
      x += w;
    }
  });
  fr.forEach((f, i) => {
    const x = x0 + (i % 2) * 262, y = 220 + Math.floor(i / 2) * 30;
    s += `<rect x="${x}" y="${y - 13}" width="14" height="14" rx="3" fill="${f.color}"/>` + texto(x + 23, y, r[f.id], 'f-num');
  });
  return { w: W, h: H, svg: s };
}

/* El viaje de ida y vuelta de «El gemelo que vuelve más joven», visto desde casa, con el tiempo hacia arriba y la
   distancia hacia la derecha a la misma escala: la línea de casa, recta; la de la nave, con su esquina; un punto por
   cumpleaños en cada una (REL.marcas, como en la exposición); y el «ahora» de la nave justo antes y justo después de la
   media vuelta, con los años de casa que quedan entre uno y otro.
   Rótulos: casa, nave (las dos cuentas), estrella, antes, despues (los dos ahoras), salto. */
function viaje({ REL }, r, F, v) {
  const W = 560, H = 450, x0 = 250, y0 = 410, vj = REL.viaje(v.v, v.d), k = 360 / vj.T;
  const X = d => x0 + k * d, Y = t => y0 - k * t, P = e => n(X(e[1])) + ' ' + n(Y(e[0]));
  const mk = REL.marcas(vj, 1), xb = X(vj.d), yb = Y(vj.T / 2);
  let s = `<line x1="${n(xb)}" y1="${y0}" x2="${n(xb)}" y2="${n(Y(vj.T))}" class="f-raya"/>` + texto(xb, Y(vj.T) - 18, r.estrella, 'f-num', 'middle');
  /* el ahora de la nave en la media vuelta, y lo que se salta en la línea de casa */
  s += `<path d="M${n(x0)} ${n(Y(vj.antes))}L${n(xb)} ${n(yb)}L${n(x0)} ${n(Y(vj.despues))}" class="f-ahora"/>`;
  s += `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${n(Y(vj.T))}" class="f-casa"/><line x1="${x0}" y1="${n(Y(vj.antes))}" x2="${x0}" y2="${n(Y(vj.despues))}" class="f-salto"/>`;
  s += `<path d="M${P(vj.A)}L${P(vj.B)}L${P(vj.C)}" class="f-linea f-gruesa"/>`;
  for (const e of mk.casa) s += `<circle cx="${n(X(e[1]))}" cy="${n(Y(e[0]))}" r="4" class="f-inicio"/>`;
  for (const q of mk.nave) s += `<circle cx="${n(X(q.e[1]))}" cy="${n(Y(q.e[0]))}" r="5" class="f-punto"/>`;
  s += `<circle cx="${x0}" cy="${y0}" r="6" class="f-extremo"/><circle cx="${x0}" cy="${n(Y(vj.T))}" r="6" class="f-extremo"/>`;
  s += texto(x0 - 16, Y(vj.T) + 6, r.casa, 'f-rot', 'end') + texto(xb + 14, yb + 6, r.nave, 'f-rot');
  s += texto(x0 - 16, Y(vj.despues) + 6, r.despues, 'f-num', 'end') + texto(x0 - 16, Y(vj.antes) + 6, r.antes, 'f-num', 'end');
  s += texto(x0 - 16, Y(vj.T / 2) + 7, r.salto, 'f-rot f-acento f-fuerte', 'end');
  return { w: W, h: H, svg: s };
}

/* Tres linajes de «Todos somos primos» con el tiempo hacia la izquierda, en una regla lineal que acaba en hoy: los dos
   parientes se juntan en su antepasado común y la rama que sale de ahí se junta más atrás con el tercero. Cada
   antepasado es una mancha que ocupa su margen, como en la exposición, y la rama llega a su centro (PRI.centro).
   La regla va en el escalón de cada idioma: «500», «1 000»… (millones) y «0.5», «1»… (billion).
   Rótulos: a, b (los dos parientes), c (el tercero), hoy, eje (con las palabras de ese escalón), dentro y fuera (los dos
   márgenes). Cifras que lee: opA y opB (el margen del antepasado de los dos), eucA y eucB (el de los tres). */
function ramas({ PRI }, r, F, v) {
  const W = 560, H = 344, xr = 440, x0 = 30, tope = 2500, paso = 500, k = (xr - x0) / tope, X = t => xr - k * t, [cada] = F.scaleOf(tope * 1e6, 'y');
  const ya = 56, yb = 132, yc = 236, y1 = (ya + yb) / 2, y2 = (y1 + yc) / 2, R = 12, eje = 286;
  const dentro = { r: [v.opA, v.opB] }, fuera = { r: [v.eucA, v.eucB] }, x1 = X(PRI.centro(dentro)), x2 = X(PRI.centro(fuera));
  /* una rama: de (x, y) hacia el pasado hasta la vertical de su cruce, y por ella hasta la altura del cruce */
  const rama = (x, y, xc, yc_) => `M${n(x)} ${n(y)}H${n(xc + R)}Q${n(xc)} ${n(y)} ${n(xc)} ${n(y + (yc_ > y ? R : -R))}V${n(yc_)}`;
  const mancha = (e, y) => `<rect x="${n(X(PRI.viejo(e)))}" y="${n(y - 13)}" width="${n(k * (PRI.viejo(e) - PRI.joven(e)))}" height="26" rx="13" class="f-mancha"/>`;
  let s = `<line x1="${x0}" y1="${eje}" x2="${xr}" y2="${eje}" class="f-guia"/>`;
  for (let t = 0; t <= tope; t += paso) s += `<line x1="${n(X(t))}" y1="${eje}" x2="${n(X(t))}" y2="${eje + 7}" class="f-guia"/>` + texto(X(t), eje + 26, t ? F.num(String(t * 1e6 / cada)) : r.hoy, 'f-num', 'middle');
  s += texto((x0 + xr) / 2, eje + 52, r.eje, 'f-num', 'middle');
  s += mancha(fuera, y2) + mancha(dentro, y1);
  s += `<line x1="${n(x2)}" y1="${n(y2)}" x2="${x0 - 16}" y2="${n(y2)}" class="f-raya f-sigue"/>`;
  s += `<path d="${rama(xr, ya, x1, y1)}${rama(xr, yb, x1, y1)}${rama(x1, y1, x2, y2)}${rama(xr, yc, x2, y2)}" class="f-rama"/>`;
  s += `<circle cx="${n(x1)}" cy="${n(y1)}" r="4.5" class="f-inicio"/><circle cx="${n(x2)}" cy="${n(y2)}" r="4.5" class="f-inicio"/>`;
  for (const [y, t] of [[ya, r.a], [yb, r.b], [yc, r.c]]) s += `<circle cx="${xr}" cy="${y}" r="5" class="f-punto"/>` + texto(xr + 14, y + 6, t, 'f-rot');
  s += texto(X(PRI.joven(dentro)) + 10, y1 + 6, r.dentro, 'f-num') + texto(X(PRI.joven(fuera)) + 10, y2 + 6, r.fuera, 'f-num');
  return { w: W, h: H, svg: s };
}

/* Las dos piezas con las que se abre «El mapa que miente», como las dibujan dos mapas de la exposición a la misma
   escala y con el ecuador a la misma altura: el de Mercator, que conserva las formas, y Equal Earth, que conserva
   las superficies. Los paralelos dicen a qué latitud queda cada cosa. Las siluetas se aligeran para el dibujo: no se
   escribe un punto que cae a menos de tres cuartos de píxel del anterior, ni una isla que no llega a un píxel y
   medio. Los rótulos van fuera de las piezas, junto a su anillo mayor: los de la primera, después de ella y a la
   altura de su centro; los de la segunda, antes de ella y por encima del ecuador, entre dos paralelos.
   Rótulos: mercator, igual (los mapas), mercatorQue, igualQue (lo que conserva cada uno), a, b (las piezas), fA, fB
   (lo que las agranda Mercator), uno (lo que las agranda el otro). */
function mapas({ GEO, SILUETAS, INICIAL, MAPAS }, r, F) {
  const W = 560, K = 100, x0 = [46, 344], alto = 28, PARALELOS = [0, 30, 60, 80], RAD = GEO.RAD;   /* K: píxeles por radio de la Tierra */
  const dos = [GEO.cilindrico(MAPAS.find(m => m.id === 'mercator').p), GEO.equalEarth()], o = [0, 0];
  const piezas = [INICIAL.a, INICIAL.b].map(id => ({ id, rings: GEO.anillos(SILUETAS[id]), c: SILUETAS[id].c }));
  /* cada pieza en cada mapa, en unidades del mapa, y lo que abarcan las dos juntas */
  const paneles = dos.map(m => {
    const P = piezas.map(p => p.rings.map(ring => ring.map(([lon, lat]) => { m.fwd(lon * RAD, lat * RAD, o); return [o[0], o[1]]; })));
    const todos = P.flat(2), xs = todos.map(q => q[0]), ys = todos.map(q => q[1]);
    return { m, P, xa: Math.min(...xs), xb: Math.max(...xs), ya: Math.min(...ys), yb: Math.max(...ys) };
  });
  const yEq = alto + K * Math.max(...paneles.map(p => p.yb)), bajo = yEq + K * Math.max(...paneles.map(p => -p.ya)), H = Math.ceil(bajo + 62);
  let s = '';
  paneles.forEach((p, i) => {
    const X = x => x0[i] + K * (x - p.xa), Y = y => yEq - K * y, xr = X(p.xb), medio = (x0[i] + xr) / 2;
    const en = (lon, lat) => { p.m.fwd(lon * RAD, lat * RAD, o); return [X(o[0]), Y(o[1])]; };
    for (const lat of PARALELOS) { const y = en(0, lat)[1]; s += `<line x1="${n(x0[i] - 6)}" y1="${n(y)}" x2="${n(xr + 6)}" y2="${n(y)}" class="f-guia"/>` + texto(x0[i] - 12, y + 6, F.fmtDeg(lat, 0), 'f-num', 'end'); }
    p.P.forEach((rings, j) => {
      let d = '';
      for (const ring of rings) {
        const q = ring.map(([x, y]) => [X(x), Y(y)]), xs = q.map(e => e[0]), ys = q.map(e => e[1]);
        if (Math.max(...xs) - Math.min(...xs) < 1.5 && Math.max(...ys) - Math.min(...ys) < 1.5) continue;
        let u = q[0]; d += `M${n(u[0])} ${n(u[1])}`;
        for (const e of q) if (Math.hypot(e[0] - u[0], e[1] - u[1]) >= .75) { d += `L${n(e[0])} ${n(e[1])}`; u = e; }
        d += 'Z';
      }
      s += `<path d="${d}" class="${j ? 'f-pura' : 'f-punto'}"/>`;
    });
    /* los rótulos: en el primer mapa, cada pieza con su nombre y lo que la agranda; en el segundo, solo esto último */
    const mayor = rings => rings.reduce((a, b) => b.length > a.length ? b : a).map(q => X(q[0]));
    const ay = en(...piezas[0].c)[1], by = yEq - 26, xa = Math.max(...mayor(p.P[0])) + 12, xb = Math.min(...mayor(p.P[1])) - 12;
    if (!i) s += texto(xa, ay - 4, r.a, 'f-rot') + texto(xa, ay + 20, r.fA, 'f-rot f-fuerte') + texto(xb, by - 4, r.b, 'f-rot', 'end') + texto(xb, by + 20, r.fB, 'f-rot f-fuerte', 'end');
    else s += texto(xa, ay + 6, r.uno, 'f-rot f-fuerte') + texto(xb, by + 6, r.uno, 'f-rot f-fuerte', 'end');
    s += texto(medio, bajo + 30, i ? r.igual : r.mercator, 'f-rot', 'middle') + texto(medio, bajo + 52, i ? r.igualQue : r.mercatorQue, 'f-num', 'middle');
  });
  return { w: W, h: H, svg: s };
}

/* Dos casquetes de la esfera puestos planos como en la sala 3 de «El mapa que miente» cuando se cortan: en gajos que
   salen del centro, cada uno con su ancho de verdad, de modo que entre gajo y gajo queda vacío el borde que falta.
   La distancia al centro es la que hay sobre la Tierra. Van a la misma escala: el casquete con el que se abre la sala
   y el mayor, medio mundo. El círculo de trazo fino es el plano del mismo radio.
   Rótulos: chico, chicoFalta, grande, grandeFalta. */
function gajos({ GEO, CASCARA }, r) {
  const W = 560, H = 330, cy = 142, N = CASCARA.gajos, paso = GEO.TAU / N, K = 124 / CASCARA.max, TRAMOS = 16;   /* K: píxeles por km */
  const disco = (cx, km) => {
    const a = km / GEO.R, R = km * K;
    /* el borde de un gajo a la distancia t·km del centro: su eje, más o menos la parte del sector que ocupa ahí */
    const pt = (j, t, lado) => { const ro = a * t, ang = j * paso + lado * paso / 2 * (ro > 1e-9 ? Math.sin(ro) / ro : 1); return [cx + R * t * Math.sin(ang), cy - R * t * Math.cos(ang)]; };
    let d = '';
    for (let j = 0; j < N; j++) {
      d += `M${n(cx)} ${n(cy)}`;
      for (let i = 1; i <= TRAMOS; i++) { const [x, y] = pt(j, i / TRAMOS, -1); d += `L${n(x)} ${n(y)}`; }
      const [x, y] = pt(j, 1, 1); d += `A${n(R)} ${n(R)} 0 0 1 ${n(x)} ${n(y)}`;
      for (let i = TRAMOS - 1; i >= 1; i--) { const [x, y] = pt(j, i / TRAMOS, 1); d += `L${n(x)} ${n(y)}`; }
      d += 'Z';
    }
    return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(R)}" class="f-guia"/><path d="${d}" class="f-punto"/>`;
  };
  const chico = CASCARA.inicial, x1 = 96, x2 = 392, y1 = cy + chico * K + 34, y2 = cy + CASCARA.max * K + 34;
  let s = disco(x1, chico) + disco(x2, CASCARA.max);
  s += texto(x1, y1, r.chico, 'f-rot', 'middle') + texto(x1, y1 + 22, r.chicoFalta, 'f-num', 'middle');
  s += texto(x2, y2, r.grande, 'f-rot', 'middle') + texto(x2, y2 + 22, r.grandeFalta, 'f-num', 'middle');
  return { w: W, h: H, svg: s };
}

/* Lo que queda en el aire en los cien años que siguen a un pulso de CO₂: del exceso, la media de los modelos con su margen;
   de las moléculas que se soltaron, la curva de un modelo; y, con puntos, el carbono 14 de las bombas, medido. Las tres,
   con el primer día como 100 %. La raya y los dos puntos gruesos señalan los 20 años de los que habla el texto.
   Rótulos: eje, exceso, tuyos, bomba. */
function dosvidas(x, r, F, v, nota) {
  const W = 560, H = 386, x0 = 66, x1 = 534, y1 = 50, y0 = 338, k = nota.caso(x), fin = x.MOLECULA.max, SENAL = 20;
  const X = t => x0 + (x1 - x0) * t / fin, Y = p => y0 - (y0 - y1) * p / 100, anos = Array.from({ length: fin + 1 }, (_, t) => t);
  const linea = f => anos.map((t, i) => (i ? 'L' : 'M') + n(X(t)) + ' ' + n(Y(f(t)))).join(''), tope = p => Math.max(0, Math.min(100, p));
  const margen = s => t => { const e = k.exceso(t); return tope(e.v + s * e.d); };
  let s = texto(x0, y1 - 24, r.eje, 'f-num');
  for (const p of [0, 25, 50, 75, 100]) s += `<path d="M${x0} ${n(Y(p))}H${x1}" class="f-guia"/>` + texto(x0 - 8, Y(p) + 6, F.pct(p / 100), 'f-num', 'end');
  for (let t = 0; t <= fin; t += SENAL) s += t < fin ? texto(X(t), y0 + 26, t, 'f-num', 'middle') : texto(x1 + 14, y0 + 26, F.withWord(t, 'y'), 'f-num', 'end');
  s += `<path d="${linea(margen(1))}${anos.slice().reverse().map(t => 'L' + n(X(t)) + ' ' + n(Y(margen(-1)(t)))).join('')}Z" class="f-margen"/>`;
  s += `<path d="M${n(X(SENAL))} ${y1}V${y0}" class="f-raya"/>`;
  s += `<path d="${linea(t => k.exceso(t).v)}" class="f-casa"/><path d="${linea(k.tuyos)}" class="f-suya"/>`;
  s += k.bomba.filter(q => q[0] <= fin).map(q => `<circle cx="${n(X(q[0]))}" cy="${n(Y(q[1]))}" r="3" class="f-dato"/>`).join('');
  s += `<circle cx="${n(X(SENAL))}" cy="${n(Y(k.exceso(SENAL).v))}" r="6" class="f-inicio"/><circle cx="${n(X(SENAL))}" cy="${n(Y(k.tuyos(SENAL)))}" r="6" class="f-lobo"/>`;
  s += texto(x1, Y(k.exceso(fin).v) - 14, r.exceso, 'f-rot f-fuerte', 'end') + texto(x1, Y(k.tuyos(fin)) - 18, r.tuyos, 'f-rot f-acento f-fuerte', 'end') + texto(X(24), Y(25) - 9, r.bomba, 'f-num');
  return { w: W, h: H, svg: s };
}

/* De las células de hoy, las que ya estaban en cada momento de los últimos 20 años: pesándolas, con su margen, y contándolas. El
   tiempo va hacia hoy, que está a la derecha, como en la exposición. Una raya marca los siete años.
   Rótulos: eje, pesar, contar, hoy, siete. */
function quedan(x, r, F, v, nota) {
  const W = 560, H = 386, x0 = 66, x1 = 528, y1 = 62, y0 = 338, k = nota.caso(x), MAX = 20, SENAL = 7, ANO = x.CUE.ANO;
  const X = t => x1 - (x1 - x0) * t / MAX, Y = p => y0 - (y0 - y1) * p / 100, ts = [];
  for (let t = 0; t < MAX; t += t < 1 ? .02 : .25) ts.push(t); ts.push(MAX);
  const de = (modo, i) => ts.map(t => [X(t), Y(k.queda(modo, t * ANO)[i])]), une = l => l.map(p => n(p[0]) + ' ' + n(p[1])).join('L'), en = (modo, t) => Y(k.queda(modo, t * ANO)[1]);
  let s = texto(x0, y1 - 36, r.eje, 'f-num');
  for (const p of [0, 25, 50, 75, 100]) s += `<path d="M${x0} ${n(Y(p))}H${x1}" class="f-guia"/>` + texto(x0 - 8, Y(p) + 6, F.pct(p / 100), 'f-num', 'end');
  for (const t of [5, 10, 15]) s += texto(X(t), y0 + 26, t, 'f-num', 'middle');
  s += texto(x0 - 6, y0 + 26, F.withWord(MAX, 'y'), 'f-num') + texto(x1, y0 + 26, r.hoy, 'f-num', 'middle');
  s += `<path d="M${une(de('pesar', 0))}L${une(de('pesar', 2).reverse())}Z" class="f-margen"/><path d="M${n(X(SENAL))} ${y1 - 8}V${y0}" class="f-raya"/>` + texto(X(SENAL), y1 - 16, r.siete, 'f-num', 'middle');
  s += `<path d="M${une(de('pesar', 1))}" class="f-casa"/><path d="M${une(de('contar', 1))}" class="f-suya"/>`;
  s += `<circle cx="${n(X(SENAL))}" cy="${n(en('pesar', SENAL))}" r="6" class="f-inicio"/><circle cx="${n(X(SENAL))}" cy="${n(en('contar', SENAL))}" r="6" class="f-lobo"/>`;
  s += texto(X(SENAL) - 14, en('pesar', SENAL) - 10, F.pct(v.p7), 'f-rot f-fuerte', 'end') + texto(X(SENAL) - 14, en('contar', SENAL) - 14, F.pct(v.n7, 1), 'f-rot f-acento f-fuerte', 'end');
  s += texto(X(19.6), en('pesar', 19.6) - 44, r.pesar, 'f-rot f-fuerte') + texto(X(19.6), en('contar', 19.6) - 14, r.contar, 'f-rot f-acento f-fuerte');
  return { w: W, h: H, svg: s };
}

/* En cuánto se cambia la mitad de las células de cada parte, de un día a cien años en escala logarítmica: la barra va de la
   duración más corta a la más larga de los estudios y el punto es la central. Una raya marca los siete años. Lo que pasa de los
   cien años, como el corazón, lleva una flecha que sale de ellos, y las neuronas de la corteza, solo un letrero.
   Rótulos: uno por parte, siete, nunca. */
function mitades(x, r, F, v, nota) {
  const FILAS = ['intestino', 'plaquetas', 'epidermis', 'rojos', 'higado', 'grasa', 'musculo', 'corazon', 'neuronas'], W = 560, x0 = 202, x1 = 536, y1 = 58, alto = 34, ANO = x.CUE.ANO, k = nota.caso(x), MAX = 100 * ANO;
  const H = y1 + alto * FILAS.length + 40, y0 = y1 + alto * FILAS.length, X = d => x0 + (x1 - x0) * Math.log(d) / Math.log(MAX), siete = X(7 * ANO);
  /* las rayas que caen debajo del letrero de las neuronas lo saltan */
  const raya = d => `V${d > ANO ? `${y0 - alto + 2}M${n(X(d))} ${y0 - 5}V` : ''}${y0}`;
  let s = '';
  /* los 100 días y el año caen muy juntos: sus letreros se apartan uno del otro */
  for (const [d, t, dx, lado] of [[1, F.withWord(1, 'd'), 0, 'middle'], [10, 10, 0, 'middle'], [100, 100, 6, 'end'], [ANO, F.withWord(1, 'y'), -12, 'start'], [10 * ANO, 10, 0, 'middle'], [MAX, 100, 0, 'middle']])
    s += `<path d="M${n(X(d))} ${y1 - 6}${raya(d)}" class="f-guia"/>` + texto(X(d) + dx, y0 + 26, t, 'f-num', lado);
  s += `<path d="M${n(siete)} ${y1 - 16}${raya(7 * ANO)}" class="f-raya"/>` + texto(siete, y1 - 26, r.siete, 'f-rot f-acento f-fuerte', 'middle');
  FILAS.forEach((id, i) => {
    const y = y1 + alto * (i + .5), [a, b, c] = k.mitad(id);
    s += texto(x0 - 16, y + 6, r[id], 'f-num', 'end');
    if (b === Infinity) s += texto(x1 + 14, y + 6, r.nunca, 'f-num', 'end');
    else if (b > MAX) s += `<path d="M${x1} ${n(y)}H${x1 + 18}m-8 -5l8 5l-8 5" class="f-fina f-gruesa"/>`;
    else s += (c > a ? `<path d="M${n(X(a))} ${n(y)}H${n(X(c))}" class="f-fina f-gruesa"/>` : '') + `<circle cx="${n(X(b))}" cy="${n(y)}" r="6" class="f-inicio"/>`;
  });
  return { w: W, h: H, svg: s };
}

/* Parejas de encuestas a la misma gente, de la que menos se separa a la que más. Los dos puntos de cada fila son lo que dio cada
   una; la franja, el margen a cada lado de la verdad. Las que se separan lo que dice la nota, o más, van en color. A la derecha,
   los puntos que las separan.
   Rótulos: eje, verdad, margen, separan. */
function parejas(x, r, F, v, nota) {
  const k = nota.caso(x), filas = k.parejas.map(([a, b]) => ({ a: Math.min(a, b), b: Math.max(a, b), d: Math.abs(a - b) })).sort((p, q) => p.d - q.d || p.a - q.a);
  const W = 560, x0 = 16, x1 = 456, y1 = 76, alto = 21, y0 = y1 + alto * filas.length + 6, H = y0 + 34, MIN = 67.5, MAX = 76.5, X = p => x0 + (x1 - x0) * (p - MIN) / (MAX - MIN), verdad = 100 * k.p;
  let s = texto(x0, 20, r.eje, 'f-num') + texto(W - 8, y1 - 20, r.separan, 'f-num', 'end');
  s += `<rect x="${n(X(verdad - v.margen))}" y="${y1 - 8}" width="${n(X(verdad + v.margen) - X(verdad - v.margen))}" height="${y0 - y1 + 8}" class="f-area"/><path d="M${n(X(verdad))} ${y1 - 8}V${y0}" class="f-raya"/>`;
  s += texto(X(verdad), y1 - 20, r.verdad, 'f-rot f-fuerte', 'middle');
  for (const p of [68, 70, 72, 74, 76]) s += `<path d="M${n(X(p))} ${y0}v5" class="f-guia"/>` + texto(X(p), y0 + 26, F.pct(p / 100), 'f-num', 'middle');
  s += `<path d="M${x0} ${y0}H${x1}" class="f-guia"/>`;
  filas.forEach(({ a, b, d }, i) => {
    const y = y1 + alto * (i + .5), lejos = d >= v.lejos - 1e-9;
    if (d > .05) s += `<path d="M${n(X(a))} ${n(y)}H${n(X(b))}" class="${lejos ? 'f-suya' : 'f-fina'}"/>`;
    for (const p of d > .05 ? [a, b] : [a]) s += `<circle cx="${n(X(p))}" cy="${n(y)}" r="4.5" class="${lejos ? 'f-lobo' : 'f-inicio'}"/>`;
    s += texto(W - 8, y + 6, F.fixed(d, 1), 'f-num' + (lejos ? ' f-acento' : ''), 'end');
  });
  return { w: W, h: H, svg: s };
}

/* Cuánto pueden separarse dos encuestas si nadie cambia de idea, según a cuánta gente pregunte cada una: por debajo de la curva
   caen 95 de cada 100 parejas. La gente va en escala logarítmica. Los puntos son lo que se movió de un verano al siguiente la
   tortilla con cebolla del CIS, cada uno en el tamaño que da la misma cuenta que sus dos encuestas.
   Rótulos: eje, gente, dentro, fuera, y los veranos: a, b, c. */
function caben(x, r, F, v, nota) {
  const W = 560, H = 392, x0 = 44, x1 = 540, y1 = 54, y0 = 322, k = nota.caso(x), MIN = 500, MAX = 10000, TOPE = 6;
  const X = m => x0 + (x1 - x0) * Math.log(m / MIN) / Math.log(MAX / MIN), Y = p => y0 - (y0 - y1) * p / TOPE;
  const curva = Array.from({ length: 81 }, (_, i) => MIN * (MAX / MIN) ** (i / 80)).map(m => n(X(m)) + ' ' + n(Y(k.entre(m)))).join('L');
  let s = texto(x0 - 26, y1 - 30, r.eje, 'f-num');
  for (const p of [0, 2, 4, 6]) s += `<path d="M${x0} ${n(Y(p))}H${x1}" class="f-guia"/>` + texto(x0 - 12, Y(p) + 6, F.fixed(p, 0), 'f-num', 'end');
  for (const m of [500, 1000, 2000, 4000, 10000]) s += `<path d="M${n(X(m))} ${y0}v5" class="f-guia"/>` + texto(m < MAX ? X(m) : W - 2, y0 + 27, F.fixed(m, 0), 'f-num', m < MAX ? 'middle' : 'end');
  s += texto(W - 2, y0 + 54, r.gente, 'f-num', 'end');
  s += `<path d="M${curva}V${y0}H${x0}Z" class="f-margen"/><path d="M${curva}" class="f-linea f-gruesa"/>`;
  s += texto(X(560), Y(2.4), r.dentro, 'f-rot') + texto(X(1500), Y(5), r.fuera, 'f-rot');
  for (const [a, b, rot, izq] of [['2023', '2024', r.a, true], ['2024', '2025', r.b], ['2025', '2026', r.c]]) {
    const { d, n: m } = k.cis(a, b), y = Y(Math.abs(d)), fuera = Math.abs(d) > k.entre(m);
    s += `<circle cx="${n(X(m))}" cy="${n(y)}" r="6" class="${fuera ? 'f-lobo' : 'f-inicio'}"/>` + texto(X(m) + (izq ? -14 : 14), y + 6, rot, 'f-num' + (fuera ? ' f-acento' : ''), izq ? 'end' : 'start');
  }
  return { w: W, h: H, svg: s };
}

/* El principio del sogunato Tokugawa según lo que se cuente: una barra por fuente, desde el año que da, con lo que pasó ese año
   encima y quién lo dice debajo. Las barras siguen más allá del dibujo.
   Rótulos: hechos y quien, tres de cada, del año más temprano al más tardío. */
function tokugawa(x, r, F, v, nota) {
  const W = 560, y1 = 66, alto = 92, x0 = 20, MIN = 1598, MAX = 1622, X = a => x0 + (W - x0) * (a - MIN) / (MAX - MIN), L = nota.caso(x).lee('edo'), y0 = y1 + alto * L.length - 14;
  let s = '';
  for (const a of [1600, 1605, 1610, 1615, 1620]) s += `<path d="M${n(X(a))} ${y0}v6" class="f-guia"/>` + texto(X(a), y0 + 28, a, 'f-num', 'middle');
  L.forEach(({ a }, i) => {
    const y = y1 + alto * i, p = n(X(a));
    s += `<path d="M${p} ${y0}V${n(y + 56)}" class="f-raya"/><path d="M${W} ${y}H${n(X(a) + 4)}a4 4 0 0 0 -4 4v16a4 4 0 0 0 4 4H${W}z" class="f-mancha"/><rect x="${p}" y="${y}" width="3" height="24" class="f-barra"/>`;
    s += texto(X(a), y - 10, r.hechos[i], 'f-rot f-fuerte') + texto(X(a) + 11, y + 18, a, 'f-rot f-fuerte') + (X(a) < W / 2 ? texto(X(a), y + 45, r.quien[i], 'f-num') : texto(W, y + 45, r.quien[i], 'f-num', 'end'));
  });
  s += `<path d="M${x0} ${y0}H${W}" class="f-guia"/>`;
  return { w: W, h: y0 + 40, svg: s };
}

/* Los principios y finales en que las fuentes no coinciden: cada uno, un punto en su año, tan alto como lo que se separan. La
   distancia va en escala logarítmica. En color y con nombre, los que en la época reciente siguen lejos. Las dos rayas gruesas,
   la distancia que supera la mitad en cada época.
   Rótulos: eje, epocas (los años de la regla) y quedan (los nombres, del que más se separa al que menos). */
function separan(x, r, F, v, nota) {
  const k = nota.caso(x), W = 560, H = 408, x0 = 50, x1 = 436, y1 = 58, y0 = 344, MIN = -4000, MAX = 2026, D = 1000, E = { antes: 1000, desde: 1500 };
  const X = a => x0 + (x1 - x0) * (a - MIN) / (MAX - MIN), Y = d => y0 - (y0 - y1) * Math.log10(d) / Math.log10(D), medio = p => (p.a + p.b) / 2, lejos = [...k.lejos].sort((p, q) => q.d - p.d);
  let s = texto(8, 24, r.eje, 'f-num');
  for (const d of [1, 10, 100, 1000]) s += `<path d="M${x0} ${n(Y(d))}H${W}" class="f-guia"/>` + texto(x0 - 8, Y(d) + 6, F.fixed(d, 0), 'f-num', 'end');
  [-3000, -1000, 1000, 2000].forEach((a, i) => { s += `<path d="M${n(X(a))} ${y0 + 12}v6" class="f-guia"/>` + texto(X(a), y0 + 42, r.epocas[i], 'f-num', 'middle'); });
  for (const p of k.no) if (!k.lejos.includes(p)) s += `<circle cx="${n(X(medio(p)))}" cy="${n(Y(p.d))}" r="4.5" class="f-mancha"/>`;
  for (const [a, b, l] of [[MIN, E.antes, k.antes], [E.desde, MAX, k.desde]]) s += `<path d="M${n(X(a))} ${n(Y(k.mitad(l)))}H${n(X(b))}" class="f-linea f-gruesa"/>`;
  lejos.forEach((p, i) => { const cerca = i && Y(p.d) - Y(lejos[i - 1].d) < 18 ? 16 : 0; s += `<circle cx="${n(X(medio(p)))}" cy="${n(Y(p.d))}" r="6" class="f-lobo"/>` + texto(x1 + 8, Y(p.d) + 6 + (cerca || (lejos[i + 1] && Y(lejos[i + 1].d) - Y(p.d) < 18 ? -8 : 0)), r.quedan[i], 'f-rot f-acento'); });
  return { w: W, h: H, svg: s };
}

/* La misma marea en cuatro puertos, uno debajo de otro y a la misma escala, durante dos días. Arriba, los pasos de la Luna: el disco,
   por encima de esos mares, y el aro, por el lado contrario de la Tierra. Sus rayas se tuercen porque la Luna llega antes a los
   puertos que quedan más al este.
   Rótulos: por puerto, con su id, su nombre y lo que sube y baja el primer día; y dias. */
function apagan({ MAREA }, r, F, v, nota) {
  const W = 560, x0 = 124, x1 = W - 8, E = 42, HORA = 3600000, k = nota.caso(arguments[0]), { a } = k, h = (k.b - a) / HORA * 2, X = t => x0 + (x1 - x0) * (t - a) / HORA / h;
  const filas = k.puertos.map(id => { const { lon, z } = k.puerto(id), P = Array.from({ length: h * 4 + 1 }, (_, i) => a + i * HORA / 4).map(t => [t, z(t)]), l = P.map(p => p[1]); return { id, lon, P, alto: E * Math.max(...l), bajo: -E * Math.min(...l) }; });
  let y = 46; filas.forEach((f, i) => { f.y = i ? Math.max(y + f.alto, filas[i - 1].y + 56) : y + f.alto; y = f.y + f.bajo + 20; }); const y1 = Math.max(y, filas[3].y + 34);
  /* los pasos, de puerto en puerto */
  let s = MAREA.pasos(filas[0].lon, a, a + h * HORA).map(([t, lado]) => {
    const q = filas.map(f => [X(MAREA.pasos(f.lon, t - 3 * HORA, t + 3 * HORA).find(p => p[1] === lado)[0]), f.y]), xa = q[0][0];
    return `<path d="M${n(xa)} 32L${q.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}L${n(q[3][0])} ${n(y1)}" class="f-fina f-raya"/><circle cx="${n(xa)}" cy="18" r="${lado > 0 ? 9 : 8}" class="${lado > 0 ? 'f-luz' : 'f-fina'}"/>`;
  }).join('');
  for (const f of filas) {
    s += `<line x1="${x0}" y1="${n(f.y)}" x2="${x1}" y2="${n(f.y)}" class="f-guia"/><path d="M${f.P.map(([t, z]) => n(X(t)) + ' ' + n(f.y - E * z)).join('L')}" class="f-linea f-gruesa"/>`;
    s += texto(0, f.y - 3, r[f.id][0], 'f-rot') + texto(0, f.y + 18, r[f.id][1], 'f-num');
  }
  s += `<line x1="${x0}" y1="${n(y1)}" x2="${x1}" y2="${n(y1)}" class="f-guia"/>`;
  for (const i of [0, 1, 2]) { const x = n(X(a + i * h / 2 * HORA)); s += `<line x1="${x}" y1="${n(y1 - 6)}" x2="${x}" y2="${n(y1 + 6)}" class="f-fina"/>`; }
  r.dias.forEach((d, i) => { s += texto(X(a + (i + .5) * h / 2 * HORA), y1 + 25, d, 'f-num', 'middle'); });
  return { w: W, h: Math.ceil(y1 + 34), svg: s };
}

/* Un trozo de un contorno, [x, y] en píxeles, que cae dentro de un rectángulo (Sutherland y Hodgman) */
function recorta(P, xa, ya, xb, yb) {
  for (const [i, tope, signo] of [[0, xa, 1], [0, xb, -1], [1, ya, 1], [1, yb, -1]]) {
    const Q = [], dentro = p => signo * (p[i] - tope) >= 0;
    P.forEach((p, k) => { const o = P[(k + P.length - 1) % P.length]; if (dentro(p) !== dentro(o)) { const f = (tope - o[i]) / (p[i] - o[i]); Q.push([o[0] + f * (p[0] - o[0]), o[1] + f * (p[1] - o[1])]); } if (dentro(p)) Q.push(p); });
    P = Q; if (!P.length) break;
  }
  return P;
}

/* El Mediterráneo y sus alrededores, con lo que la onda mayor de la Luna sube y baja el mar, en cinco tonos: entre celda y celda del
   atlas se va de una a otra poco a poco, como en el mapa de la exposición. Encima, la tierra, y unos cuantos sitios. Abajo, los tonos
   con las cifras que los separan.
   Rótulos: el nombre de cada sitio de SITIOS, atlantico y leyenda. */
const OLAS = [10, 20, 40, 80];                                           /* los cm que separan un tono del siguiente */
const SITIOS = { estrecho: [35.95, -5.5, 8, 26, 'start'], alicante: [38.34, -.48, -11, 6, 'end'], venecia: [45.44, 12.34, -11, 6, 'end'], gabes: [33.89, 10.1, -4, 24, 'end'] };
/* las celdas de un grado a caballo de Calabria, de Sicilia y del cabo Bon: juntan dos mares que suben y bajan casi al revés, y su media
   sale mucho menor que la marea de cualquiera de los dos (cotejado con el atlas sin resumir). Aquí no cuentan */
const A_CABALLO = ['39.5,16.5', '38.5,16.5', '37.5,13.5', '36.5,10.5'];
function rincones({ LAND, MAPA }, r, F, v, nota) {
  const W = 560, LON = [-18, 37], LAT = [30.2, 46.8], K = W / (LON[1] - LON[0]), KY = K / Math.cos(38 * Math.PI / 180), H = KY * (LAT[1] - LAT[0]), X = lo => K * (lo - LON[0]), Y = la => KY * (LAT[1] - la);
  /* lo que sube y baja en cada celda de mar, en cm; [fila][columna], del noroeste al sureste. En las demás, la media de lo que tienen al
     lado, y así hasta que no quede hueco: lo tapa la tierra */
  const lo0 = Math.floor(LON[0]) - .5, la0 = Math.ceil(LAT[1]) + .5, nx = Math.ceil(LON[1]) + 1 - lo0 + .5, ny = la0 + 1.5 - Math.floor(LAT[0]), Z = Array.from({ length: ny }, () => Array(nx).fill(null));
  for (const c of nota.caso(arguments[0]).celdas) if (c.mar && !A_CABALLO.includes(c.la + ',' + c.lo)) { const i = la0 - c.la, j = c.lo - lo0; if (i >= 0 && i < ny && j >= 0 && j < nx) Z[i][j] = 100 * c.va; }
  for (let hay = true; hay;) { hay = false; const L = []; Z.forEach((f, i) => f.forEach((z, j) => { if (z !== null) return; const q = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].map(([a, b]) => Z[a] && Z[a][b]).filter(x => typeof x === 'number'); if (q.length) L.push([i, j, q.reduce((a, b) => a + b) / q.length]); else hay = true; })); for (const [i, j, z] of L) Z[i][j] = z; }
  /* cada tono es todo lo que llega a su cifra. Se recorre de cuadro en cuadro, con las cuatro celdas de sus esquinas: el que llega entero se
     junta con los de al lado, y del que llega a medias se corta la parte que llega */
  let s = `<rect width="${W}" height="${n(H)}" class="f-ola0"/>`;
  OLAS.forEach((t, k) => {
    let d = '';
    for (let i = 0; i < ny - 1; i++) for (let j = 0; j < nx - 1; j++) {
      const q = [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => [X(lo0 + j + b), Y(la0 - i - a), Z[i + a][j + b]]), m = q.filter(p => p[2] >= t).length; if (!m) continue;
      if (m === 4) { let e = j; while (e + 2 < nx && Z[i][e + 2] >= t && Z[i + 1][e + 2] >= t) e++; d += `M${n(q[0][0])} ${n(q[0][1])}H${n(X(lo0 + e + 1))}V${n(q[2][1])}H${n(q[0][0])}Z`; j = e; continue; }
      const P = []; q.forEach((p, a) => { const o = q[(a + 1) % 4]; if (p[2] >= t) P.push(p); if ((p[2] >= t) !== (o[2] >= t)) { const f = (t - p[2]) / (o[2] - p[2]); P.push([p[0] + f * (o[0] - p[0]), p[1] + f * (o[1] - p[1])]); } }); d += `M${P.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}Z`;
    }
    s += `<path d="${d}" class="f-ola${k + 1}"/>`;
  });
  /* la tierra: lo que cae en el recuadro, sin los puntos que no se notan */
  let d = '';
  for (const c of MAPA.costas(LAND)) {
    const P = []; for (let i = 0; i < c.length; i += 2) P.push([X(c[i + 1]), Y(c[i])]); const q = recorta(P, -3, -3, W + 3, H + 3); if (q.length < 3) continue;
    let u = q[0], t = `M${n(u[0])} ${n(u[1])}`, m = 1; for (const e of q) if (Math.hypot(e[0] - u[0], e[1] - u[1]) >= .8) { t += `L${n(e[0])} ${n(e[1])}`; u = e; m++; } if (m > 2) d += t + 'Z';
  }
  s += `<path d="${d}" class="f-tierra"/>`;
  for (const [id, [la, lo, dx, dy, lado]] of Object.entries(SITIOS)) s += `<circle cx="${n(X(lo))}" cy="${n(Y(la))}" r="4.5" class="f-lobo"/>` + texto(X(lo) + dx, Y(la) + dy, r[id], 'f-rot', lado);
  s += texto(6, Y(39.4), r.atlantico, 'f-sobre');
  s = `<clipPath id="marco"><rect width="${W}" height="${n(H)}" rx="8"/></clipPath><g clip-path="url(#marco)">${s}</g>`;
  const y = H + 38, w = 62, x = W - 5 * w - 34;
  for (let i = 0; i < 5; i++) s += `<rect x="${x + i * w}" y="${n(y - 14)}" width="${w - 2}" height="14" class="f-ola${i}"/>`;
  s += texto(0, y - 1, r.leyenda, 'f-num') + OLAS.map((t, i) => texto(x + (i + 1) * w - 1, y + 20, i < 3 ? F.fixed(t, 0) : F.withUnit(F.fixed(t, 0), 'cm'), 'f-num', i < 3 ? 'middle' : 'start')).join('');
  return { w: W, h: Math.ceil(y + 28), svg: s };
}

/* El mismo aire en la calle y en casa: dos cajas con un grano por cada GRANO gramos de agua, como las de la sala 2 de
   «Relativa a qué». Los granos encendidos son los que lleva ese aire, los mismos en las dos; los apagados, los sitios que
   quedarían por ocupar con agua de sobra, que en la calle no hay ninguno. La segunda caja es mayor en lo que el aire se
   dilata al calentarse. Los sitios salen de una sucesión que reparte por igual cualquier principio de la lista (la del
   número plástico), así que los granos encendidos caen en los mismos sitios de las dos cajas.
   Rótulos: fuera, dentro (dónde está el aire y a qué temperatura), llena, queda (su humedad relativa). */
function cajas(x, r, F, v, nota) {
  const W = 560, H = 318, k = nota.caso(x), PL = 1.324717957244746, frac = t => t - Math.floor(t), s1 = 214, s2 = s1 * Math.sqrt(k.calor.V), y1 = 14 + (s2 - s1) / 2, x1 = 16, x2 = W - 16 - s2, y2 = 14;
  const nAire = Math.round(k.calor.g / x.GRANO), sitios = [Math.max(nAire, Math.round(k.calor.tope1 / x.GRANO)), Math.max(nAire, Math.round(k.calor.tope2 / x.GRANO))];
  const en = (i, bx, by, s) => [bx + s * (.055 + .89 * frac(.5 + (i + 1) / PL)), by + s * (.055 + .89 * frac(.5 + (i + 1) / (PL * PL)))];
  let svg = '';
  [[x1, y1, s1, sitios[0], r.llena, r.fuera], [x2, y2, s2, sitios[1], r.queda, r.dentro]].forEach(([bx, by, s, caben, pct, donde]) => {
    svg += `<rect x="${n(bx)}" y="${n(by)}" width="${n(s)}" height="${n(s)}" rx="14" class="f-caja"/>`;
    for (let i = nAire; i < caben; i++) { const [gx, gy] = en(i, bx, by, s); svg += `<circle cx="${n(gx)}" cy="${n(gy)}" r="3.4" class="f-sitio"/>`; }
    for (let i = 0; i < nAire; i++) { const [gx, gy] = en(i, bx, by, s); svg += `<circle cx="${n(gx)}" cy="${n(gy)}" r="4" class="f-punto"/>`; }
    svg += texto(bx + s / 2, 14 + s2 + 34, pct, 'f-rot f-fuerte', 'middle') + texto(bx + s / 2, 14 + s2 + 60, donde, 'f-num', 'middle');
  });
  const ya = 14 + s2 / 2, xa = x1 + s1 + 14, xb = x2 - 14;
  svg += `<path d="M${n(xa)} ${n(ya)}H${n(xb)}M${n(xb - 8)} ${n(ya - 6)}L${n(xb)} ${n(ya)}L${n(xb - 8)} ${n(ya + 6)}" class="f-fina"/>`;
  return { w: W, h: H, svg };
}

/* Lo que hay en un metro cúbico de aire con agua de sobra, de la temperatura más baja a la más alta de la exposición
   (TEMP), con su cifra en cada marca de la gráfica (GRAFICA.marcasT); y, debajo, el camino del aire de la calle al
   calentarlo: lleva la misma agua, y como se dilata, a cada metro cúbico le toca algo menos. La raya de puntos es lo que
   le falta para llegar a la curva. La última marca del eje lleva la unidad, que es la misma en todos los idiomas.
   Rótulos: curva, aire (qué es cada línea), unidad (la de las cifras). */
function sube(x, r, F, v, nota) {
  const W = 560, H = 330, x0 = 34, xf = 528, y0 = 286, yf = 30, { HUM, TEMP } = x, k = nota.caso(x), gMax = k.tope(TEMP.max) * 1.04;
  const X = t => x0 + (xf - x0) * (t - TEMP.min) / (TEMP.max - TEMP.min), Y = g => y0 - (y0 - yf) * g / gMax, pasos = 80;
  const linea = (f, a, b) => Array.from({ length: pasos + 1 }, (_, i) => { const t = a + (b - a) * i / pasos; return (i ? 'L' : 'M') + n(X(t)) + ' ' + n(Y(f(t))); }).join('');
  let svg = `<line x1="${x0}" y1="${y0}" x2="${xf}" y2="${y0}" class="f-guia"/>`;
  for (const t of k.marcas) svg += `<line x1="${n(X(t))}" y1="${y0 - 4}" x2="${n(X(t))}" y2="${y0 + 4}" class="f-guia"/>` + texto(X(t), H - 16, t === TEMP.max ? F.fmtTemp(t) : F.fixed(t, 0), 'f-num', t === TEMP.min ? 'start' : t === TEMP.max ? 'end' : 'middle');
  svg += `<path d="${linea(t => k.tope(t), TEMP.min, TEMP.max)}" class="f-linea f-gruesa"/>`;
  k.marcas.forEach((t, i) => { const ult = i === k.marcas.length - 1;
    svg += `<circle cx="${n(X(t))}" cy="${n(Y(k.tope(t)))}" r="5" class="f-punto"/>` + texto(X(t) + (ult ? -12 : i ? -8 : 4), Y(k.tope(t)) - (ult ? -6 : 12), F.fixed(k.tope(t), 1), 'f-num', i ? 'end' : 'start'); });
  /* el aire de la calle, de la temperatura de fuera a la de dentro, a presión constante */
  const { cal, calor } = k, enCamino = t => calor.g * (cal.t1 + HUM.K0) / (t + HUM.K0), xd = X(cal.t2), yd = Y(enCamino(cal.t2));
  svg += `<line x1="${n(xd)}" y1="${n(yd)}" x2="${n(xd)}" y2="${n(Y(k.tope(cal.t2)))}" class="f-raya"/>`;
  svg += `<path d="${linea(enCamino, cal.t1, cal.t2)}" class="f-suya"/><circle cx="${n(xd)}" cy="${n(yd)}" r="6" class="f-fin"/>`;
  svg += texto(xd + 14, yd + 6, r.aire, 'f-rot f-acento') + texto(x0, yf - 6, r.unidad, 'f-num') + texto(X(x.GRAFICA.enCurva) - 14, Y(k.tope(x.GRAFICA.enCurva)) + 4, r.curva, 'f-rot', 'end');      /* el nombre de la curva, a la altura en que lo lleva la exposición */
  return { w: W, h: H, svg };
}

/* Los espejos de la nota de los dinosaurios, cada uno en su renglón: su nombre y su cifra y, debajo, un punto en una
   escala logarítmica de tamaños que va de 1 m a unos cientos de años luz. El del Hubble, el del mayor telescopio en
   construcción y los tres que harían falta desde el cúmulo de Fornax: para ver redonda la Tierra, para separar 10 m, que
   va resaltado, y para verle la forma a algo de 12 m. Debajo del que separa 10 m, con un aro en vez de un punto, lo que
   hay de aquí a la estrella más cercana: los dos caen casi en el mismo sitio. Al pie, tres tamaños de referencia.
   Rótulos: uno por renglón (hubble, elt, tierra, justo, proxima, forma) y las marcas del pie (metro, planeta, al). */
function espejos(x, r, F, v, nota) {
  const k = nota.caso(x), W = 560, x0 = 16, x1 = 544, MAX = 18.5, y0 = 30, paso = 54, X = m => x0 + (x1 - x0) * Math.log10(m) / MAX;
  const filas = [['hubble', k.hubble], ['elt', k.elt], ['tierra', k.redonda], ['justo', k.justo], ['proxima', k.proxima], ['forma', k.forma]], yb = y0 + paso * filas.length + 4;
  let s = '';
  filas.forEach(([id, m], i) => {
    const y = y0 + i * paso, suyo = id === 'justo', ref = id === 'proxima';
    s += texto(x0, y, r[id], suyo ? 'f-rot f-acento f-fuerte' : ref ? 'f-num' : 'f-rot');
    s += `<path d="M${x0} ${y + 20}H${x1}" class="f-guia"/><circle cx="${n(X(m))}" cy="${y + 20}" r="${suyo ? 7 : 6}" class="${suyo ? 'f-lobo' : ref ? 'f-dato' : 'f-punto'}"/>`;
  });
  s += `<path d="M${x0} ${yb}H${x1}" class="f-guia"/>`;
  [[1, r.metro], [k.tierra, r.planeta, 'middle'], [k.al, r.al, 'middle']].forEach(([m, rot, a]) => { s += `<path d="M${n(X(m))} ${yb - 5}v10" class="f-guia"/>` + texto(X(m), yb + 30, rot, 'f-num', a); });
  return { w: W, h: yb + 42, svg: s };
}

/* Hasta dónde llega en plomo cada cosa de la nota de la mesa, cada una en su renglón: su nombre con su cifra y, debajo, un
   punto en una escala logarítmica de longitudes que va de una milésima de milímetro a cien años luz. Las partículas alfa,
   los rayos X, los electrones y los neutrones lentos quedan al principio; los neutrinos del Sol, que van resaltados, casi
   al final. Al pie, tres longitudes de referencia: un milímetro, el diámetro de la Tierra y un año luz.
   Rótulos: uno por renglón (alfa, rayosx, electron, neutron, neutrino) y las marcas del pie (mm, tierra, al). */
function caminos(x, r, F, v, nota) {
  const k = nota.caso(x), W = 560, x0 = 16, x1 = 544, MIN = -6, MAX = 18, y0 = 30, paso = 54, X = m => x0 + (x1 - x0) * (Math.log10(m) - MIN) / (MAX - MIN);
  const filas = ['alfa', 'rayosx', 'electron', 'neutron', 'neutrino'], yb = y0 + paso * filas.length + 4;
  let s = '';
  filas.forEach((id, i) => {
    const y = y0 + i * paso, suyo = id === 'neutrino';
    s += texto(x0, y, r[id], suyo ? 'f-rot f-acento f-fuerte' : 'f-rot');
    s += `<path d="M${x0} ${y + 20}H${x1}" class="f-guia"/><circle cx="${n(X(k.lam(id)))}" cy="${y + 20}" r="${suyo ? 7 : 6}" class="${suyo ? 'f-lobo' : 'f-punto'}"/>`;
  });
  s += `<path d="M${x0} ${yb}H${x1}" class="f-guia"/>`;
  [[1e-3, r.mm], [k.Lt, r.tierra], [x.ATOMO.LY, r.al]].forEach(([m, rot]) => { s += `<path d="M${n(X(m))} ${yb - 5}v10" class="f-guia"/>` + texto(X(m), yb + 30, rot, 'f-num', 'middle'); });
  return { w: W, h: yb + 42, svg: s };
}

/* Las dos flechas grandes de la nota del sofá, dos veces y a la misma escala. En el primer renglón, como si las
   velocidades se sumaran como números: la de la galaxia respecto al fondo y, a continuación, la del Sol en la galaxia,
   una detrás de otra en línea recta. En el segundo, como son: la del Sol sale de la punta de la de la galaxia y apunta
   casi al revés, y la que va del principio al final, que es la del Sol respecto al fondo, mide menos de la mitad que la
   línea de arriba. Rótulos: los dos títulos (numeros, flechas) y las cifras (galaxia, sol, total, suma). */
function suma(x, r, F, v, nota) {
  const k = nota.caso(x), W = 560, x0 = 16, x1 = 544, G = x.SOFA.modulo(k.big.gf), S = x.SOFA.modulo(k.big.sg), e = (x1 - x0) / (G + S), y1 = 62, y2 = 262;
  /* una flecha: su trazo y su punta, abierta */
  const flecha = (ax, ay, bx, by, cls) => { const d = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / d, uy = (by - ay) / d, p = 13, q = 6;
    return `<path d="M${n(ax)} ${n(ay)}L${n(bx)} ${n(by)}M${n(bx - ux * p - uy * q)} ${n(by - uy * p + ux * q)}L${n(bx)} ${n(by)}L${n(bx - ux * p + uy * q)} ${n(by - uy * p - ux * q)}" class="${cls}"/>`; };
  const bx = x0 + G * e, cx = bx - k.contra.contra * e, cy = y2 - k.contra.traves * e;
  let s = texto(x0, 24, r.numeros, 'f-rot') + flecha(x0, y1, bx, y1, 'f-linea f-gruesa') + flecha(bx, y1, x1, y1, 'f-fina f-gruesa');
  s += texto(x0, y1 + 28, r.galaxia, 'f-num') + texto(x1, y1 + 28, r.sol, 'f-num', 'end') + texto((x0 + x1) / 2, y1 - 14, r.suma, 'f-num', 'middle');
  s += texto(x0, cy - 47, r.flechas, 'f-rot');
  s += flecha(x0, y2, bx, y2, 'f-linea f-gruesa') + flecha(bx, y2, cx, cy, 'f-fina f-gruesa') + flecha(x0, y2, cx, cy, 'f-rama');
  s += texto(x0, y2 + 28, r.galaxia, 'f-num') + texto(x1, y2 + 28, r.sol, 'f-num', 'end') + texto(cx, cy - 13, r.total, 'f-rot f-fuerte', 'middle');
  return { w: W, h: y2 + 42, svg: s };
}

/* La luz de una linterna que escapa desde el suelo de una bola con la masa de la Tierra, según su ancho: del horizonte, donde
   no sale ninguna, a 1,5 veces, desde donde sale toda. La curva es la cuenta de la exposición (GRAV.escapa) y lleva cuatro
   puntos: el horizonte, 9/8 de él, la casilla del ejemplo y 1,5 veces. Hacia la derecha, el ancho, en centímetros; hacia arriba,
   la parte que escapa. Rótulos: los dos ejes (luz, eje), el ancho de cada punto (hor, lim, ej, fot) y lo que escapa en él
   (nada, limV, ejV, toda). */
function escapa(x, r, F, v, nota) {
  const k = nota.caso(x), W = 560, x0 = 96, x1 = 540, y0 = 240, y1 = 64, fot = k.PARADAS.foton, X = q => x0 + (q - 1) / (k.hasta - 1) * (x1 - x0), Y = p => y0 - p * (y0 - y1), parte = q => k.GRAV.escapa(1 / q);
  const P = []; for (let i = 0; i <= 120; i++) { const q = 1 + i / 120 * (fot - 1); P.push(n(X(q)) + ' ' + n(Y(parte(q)))); }
  const curva = 'M' + P.join('L') + 'H' + x1;
  let s = `<path d="${curva}V${y0}H${x0}Z" class="f-area"/><path d="M${x0} ${y0}H${x1}" class="f-guia"/><path d="${curva}" class="f-linea f-gruesa"/>`;
  s += texto(16, 30, r.luz, 'f-rot') + texto(x1, y0 + 56, r.eje, 'f-num', 'end');
  [[1, r.hor, r.nada, 'end', -12, -8], [k.PARADAS.limite, r.lim, r.limV, null, 13, 6], [k.ej, r.ej, r.ejV, null, 13, 6], [fot, r.fot, r.toda, 'middle', 0, -16]].forEach(([q, ancho, sale, anchor, dx, dy]) => {
    const px = X(q), py = Y(parte(q));
    s += `<path d="M${n(px)} ${y0}v7" class="f-guia"/>` + texto(px, y0 + 28, ancho, 'f-num', 'middle');
    s += `<circle cx="${n(px)}" cy="${n(py)}" r="5" class="f-punto"/>` + texto(px + dx, py + dy, sale, 'f-rot', anchor);
  });
  return { w: W, h: y0 + 70, svg: s };
}

return { escapa, suma, caminos, espejos, apagan, rincones, circulo, reparto, muestras, plegado, discos, altitud, distancias, ritmo, cuerpo, viaje, ramas, mapas, gajos, dosvidas, quedan, mitades, parejas, caben, tokugawa, separan, cajas, sube };
})();
