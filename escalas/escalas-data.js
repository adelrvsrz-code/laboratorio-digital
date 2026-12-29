/* Catálogo de objetos: tamaño en metros, categoría e icono. Aquí no hay texto: los nombres y las descripciones
   están en escalas-textos.<idioma>.js, con el mismo id. */
const CATS = {
  fis: { col: '#b794f6' },
  qui: { col: '#5ee0ff' },
  bio: { col: '#7ee8a2' },
  hum: { col: '#ffd166' },
  geo: { col: '#5fb3ff' },
  ast: { col: '#ff9a6a' },
  cos: { col: '#f58ef5' },
};

/* Reinos: tramos de log10(tamaño focal, en metros) con su tinte. [límite superior, id, tinte]. */
const REALMS = [
  [-15, 'cuantico', '#b794f6'],
  [-10, 'nucleos', '#c084fc'],
  [-7, 'atomos', '#5ee0ff'],
  [-4, 'micro', '#7ee8a2'],
  [2.3, 'humana', '#ffd166'],
  [6.37, 'geo', '#5fb3ff'],
  [9.1, 'planetas', '#ff9a6a'],
  [13.6, 'estrellas', '#fbbf24'],
  [18.6, 'vecindario', '#f472b6'],
  [22.4, 'galaxias', '#f58ef5'],
  [99, 'cosmos', '#c4b5fd'],
];

/* Moléculas con su geometría de verdad, en ángstroms: [elemento, x, y, z] y pares de átomos enlazados. El icono
   (`balls`) las gira y las proyecta; `lado` es lo que mide el cuadro, el tamaño del catálogo en ángstroms.
   Agua: enlace O–H de 0,9572 Å y ángulo de 104,5° (valores experimentales de la molécula aislada). */
const AGUA = (() => {
  const d = .9572, a = 104.5 / 2 * Math.PI / 180, x = +(d * Math.sin(a)).toFixed(4), y = +(d * Math.cos(a)).toFixed(4);
  return { atomos: [['O', 0, 0, 0], ['H', -x, y, 0], ['H', x, y, 0]], enlaces: [[0, 1], [0, 2]] };
})();
/* Fulereno C₆₀: un icosaedro truncado con los dos enlaces que midió la difracción de electrones en fase gas (Hedberg
   et al., 1991): 1,455 Å en los lados de los pentágonos y 1,398 Å entre dos hexágonos. Cada átomo está sobre una
   arista del icosaedro, a un enlace largo de su vértice; con esas dos medidas la jaula mide 7,11 Å de núcleo a
   núcleo, que es el tamaño del catálogo. */
const FULERENO = (() => {
  const p = 1.455, h = 1.398, L = h + 2 * p, f = (1 + Math.sqrt(5)) / 2, V = [], atomos = [], enlaces = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const v of V) for (const w of V) if (Math.abs(dist(v, w) - 2) < 1e-9) atomos.push(['C', ...[0, 1, 2].map(k => +((v[k] + (w[k] - v[k]) * p / L) * L / 2).toFixed(4))]);
  for (let i = 0; i < atomos.length; i++) for (let j = i + 1; j < atomos.length; j++) { const d = dist(atomos[i].slice(1), atomos[j].slice(1)); if (Math.abs(d - p) < .01 || Math.abs(d - h) < .01) enlaces.push([i, j]); }
  return { atomos, enlaces };
})();
/* Glucosa: β-D-glucopiranosa, la forma más abundante en disolución, en silla y con los cinco sustituyentes
   ecuatoriales. Es una geometría calculada (confórmero de menor energía con el campo de fuerzas MMFF94, RDKit), no
   medida: escalas-NOTAS.md dice cómo se rehace. El anillo está en el plano xy. */
const GLUCOSA = {
  atomos: [
    ['C', -1.443, 2.209, 0.297], ['C', -0.681, 0.991, -0.239], ['C', 0.785, 1.007, 0.214], ['C', 1.483, -0.278, -0.238], ['C', 0.698, -1.502, 0.222], ['C', -0.759, -1.381, -0.251],
    ['O', -1.359, -0.191, 0.239], ['O', -1.478, -2.491, 0.268], ['O', 1.321, -2.684, -0.300], ['O', 2.814, -0.304, 0.301], ['O', 1.480, 2.131, -0.328], ['O', -2.810, 2.134, -0.114],
    ['H', -1.434, 2.230, 1.392], ['H', -1.023, 3.146, -0.079], ['H', -0.753, 1.004, -1.335], ['H', 0.845, 1.085, 1.307], ['H', 1.605, -0.284, -1.328], ['H', 0.743, -1.584, 1.316], ['H', -0.826, -1.426, -1.345], ['H', -2.375, -2.402, -0.098], ['H', 0.717, -3.416, -0.058], ['H', 3.140, -1.211, 0.133], ['H', 2.426, 1.969, -0.132], ['H', -3.114, 1.247, 0.156]],
  enlaces: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [5, 7], [4, 8], [3, 9], [2, 10], [0, 11], [6, 1], [0, 12], [0, 13], [1, 14], [2, 15], [3, 16], [4, 17], [5, 18], [7, 19], [8, 20], [9, 21], [10, 22], [11, 23]],
};
/* Gran Barrera de Coral: la costa y los arrecifes de Natural Earth a 1:10 000 000, ya proyectados a la escala del
   icono (el cuadro son los 2 300 km del catálogo, con el norte arriba). Lo escribe escalas-barrera-gen.py. */
