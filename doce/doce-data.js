/* Datos de «Por qué doce notas». Sin texto: todo lo que se lee está en doce-textos.<idioma>.js. */

/* vistas: la sala 1 es «cuerda»; la sala 2 tiene dos pasos, «quintas» (puras, apiladas) y «partes» (la octava en
   partes iguales); la sala 3 es «teclado». Son también el enlace (#teclado). */
const VISTAS = ['cuerda', 'quintas', 'partes', 'teclado'];
/* otros nombres con los que un enlace puede abrir una vista. Los que se leen hoy en las pestañas los entiende la base
   (base-salas.js); aquí va el que ya circula, #reparto, para que abra la sala 3 aunque su pestaña cambie de nombre. La
   página sigue escribiendo el de VISTAS. Sin prototipo: lo que llega en un enlace no puede encontrar aquí nada que no se
   haya puesto */
const ALIAS = Object.assign(Object.create(null), { reparto: 'teclado' });

/* Altura de referencia: el la de 440 Hz (ISO 16). De él salen, por semitonos iguales, la cuerda entera de la sala 1
   (el la una octava más grave), el fa del que parte la cadena de quintas de la sala 2 y el do del teclado de la
   sala 3. */
const LA = 440;
const REF = { cuerda: LA / 2, quintas: LA * Math.pow(2, -16 / 12), teclado: LA * Math.pow(2, -9 / 12) };

/* Nombres de las notas: una letra de CDEFGAB (do, re, mi, fa, sol, la, si) y, si hace falta, # o b. Los textos de
   cada idioma dan el nombre de las siete letras.
   TECLAS: las doce del teclado, escritas como en la cadena de quintas de mi bemol a sol sostenido.
   CADENA: las notas a las que llevan 0, 1, 2… 12 quintas puras partiendo de fa; con 7 son las teclas blancas. */
