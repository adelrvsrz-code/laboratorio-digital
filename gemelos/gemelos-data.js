/* Datos de «El gemelo que vuelve más joven». Sin texto: todo lo que se lee está en gemelos-textos.<idioma>.js.
   Las fórmulas están en gemelos-fis.js (REL) y, para las dos órbitas, en reloj-fis.js (FIS), el de «El reloj que
   adelanta», que se carga tal cual; aquí va lo que la exposición elige enseñar. */

/* vistas: la sala 1 es «luz» (el reloj de luz) y la sala 2, «viaje» (la ida y vuelta). Son también el enlace (#viaje). */
const VISTAS = ['luz', 'viaje'];

/* Velocidades con nombre, de la más lenta a la más rápida. Cada una se da como la publica su fuente, y de ahí se
   deduce lo demás (gemelos-app.js y gemelos-check.js lo hacen igual):
     v        metros por segundo
     mph      millas por hora
     vueltas, dias   una órbita circular que da `vueltas` vueltas cada `dias` días sidéreos (FIS, de reloj-fis.js)
     h        una órbita circular a `h` km sobre el ecuador (FIS)
     beta     fracción de la velocidad de la luz
     gamma    el factor de dilatación
     E, m     energía total y masa, en GeV
   optico: los relojes ópticos de Chou y otros (2010), que notaron la dilatación a menos de 10 m/s. avion: un avión de
   línea en crucero, unos 900 km/h. gps, iss: las mismas órbitas que en «El reloj que adelanta». parker: la sonda
   Parker Solar Probe en su paso más cercano al Sol, el 24 de diciembre de 2024 (NASA). litio: los iones de litio de
   Botermann y otros (2014). nave: la de la sala 2. muon: los muones de la atmósfera que midieron Frisch y Smith
   (1963). anillo: los muones del anillo de almacenamiento del CERN (Bailey y otros, 1977). lhc: un protón del LHC
   a 6,8 TeV, los que llevó de 2022 a 2026; su masa, 0,93827208816 GeV, es la de CODATA 2018.
     medido   si a esa velocidad se ha medido lo que atrasa un reloj: true, lo medido es lo que da la fórmula, y la
              lectura dice que la cifra está calculada y medida; false, lo medido es otra cosa (los muones se frenan al
              bajar), y la cifra está solo calculada. Lo que se midió lo dice T.medido. Las demás no lo llevan: la
              exposición no trae de ellas ninguna medida de la parte de la velocidad sola */
const VELOCIDADES = [
  { id: 'optico', v: 10, medido: true },
  { id: 'avion', v: 250 },
  { id: 'gps', vueltas: 2, dias: 1 },
  { id: 'iss', h: 400 },
  { id: 'parker', mph: 430000 },
  { id: 'litio', beta: 0.338, medido: true },
  { id: 'nave', beta: 0.8 },
  { id: 'muon', beta: 0.995, medido: false },
  { id: 'anillo', gamma: 29.33, medido: true },
  { id: 'lhc', E: 6800, m: 0.93827208816 },
];
/* el mando de velocidad de la sala 1 es logarítmico en γ − 1: de 10^min a 10^max, con `pasos` posiciones; tecla, las
   que avanza cada pulsación de flecha; inicial, la velocidad con nombre de partida */
const VEL = { min: -16, max: 4, pasos: 1000, tecla: 5, inicial: 'nave' };
/* por debajo de este γ − 1 la lectura habla de lo que el reloj atrasa al día; por encima, de lo que dura su segundo */
const LENTO = 0.01;

/* La gráfica de la sala 1: la velocidad (eje vertical, logarítmico) frente a lo que se alarga cada segundo del reloj
   que se mueve (eje horizontal, el del mando). vMin: la velocidad más baja que abarca, en m/s; sobra: décadas por
   encima de la velocidad de la luz, para ver por dónde se sale la fórmula de los satélites; marcasX: exponentes de
   γ − 1 con cifra (10⁻¹⁵ es un femtosegundo de más por segundo); marcasY: velocidades con cifra, en m/s; rotulos: las
   velocidades cuyo nombre se escribe junto a la curva, por orden de preferencia */
const GRAFICA = {
  vMin: 1, sobra: 0.55, marcasX: [-15, -12, -9, -6, -3, 0, 3], marcasY: [1, 1e3, 1e6],
  rotulos: ['gps', 'lhc', 'optico', 'parker', 'nave', 'avion', 'anillo', 'litio', 'iss', 'muon'],
};
/* el dibujo de los relojes de luz: tic, segundos de verdad que dura un tic del reloj quieto; quieto, los tics que
   se enseñan cuando no hay movimiento (prefers-reduced-motion) */
const RELOJ = { tic: 1.2, quieto: 100 };

/* Sala 2. V: la velocidad de la nave, en unidades de c. D: la distancia a la estrella, en años luz. DESDE: los puntos
   de vista (casa; la nave a la ida; la nave a la vuelta). CAPAS: lo que se dibuja encima de las dos líneas (solo los
   cumpleaños; el «ahora» de la nave; los destellos de luz). MARCAS: como mucho `max` cumpleaños en la línea de casa;
   si no caben de año en año, van de `pasos` en `pasos`. CAMBIO: milisegundos que dura el paso de un punto de vista
   a otro. */
