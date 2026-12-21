/* Datos de «Por qué el cielo es azul». Sin texto: todo lo que se lee está en cielo-textos.<idioma>.js.
   Las tablas del Sol, del ojo y del ozono por bandas están en cielo-tablas.js (TABLAS), que escribe
   cielo-tablas-gen.js a partir de sus fuentes; las fórmulas, en cielo-fis.js (CIELO) y, la atmósfera, en la base
   (ATM76, de base-atm.js). Aquí va lo que la exposición elige enseñar. */

/* vistas: la sala 1 es «rayo» (un rayo de sol cruza el aire) y la sala 2, «cielo» (media bóveda). Son también el
   enlace (#cielo). */
const VISTAS = ['rayo', 'cielo'];

/* Sala 1. El mando dice cuánto aire cruza el rayo, en veces el que hay sobre nuestras cabezas: de 1 (el Sol en el
   cenit) a lo que cruza cuando se le ve en el horizonte, que no se teclea: lo calcula CIELO.masaRefractada(0), con la
   refracción del aire, y son unas 38. El mando es logarítmico, con `pasos` posiciones; tecla, las que avanza cada
   pulsación de flecha. ALTURAS: las alturas del Sol sobre el horizonte, en grados, que tienen marca en el mando y
   nombre en el enlace (#rayo&alt=5); la primera es la de partida. */
const MASA = { pasos: 400, tecla: 4 };
const ALTURAS = [90, 30, 10, 5, 2, 0];
/* los dos colores que se comparan en las lecturas, en nm: un azul y un rojo */
const COLOR = { azul: 450, rojo: 700 };
/* los dos interruptores: gris, un aire que desviara todos los colores por igual; plano, un Sol que diera lo mismo en
   todos */
const SUPUESTOS = ['gris', 'plano'];
/* el dibujo de la sala 1: nm que abarca el eje del espectro y cada cuántos lleva cifra; cuántos tramos tiene el
   dibujo del rayo */
const ESPECTRO = { desde: 380, hasta: 780, marcas: [400, 500, 600, 700], tramos: 96 };

/* Sala 2. SOL: la altura del Sol sobre el horizonte, en grados; de −6 (donde acaba el crepúsculo civil) al cenit.
   SOLES: alturas con nombre. */
const SOL = { min: -6, max: 90, paso: 0.5, tecla: 1, inicial: 60 };
const SOLES = [{ id: 'alto', e: 60 }, { id: 'bajo', e: 10 }, { id: 'puesta', e: 0 }, { id: 'azul', e: -4 }];
/* AIRE: cuánto aire queda encima, en veces el que hay sobre el nivel del mar. Por debajo de 1 es subir (a la
   altitud donde queda encima esa parte del aire: CIELO.altitudDe); por encima, una atmósfera con más aire.
   LUGARES: los que tienen marca, de menos a más aire; cada uno se da por su altitud, z, en km, o por su parte del
   aire, f. everest: 8 848,86 m (medición de China y Nepal, 2020). avion: un avión de línea en crucero. globo: un
   globo estratosférico. nada: por encima de todo el aire que cuenta el modelo. */
const AIRE = { min: 0, max: 2, paso: 0.01, inicial: 1 };
const LUGARES = [
  { id: 'nada', f: 0 },
  { id: 'globo', z: 35 },
  { id: 'avion', z: 11 },
  { id: 'everest', z: 8.84886 },
  { id: 'mar', f: 1 },
  { id: 'doble', f: 2 },
];
/* Las tres lecturas del cielo, todas en la vertical del Sol: el cenit, el horizonte y el disco. */
const PUNTOS = ['cenit', 'horizonte', 'disco'];
/* Con qué finura se calcula. IMAGEN: la rejilla del cielo (columnas × filas; solo se calcula media, la otra es su
   reflejo), los puntos de cada línea de visión, de cuántas en cuántas se agrupan las bandas de TABLAS y el mapa de
   píxeles al que se lleva; hay una gruesa, para mientras se arrastra, y una fina, para cuando se suelta. LECTURA:
   las cifras se calculan aparte, con todas las bandas y muchos más puntos. SUELO: grados bajo el horizonte que
   abarca la franja de abajo, por la que se pone el Sol. DISCO: radio mínimo, en píxeles, con que se dibuja el Sol
   (a su tamaño, 0,53° de diámetro, sería un punto). ACIMUT: los grados de horizonte que se ven a cada lado del Sol;
   la imagen se calcula con todos (max, media bóveda) y, donde la pantalla es estrecha y alta, se enseña su parte
   central, hasta min, para que el cielo no quede en una tira. */