const BARRERA = {
  tierra: 'M0 30.3L0.2 29.8L1.3 30.6L0.3 31.6L0.4 31.2L0.1 31.3L0.2 31.7L0 31.9L0 47.1L0.8 47.7L0.8 48.1L1.8 48L2.1 47.7L3.9 48.8L5.7 49.4L6.3 50.2L7.8 51.4L11.7 52.2L12.4 52.9L12.8 54.3L13.7 54.5L14.7 55.2L16 55.6L16.4 56L18.2 55.7L20.2 54.6L20.6 52.5L22.2 49.9L22.7 47.8L22.5 47.2L22.7 45.8L23.7 43.1L22.9 40.1L23.3 38.3L22.6 37.2L22.9 35.7L23.6 34.2L23.1 32.9L23.8 32.1L24.1 31.3L24.7 32.5L24.5 31.7L25 31.5L24.1 31.2L24.9 30.9L24 30.9L23.5 30.5L23.8 30.3L23.3 30.3L23.6 30.7L23 30.7L23.6 29.2L24 29.2L23.8 29.1L24.1 28.1L24.5 27.9L24.5 28.6L25.1 28.3L24.7 27.6L25.5 24.8L25.5 23L26.4 22.7L26.9 21.8L27.4 21.7L27.7 21.9L27.2 22.9L27.7 22.5L28 23.2L28.3 23L28.5 23.4L29 25L28.8 25.4L29 27.2L29.6 27.6L30.1 27.5L30.8 27.8L30.1 28.7L30 29.5L30.9 29.8L31.1 30.5L31.7 30.9L31.4 32.2L32.3 31.9L32.1 33.1L32.6 35.3L32.3 36.4L33 37.6L33.5 39.5L34.3 40L35.3 39.3L35.5 38.7L36 39L36.8 38.3L37.3 38.8L37.3 39.3L37.5 39.2L37.7 40.2L38.8 40.5L39.4 41.4L40.3 41.5L40.5 42.1L40.9 42L40.4 43.1L40.5 43.5L40.9 43.5L40.4 44.4L41 45.9L41 46.7L41.5 47.4L41.2 49.3L42.7 51L42.9 51.9L43.2 51.4L43.8 51.3L43.4 52.2L44.7 55L44.1 57.9L44.9 58.6L45 59.3L45.6 59.3L45.3 61L46.2 62L47.5 62.4L48.2 63.1L48.7 62.5L49.2 63.6L50.6 63.6L50.6 63.1L51.2 64.2L51.2 65L51.7 65.6L52.2 65.6L52.1 64.9L52.4 65.1L52.9 65.9L53.5 65.9L54.4 66.3L54.4 66.9L55 67.4L55.3 67.4L55.2 66.8L55.7 66.7L56 67.5L56.1 67.3L56.3 67.8L56.7 67.6L57.4 69.1L56.8 68.6L56.4 68.6L56.2 69.2L57 70.2L56.9 70.8L57.1 70.5L57.9 70.8L57.8 71.2L58.4 71.3L58.7 71.8L58.6 72.4L59.2 73.4L59 73.8L59.4 73.8L59.6 74.2L59.8 73.9L59.6 75.1L60.3 77.5L60.7 77.8L60.6 78.6L61.3 78L62.3 79.3L61.8 77.6L62.3 76.9L63 78L64.8 79.2L64.5 78L64.9 77.9L65.1 78.3L65.1 78L65.5 78.5L65.1 79L65.3 79.3L65.5 78.8L65.8 79.6L65.6 80.7L65.3 80.8L65.8 82.3L65.5 82.6L65.9 83.5L65.6 83.6L66.5 83.9L67.2 85L68.8 86.1L68.8 86.4L69 86.2L69.4 86.5L69.2 85.9L69.6 86.3L69.8 86.1L71.3 88.9L72.8 90L72.9 91L73.4 91.7L73.1 91.8L74.6 92.4L74.7 93L74.4 93.3L74.8 93.1L74.8 93.4L74.4 94.3L75 95L75 95.7L75.2 95L75.4 95.6L75.8 95.6L75.1 97.4L75.4 97.8L75.3 100L0 100ZM10.9 4.1L8.4 2.9L8.4 2.6L9.1 2.9L7.3 1.5L6.8 0L52 0L52.5 0.4L52.7 2.1L51.3 2.4L48.4 2.4L48.3 3.4L48.9 3.7L49.5 5.8L50.9 6.6L52.1 8.1L52.8 8.1L53.4 8.7L54.1 8.7L54.5 11.1L55.5 11.7L56.2 13.6L57 13.8L58.8 13.2L59.6 13.4L59.7 14L59 15.1L59.2 15.6L60.2 16.2L62.9 16.4L63.1 16.6L61.6 17.2L62.2 18.2L64.7 19.2L65.7 19.2L65.9 19.6L67 19.4L65.8 19.9L64.8 19.6L64.6 20.1L65.9 20.5L66.2 20.9L64.9 21.5L63.9 21.6L62.9 20.9L62.2 20.8L63.2 20.4L62.6 20.2L62.5 20.5L61.7 19.8L60.5 19.9L59.9 19.5L56.9 19.2L57 18.9L56.6 18.6L56.4 19L55.3 19.1L54.1 18.4L53.2 18.9L52.6 18.6L52.7 18.3L52 18.6L50 15.9L49.4 15.7L49.2 15.3L48.9 15.5L48.4 14.6L48.1 14.6L48 13.9L48.4 13.4L48 13.8L46.7 13.3L46.4 12.7L46.7 12.3L45.5 11.1L44.9 9.8L44.3 9.4L44.2 8.8L42.8 8.5L42.7 8L42.4 8.3L41.1 8.2L39.8 7.5L38.4 7.4L38.2 6.4L38.1 6.9L37.3 6.4L37 6.8L36.6 6.1L36.6 6.9L36.1 6.2L36.6 7.5L35.9 7.3L35.6 6.6L35.7 7L35.2 6.9L35.5 7.4L35.2 7.5L33.4 6.9L32.4 5.8L32.9 6.2L33.9 8.4L33.2 8.2L33.7 8.6L33 8.7L31.7 8.5L31.1 8.1L32 8.8L32.3 9.7L29.2 10.2L27.9 9.9L26.9 10.3L26.5 10.2L26.3 9.5L25.3 9.7L26.2 9.6L26.7 10.5L28.1 10.2L30 10.9L31.3 12.3L31.1 13.5L29.7 13.9L27.6 15.1L25.6 14.3L22.8 14.7L21.5 14.3L20.6 14.8L19.2 13.9L16.7 11.3L14.9 9.9L15.2 8.7L15.6 8.4L15.2 8.6L14.8 9.4L12 10L11.4 9.8L11.2 9L11.5 8.9L11.2 8.8L11.2 9.4L9.7 10.5L9.4 9.7L9.8 9.5L9.7 8.7L10.1 8.5L10.5 7L9.8 6.7L9.4 5.9L8.4 5.3L10.8 5.4L11.2 5L10.3 5.3L9.3 5L7.9 3.9L9.6 3.5ZM9.8 6.9L10.4 7L10 8.3L9.6 8.6L9.7 9.5L8.5 10L7.2 11.2L4.7 11.1L3.6 11.4L4.2 9.7L5.7 7.1L7.1 6.3L8.7 6.1L9.1 6.1ZM91.7 2.6L91.8 3L91.5 3.4L91.6 3L90.5 3.7L89.3 3.3L88 1.9L88.3 1.6L88.2 0.9L87 0L89.4 0L90.1 0.5L90.3 0.3L91.6 2ZM99.3 6.2L98.8 6.7L98.2 6.2L96.8 5.9L95.3 4L94.2 3.1L94.2 2.6L94.6 2.5L97 4L97.6 5.4L98.6 6.2ZM76.7 91L75.2 94.9L74.7 93.7L75.3 92.6L75.1 92L76.1 91L75.7 90.2L76.4 89.6L76.3 90.5ZM100 12L99.3 11.6L99.3 11L99.6 11.4L99.2 10.7L97.6 10.9L97.6 10.5L98.1 10.3L98.7 9.4L99.5 9.5L99.6 10.7L100 10.6ZM66.7 16.5L65 16.4L65.4 16L65 15.1L66.7 15.4L67.3 16.5L66.9 16.8ZM1.5 39.5L1.5 40L0 40L0.1 37L0.4 37.9L0.8 37.9L0.9 37.4L1.3 37.7L0.6 38.4L0.8 38.8L0.3 39L0.4 39.5ZM14.9 49.9L14.8 50.3L13.8 50.3L14 50.5L13.6 51L13 51.3L12.4 51.1L12.3 51.5L12.3 50.8L12.9 50.1L14.2 49.7ZM77.3 14.3L76.9 14.5L77.1 14.8L76.4 14.8L76.1 14.4L76 14.8L75.6 14.4L75.9 14.3L74.8 13.7L74.7 13.4L74.5 13.9L74.4 13.5L74.7 13.3L76.3 13.6ZM68.5 18L69.1 18.1L68.7 19.2L67.4 18.7L67.6 18.2L67.2 18.2L66.5 16.8L68.1 18.4ZM80.6 26.2L79.7 26.4L79.3 26L78.8 26L78.9 25.7L78.4 25.8L78.6 25.6L78.1 25.4L78 24.8ZM95.7 8L95.3 9L95 9L94.3 7.5L94.8 7.2ZM9.7 10.8L9.7 11.1L8 10.9L8.6 10.1L9.1 9.9ZM97.1 10L96.4 9.3L97.1 8.7L97.6 9.4L97.4 10.1ZM64.7 15.2L64.4 15.9L63.7 15.4L63.5 14.8L63.9 14.3ZM67.6 84.4L67.7 84.8L67.4 84.9L66.4 83.5L66.8 83.3L67.3 83.7L67.5 83.5ZM65.5 0L64.7 0.3L63.3 0.1L63.1 0.4L63 0.1L61.3 0.3L61 0ZM45.5 58.6L45.5 59.1L45.1 59L44.5 58L45 58.1L45.1 57.7L45.4 57.9ZM98.2 12.2L98.3 13L97.5 12.1L98.2 11.4L98.5 11.9ZM32.3 11.6L32.4 12.1L30.2 10.6ZM31.2 10.6L31 10.3L32.1 10.4L32.3 10.9ZM2.5 47.1L2.5 47.6L1.8 47L2 46.3L2.5 46.6ZM68.3 12.3L67.9 12.1L68.3 11.4L67.7 11.1L68.4 10.6ZM83.1 25.1L83.1 25.5L81.8 25.3L82.5 25.2L82.2 24.9ZM91.1 4.4L91.2 4.8L90.3 4.7L90.7 4.1ZM26 21.6L26.1 21.8L25.7 22.1L25.3 21.7L25.7 21.2ZM76.2 21.5L76.5 21.7L76 21.8L74.9 21.4ZM94.7 9.6L94.6 10.2L94.5 9ZM8.8 3.2L8.9 3.5L8.6 3.7L8.1 3ZM14.2 52.8L14.3 53.1L13.6 53.3L13.9 52.6ZM26.1 19L26.3 19.3L25.8 19.5L25.7 19.1ZM99.4 13.1L99.5 13.4L98.7 13ZM58 68L57.4 67.9L57.7 67.2ZM25.6 18.8L25.4 19.3L25.2 18.9L25.4 18.6ZM67 20.8L67.1 21.4L66.6 21.3L66.5 21.1L67 21.2L66.6 20.8ZM28.3 15.3L28.1 15.5L27.5 15.4ZM68 21.2L67.8 21.5L67.3 21.3L67.2 21.5L67.3 21.1ZM32.6 10.4L32.5 10.6L32 10.3ZM0.5 46.8L0.7 46.9L0.5 47.3L0.3 47ZM64.5 77.6L64.3 77.9L64.2 77.3ZM32.6 8.8L32.7 9L32 8.7ZM77.9 24.6L77.6 24.2L78.3 24.5ZM92.5 4L92.1 4.2L92.3 3.4ZM57.5 67.2L57.2 67.1L57.6 66.7ZM97.6 10.8L97 10.2L97.5 10.3ZM1.1 46.6L1.3 46.8L0.8 47.1L0.8 46.7ZM89.8 5.8L89.9 6.1L89.5 6.1ZM0.3 46.2L0 46.6L0 46.1ZM25.6 14.7L26 14.9L25.4 14.8ZM99.6 6.6L99.7 6.8L99 6.6ZM47 60.4L46.7 60.5L46.7 60.1ZM32.5 9.1L32.6 9.4L32.2 9.1ZM48 62.2L47.8 62.5L47.6 62.2ZM26 21.2L26.3 21.3L26.1 21.5ZM1.6 46.3L1.3 46.4L1.5 45.9ZM67.6 11.3L67.4 11.4L67.5 10.9Z',
  arrecifes: 'M30.4 14.7L30.1 14.8L29.7 15.1L29.7 15.3M30.5 14.9L30.5 15L30.3 15.1L30.2 15.2L30.4 15.3L30.3 15.6M29.9 15.3L29.8 15.9M33.5 15.6L33.7 15.9L33.7 16.1L33.4 16.3M30.3 15.8L30.4 16L30.2 16.1L30 16.1L29.9 16M25.7 16.2L26.3 16.1M35 16.2L34.8 16.7M30.1 16.3L29.8 16.5L29.4 17.2M30.2 16.4L30.1 16.8M30 16.8L29.5 17.3M28.9 16.9L29 17.1L29.3 17M35.4 17.1L35.3 17.2L35.3 17.5L35 17.6L34.9 17.8M34.4 17.1L34.2 17.4M26.8 17.3L26.5 17.7M34.4 17.5L34.1 17.8M26.3 17.7L25.9 18.1L25.8 18.1L25.7 18M34.8 18L34.5 18.3L34.1 19.1M32.6 18.2L33.5 17.9L33.7 17.7L33.8 17.6L33.6 17.2L33.3 17M31.7 18.3L31.5 18.4L31.3 18.3M25.9 18.4L25.7 18.5L25.5 18.4M32.9 18.5L32.6 19M36.8 18.5L36.8 18.7L36.5 19.2L36.4 20.3M32.1 18.5L31.9 18.5L31.8 18.5L31.7 18.8M32.9 18.5L33.3 18.3L33.4 18.1L33.9 18L34 18L33.9 18.2L33.7 18.2L33 18.8M32.4 18.9L32.5 18.5L32.2 18.6L31.9 18.9M34.2 19.3L33.9 20.6L34 20.7M25.5 19.5L25.7 19.7L26 19.7M25.4 19.8L26.1 19.9L26.2 19.7M25.4 20.4L25.9 20.3M25.4 20.8L25.9 20.6M33.9 21L34 21.3L33.9 21.7M25.3 21.2L26 20.9M33.9 21.5L34.1 21.8L34.1 21.9L33.8 21.9M34.2 21.9L34.5 22.9L34.5 23.2L34.7 23.4L34.8 23.9L34.5 24.3L34.6 24.7M34.3 24.8L34.2 25.2L34.3 25.3M30.8 25L31.3 25.3L31.4 25.7M34.5 25.1L34.6 25.6L34.2 25.6L34 25.7M34.7 25.7L34.5 26.1L34.7 26.5L34.6 26.7L34.7 27L34.5 27.2M33.9 26.6L33.6 27.1L33.5 27.2L33.6 27.5L33.8 27.6M30.9 26.9L31.2 27.3L31.6 27.3L31.9 27M31.1 28.4L31.2 28.1M34.1 28.5L34.2 28.3L34.1 28.1M31.3 28.9L31 28.5M33.8 29L33.5 29L33.3 28.8L33.4 28.6L33.4 28.2L33.4 28.1L33.5 28L33.7 28L33.9 28.1M31.6 29.8L31.4 29.7L31.1 29.3M31.6 30.1L31.5 30L31.4 30.1L31.7 30.4L32.1 30.7L32.5 30.4M33.2 32.1L33 31.7M32.9 32.4L32.9 32.2L32.4 31.9L32.7 31.7L32.6 31.5L32.4 31.4M34 33.2L33.8 32.6L33.7 32.2L33.6 32L33.6 31L33.2 30.3L33.2 29.9L33.2 29.7L33.7 29.4L34 29.2L34.1 29L34 28.9M32.9 33.5L32.8 33.4L32.8 33.3L33.1 33.1L33.2 33.1L33.3 33.1L33.2 33.3M33.2 33.7L33.4 33.6M34.5 34.9L34.2 34.1L34.4 33.9L34.3 33.3L34.1 33M33.7 35.4L33.2 35.3L33.5 34.2M35.6 36.4L35.1 35.9L34.8 35.2L34.6 35.1M33.5 36.5L33.4 36.7L33.5 36.7L33.9 36.5M36.3 37.2L35.8 36.7M34.9 37.3L35.2 37.2L35.3 37.2M34.8 37.5L34.7 37.8L34.8 37.9L35.7 37.3L35.7 37.2L35.6 37.1M38.7 38.3L38.4 38L38.1 37.5L36.5 37.2M37.8 38.7L37.9 38.9L38.2 38.9L38.4 38.8L38.5 38.5M40.1 39L39.7 38.7L39.4 38.7M41 39.5L41.1 39.4L41 39.3L40.6 39.2L40.3 39M41.9 40L41.4 39.6M42.6 42L42.6 41.1L42.2 40.4M42.8 43L42.8 42.9L42.7 42.6L42.7 42.2M42.9 45.4L43 45L42.9 44.8L42.7 43.1M41.4 45.7L42 46L42.1 45.8L42 45.6M42.9 46.2L43 46.1L43 45.6M43.1 47.8L43.3 47.8L43.4 47.6L43.1 46.8L43.2 46.4M43.3 49L43.4 49.1L43.5 49L43.6 48.7M42.7 49.1L42.9 49.3L43.1 49.4L43.2 49.4L43.2 49.3L43.1 49.1M43.9 50.5L44.4 50.7L44.6 50.5L44.5 50.2M45.1 52.2L45.3 52L45.3 51.8M45.9 55.5L46.3 55.1L46.4 54.8L46.3 54.5M46.8 56.3L46.9 56.2L47 56L47.3 56.1L47.5 56.1L47.5 55.9M47.1 58.5L47.3 58.7L47.4 58.8L47.5 58.7M47.7 58.5L47.9 58.6L48 58.5L48.2 58.1M49 58.9L48.8 58.7L48.6 58.7M50.3 59.7L50.5 59.8L50.6 59.7L50.7 59.5M52 60.2L51.9 59.7L51.8 59.7M52.9 61.1L53 61.1L53.1 60.9L52.8 60.7M55.4 62L55.3 61.9L55.1 61.9M53.8 62.5L53.9 62.6L54.2 62.6L54.5 62.5L54.6 62.2L54.9 62.3L55.1 62.2M55.8 62.6L56.1 62.4M53.8 63.5L53.7 63.5L53.4 63.2M57.9 63.6L58 63.5L58.3 63.5M57.2 63.7L57 63.8L57 63.6L57 63.3L57.1 63.3L57.2 63.3M56.2 63.8L56.4 63.7L56.3 63.1M59.8 65.2L59.3 65.2L59.4 65M60.3 65.2L60 65.5L59.9 65.5L59.8 65.3M60.4 65.4L60.8 65.4L61.1 65.2L60.9 64.7L60.7 64.6L60.6 64.3L60.5 64.3M58.3 65.5L58.8 65.5L58.8 65.4L58.6 65.1L58.7 64.7M62.6 67.4L62.4 67.1M65.9 67.9L65.1 67.4M63 68.1L63.1 67.8L63.3 67.7M63.3 68.4L63.5 68.3L63.5 68.1M62.9 69.3L63.2 69.1L63.2 69M65 69.6L65.1 69.2M64.5 70.4L64 70.5M71.7 71.1L71.5 70.8L71.2 70.6M72.7 71.6L72.4 71.5L72.1 71.3M64.4 72.1L64.2 72L64.2 71.6L63.8 71.4L63.8 71.3L64 71.3M73.5 72.5L74.1 72.2L74 71.9L73.8 71.9L73.8 71.7M73.9 72.7L74.3 72.2M72.1 73L72.2 72.9L72.5 72.8L72.8 72.6M70.9 73.5L71.9 73.1M74.1 73.5L74.1 73.5L74.2 73.2L74.3 73L74.3 72.9L74.2 73M68.7 73.9L68.8 73.4L69.5 73.1L70 72.5L70.2 72.5L70.2 73L70.6 73.3M71.1 75.5L70.9 75.3L70.9 75.2M72.2 76.5L72 76.5L71.7 76.2L71.7 76M74.6 76.9L74.7 76.7L74.6 76.3L74.4 76L74.4 75.8L74.2 75.5L74.2 75.1L74 74.8L74 74.5L74 74.1M72.9 77.6L73.4 77.7M73.8 78.4L74.5 77.8L74.5 77.4M69.9 82.7L69.7 82.7L69.6 82.6L70.2 82.6M70.2 83.5L70.8 83.3L70.9 83.3',
};

