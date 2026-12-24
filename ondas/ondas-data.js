/* Datos de «Suma de ondas». Sin texto: todo lo que se lee está en ondas-textos.<idioma>.js. */

const N_PUNTOS = 1024;          /* puntos por ciclo del trazo (potencia de dos); hay la mitad de armónicos */
const AMPLITUD = 0.8;           /* altura de las formas de partida, en una pantalla que va de −1 a 1 */
const CICLO = 9;                /* segundos que tarda el cursor en recorrer la pantalla */

/* vistas: la sala 1 es «curva»; la sala 2 tiene dos pasos, «tono» y «muestras». Son también el enlace (#tono). */
const VISTAS = ['curva', 'tono', 'muestras'];
/* formas de partida; se definen en ondas-mat.js (FORMA) */
const FORMAS = ['seno', 'cuadrada', 'sierra', 'triangulo', 'rizada'];
/* trazo inicial: unos pocos puntos [fracción de ciclo, altura] que MAT.desdePuntos une redondeando las esquinas */
const TRAZO = [[0, -.55], [.05, .5], [.13, .86], [.22, .34], [.3, .7], [.4, .78], [.47, .1], [.53, -.62], [.63, -.3], [.72, -.88], [.82, -.42], [.9, -.8], [1, -.55]];

/* sala 1: escalones del deslizador de armónicos (el último es la mitad de N_PUNTOS) y barras que se ven
   en pantalla ancha y en pantalla estrecha */
const PASOS_N = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24, 28, 32, 40, 48, 64, 96, 128, 192, 256, 384, 512];
const N_INICIAL = 6;
const BARRAS = { ancha: 32, media: 16, estrecha: 12, tope: 1.05 };   /* cuántas se ven según el ancho (en un móvil, 12, para poder tocarlas); tope: amplitud que llena una barra */

/* sala 2, un tono: su frecuencia se mide en veces el ritmo de muestreo. ventana: intervalos entre muestras
   que caben en pantalla */
const TONO = { min: .05, max: 2, paso: .005, inicial: .2, ventana: 16 };
/* sala 2, tu trazo: muestras por ciclo */
const MUESTRAS = { min: 4, max: 64, inicial: 12 };

/* sonido. nota: veces por segundo que se repite el ciclo al oírlo; parciales: armónicos que se envían al
   altavoz; ritmo: muestras por segundo con las que se oye el tono de la sala 2 */
const SONIDO = { nota: 220, parciales: 96, ritmo: 2000, volumen: .14 };

/* Sobreimpulso de las sumas parciales junto a un salto, como fracción del salto: Si(π)/π − 1/2.
   ondas-check.js lo recalcula por integración numérica. */
const GIBBS = 0.0894899;

/* Niveles de certeza de las notas: mat, resultado matemático exacto; ref, dato de referencia; conv, convenio
   o norma; est, estimación. */
const CERTEZAS = ['mat', 'ref', 'conv', 'est'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma
   (ondas-check.js lo exige); las fuentes están en ondas-NOTAS.md. */
const NOTAS = [
  { id: 'mareas', z: 'ref', cifras: [1872, 10, 4] },                 /* máquina de Thomson: año, componentes, horas por año de mareas */
  { id: 'fourier', z: 'ref', cifras: [1807, 1822] },                 /* memoria leída en el Instituto y libro */
  { id: 'gibbs', z: 'mat', cifras: [9, 1848, 1898, 1899] },          /* % del salto; Wilbraham; cartas en Nature */
  { id: 'teorema', z: 'mat', cifras: [1920, 1933, 1949, 1915, 1928] },     /* Ogura, Kotélnikov, Shannon, Whittaker, Nyquist */
  { id: 'cd', z: 'conv', cifras: [44100, 22050] },                   /* muestras por segundo y su mitad */
  { id: 'oido', z: 'est', cifras: [20, 20000] },                     /* límites aproximados del oído joven, en Hz */
  { id: 'telefono', z: 'conv', cifras: [8000, 4000, 300, 3400] },    /* muestras por segundo, su mitad y banda de voz */
  { id: 'cine', z: 'conv', cifras: [24] },                           /* fotogramas por segundo */
];

/* Recorrido guiado. Cada parada fija una vista y lo que haga falta de ella: forma («trazo» es el del visitante),
   n (armónicos), r (frecuencia del tono), m (muestras por ciclo) y filtro. */
const RECORRIDO = [
  { id: 'una-onda', vista: 'curva', forma: 'seno', n: 1 },
  { id: 'cuadrada-1', vista: 'curva', forma: 'cuadrada', n: 1 },
  { id: 'cuadrada-5', vista: 'curva', forma: 'cuadrada', n: 5 },
  { id: 'gibbs', vista: 'curva', forma: 'cuadrada', n: 64 },
  { id: 'trazo', vista: 'curva', forma: 'trazo', n: 6 },
  { id: 'exacta', vista: 'curva', forma: 'trazo', n: 512 },
  { id: 'tono-bien', vista: 'tono', r: .2 },
  { id: 'tono-limite', vista: 'tono', r: .5 },
  { id: 'tono-alias', vista: 'tono', r: .9 },
  { id: 'tono-quieto', vista: 'tono', r: 1 },
  { id: 'plegado', vista: 'muestras', forma: 'rizada', m: 12, filtro: false },
  { id: 'filtro', vista: 'muestras', forma: 'rizada', m: 12, filtro: true },
];
