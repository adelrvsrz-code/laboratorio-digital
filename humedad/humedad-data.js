/* Datos de «Relativa a qué». Sin texto: todo lo que se lee está en humedad-textos.<idioma>.js.
   La física (la presión de vapor del agua, lo que le añade el aire y las cuentas de las dos salas) está en humedad-fis.js;
   aquí va lo que la exposición elige enseñar. */

/* vistas: la sala 1 es «caja» y la sala 2, «aire». Son también el enlace (#aire). */
const VISTAS = ['caja', 'aire'];

/* cada grano del dibujo es esta cantidad de agua, en gramos */
const GRANO = .1;

/* Los mandos. La temperatura, en °C: de dónde a dónde llega la exposición (por debajo de 0 °C el agua se hiela y la cuenta es
   otra; véase humedad-NOTAS.md), el paso del mando y el de las flechas con mayúsculas. El agua de la caja de la sala 1, en
   gramos: siempre un número entero de granos. La humedad relativa de partida de la sala 2, en tanto por ciento. */
const TEMP = { min: 0, max: 40, paso: .5, salto: 5 };
const AGUA = { min: 5, max: 40, paso: 5 };
const HUMEDAD = { min: 5, max: 100, paso: 1, salto: 10 };

/* La escena de partida. Sala 1: t, la temperatura de la caja; agua, los gramos que hay dentro; sin, si se le ha sacado el aire.
   Sala 2: t1 y h1, la temperatura y la humedad relativa del aire «aquí»; t2, la temperatura «allí». Son las casillas de los
   mandos: si la casilla es la del momento en que se acaba el plato, o la del punto de rocío, la página pone la temperatura
   justa (HUM.enCasilla). */
const INICIAL = { t: 10, agua: 20, sin: false, t1: 0, h1: 100, t2: 20 };

/* Los ejemplos de la sala 2: aire que sale de un sitio a t1 °C y con h1 % de humedad relativa y llega a otro a t2 °C. Son
   situaciones elegidas para la exposición, con cifras redondas; lo que sale de ellas es cálculo. El pulsado no se guarda:
   es el que coincide con los tres mandos. */
const CASOS = [
  { id: 'calefaccion', t1: 0, h1: 100, t2: 20 },
  { id: 'cristal', t1: 20, h1: 50, t2: 5 },
  { id: 'espejo', t1: 26, h1: 90, t2: 20 },
  { id: 'sotano', t1: 30, h1: 70, t2: 18 },
];

/* la gráfica: gramos de vapor por metro cúbico frente a la temperatura. gMax, hasta dónde llega el eje; marcasT (°C) y
   marcasG (gramos), las líneas con cifra; enCurva, la temperatura junto a la que se escribe el rótulo de la curva */
const GRAFICA = { gMax: 56, marcasT: [0, 10, 20, 30, 40], marcasG: [0, 20, 40], enCurva: 37 };

/* lo que solo dice la gráfica se le cuenta a quien no la ve con la curva a estas temperaturas, en °C */
const MUESTRAS = [0, 20, 40];

/* Niveles de certeza de las notas (los nombres, en los textos):
     calc  sale de la fórmula                    ref   dato o fórmula de referencia, publicado
     conv  definición: se acuerda, no se mide    mod   simplificación que hace la exposición
     eje   ejemplo elegido para la exposición */
const CERTEZAS = ['calc', 'ref', 'conv', 'mod', 'eje'];

/* «Fuera de la pantalla». cifras: las que dice el texto de cada nota, en cualquier idioma; humedad-check.js recalcula las
   que salen de la cuenta y exige que el texto diga estas y solo estas. */
const NOTAS = [
  { id: 'cuenta', z: 'ref', cifras: [97, 30, 1976, 4.9, 0, 17.4, 20, 51.3, 40, 40, 10.5] },      /* IF97 y su ecuación, Greenspan; lo que habría a 0, 20 y 40 °C, los cuarenta grados y por cuánto se multiplica */
  { id: 'precision', z: 'calc', cifras: [0, 40, 0.1, 0.3, 40, 0.15] },                           /* frente al programa de referencia: con aire, y sin aire a 40 °C, en % y en gramos */
  { id: 'definicion', z: 'conv', cifras: [100] },                                                /* qué es el 100 % */
  { id: 'aire', z: 'calc', cifras: [0.5, 30, 30.5, 30.4] },                                      /* lo que añade el aire; lo que habría a 30 °C con él y sin él */
  { id: 'tiempo', z: 'mod', cifras: [100] },                                                     /* la caja, siempre en equilibrio */
  { id: 'presion', z: 'mod', cifras: [2, 0, 20, 7, 26, 28, 100] },                               /* la sala 2, a presión constante: lo que crece el aire, y el % dejándolo crecer y sin dejarlo */
  { id: 'cero', z: 'mod', cifras: [0, 0, 40] },                                                  /* por qué de 0 a 40 °C */
  { id: 'espejo', z: 'ref', cifras: [8] },                                                       /* el higrómetro de espejo enfriado; la guía n.º 8 de la OMM */
  { id: 'casos', z: 'eje', cifras: [4, 2] },                                                     /* los cuatro ejemplos de la sala 2 */
  { id: 'salon', z: 'calc', cifras: [50, 20, 50, 430] },                                         /* 50 m³ a 20 °C y 50 %: unos 430 g */
];

/* Recorrido guiado. Cada parada fija una vista y todo lo de ella, para que dé lo mismo llegar hacia delante que hacia
   atrás: en «caja», t, agua y sin; en «aire», t1, h1 y t2. Son casillas de los mandos: la de 22,5 °C es la del momento en
   que se acaba el plato de 20 g, y la de 9,5 °C, la del punto de rocío del aire a 20 °C y 50 %. */
const RECORRIDO = [
  { id: 'caja', vista: 'caja', t: 10, agua: 20, sin: false },
  { id: 'calentar', vista: 'caja', t: 20, agua: 20, sin: false },
  { id: 'acaba', vista: 'caja', t: 22.5, agua: 20, sin: false },
  { id: 'baja', vista: 'caja', t: 30, agua: 20, sin: false },
  { id: 'relativa', vista: 'caja', t: 40, agua: 20, sin: false },
  { id: 'sinaire', vista: 'caja', t: 30, agua: 20, sin: true },
  { id: 'calefaccion', vista: 'aire', t1: 0, h1: 100, t2: 20 },
  { id: 'rocio', vista: 'aire', t1: 20, h1: 50, t2: 9.5 },
  { id: 'cristal', vista: 'aire', t1: 20, h1: 50, t2: 5 },
  { id: 'sotano', vista: 'aire', t1: 30, h1: 70, t2: 18 },
  { id: 'desierto', vista: 'aire', t1: 35, h1: 20, t2: 5 },
];