/* Sistema solar: los elementos orbitales medios de los planetas (JPL, «Approximate Positions of the Planets», tabla 1,
   válida de 1800 a 2050): semieje mayor en UA, excentricidad, longitud media y longitud del perihelio en grados en la
   época J2000, y lo que avanza la longitud media por siglo. El icono dibuja cada órbita como la elipse que es, con el
   Sol en su foco, y pone cada planeta donde estaba en `fecha`. La Tierra es el baricentro Tierra-Luna de la tabla. */
const PLANETAS = {
  fecha: '2026-12-14',
  el: [
    [0.38709927, 0.20563593, 252.2503235, 77.45779628, 149472.67411175],
    [0.72333566, 0.00677672, 181.9790995, 131.60246718, 58517.81538729],
    [1.00000261, 0.01671123, 100.46457166, 102.93768193, 35999.37244981],
    [1.52371034, 0.0933941, -4.55343205, -23.94362959, 19140.30268499],
    [5.202887, 0.04838624, 34.39644051, 14.72847983, 3034.74612775],
    [9.53667594, 0.05386179, 49.95424423, 92.59887831, 1222.49362201],
    [19.18916464, 0.04725744, 313.23810451, 170.9542763, 428.48202785],
    [30.06992276, 0.00859048, -55.12002969, 44.96476227, 218.45945325],
  ],
};