const TECLAS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
const NEGRAS = [1, 3, 6, 8, 10];
const CADENA = ['F', 'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'E#'];

/* sala 1: intervalos con nombre. n:d, la razón del intervalo puro (la cuerda corta mide d/n de la larga);
   s, los semitonos iguales de su versión temperada */
const INTERVALOS = [
  { id: 'octava', n: 2, d: 1, s: 12 },
  { id: 'quinta', n: 3, d: 2, s: 7 },
  { id: 'cuarta', n: 4, d: 3, s: 5 },
  { id: 'tercera', n: 5, d: 4, s: 4 },
  { id: 'tercera-menor', n: 6, d: 5, s: 3 },
];
/* el puente: cents de la cuerda corta sobre la larga. cerca: a menos de tantos cents de un intervalo puro, la
   lectura dice cuánto falta */
const CUERDA = { min: 0, max: 1200, paso: 1, inicial: 'quinta', cerca: 40 };
const PARCIALES = { min: 1, max: 12, inicial: 8 };            /* armónicos de cada nota */
const VOCES = ['a', 'b', 'ab'];                                /* qué cuerdas suenan: la entera, la del puente o las dos */

/* sala 2: quintas apiladas, o partes en que se divide la octava. rotulos: barras que llevan su número;
   tope: valor que llena una barra en cada paso (cents); anillo: cuánto se encoge el radio en cada vuelta de doce
   quintas; lupa: cents que abarca, a cada lado, la ampliación */
const QUINTAS = { min: 1, max: 53, inicial: 12, rotulos: [1, 5, 12, 19, 31, 41, 53], tope: { quintas: 600, partes: 50 }, anillo: .1, lupa: 60 };

/* sala 3: lo que se estrecha o se ensancha cada una de las once quintas, en cents respecto a la pura, y las
   afinaciones con nombre: la quinta se estrecha una parte de una coma (pit, pitagórica; sin, sintónica);
   parte 0, nada */
const TECLADO = { min: -7.5, max: 1, paso: .05, inicial: 'igual', tecla: 0, modos: ['nota', 'quinta', 'tercera', 'acorde'], modo: 'acorde' };
const AFINACIONES = [
  { id: 'pitagorica', coma: 'pit', parte: 0 },
  { id: 'igual', coma: 'pit', parte: 12 },
  { id: 'mesotonico', coma: 'sin', parte: 4 },
];

/* batidos, en veces por segundo: por debajo de `quieto` (uno cada medio minuto largo) dos armónicos coinciden; hasta
   `corte` el batido se puede contar; hasta `aspero` ya solo se nota como aspereza. Los dos últimos son límites
   aproximados, que cambian con la altura y con quien escucha (ver doce-NOTAS.md). lento: hasta cuántas veces por
   segundo se le llama lento al decirlo llano */
const BATIDO = { quieto: .03, lento: 4, corte: 15, aspero: 60 };
/* la tira que dibuja el batido: batidos que caben y duración mínima y máxima, en segundos */
const TIRA = { ciclos: 5, min: 1.5, max: 6 };
/* sonido: volumen; escala, segundos que dura una escala entera; pasoMin y pasoMax, lo que dura cada nota */
const SONIDO = { volumen: .16, escala: 4.2, pasoMin: .09, pasoMax: .26 };

/* Niveles de certeza de las notas: mat, resultado matemático exacto; ref, dato de referencia; conv, convenio
   o norma; est, estimación; deb, cuestión en debate. */
const CERTEZAS = ['mat', 'ref', 'conv', 'est', 'deb'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma
   (doce-check.js lo exige y recalcula las que salen de las matemáticas); las fuentes están en doce-NOTAS.md. */
const NOTAS = [
  { id: 'coma', z: 'mat', cifras: [12, 7, 23.46, 531441, 524288] },          /* quintas, octavas, cents y la razón exacta */
  { id: 'cent', z: 'conv', cifras: [1200, 100, 1885] },                      /* por octava, por semitono igual; Ellis */
  { id: 'la', z: 'conv', cifras: [16, 1975, 440, 220] },                     /* ISO 16, año, hercios y la cuerda de la sala 1 */
  { id: 'pitagoras', z: 'deb', cifras: [2, 1, 3, 2, 4, 3, 100] },            /* razones de octava, quinta y cuarta; años entre Pitágoras y Filolao */
  { id: 'mesotonico', z: 'ref', cifras: [1523, 1577, 5.38, 4, 8, 11] },      /* Aaron, Salinas; lo que se estrecha cada quinta, las quintas de una tercera, terceras puras y quintas iguales */
  { id: 'igual', z: 'ref', cifras: [12, 2, 1.059463, 1584, 1585, 1608, 1884] },   /* raíz duodécima de dos; Zhu Zaiyu; Stevin y su edición */
  { id: 'bach', z: 'deb', cifras: [1722, 24] },                              /* portada y tonalidades */
  { id: 'cincuenta-y-tres', z: 'ref', cifras: [53, 31, 3.62, 1872, 1873, 84] },   /* quintas, octavas, cents; armonio de Bosanquet y sus teclas por octava */
  { id: 'consonancia', z: 'deb', cifras: [1863, 1965, 2010, 2016, 2024, 235440] },   /* Helmholtz; Plomp y Levelt; McDermott y otros, dos; Marjieh y otros, y sus respuestas */
  { id: 'umbral', z: 'est', cifras: [3, 10, 2] },                            /* cents para distinguir dos notas seguidas, en los agudos y en los graves; la quinta temperada, y lo que notan algunos músicos */
  { id: 'otras', z: 'conv', cifras: [22, 24, 53] },                          /* divisiones de la octava en otras teorías */
];

/* Recorrido guiado. Cada parada fija una vista y lo que haga falta de ella. En «cuerda»: iv (intervalo), tipo
   (pura o temperada), P (armónicos) y voz. En «quintas» y «partes»: n; en «partes», además, oye (q, la quinta; t, la
   tercera). En «teclado»: af (afinación), k (tecla) y modo. La primera parada de la sala 2 devuelve a la sala 1 sus
   armónicos, para que quien vuelva a ella no se la encuentre con uno solo. */
const RECORRIDO = [
  { id: 'octava', vista: 'cuerda', iv: 'octava', tipo: 'pura', P: 8, voz: 'ab' },
  { id: 'quinta', vista: 'cuerda', iv: 'quinta', tipo: 'pura', P: 8, voz: 'ab' },
  { id: 'quinta-piano', vista: 'cuerda', iv: 'quinta', tipo: 'temperada', P: 8, voz: 'ab' },
  { id: 'tercera-piano', vista: 'cuerda', iv: 'tercera', tipo: 'temperada', P: 8, voz: 'ab' },
  { id: 'seno', vista: 'cuerda', iv: 'quinta', tipo: 'temperada', P: 1, voz: 'ab' },
  { id: 'cinco', vista: 'quintas', n: 5, P: 8 },
  { id: 'siete', vista: 'quintas', n: 7 },
  { id: 'doce', vista: 'quintas', n: 12 },
  { id: 'cincuenta-y-tres', vista: 'quintas', n: 53 },
  { id: 'igualar', vista: 'partes', n: 12, oye: 'q' },
  { id: 'treinta-y-una', vista: 'partes', n: 31, oye: 't' },
  { id: 'pitagorica', vista: 'teclado', af: 'pitagorica', k: 8, modo: 'quinta' },
  { id: 'mesotonico', vista: 'teclado', af: 'mesotonico', k: 0, modo: 'acorde' },
  { id: 'lobo', vista: 'teclado', af: 'mesotonico', k: 8, modo: 'acorde' },
  { id: 'igual', vista: 'teclado', af: 'igual', k: 0, modo: 'acorde' },
];
