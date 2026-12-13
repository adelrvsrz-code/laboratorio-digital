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
/* s = tamaño en metros. k: 'd' = distancia, 'w' = longitud de onda; sin k = objeto. i = icono: [nombre, opciones]. */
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
  { id: 'barrera', s: 2.3e6, c: 'geo', i: ['reef'] },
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
  { id: 'grupo-local', s: 9.5e22, c: 'cos', i: ['group'] },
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