/* Heliosfera: dónde estaba cada Voyager al cruzar el choque de terminación y la heliopausa, y dónde estaba el
   14-12-2026. Son posiciones respecto al Sol en UA, en coordenadas eclípticas (x, y, z), de JPL Horizons (sondas −31
   y −32) para las fechas de los cruces: Voyager 1, 16-12-2004 y 25-8-2012; Voyager 2, 30-8-2007 y 5-11-2018. `nariz`
   es la dirección de la que llega el gas interestelar, longitud y latitud eclípticas en grados (IBEX: Bzowski et
   al., 2015). El icono pone cada punto a su distancia del Sol y a su ángulo con esa dirección. */
const HELIO = {
  nariz: [255.8, 5.16],
  sondas: [
    { choque: [-22.6033, -73.9121, 53.5388], pausa: [-26.0024, -96.2226, 69.6581], hoy: [-32.2515, -137.4063, 99.4154] },
    { choque: [22.7822, -67.5097, -43.8446], pausa: [32.8441, -89.8601, -70.7924], hoy: [40.0699, -105.8635, -90.187] },
  ],
};

/* Burbuja Local: distancia del Sol a la cáscara de polvo en el plano de la Galaxia, en pársecs, cada 2° de longitud
   galáctica desde 0° (escalas-burbuja-gen.js; modelo de O'Neill et al., 2024, CC0). `pico` es donde el polvo es más
   denso; `dentro` y `fuera`, los dos bordes de la cáscara. */
const BURBUJA = {
  pico: [157,154,152,142,133,125,120,116,111,106,102,101,101,100,100,100,100,98,97,94,92,89,99,102,122,160,184,198,204,206,213,216,214,211,210,209,208,207,205,204,196,191,186,183,180,176,176,181,188,188,183,182,177,177,179,178,177,175,174,172,168,169,167,159,146,142,140,143,152,161,166,176,174,176,162,136,134,133,134,136,137,139,149,177,194,198,198,205,198,189,167,166,164,163,162,160,159,159,160,161,165,170,173,175,177,180,183,186,188,190,191,191,188,183,180,178,176,175,177,180,183,185,185,186,189,188,191,190,190,188,188,187,187,181,145,135,135,135,134,134,134,134,134,135,136,151,173,185,191,191,191,175,154,134,132,130,130,130,131,131,132,134,136,137,138,142,162,175,176,173,171,168,169,167,164,164,162,161,161,160],
  dentro: [140,132,130,126,115,110,104,101,97,92,90,90,89,87,87,85,84,83,82,80,79,78,86,92,108,141,166,174,177,181,191,198,196,194,193,192,190,185,180,172,165,159,155,154,152,153,153,163,176,176,170,167,161,160,160,162,158,153,155,156,156,161,157,150,139,134,131,135,137,139,144,155,151,155,144,125,122,123,124,125,125,127,138,160,178,185,183,190,186,179,153,153,151,150,146,141,137,134,133,135,140,145,151,159,160,161,167,169,170,171,175,178,169,165,164,162,161,160,160,161,162,161,164,166,168,168,168,168,168,169,170,173,172,160,131,122,123,122,120,120,122,121,121,122,126,142,162,173,177,176,176,165,147,126,121,118,117,117,118,119,117,119,121,123,125,135,142,161,159,154,160,161,161,159,156,157,154,150,146,147],
  fuera: [172,171,164,157,155,145,137,133,127,120,114,113,113,114,113,115,117,116,114,109,104,101,110,112,133,176,201,217,224,224,230,230,230,227,225,224,225,227,228,228,227,224,215,210,206,203,202,199,199,200,195,194,192,192,193,192,191,190,189,185,178,179,175,167,154,150,149,152,168,182,187,191,194,187,175,152,145,143,143,145,150,154,159,189,208,209,210,219,208,198,184,177,176,174,176,178,180,180,183,188,189,191,192,190,191,198,200,203,205,207,205,202,203,201,198,192,190,191,198,202,205,208,210,210,209,210,212,212,211,207,204,201,200,198,164,151,146,147,149,148,145,147,147,148,146,158,184,199,202,203,202,183,162,144,142,142,142,143,142,142,145,148,149,150,152,149,175,187,186,183,179,174,175,174,171,172,169,170,175,173],
};

/* Brazo de Orión (brazo Local): las regiones de formación de estrellas masivas del brazo cuya distancia se ha medido
   por paralaje trigonométrica con interferometría de radio (Reid et al., 2019, tabla 1; las 21 que están a menos de
   2,2 kpc): longitud y latitud galácticas en grados y paralaje en milisegundos de arco. `ajuste` es la espiral que
   esos autores ajustan al brazo (tabla 2): distancia del Sol al centro de la Galaxia, radio y azimut del punto de
   referencia, ángulo de enrollamiento y anchura, en kpc y grados. */
const BRAZO = {
  ajuste: { R0: 8.15, Rk: 8.26, bk: 9, psi: 11.4, ancho: 0.31 },
  fuentes: [[74.03, -1.71, .629], [76.38, -.61, .77], [78.12, 3.63, .645], [79.73, .99, .737], [79.87, 1.17, .62], [80.79, -1.92, .62], [80.86, .38, .687], [81.75, .59, .666], [81.87, .78, .772], [90.21, 2.32, 1.483], [92.67, 3.07, .613], [105.41, 9.87, 1.129], [107.29, 5.63, 1.288], [108.18, 5.51, 1.092], [109.87, 2.11, 1.228], [121.29, .65, 1.077], [176.51, .2, 1.038], [209, -19.38, 2.421], [213.7, -12.59, 1.148], [232.62, .99, .596], [239.35, -5.06, .855]],
};

/* Vacío de Bootes: las galaxias de SDSS (DR17) de una rebanada de ±1 000 km/s en torno al centro del vacío, en un
   círculo de 16° de radio, que es lo que el catálogo cubre entero. Cada galaxia son cuatro caracteres (x e y en base 36,
   en medias unidades del icono desde −66). Las escribe escalas-bootes-gen.js: 757 galaxias en 688 posiciones. */