const IMAGEN = {
  gruesa: { W: 40, H: 24, pasos: 24, bandas: 8, Wo: 256, Ho: 128 },
  fina: { W: 80, H: 44, pasos: 40, bandas: 4, Wo: 512, Ho: 256 },
  espera: 140,                     /* ms sin cambios antes de afinar */
};
const LECTURA = { pasos: 400, bandas: 1 };
const SUELO = 9, DISCO = { diametro: 0.533, minimo: 6 }, ACIMUT = { min: 50, max: 90 };

/* Cómo se nombra un color: el nombre del color puro al que equivale, según su longitud de onda. TONOS: [hasta qué
   nm, nombre]; los límites son un convenio (no hay frontera entre el azul y el verde). PUREZA: por debajo de
   `blanco` se dice «casi blanco» y no se nombra un tono; por encima de `puro`, «casi puro». */
const TONOS = [[450, 'violeta'], [490, 'azul'], [510, 'cian'], [565, 'verde'], [585, 'amarillo'], [625, 'naranja'], [Infinity, 'rojo']];
const PUREZA = { blanco: 0.05, puro: 0.9 };

/* Con qué se compara el color que sale en la sala 1. Smith (American Journal of Physics, 2005) busca el color puro
   que, mezclado con blanco, iguala la luz del cielo: 474 nm para un cielo ideal, que solo desvía la luz, y 476 nm
   para un cielo medido. La comprobación exige que lo de aquí no se aparte de eso más de `margen` nm. */
const SMITH = { ideal: 474, medido: 476, margen: 4 };

/* Niveles de certeza de las notas: ref, valor de referencia; norma, lo fija una norma; convenio, una elección
   razonable y declarada entre varias posibles; med, medida de laboratorio; calc, cálculo a partir de datos de
   referencia, que la comprobación repite; modelo, sale de un modelo simplificado. */
const CERTEZAS = ['ref', 'norma', 'convenio', 'med', 'calc', 'modelo'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma (cielo-check.js
   lo exige y recalcula las que salen de la física); las fuentes están en cielo-NOTAS.md. */
const NOTAS = [
  { id: 'modelo', z: 'modelo', cifras: [2] },                                   /* la sala del cielo */
  { id: 'desvio', z: 'ref', cifras: [1999, 450, 700, 6.07, 5.86] },             /* Bodhaine y otros; los dos colores; veces; con la cuarta potencia */
  { id: 'aire', z: 'convenio', cifras: [1976, 8.5, 86, 250000] },               /* la atmósfera estándar; km de aire como el del suelo; km del techo; lo que queda encima */
  { id: 'masa', z: 'calc', cifras: [38, 35, 1989, 37.92] },                     /* con refracción y en línea recta; Kasten y Young y su cifra */
  { id: 'sol', z: 'ref', cifras: [2, 2021, 2023, 5, 380, 780] },                /* la versión del espectro de referencia y sus dos artículos; nm de cada banda y de los extremos */
  { id: 'ojo', z: 'norma', cifras: [1931, 2, 60, 477, 2005, 474, 476, 2006, 2000] },  /* el observador y sus grados; el Sol y el tono; Smith: teoría y medida; los conos: la CIE y Stockman y Sharpe */
  { id: 'ozono', z: 'med', cifras: [600, 2014, 300, 3, 22] },                   /* nm del máximo; la medida; unidades Dobson; mm; km del máximo */
  { id: 'crepusculo', z: 'modelo', cifras: [1953, 4, 2011] },                   /* Hulburt; grados bajo el horizonte; Lee y otros */
  { id: 'pantalla', z: 'norma', cifras: [1e6, 0.53] },                          /* veces; el diámetro del Sol, en grados */
  { id: 'fuera', z: 'modelo', cifras: [6] },                                    /* grados bajo el horizonte donde acaba */
];

/* Recorrido guiado. Cada parada fija una vista y lo que haga falta de ella. En «rayo»: alt, la altura del Sol (de
   ALTURAS); gris y plano, los interruptores; foco, si la parada habla del ojo: cuando no caben los dos dibujos, se
   queda el suyo. En «cielo»: sol, la altura del Sol; ozono (si falta, lo hay) y lugar (si falta, el nivel del mar). */
const RECORRIDO = [
  { id: 'rayo', vista: 'rayo', alt: 90 },
  { id: 'desviado', vista: 'rayo', alt: 90 },
  { id: 'ojo', vista: 'rayo', alt: 90, foco: 'ojo' },
  { id: 'plano', vista: 'rayo', alt: 90, plano: true, foco: 'ojo' },
  { id: 'gris', vista: 'rayo', alt: 90, gris: true },
  { id: 'rojo', vista: 'rayo', alt: 0 },
  { id: 'boveda', vista: 'cielo', sol: 60 },
  { id: 'puesta', vista: 'cielo', sol: 0 },
  { id: 'azul', vista: 'cielo', sol: -4 },
  { id: 'sinozono', vista: 'cielo', sol: -4, ozono: false },
  { id: 'arriba', vista: 'cielo', sol: 60, lugar: 'globo' },
];
