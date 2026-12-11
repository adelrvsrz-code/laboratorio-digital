/* Figuras de las notas: SVG estáticos, dibujados al ensamblar con las matemáticas de la exposición de cada nota.
   Funciones puras. Cada una recibe lo que da la exposición (MAT, REF…), sus rótulos ya escritos en el idioma de la
   página y el formato de números de ese idioma (base-fmt.js), y devuelve { w, h, svg }: el tamaño del lienzo y lo que
   va dentro. No llevan texto propio. Los colores son tokens de notas-styles.css (clases f-…), no valores fijos. */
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

return { circulo, reparto };
})();