const BOOTES = {
  campo: 61.5,
  gal: '3i0a3x0a3y0b430b3t0c3q0d3r0d400d410d3u0e3v0e3z0e400e3v0f400f410f3o0g420g470g3z0h410h430h470h480h400i410i3r0j3z0j400j410j4a0j410k4d0k410l420l3q0m3x0m410m420m440m440n480n4d0n4f0n4l0n430o490o490p530q4b0r4v0r3v0t410t450t5a0t3e0v3f0v3g0v400v5f0v3a0x4h0x400y361038103x105h105q10401144115o115o125s122w1344134t134r144y141u152x154s154w154y1554155e151w162x16511654165d165e162u1759175a175s172b184u185t182i192p192i1a2m1a2r1a5v1a1a1b3r1b401c1j1d211d5y1d4e1e2c1f5p1g1a1h3r1h491h1p1i261i2x1i5q1i621i1e1j271j1h1k261k291k3x1k3y1k1l1l201l241l131m201m231m241m5z1m1x1o241p321p1m1q251q1u1r1z1r531r211s251s2k1s3z1t1n1u1x1u1y1u5p1v5v1v221w3w1w1s1x1u1x2d1x3y1x1q1y5q1y1q1z1r1z2d1z3f1z5r1z0w201r202r203j203k201c211d211h211i211t212u210y221s223b220x231r231s232g232u230m240x240z243a245o240x251a251g251n253a250t260y2616260n270s270u270v270w2716272w275l275s270s2814285n2866280n290y291229132914291a292r290m2a0o2a0p2a0v2a112a142a622a0l2b0o2b0u2b142b1o2b612b0m2c0r2c0s2c0v2c2s2c5j2c0j2d0t2d0y2d132d1p2d2b2d5y2d0w2e0x2e0z2e132e2d2e2f2e2r2e4o2e1k2f2b2f322f0j2g102g122g142h2c2i0u2j1l2j2e2j2g2j152k2c2k2d2k1x2l542m1i2n1w2n2o2n172o2c2p4z2p2s2s512s272u2z2u182v192v1b2v392v412v3b2w6y2w0c2x0d2x6x2x1l2y552y6y2y1g2z1h2z5i2z5k2z6y2z0d303g300p312f312i310f322g323v32443258326v321e3355330g343q343u343v3455346u34433550356y350t364r3650363e3744374o37503771370q383g383j384i385f3871380d390l390m391r392z394r395e3971393m3a5g3a2n3b3a3b713b0m3c0n3c1u3c4w3c713c1v3d3a3d3h3e6h3e0e3f0l3f6u3f0a3g4n3g5i3g5m3g643g0n3h3e3h5k3h643h5k3i703i5n3j643j6a3j2n3k5l3k5p3k0j3l0o3l6v3l0f3m0o3m2q3m573m0m3o6e3o0p3p0i3q0l3q713q0n3r3z3s6i3s6m3s0i3t663t0i3u0s3u6b3u6e3u6h3u673v5l3w6i3w6i3x0t3y223y5a3y5y3y0h3z1a3z6r3z0h400k406g416x4163421l430k441i440g451o455u456l4535476r476k48344a6s4a1p4b384b1r4c6l4c374d6n4d6u4d1t4e1s4f1t4h324h1t4i1w4i1t4j6s4j1t4k2g4k2r4k6p4l6v4l6x4l2s4m564m6r4m6t4m6n4n6s4o0l4p6j4p6s4p2x4q594q5z4q414r6u4s3m4t1n4u624u6v4u6c4w2s4x614x694x2z4y5v4y5y4y604y1p4z2z4z2n502x5065505y511r522y5230525x5265533r551o561y562z565u560p575x576q571r5930593n593f5a2z5b305b5o5b5q5b5u5b5v5b635b5u5c305d5w5d5x5d6i5d2y5e5u5e325f5m5f5x5f2z5h5m5h645h1t5i5j5i5t5i5g5j2r5k2s5k2z5k315l305m315m5d5m2y5n305n4r5n5u5n6a5n0w5o285o2z5o325o345o445o695o1a5p2y5p455p4e5p2y5q2z5q305q425q4l5q6d5q1m5r4r5r4s5r315s4s5s5h5s685s2k5t305t315t325t4t5t525t5q5t1k5u2n5u2q5u2z5u345u3y5u4o5u4q5u5w5u1i5v1j5v1q5v655v1t5w2j5w325w355w365w3e5w5g5w655w695w315x385x635y1k5z4a5z4s5z4x5z2u603x604r605x60646065604h6253625x623e635y63636337645w645u655x655z653k665l661k681l681w68366837685x681o691p6931695w691h6a4w6a546a5n6a5q6a2r6b2z6b5m6b5p6b2w6c376c5p6c276e556e376f386f1q6g5n6g256h5l6h5m6h386i566i5k6i5l6i316k326l2u6m2x6m3a6m3b6m256n3c6n3s6n4d6n356o3s6p2z6q3e6q3h6s3i6s316t336t3j6t356u3g6v476v406w426w436w496w4l6w3l6x3v6x486x4l6x3f6y3g6y3l6y3m6y3s6y3m6z3n6z3j7041703o73',
};

/* Laniakea: líneas de corriente del campo de velocidades de Cosmicflows-4 sembradas en la cuenca de atracción a la que
   pertenecemos, proyectadas sobre el plano supergaláctico. Cada línea es una cadena de pares de caracteres (x e y en
   base 36, en medias unidades del icono desde −60), del punto sembrado al atractor. `mw` es nuestro sitio. Lo escribe
   escalas-laniakea-gen.js: 89 líneas. */
const LANIAKEA = {
  mw: [74, 19.6],
  atractor: [35.9, 10.2],
  lineas: '3651394x3d4g3h473t3v463l4k3f4q3e4w3f513i563n5a3v573x 36513k4o40454n3q4y3l533k563l583o5b3w583y 36693f5t3z584a4o4i4e4t445a3s5b3s5b3w573z 367h3e6x3w643x5y3w5k3x5b3y53434t4d4g4p45583u5b3u5b3w583z 4e3t4n3p4x3n533p573s5a3w573y 4e3t4r3n523m573p5a3t5a3w583y5b3x 4e3t4t3j573c593d593o5b3w5e3v 4e3t4t3l553h583k5b3w5c3w5c3x5e3v5b3x 4e514i4l4p46543p563t5a3w5e3v583y 4e514m4n4t4d5d3t5b3x5e3v 4e514r4h504759405a3y573z 4e514r4j5b415c3z5b3y583z5b3x 4e514s4i5c3x583z 4e515d3q5b3t5b3w5e3v 4e694f5s4j5d4s4x5e415e3z5c3y593y5f3v 4e694g5y4m5k584l5f475f435f415b3y583z 4e694j5f4q4w4v4j593x5e3v 4e694k5y4n5h4r574w4x5e425f3z5b3x5e3v 4e694n5p5a4h5e455e425c40593y5f3v 4e694u5o4y5g564o5g3y5f3w5c3w5f3v 4e7h4j764l6x4i694k5x4q5k594m5g475f415b3x583z 4e7h4u6u506g535j5i485i425b3x5e3v 4e8p507w557l597b5a71586j596b5o5a5r4s5p4e5m475d3z5c3x5f3v 4e9x4t9j56955h8q5p8d5t845v7w5u7c5u75676l6c676b5s65565s4g5m485d3z5c3x5f3v 5m3t543o563t583v5a3w5e3v 5m3t5e3x5b3x5f3v5c3w 5m3t5g3v5c3x5f3v 5m3t5k3n5h3m5e3n5b3q5b3w5e3v5b3x5d3u 5m515c42573u5c3w5f3v 5m515e4g5b3u583l533e503d503g573t5a3w5c3w5f3v 5m515k4l5g485b3y5940 5m515m455j405c3y5c3x5f3v 5m515n4t5k3u5j3r5g3q5d3s5c3w5e3v5b3x5c3v 5m515o4m5m4a5j455c3y5d3w573z 5m515o4o5o4c5l455c3x5f3w 5m695d62575u525i5055514l563w563s553p563t5a3w5c3w5f3u 5m695j5a5m495k435c3x5e3w 5m695m5y5s515r4k5q4d5m475c3y5d3w573z 5m695o5p5l4o5f465b3y5940 5m695r605u5t5v5f5p4n5m425l3z5i3w5g3w5c3x5e3v 5m695r615u5r5w5h5v545t4r5p4f5k475d3z5c3w5f3u 5m695s5y5w5p5x5e5x535v4p5q4e5m475d3z5c3x5f3v 5m7h5m775n715z6j6568675z675n63555t4h5o4a5c3y5e3w583z 5m7h5o745l6c5u5d5u4u5t4k5q4d5m475c3y5e3w593z 5m7h5t775y70606s616k606b5r5j5r4n5p4d5m455c3x5f3w 5m7h6d6u6h6n6h6a6f60695g5v4m5o4b5e415c3u5b3x583y 5m8p5t8e5x835z7t5x7e5y776b6l6e6d6e646d5u685e5v4l5o4a5e405d3y5e3w593z 5m8p6089697x6e7n6f7e6d76646i665p62535x4q5s4f5n485f425c3y5e3w 5m9x619f6m8o6v8a6x826w7x6n7e6n766o6r6i5z685a5w4m5p4b5d3z5c3x5f3v 6u3t5j405d3z5c3y5f3w5b3x 6u3t5k425e415d3z5d3w5a3x573z 6u3t663m5f3h513d4z3e503h563r5c3w5e3v 6u3t6e3q553l533m563t5b3w5e3v 6u515h445d3z5e3w583z 6u515m3q573g523e503f513j573t5c3w5f3v 6u516a4q5f415c3x5f3w 6u516b4p5r455e3z5c3x5f3v 6u516f4n5v47573t583v5b3w5e3v 6u516k4x694p5q495f415c3y5f3w 6u696m616g5u614v5s4e5n485e405c3y5e3w583z 6u696n5w63545p475l435d3z5c3y5d3w573z 6u696n5y5u4i5o4a5e405c3y5f3w5b3x 6u696n5z68555s4e5m475e415d3z5d3w5a3w573y 6u696n656f5v5q4h5c3z5d3w573z 6u7h6m726k676d5m65545u4j5n495d405c3x5f3w 6u7h6r756d6f695n63525s4e5m475d3z5c3x5f3v 6u7h6r786q6v6o6n6k676e5r66585v4k5n4a5d405c3x5f3w 6u7h6x796z716x6q6t6f6n65645c5z515t4h5p495m455d3z5c3y5d3w573z 6u8p728d73876r7i6q7b6q6y6j67695e5w4n5p4c5d3z5c3x5f3v 6u8p7783797w787p747i6o6u6l6n6h5y6b5h5u4i5m485d3z5d3w5f3u 823t5h3g4z3b4z3g563s5a3w5e3v 823t7f3n6v3j6e3i5i3i523f503g513i563s5c3w5f3v 823t7m3o6z3j6g3h5g3g513d4z3d503h553r5b3w5e3v 823t7p3s793t5m435g425e415d3x5e3u5b3w 823t7p3w5o435f425d405c3x5f3v 8251724s6n4m5q455g415c3y5e3w583z 82517a4z6y4x6n4t674l5g425c3x5f3v 82517n4z734u6b4k5z4e5g425d3z5d3w5a3v5e3u5b3w 82517y4w7t4r7i4l754i5v495g425d405d3x5a3w573y 8251864m874c854881437p3x7a3r6r3m683j5g3h513d4z3e4z3g563s5c3w5f3v 82697a6471616u5x6m5o5s4e5e405c3y5e3w593z 82697h5s6c4y644q5r475c3y5c3w5f3v 82697p697e6773636w5y6l5m5s4e5e405c3y5f3w 82697q6a7g6976666x616m5o5r4d5e415d3z5d3w573z 827h7g76726w6w6q6q6g6b5f5u4j5m485e405d3y5e3w583z 827h7n776y6m6s6g65525r4d5d3z5c3x5f3w 828p818d7w837s7z797l717d6w756j62695d5s4h5n495d3z5c3x5f3v 9a698j6f836g7j6e72686u626o5u5u4i5o4a5d3y5e3w593z 9a7h8o7c8b777b6q6y6i6s6a5v4j5n495d3z5c3x5f3v',
};

