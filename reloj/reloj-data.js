/* Datos de «El reloj que adelanta». Sin texto: todo lo que se lee está en reloj-textos.<idioma>.js.
   Las constantes físicas y las fórmulas están en reloj-fis.js; aquí va lo que la exposición elige enseñar. */

/* vistas: la sala 1 es «relojes» y la sala 2, «posicion». Son también el enlace (#posicion). */
const VISTAS = ['relojes', 'posicion'];

/* Órbitas con nombre, de la más baja a la más alta. Las de navegación se definen por el ciclo con el que cada sistema
   hace que su recorrido sobre el suelo se repita, tal como lo publica: `vueltas` vueltas cada `dias` días sidéreos.
   Aquí el periodo es esa fracción exacta del día sidéreo y de él sale el radio (FIS.radioDe); la órbita de verdad va
   1 o 2 km más baja, porque su ciclo dura entre 10 s y un minuto menos (reloj-NOTAS.md lo cuenta y reloj-check.js
   lo acota). La geoestacionaria da una vuelta al día. La Estación Espacial se define por su altura, `h` en km, que
   es aproximada porque cambia con el tiempo. `cruce` es la órbita en la que los dos efectos se anulan (FIS.CRUCE). */
const ORBITAS = [
  { id: 'iss', h: 400 },
  { id: 'cruce', cruce: true },
  { id: 'glonass', vueltas: 17, dias: 8 },
  { id: 'gps', vueltas: 2, dias: 1 },
  { id: 'beidou', vueltas: 13, dias: 7 },
  { id: 'galileo', vueltas: 17, dias: 10 },
  { id: 'geo', vueltas: 1, dias: 1 },
];
/* el mando de altura, en km sobre el ecuador: límites, paso del mando, paso de las flechas y órbita de partida */
const ALTURA = { min: 200, max: 37000, paso: 1, tecla: 100, inicial: 'gps' };

/* la gráfica de la sala 1: microsegundos al día frente a la altura. yMin, yMax: lo que abarca; marcasY, marcasX (km):
   las líneas con cifra; rotulos: las órbitas cuyo nombre se escribe sobre el eje, por orden de preferencia */
const GRAFICA = { yMin: -40, yMax: 66, marcasY: [-20, 0, 20, 40, 60], marcasX: [0, 10000, 20000, 30000], rotulos: ['gps', 'iss', 'geo', 'cruce', 'galileo', 'glonass', 'beidou'] };
/* el dibujo de la sala 1 corre: `dia` son los segundos de verdad que dura un día del dibujo */
const SIM = { dia: 40 };

/* sala 2. El sistema cuya órbita se usa; el tiempo que lleva sin descontarse el adelanto, en segundos (el mando va
   en escala logarítmica, con `pasos` posiciones), y los tiempos con nombre */
const SISTEMA = 'gps';
const TIEMPO = { min: 1, max: 31557600, pasos: 1000, inicial: 'dia' };
const TIEMPOS = [
  { id: 'segundo', s: 1 },
  { id: 'minuto', s: 60 },
  { id: 'hora', s: 3600 },
  { id: 'dia', s: 86400 },
  { id: 'semana', s: 604800 },
  { id: 'ano', s: 31557600 },
];
/* el receptor: con un reloj propio perfecto, o real, que pone su reloj en hora con un satélite más */
const RECEPTORES = ['perfecto', 'real'];
/* los tres satélites del corte: fi, grados desde la vertical del receptor (positivo a la derecha); s, sentido de giro */
const SATELITES = [{ fi: -45, s: -1 }, { fi: 15, s: 1 }, { fi: 52, s: -1 }];
/* radio, en metros, del círculo en el que suele acertar un móvil a cielo abierto (GPS.gov, «GPS Accuracy») */
const MOVIL = 4.9;
/* la lupa: lo mínimo que abarca hacia arriba y hacia abajo, en metros, y cuánto más que el error que enseña */
const LUPA = { min: 8, holgura: 1.2 };
/* frecuencia de referencia de los relojes de GPS, en hercios, tal como se ve desde tierra (IS-GPS-200) */
const FABRICA = 10.23e6;

