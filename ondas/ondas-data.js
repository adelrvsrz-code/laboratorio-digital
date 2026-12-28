/* Datos de «Suma de ondas». Sin texto: todo lo que se lee está en ondas-textos.<idioma>.js. */

const N_PUNTOS = 1024;          /* puntos por ciclo del trazo (potencia de dos); hay la mitad de armónicos */
const AMPLITUD = 0.8;           /* altura de las formas de partida, en una pantalla que va de −1 a 1 */
const CICLO = 9;                /* segundos que tarda el cursor en recorrer la pantalla */

/* vistas: la sala 1 es «curva»; la sala 2 tiene dos pasos, «tono» y «muestras»; la sala 3 es «aspas». Son también el
   enlace (#tono). */
const VISTAS = ['curva', 'tono', 'muestras', 'aspas'];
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

/* Sala 3, la rueda que graba una cámara.
   RUEDA es la del coche, y también la de la nota «Por qué las ruedas giran hacia atrás en los vídeos», que la lee de
   aquí: la medida del neumático (ancho en mm, perfil en % del ancho y llanta en pulgadas), los radios de la llanta y
   las fotos por segundo de la cámara. Su contorno lo calcula MAT.contorno.
   ASPAS.objetos: qué gira. n, palas de partida; unidad en la que se mide su giro («kmh», lo que marca el coche, o
   «vps», vueltas por segundo); max, paso e inicial, en esa unidad; forma, la de la pala en el dibujo.
   camaras: fotos por segundo que se pueden elegir (ritmos de la norma UIT-R BT.2020); camara, el de partida. palas:
   cuántas puede tener. lenta: fotos por segundo de reloj con «Despacio». borron: contraste por debajo del cual la foto
   larga se da por un borrón. medio: a partir de cuánto hueco por foto se da por medio hueco, que es cuando no se sabe
   hacia dónde gira. ventana: fotos que abarca la onda que acompaña a las ruedas en una pantalla ancha. */
const RUEDA = { ancho: 205, perfil: 55, llanta: 16, radios: 5, fps: 24 };
const ASPAS = {
  objetos: {
    coche: { n: RUEDA.radios, unidad: 'kmh', max: 130, paso: .1, inicial: 31, forma: 'radio' },
    aspas: { n: 4, unidad: 'vps', max: 20, paso: .01, inicial: 5.5, forma: 'aspa' },
  },
  camaras: [24, 25, 30, 50, 60], camara: RUEDA.fps,
  palas: { min: 1, max: 12 },
  lenta: 1.4, borron: .25, medio: .49, ventana: 12,
};

/* sonido. nota: veces por segundo que se repite el ciclo al oírlo; parciales: armónicos que se envían al
   altavoz; ritmo: muestras por segundo con las que se oye el tono de la sala 2 */
const SONIDO = { nota: 220, parciales: 96, ritmo: 2000, volumen: .14 };

/* Sobreimpulso de las sumas parciales junto a un salto, como fracción del salto: Si(π)/π − 1/2.
   ondas-check.js lo recalcula por integración numérica. */
const GIBBS = 0.0894899;

/* Niveles de certeza de las notas: mat, resultado matemático exacto; ref, dato de referencia; conv, convenio
   o norma; est, estimación; deb, en debate. */
const CERTEZAS = ['mat', 'ref', 'conv', 'est', 'deb'];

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
  { id: 'cine', z: 'conv', cifras: [24, 25, 30, 50, 60, 100, 120] },         /* fotos por segundo del cine y de la norma de televisión */
  { id: 'rueda', z: 'est', cifras: [205, 55, 16, 63, 1.99, 5, 24, 34, 69, 103] },   /* medida del neumático, diámetro en cm, contorno en m, radios, fotos por segundo y las tres primeras paradas, en km/h: ondas-check.js las recalcula */
  { id: 'luz', z: 'ref', cifras: [50, 60, 2016] },                   /* ritmo de la red eléctrica, en Hz, y año de la nota técnica de la CIE */
  { id: 'ojo', z: 'deb', cifras: [1996, 2008] },                     /* los dos estudios que no se ponen de acuerdo */
];

/* Recorrido guiado. Cada parada fija una vista y lo que haga falta de ella: forma («trazo» es el del visitante),
   n (armónicos), r (frecuencia del tono), m (muestras por ciclo) y filtro. Las de la sala 3 parten de su escena de
   partida y cambian lo que digan: v (velocidad, en la unidad de lo que gira), marca, larga y lenta. */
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
  { id: 'aspas-video', vista: 'aspas' },
  { id: 'aspas-corto', vista: 'aspas', lenta: true },
  { id: 'aspas-parada', vista: 'aspas', v: 34.3 },
  { id: 'aspas-marca', vista: 'aspas', v: 34.3, marca: true, lenta: true },
  { id: 'aspas-largas', vista: 'aspas', larga: true },
];