/* Gran Muralla de Hércules-Corona Boreal: los estallidos de rayos gamma de la tabla de Swift (NASA, consultada el
   14-12-2026) con desplazamiento al rojo medido entre 1,6 y 2,1, el tramo en el que Horváth et al. (2014) vieron la
   agrupación: ascensión recta y declinación en grados, y desplazamiento al rojo. Son 50. */
const ESTALLIDOS = [[184.78, 56.74, 1.833], [296.85, -46.08, 1.664], [304.44, 5.28, 1.736], [319.72, 33.85, 1.937], [222.39, -30.53, 2.077], [5.21, 7.84, 1.954], [44.73, -27.85, 1.722], [244.83, -5.29, 1.942], [29.88, 23.85, 1.86], [82.9, -23.69, 1.998], [39.25, 15.2, 1.87], [191.7, 18.31, 2.01], [61.73, -71.94, 1.968], [142.77, 43.13, 2.0127], [150.69, 3.48, 1.717], [109.09, -23.59, 1.96], [319.66, -34.91, 1.968], [311.5, -62.71, 2.06], [126.67, 63.83, 1.758], [10.07, -63.18, 2.087], [102.94, 23.02, 1.6], [70.97, -63, 1.686], [259.79, 16.72, 2.006], [224.42, 28.21, 2.092], [63.6, -58.83, 1.773], [273.9, 69.26, 1.798], [120.03, -9.08, 1.728], [89.44, 80.96, 1.858], [132.78, 52.21, 1.613], [112.05, 75.11, 1.77], [164.63, 67.53, 1.98], [28.68, 55.63, 1.727], [299.2, -26.43, 1.755], [175.73, 50.98, 1.71], [269.31, 33.41, 1.608], [32.06, 33.43, 1.7493], [233.03, 63.52, 2.1], [279.96, -57.43, 1.9685], [95.07, -55.2, 1.692], [228.05, -80.52, 2], [262.13, 4.02, 1.6398], [258.98, 55.39, 1.95], [207.51, 7.5, 2.0858], [1.99, -29.76, 2.04], [358.26, 46.53, 2.088], [31.83, .34, 1.8836], [147.01, 31.92, 2.03], [241.99, 11.25, 1.8], [219.27, 27.79, 1.71], [306.48, -42.6, 1.949]];

/* s = tamaño en metros. k: 'd' = distancia, 'w' = longitud de onda; sin k = objeto. i = icono: [nombre, opciones]. */
const GRUPO = {
  mw: [37.3, 50],
  m31: [62.7, 50],
  m33: [64.5, 51.7],
  enanas: '28.3,76.3 32.5,35.8 32.6,48.9 33.6,37.7 33.6,37.2 33.6,49.8 33.7,45.8 33.7,24.4 33.9,42.5 33.9,46.4 34.1,48.2 34.2,49 34.8,43.6 35,79 35.4,51.1 35.8,44.6 35.8,50.6 35.8,47.8 36.2,46.5 36.2,45.5 36.3,48.6 36.4,49.5 36.5,51.7 36.6,50.3 36.6,50.7 36.6,56 36.6,51.4 36.7,51.6 36.7,50.1 36.7,49.1 36.7,47.7 36.8,47.3 36.9,50.3 36.9,50.1 36.9,48.7 36.9,48.8 37,51.5 37,50.5 37,51.6 37.1,51.6 37.1,51.2 37.1,53.9 37.1,52.4 37.2,49.2 37.2,50.5 37.2,50.5 37.3,51.6 37.6,48.6 37.7,49.4 37.8,63.8 37.9,46.7 37.9,49.7 37.9,48.8 38.1,60 38.2,52.1 38.2,52.7 38.3,48.3 38.3,49.8 38.5,50 38.6,48.7 39.3,52.8 39.4,51.8 39.8,50.9 41.8,53.8 42.1,54.6 44.6,76.5 46.8,85.8 47.4,11.5 52.3,67.9 54,51.7 54.6,76 55.4,47.8 55.8,62.1 55.9,54.9 57,47.3 57.9,48.1 58.1,43.7 58.4,47.8 58.7,57 58.8,51.2 59.9,55.3 60,56.4 60.2,52.6 60.2,49 60.6,52.3 60.7,55.6 60.8,52 61.1,52.7 61.1,47.6 61.2,43.7 61.2,53.5 61.4,48.9 61.6,49.8 61.7,52.7 61.7,48.3 61.9,46.6 62,54.1 62,64.7 62.1,49 62.2,51.1 62.4,46.2 62.6,50.2 62.6,51.1 62.8,48 62.8,59 63.1,46.1 63.1,48.2 63.6,53.5 63.8,53 64.3,48.5 64.6,49.9 65,61 66.4,54.5 67.4,51.3 75.4,49.8',
};