/* Niveles de certeza de las notas: calc, cálculo a partir de constantes de referencia, que la comprobación repite;
   ref, dato de referencia; med, medida experimental; est, estimación; mod, resultado de un modelo simplificado. */
const CERTEZAS = ['calc', 'ref', 'med', 'est', 'mod'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma (reloj-check.js
   lo exige y recalcula las que salen de la física); las fuentes están en reloj-NOTAS.md. */
const NOTAS = [
  { id: 'ritmo', z: 'calc', cifras: [20184, 2, 3.87, 7.2, 45.8, 38.6, 3, 4.4647, 1e10] },   /* altura, vueltas por día, km/s, los dos efectos y la suma; constantes; partes en 10¹⁰ */
  { id: 'once', z: 'mod', cifras: [11, 2002, 11.6, 2] },                                     /* la cifra popular, el artículo de Ashby, el cálculo y la sala 2 */
  { id: 'prueba', z: 'med', cifras: [2, 1977, 20, 442.5, 446.5, 1e12] },                     /* NTS-2, año, días, medido y predicho en partes en 10¹² */
  { id: 'fabrica', z: 'ref', cifras: [10.23, 10.22999999543, 4.57, 200] },                   /* MHz nominal y de fábrica, milihercios, IS-GPS-200 */
  { id: 'cruce', z: 'calc', cifras: [3167, 20.1] },                                          /* altura del equilibrio y lo que vale cada efecto allí */
  { id: 'estacion', z: 'est', cifras: [400, 7.67, 24.6, 6, 4.5] },                           /* altura, km/s, microsegundos al día, meses y milisegundos */
  { id: 'excentricidad', z: 'calc', cifras: [0.01, 22.9, 6.9] },                             /* excentricidad, nanosegundos y metros */
  { id: 'sagnac', z: 'calc', cifras: [67, 31, 207.4] },                                      /* milisegundos de viaje, metros que gira el suelo, nanosegundos */
  { id: 'nivel', z: 'ref', cifras: [465] },                                                  /* m/s del suelo en el ecuador */
  { id: 'movil', z: 'ref', cifras: [4.9, 2, 37] },                                           /* metros, la sala 2 y segundos hasta superarlos */
  { id: 'aviones', z: 'med', cifras: [1971, 2, 4, 59, 273, 40, 275] },                       /* Hafele y Keating: año, vueltas, relojes, medido y predicho */
  { id: 'optico', z: 'med', cifras: [2010, 33, 2022] },                                      /* relojes ópticos: año, centímetros, año */
];

/* Recorrido guiado. Cada parada fija una vista y lo que haga falta de ella. En «relojes»: orb, la órbita. En
   «posicion»: t, el tiempo con nombre, y rx, el receptor. */
const RECORRIDO = [
  { id: 'dos', vista: 'relojes', orb: 'gps' },
  { id: 'velocidad', vista: 'relojes', orb: 'gps' },
  { id: 'altura', vista: 'relojes', orb: 'gps' },
  { id: 'estacion', vista: 'relojes', orb: 'iss' },
  { id: 'cruce', vista: 'relojes', orb: 'cruce' },
  { id: 'lejos', vista: 'relojes', orb: 'geo' },
  { id: 'cronometro', vista: 'posicion', t: 'segundo', rx: 'perfecto' },
  { id: 'minuto', vista: 'posicion', t: 'minuto', rx: 'perfecto' },
  { id: 'dia', vista: 'posicion', t: 'dia', rx: 'perfecto' },
  { id: 'real', vista: 'posicion', t: 'dia', rx: 'real' },
  { id: 'fabrica', vista: 'posicion', t: 'dia', rx: 'real' },
];