const V = { min: 0.1, max: 0.99, paso: 0.01, inicial: 0.8 };
const D = { min: 1, max: 20, paso: 0.5, inicial: 4 };
const DESDE = ['casa', 'ida', 'vuelta'];
const CAPAS = ['marcas', 'ahora', 'luz'];
const MARCAS = { max: 24, pasos: [1, 2, 5, 10, 20, 50] };
const CAMBIO = { ms: 1100 };

/* Lo medido que citan las notas y que la comprobación usa para sus cuentas (las fuentes, en gemelos-NOTAS.md).
   MUON: vida media en reposo, en segundos (Particle Data Group, 2025). ANILLO: el anillo de muones del CERN: vidas
   medias medidas, en microsegundos, de los muones positivos y negativos (Bailey y otros, 1977), y su radio en metros
   (un imán de 14 m de diámetro). MONTE: Frisch y Smith (1963): altura del monte Washington sobre el nivel del mar,
   en metros, muones por hora arriba y abajo, y el factor medio que midieron, con su margen: menor que el de arriba,
   porque el aire los frena al bajar. Los que cabría esperar abajo si su reloj no atrasara no se teclean: los calcula
   la comprobación. */
const MUON = { vida: 2.1969811e-6 };
const ANILLO = { mas: 64.419, menos: 64.368, radio: 7 };
const MONTE = { alto: 1917, arriba: 563, abajo: 412, factor: 8.8, mas: 0.8 };

/* Niveles de certeza de las notas: exacto, resultado exacto de las fórmulas, que la comprobación mide; calc, cálculo
   a partir de datos de referencia, que la comprobación repite; ref, dato de referencia; med, medida experimental. */
const CERTEZAS = ['exacto', 'calc', 'ref', 'med'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma (gemelos-check.js
   lo exige y recalcula las que salen de la física); las fuentes están en gemelos-NOTAS.md. */
const NOTAS = [
  { id: 'factor', z: 'exacto', cifras: [0.6, 1.25, 0.8, 1.667, 3, 5] },                      /* dos velocidades y su factor; tics de uno y de otro */
  { id: 'luz', z: 'ref', cifras: [1887, 299792458, 1983] },                                  /* Michelson y Morley; c; el metro */
  { id: 'satelite', z: 'calc', cifras: [3.87, 7.2, 12000e6, 1, 0.115] },                     /* km/s, µs al día, un tic de cada…; 1 % a 0,115 c */
  { id: 'optico', z: 'med', cifras: [2010, 2, 10, 36] },                                     /* año, relojes, m/s, km/h */
  { id: 'parker', z: 'calc', cifras: [24, 2024, 192, 17.8] },                                /* día y año, km/s, milisegundos al día */
  { id: 'litio', z: 'med', cifras: [2014, 0.338, 2.3, 1000e6] },                             /* año, v/c, partes en mil millones */
  { id: 'muones', z: 'med', cifras: [1963, 0.995, 1917, 563, 412, 30, 2.2, 8.8, 0.8] },      /* año, v/c, metros, muones por hora, microsegundos, factor y margen */
  { id: 'anillo', z: 'med', cifras: [1977, 14, 29.33, 2.2, 64.4, 2, 1000] },                 /* año, metros, factor, µs en reposo y en el anillo, acuerdo */
  { id: 'aceleracion', z: 'calc', cifras: [1e18, 3] },                                       /* veces la gravedad; tres relojes */
  { id: 'esquina', z: 'calc', cifras: [0.8, 1, 2.1, 2.6] },                                  /* v/c, g, años de a bordo y de casa */
  { id: 'contraccion', z: 'exacto', cifras: [0.8, 4, 2.4, 3, 1] },                           /* v/c, años luz, años luz desde la nave, años de ida; la sala 1 */
  { id: 'ver', z: 'exacto', cifras: [0.8, 3] },                                              /* v/c y el factor Doppler */
  { id: 'lhc', z: 'calc', cifras: [2022, 2026, 6.8, 7250, 2.85, 2, 120] },                    /* años, TeV, factor, m/s que faltan, horas por segundo, veces c */
];

/* Recorrido guiado. Cada parada fija una vista y lo que haga falta de ella. En «luz»: vel, la velocidad con nombre, y
   foco, si la parada habla de los relojes y no de la gráfica: cuando no caben los dos dibujos, se queda el suyo.
   En «viaje»: v y d, la velocidad y la distancia; desde, el punto de vista; capa. */
const RECORRIDO = [
  { id: 'reloj', vista: 'luz', vel: 'nave', foco: 'relojes' },
  { id: 'zigzag', vista: 'luz', vel: 'nave', foco: 'relojes' },
  { id: 'lento', vista: 'luz', vel: 'gps' },
  { id: 'medido', vista: 'luz', vel: 'litio' },
  { id: 'techo', vista: 'luz', vel: 'lhc' },
  { id: 'viaje', vista: 'viaje', v: 0.8, d: 4, desde: 'casa', capa: 'marcas' },
  { id: 'paradoja', vista: 'viaje', v: 0.8, d: 4, desde: 'ida', capa: 'marcas' },
  { id: 'ahora', vista: 'viaje', v: 0.8, d: 4, desde: 'casa', capa: 'ahora' },
  { id: 'destellos', vista: 'viaje', v: 0.8, d: 4, desde: 'casa', capa: 'luz' },
  { id: 'hecho', vista: 'luz', vel: 'anillo' },
];