const OBJECTS = [
  { id: 'planck', s: 1.616e-35, c: 'fis', i: ['planck'] },
  { id: 'cuerda', s: 1e-34, c: 'fis', i: ['string', {}] },
  { id: 'electron', s: 5.6e-19, c: 'fis', i: ['particle', { col: '#c4b5fd', label: 'e⁻' }] },
  { id: 'quark', s: 1e-18, c: 'fis', i: ['particle', { col: '#fdba74', label: 'u' }] },
  { id: 'proton', s: 1.7e-15, c: 'fis', i: ['proton'] },
  { id: 'carbono-n', s: 5.5e-15, c: 'fis', i: ['nucleus', { n: 12, z: 6, seed: 2 }] },
  { id: 'uranio-n', s: 1.5e-14, c: 'fis', i: ['nucleus', { n: 238, z: 92, seed: 9 }] },
  { id: 'gamma', s: 1e-12, c: 'fis', k: 'w', i: ['wave', { col: '#c084fc' }] },
  { id: 'rayosx', s: 1e-10, c: 'fis', k: 'w', i: ['wave', { col: '#a5b4fc' }] },
  { id: 'hidrogeno', s: 1.06e-10, c: 'qui', i: ['cloud', { col: '#5ee0ff' }] },
  { id: 'agua', s: 2.75e-10, c: 'qui', i: ['balls', { ...AGUA, lado: 2.75, giro: [0, 0], bola: .8 }] },
  { id: 'cesio', s: 5.3e-10, c: 'qui', i: ['atom', { col: '#fbbf24', shells: [2, 8, 18, 18, 8, 1], nucR: 4 }] },
  { id: 'fulereno', s: 7.1e-10, c: 'qui', i: ['balls', { ...FULERENO, lado: 7.1, giro: [14, 9], bola: .42 }] },
  { id: 'glucosa', s: 9e-10, c: 'qui', i: ['balls', { ...GLUCOSA, lado: 9, giro: [-22, 8], bola: .8 }] },
  { id: 'adn', s: 2e-9, c: 'bio', i: ['dna'] },
  { id: 'hemoglobina', s: 6e-9, c: 'bio', i: ['hemo'] },
  { id: 'anticuerpo', s: 1.2e-8, c: 'bio', i: ['antibody'] },
  { id: 'transistor', s: 2e-8, c: 'hum', i: ['transistor'] },
  { id: 'ribosoma', s: 2.5e-8, c: 'bio', i: ['ribosome'] },
  { id: 'rinovirus', s: 3e-8, c: 'bio', i: ['cage', { c1: '#86efac', c2: '#14532d', col: '#dcfce7', n: 42 }] },
  { id: 'coronavirus', s: 1e-7, c: 'bio', i: ['corona'] },
  { id: 'fago', s: 2e-7, c: 'bio', i: ['phage'] },
  { id: 'uv', s: 3e-7, c: 'fis', k: 'w', i: ['wave', { col: '#8b5cf6' }] },
  { id: 'visible', s: 5.5e-7, c: 'fis', k: 'w', i: ['wave', { col: '#4ade80' }] },
  { id: 'mitocondria', s: 1.7e-6, c: 'bio', i: ['mito'] },
  { id: 'ecoli', s: 2e-6, c: 'bio', i: ['bacterium'] },
  { id: 'globulo', s: 7.5e-6, c: 'bio', i: ['redcell'] },
  { id: 'polen', s: 3e-5, c: 'bio', i: ['pollen'] },
  { id: 'pixel', s: 6e-5, c: 'hum', i: ['pixel'] },
  { id: 'cabello', s: 7e-5, c: 'hum', i: ['hair'] },
  { id: 'ovulo', s: 1.2e-4, c: 'bio', i: ['ovum'] },
  { id: 'acaro', s: 3e-4, c: 'bio', i: ['mite'] },
  { id: 'tardigrado', s: 4e-4, c: 'bio', i: ['tardigrade'] },
  { id: 'arena', s: 5e-4, c: 'geo', i: ['sand'] },
  { id: 'hormiga', s: 3e-3, c: 'bio', i: ['ant'] },
  { id: 'arroz', s: 7e-3, c: 'hum', i: ['rice'] },
  { id: 'moneda', s: 2.325e-2, c: 'hum', i: ['coin'] },
  { id: 'tenis', s: 6.7e-2, c: 'hum', i: ['tennis'] },
  { id: 'microondas', s: 0.122, c: 'fis', k: 'w', i: ['wave', { col: '#fb7185' }] },
  { id: 'movil', s: 0.15, c: 'hum', i: ['phone'] },
  { id: 'balon', s: 0.22, c: 'hum', i: ['football'] },
  { id: 'gato', s: 0.46, c: 'bio', i: ['cat'] },
  { id: 'humano', s: 1.7, c: 'hum', i: ['human'] },
  { id: 'fm', s: 3, c: 'fis', k: 'w', i: ['wave', { col: '#f59e0b' }] },
  { id: 'coche', s: 4.5, c: 'hum', i: ['car'] },
  { id: 'elefante', s: 6.5, c: 'bio', i: ['elephant'] },
  { id: 'trex', s: 12, c: 'bio', i: ['trex'] },
  { id: 'ballena', s: 27, c: 'bio', i: ['whale'] },
  { id: 'a380', s: 73, c: 'hum', i: ['plane'] },
  { id: 'secuoya', s: 84, c: 'bio', i: ['sequoia'] },
  { id: 'libertad', s: 93, c: 'hum', i: ['liberty'] },
  { id: 'campo', s: 105, c: 'hum', i: ['field', { largo: 105, ancho: 68 }] },
  { id: 'iss', s: 109, c: 'hum', i: ['iss'] },
  { id: 'piramide', s: 230, c: 'hum', i: ['pyramid'] },
  { id: 'am', s: 300, c: 'fis', k: 'w', i: ['wave', { col: '#f97316' }] },
  { id: 'eiffel', s: 330, c: 'hum', i: ['eiffel'] },
  { id: 'bennu', s: 490, c: 'ast', i: ['asteroid', { seed: 17 }] },
  { id: 'burj', s: 828, c: 'hum', i: ['burj'] },
  { id: 'everest', s: 8849, c: 'geo', i: ['everest'] },
  { id: 'marianas', s: 1.09e4, c: 'geo', i: ['mariana', { m: 1.09e4 }] },
  { id: 'manhattan', s: 2.16e4, c: 'geo', i: ['manhattan'] },
  { id: 'fobos', s: 2.22e4, c: 'ast', i: ['asteroid', { seed: 27, craters: 7, c1: '#9a8f86', c2: '#2f2824' }] },
  { id: 'olympus', s: 6e5, c: 'ast', i: ['olympus'] },
  { id: 'ceres', s: 9.4e5, c: 'ast', i: ['planet', { c1: '#b5b5b5', c2: '#3a3a3a', craters: 7, seed: 12, extra: '<circle cx="58" cy="38" r="3" fill="#fff" opacity=".9"/>' }] },
  { id: 'iberia', s: 1.1e6, c: 'geo', i: ['iberia'] },
  { id: 'barrera', s: 2.3e6, c: 'geo', i: ['reef', BARRERA] },
  { id: 'pluton', s: 2.377e6, c: 'ast', i: ['planet', { c1: '#f3e3cf', c2: '#7a4a2e', seed: 14, extra: '<path d="M54 50 C54 43 63 41 66 47 C69 41 78 43 78 50 C78 60 66 67 66 67 C66 67 54 60 54 50 Z" fill="#fff5ea" opacity=".9"/><ellipse cx="34" cy="60" rx="12" ry="8" fill="#5b3421" opacity=".55"/><ellipse cx="44" cy="32" rx="9" ry="5" fill="#5b3421" opacity=".4"/>' }] },
  { id: 'luna', s: 3.474e6, c: 'ast', i: ['planet', { c1: '#e5e7eb', c2: '#4b5563', craters: 9, seed: 3 }] },
  { id: 'mercurio', s: 4.879e6, c: 'ast', i: ['planet', { c1: '#d6d3d1', c2: '#44403c', craters: 11, seed: 4 }] },
  { id: 'ganimedes', s: 5.268e6, c: 'ast', i: ['planet', { c1: '#d9c7ad', c2: '#4a3728', craters: 6, seed: 8, spots: [[36, 40, 16, 12, '#6b4f3a', .45, -20], [66, 62, 12, 9, '#6b4f3a', .4, 25]] }] },
  { id: 'marte', s: 6.779e6, c: 'ast', i: ['planet', { c1: '#fb923c', c2: '#7c2d12', cap: true, spots: [[40, 46, 14, 8, '#7f1d1d', .5, -20], [64, 60, 10, 6, '#7f1d1d', .45, 15]] }] },
  { id: 'tierra', s: 1.2742e7, c: 'ast', i: ['planet', { c1: '#60a5fa', c2: '#1e3a8a', glow: '#93c5fd', extra: '<path d="M22 30 Q34 22 42 30 Q46 42 38 50 Q30 52 26 44 Z" fill="#4ade80"/><path d="M50 22 Q68 18 76 30 Q74 42 62 44 Q52 40 50 30 Z" fill="#4ade80"/><path d="M40 60 Q52 54 60 62 Q62 76 52 82 Q42 80 40 70 Z" fill="#4ade80"/><ellipse cx="30" cy="62" rx="14" ry="4" fill="#fff" opacity=".55"/><ellipse cx="66" cy="54" rx="12" ry="3.5" fill="#fff" opacity=".5"/><ellipse cx="50" cy="8" rx="18" ry="5" fill="#fff" opacity=".8"/>' }] },
  { id: 'neptuno', s: 4.924e7, c: 'ast', i: ['planet', { c1: '#60a5fa', c2: '#1e3a8a', bands: [[30, 6, '#93c5fd', .25], [58, 8, '#1d4ed8', .35]], spots: [[60, 42, 10, 6, '#1e3a8a', .6, 0]] }] },
  { id: 'saturno', s: 1.2054e8, c: 'ast', i: ['planet', { c1: '#f5deb3', c2: '#8a6a34', bands: [[20, 6, '#d4b483', .5], [34, 4, '#fff', .25], [48, 10, '#c99a5b', .4], [66, 6, '#d4b483', .45], [80, 6, '#b08650', .4]], ring: { col: '#e7d3a8', rx: 78, ry: 20, w: 11, tilt: -20 } }] },
  { id: 'jupiter', s: 1.3982e8, c: 'ast', i: ['planet', { c1: '#f6e2c0', c2: '#8a5a2b', bands: [[18, 7, '#c88a4a', .5], [32, 5, '#fff', .3], [42, 9, '#b5703a', .55], [58, 5, '#fff', .25], [66, 8, '#c88a4a', .5], [80, 6, '#a85f2f', .4]], spots: [[62, 58, 10, 6, '#c2410c', .9, 0]] }] },
  { id: 'tierra-luna', s: 3.844e8, c: 'ast', k: 'd', i: ['distance', { a: ['tierra', 'tierra'], b: ['luna', 'luna'] }] },
  { id: 'sol', s: 1.3914e9, c: 'ast', i: ['star', { c1: '#fff7cc', c2: '#fbbf24', c3: '#f97316' }] },
  { id: 'sirio', s: 2.38e9, c: 'ast', i: ['star', { c1: '#ffffff', c2: '#bfdbfe', c3: '#60a5fa', seed: 5 }] },
  { id: 'sgra', s: 2.4e10, c: 'ast', i: ['blackhole', { col: '#fb923c' }] },
  { id: 'arturo', s: 3.53e10, c: 'ast', i: ['star', { c1: '#fff3d6', c2: '#fb923c', c3: '#c2410c', seed: 7 }] },
  { id: 'aldebaran', s: 6.12e10, c: 'ast', i: ['star', { c1: '#ffe9d6', c2: '#f97316', c3: '#9a3412', seed: 11 }] },
  { id: 'rigel', s: 1.1e11, c: 'ast', i: ['star', { c1: '#ffffff', c2: '#93c5fd', c3: '#2563eb', seed: 13 }] },
  { id: 'ua', s: 1.495978707e11, c: 'ast', k: 'd', i: ['distance', { a: ['sol', 'sol'], b: ['tierra', 'tierra'] }] },
  { id: 'betelgeuse', s: 1.1e12, c: 'ast', i: ['star', { c1: '#ffd6c2', c2: '#ef4444', c3: '#7f1d1d', seed: 17 }] },
  { id: 'stephenson', s: 3e12, c: 'ast', i: ['star', { c1: '#fcbfa8', c2: '#dc2626', c3: '#450a0a', seed: 19 }] },
  { id: 'sistema-solar', s: 9e12, c: 'ast', i: ['solarsystem', { ...PLANETAS }] },
  { id: 'dia-luz', s: 2.59e13, c: 'ast', k: 'd', i: ['beam', { label: '24 h' }] },
  { id: 'heliosfera', s: 3.6e13, c: 'ast', i: ['helio', { ...HELIO }] },
  { id: 'm87', s: 3.8e13, c: 'cos', i: ['blackhole', { col: '#f59e0b' }] },
  { id: 'anio-luz', s: 9.4607e15, c: 'ast', k: 'd', i: ['beam', {}] },
  { id: 'oort', s: 3e16, c: 'ast', i: ['oort'] },
  { id: 'proxima', s: 4.02e16, c: 'ast', k: 'd', i: ['distance', { a: ['sol', 'sol'], b: ['enana'] }] },
  { id: 'cangrejo', s: 1.04e17, c: 'cos', i: ['nebula', { blobs: [[50, 50, 36, 30, '#fb923c', .5, 20], [50, 50, 24, 20, '#c084fc', .5, -30], [48, 52, 12, 10, '#fff', .35, 0]], fil: [['M20 30 Q40 50 30 70', '#fdba74', 1.6, .7], ['M70 24 Q56 50 74 74', '#fdba74', 1.6, .7], ['M30 22 Q50 40 72 30', '#fca5a5', 1.2, .6], ['M28 76 Q50 60 70 78', '#fca5a5', 1.2, .6]], stars: 18, seed: 51 }] },
  { id: 'orion', s: 2.27e17, c: 'cos', i: ['nebula', { blobs: [[50, 52, 40, 32, '#f472b6', .55, 15], [40, 40, 24, 20, '#a78bfa', .5, 0], [62, 60, 22, 18, '#38bdf8', .45, -20], [50, 46, 10, 8, '#fff', .55, 0]], stars: 30, seed: 53, extra: '<circle cx="48" cy="44" r="1.6" fill="#fff"/><circle cx="53" cy="47" r="1.4" fill="#fff"/><circle cx="51" cy="42" r="1.2" fill="#fff"/><circle cx="47" cy="49" r="1.2" fill="#fff"/>' }] },
  { id: 'burbuja', s: 9.46e18, c: 'cos', i: ['bubble', { ...BURBUJA }] },
  { id: 'brazo', s: 3.3e19, c: 'cos', i: ['arm', { ...BRAZO }] },
  { id: 'nube-magallanes', s: 3e20, c: 'cos', i: ['irregular'] },
  { id: 'via-lactea', s: 1e21, c: 'cos', i: ['galaxy', { bar: 16, rot: -20, tilt: .55, seed: 5 }] },
  { id: 'andromeda', s: 2.1e21, c: 'cos', i: ['galaxy', { tilt: .38, rot: -32, seed: 6, c2: '#93c5fd', c3: '#fde68a' }] },
  { id: 'dist-andromeda', s: 2.37e22, c: 'cos', k: 'd', i: ['distance', { a: ['galaxia', 'via-lactea', -25], b: ['galaxia', 'andromeda', 20] }] },
  { id: 'grupo-local', s: 9.5e22, c: 'cos', i: ['group', { ...GRUPO, r: { mw: 'via-lactea', m31: 'andromeda', m33: .29 } }] },
  { id: 'virgo', s: 1.36e23, c: 'cos', i: ['cluster'] },
  { id: 'bootes', s: 3.1e24, c: 'cos', i: ['voidf', { ...BOOTES }] },
  { id: 'laniakea', s: 4.9e24, c: 'cos', i: ['laniakea', { ...LANIAKEA }] },
  { id: 'muralla', s: 9.5e25, c: 'cos', i: ['bursts', { centro: [187, 48] }] },
  { id: 'universo', s: 8.8e26, c: 'cos', i: ['universe'] },
];

