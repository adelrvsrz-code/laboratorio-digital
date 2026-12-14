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
  { id: 'quark', s: 1e-18, c: 'fis', i: ['particle', { col: '#fdba74', label: 'u' }] },
  { id: 'electron', s: 1.05e-18, c: 'fis', i: ['particle', { col: '#c4b5fd', label: 'e⁻' }] },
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
  { id: 'mitocondria', s: 1e-6, c: 'bio', i: ['mito'] },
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
  { id: 'sistema-solar', s: 9e12, c: 'ast', i: ['solarsystem'] },
  { id: 'dia-luz', s: 2.59e13, c: 'ast', k: 'd', i: ['beam', { label: '24 h' }] },
  { id: 'heliosfera', s: 3.6e13, c: 'ast', i: ['helio'] },
  { id: 'm87', s: 3.8e13, c: 'cos', i: ['blackhole', { col: '#f59e0b' }] },
  { id: 'anio-luz', s: 9.4607e15, c: 'ast', k: 'd', i: ['beam', {}] },
  { id: 'oort', s: 3e16, c: 'ast', i: ['oort'] },
  { id: 'proxima', s: 4.02e16, c: 'ast', k: 'd', i: ['distance', { a: ['sol', 'sol'], b: ['enana'] }] },
  { id: 'cangrejo', s: 1.04e17, c: 'cos', i: ['nebula', { blobs: [[50, 50, 36, 30, '#fb923c', .5, 20], [50, 50, 24, 20, '#c084fc', .5, -30], [48, 52, 12, 10, '#fff', .35, 0]], fil: [['M20 30 Q40 50 30 70', '#fdba74', 1.6, .7], ['M70 24 Q56 50 74 74', '#fdba74', 1.6, .7], ['M30 22 Q50 40 72 30', '#fca5a5', 1.2, .6], ['M28 76 Q50 60 70 78', '#fca5a5', 1.2, .6]], stars: 18, seed: 51 }] },
  { id: 'orion', s: 2.27e17, c: 'cos', i: ['nebula', { blobs: [[50, 52, 40, 32, '#f472b6', .55, 15], [40, 40, 24, 20, '#a78bfa', .5, 0], [62, 60, 22, 18, '#38bdf8', .45, -20], [50, 46, 10, 8, '#fff', .55, 0]], stars: 30, seed: 53, extra: '<circle cx="48" cy="44" r="1.6" fill="#fff"/><circle cx="53" cy="47" r="1.4" fill="#fff"/><circle cx="51" cy="42" r="1.2" fill="#fff"/><circle cx="47" cy="49" r="1.2" fill="#fff"/>' }] },
  { id: 'burbuja', s: 2.84e18, c: 'cos', i: ['bubble'] },
  { id: 'brazo', s: 3.3e19, c: 'cos', i: ['arm'] },
  { id: 'nube-magallanes', s: 3e20, c: 'cos', i: ['irregular'] },
  { id: 'via-lactea', s: 1e21, c: 'cos', i: ['galaxy', { bar: 16, rot: -20, tilt: .55, seed: 5 }] },
  { id: 'andromeda', s: 2.1e21, c: 'cos', i: ['galaxy', { tilt: .38, rot: -32, seed: 6, c2: '#93c5fd', c3: '#fde68a' }] },
  { id: 'dist-andromeda', s: 2.37e22, c: 'cos', k: 'd', i: ['distance', { a: ['galaxia', 'via-lactea', -25], b: ['galaxia', 'andromeda', 20] }] },
  { id: 'virgo', s: 6.8e22, c: 'cos', i: ['cluster'] },
  { id: 'grupo-local', s: 9.5e22, c: 'cos', i: ['group', { ...GRUPO, r: { mw: 'via-lactea', m31: 'andromeda', m33: .29 } }] },
  { id: 'bootes', s: 3.1e24, c: 'cos', i: ['voidf'] },
  { id: 'laniakea', s: 4.9e24, c: 'cos', i: ['laniakea'] },
  { id: 'muralla', s: 9.5e25, c: 'cos', i: ['wall'] },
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