/* Las distancias llevan en cada extremo [tipo de cuerpo, id de su fila en este catálogo, giro]. Aquí el id se cambia
   por el radio del cuerpo en unidades del cuadro (el cuadro mide 100 y es la distancia), para que el icono lo dibuje
   a su tamaño. Sin id (Próxima no tiene fila), queda sin radio y el icono pone una mota. */
for (const o of OBJECTS) if (o.i[0] === 'distance') for (const k of ['a', 'b']) {
  const e = o.i[1][k];
  if (e[1]) e[1] = OBJECTS.find(p => p.id === e[1]).s / o.s * 50;
}
/* Lo mismo en el mapa del Grupo Local: el radio de la Vía Láctea y el de Andrómeda salen de sus filas. El del
   Triángulo, que no tiene fila, va en unidades del cuadro. */
for (const o of OBJECTS) if (o.i[0] === 'group') for (const k in o.i[1].r) {
  const r = o.i[1].r;
  if (typeof r[k] === 'string') r[k] = OBJECTS.find(p => p.id === r[k]).s / o.s * 50;
}
/* Los mapas dibujados con datos necesitan saber cuánto mide su cuadro en la unidad de esos datos: sale de su fila. */
const UA = 1.495978707e11, PC = 3.0857e16;
for (const o of OBJECTS) {
  const q = o.i[1];
  if (o.i[0] === 'solarsystem') q.ua = o.s / UA;
  if (o.i[0] === 'helio') { q.ua = o.s / UA; q.nep = PLANETAS.el[7][0]; }
  if (o.i[0] === 'bubble') q.pc = o.s / PC;
  if (o.i[0] === 'arm') q.kpc = o.s / PC / 1e3;
}
/* Los estallidos de la Gran Muralla, a la escala del cuadro: un mapa del cielo centrado en `centro` (ascensión recta y
   declinación del círculo de 45° de radio con más estallidos; lo recalcula escalas-check.js), en el que cada estallido
   está a su distancia del centro medida sobre la esfera, con su distancia comóvil como radio (proyección acimutal
   equidistante). El norte queda arriba y el este a la izquierda. Solo entran los que caben en lo que se dibuja. */
const DCOM = z => { let s = 0; const n = 400; for (let i = 0; i < n; i++) { const x = (i + .5) * z / n; s += 1 / Math.sqrt(.31 * (1 + x) ** 3 + .69); } return 299792.458 / 67.7 * s * z / n; };   // distancia comóvil en Mpc: ΛCDM plano, H₀ = 67,7 y Ωm = 0,31
for (const o of OBJECTS) if (o.i[0] === 'bursts') {
  const D = Math.PI / 180, q = o.i[1], [a0, d0] = q.centro.map(v => v * D), u = 100 / (o.s / PC / 1e6);
  q.pts = [];
  for (const [ra, de, z] of ESTALLIDOS) {
    const a = ra * D - a0, d = de * D, c = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a), sep = Math.acos(Math.min(1, c)), k = sep > 1e-9 ? sep / Math.sin(sep) : 1, r = DCOM(z) * u;
    const x = 50 - r * k * Math.cos(d) * Math.sin(a), y = 50 - r * k * (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a));
    if (c > 0 && Math.abs(x - 50) < 108 && Math.abs(y - 50) < 108) q.pts.push([Math.round(x * 10) / 10, Math.round(y * 10) / 10]);
  }
}

/* Objetos que son también un lugar de «Qué verían hoy de nosotros»: su id → el lugar de aquella exposición, que enseña qué
   Tierra llega hoy hasta allí. La ficha enlaza con él. Un cuerpo va con su lugar, y una distancia, con el lugar que queda a
   esa distancia: la de la Luna, la del Sol, la de Próxima y la de Andrómeda, y el día luz, con la Voyager 1, que está a esa
   distancia y es de quien habla su ficha. Sagitario A* está en el centro de la Galaxia, y el universo observable acaba en el
   borde de lo que vemos. Sin texto; escalas-check.js comprueba que aquella exposición entiende cada enlace y que cada
   distancia es la de su lugar. */
const MIRADA = {
  luna: 'luna', 'tierra-luna': 'luna', marte: 'marte', jupiter: 'jupiter', neptuno: 'neptuno', sol: 'sol', ua: 'sol', 'dia-luz': 'voyager',
  proxima: 'proxima', sirio: 'sirio', betelgeuse: 'betelgeuse', orion: 'orion', sgra: 'centro', 'nube-magallanes': 'nube',
  andromeda: 'andromeda', 'dist-andromeda': 'andromeda', virgo: 'virgo', universo: 'borde',
};
