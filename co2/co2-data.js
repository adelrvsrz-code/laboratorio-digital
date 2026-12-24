/* Datos de «Cuánto tarda en irse el CO₂». Sin texto: todo lo que se lee está en co2-textos.<idioma>.js. Las cuentas están
   en co2-fis.js (CO2) y las series de los modelos y del carbono 14, en co2-tablas.js (TABLAS); aquí va lo que la
   exposición elige enseñar, con las cifras tal como las publica cada fuente. Las fuentes, en co2-NOTAS.md. */

/* vistas: la sala 1 es «pulso» (cien granos y dónde están según pasa el tiempo), la sala 2 «molecula» (por qué también es
   verdad que una molécula dura cuatro años en el aire) y la sala 3 «mar» (por qué el mar no se lo lleva todo). Son también
   el enlace (#molecula). */
const VISTAS = ['pulso', 'molecula', 'mar'];

/* Los momentos por los que pasa el mando de la sala 1, en años después de soltarlo: el día mismo, los primeros años y, desde
   ahí, los mismos números redondos en cada década, hasta los 100 000. Los guarda el enlace (t=1000). */
const DECADA = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30, 32, 35, 38, 40, 42, 45, 48, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
const TIEMPOS = [0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 9].concat(...[1, 10, 100, 1000].map(k => DECADA.map(v => v * k)), 1e5);
/* los que se ofrecen con ficha y, si cabe, se dejan dibujados: un bloque de granos en cada uno */
const FECHAS = [0, 20, 100, 1000, 10000, 100000];
/* El eje del tiempo de la sala 1 es logarítmico desde el primer año; lo que va del día en que se suelta a ese primer año
   ocupa la fracción `cero` del ancho, en línea recta. cambio: el año en que acaban los modelos de Joos y otros y siguen los
   estudios largos. RITMO: lo que tarda el tiempo en pasar solo, en ms por década en la
   sala 1 (y por ese primer año, `primero`) y en ms por año en la sala 2. Con movimiento reducido va de ficha en ficha
   (o de `saltos` en `saltos` años, en la sala 2) y se queda `parada` ms en cada una */
const EJE = { max: 1e5, cero: .05, cambio: 1e3 };
const RITMO = { decada: 3400, primero: 900, ano: 130, saltos: 10, parada: 1500 };

/* Cuánto se suelta, en kg de CO₂. deposito: 50 litros de gasolina, a 8,887 kg por galón (la agencia de medio ambiente de
   Estados Unidos). mundo: lo que emitió el mundo en 2025, 42 800 millones de toneladas (Global Carbon Project). pulso: las
   100 GtC de los estudios. La parte que queda es la misma en los tres: es la de un pulso de hasta 100 GtC. */
const LITROS = 50;
const CANTIDADES = [
  { id: 'deposito', kg: LITROS * 8.887 / 3.785411784 },
  { id: 'mundo', kg: 42.8e12 },
  { id: 'pulso', kg: 100e12 * CO2.MASA },
];

/* Lo que hay en el aire, en ppm. antes: antes de la industria, la cifra redonda de siempre. pulso: el aire sobre el que
   Joos y otros sueltan su pulso, el de 2010. hoy: la media mundial de 2025 (425,6). doble: el doble que antes. */
const AIRES = [{ id: 'antes', ppm: 280 }, { id: 'pulso', ppm: 389 }, { id: 'hoy', ppm: 426 }, { id: 'doble', ppm: 560 }];

/* Los estudios que llegan a los 100 000 años. c: su curva, como suma de exponenciales [a0, [a, τ], …]; k: por lo que hay
   que multiplicarla para que diga qué parte de lo emitido queda en el aire; puntos: si el estudio solo da unas fechas,
   [años, % que queda]. gtc: lo que sueltan, en GtC, siempre sobre el aire de antes de la industria.
     berna     Jeltsch-Thömmes y Joos (2020), tabla 2, WEA500
     potsdam   Kaufhold y otros (2025), tabla E2, PULSE500 y PULSE1000. Sus coeficientes son fracciones de la concentración
               máxima (516 y 752 ppm), no de lo emitido, aunque su ecuación 5 diga otra cosa: k lo deshace
     archer    Archer (2005), tabla 1, con todos los procesos: a los 1 000, 10 000 y 100 000 años */
const ESTUDIOS = [
  { id: 'berna', de: 'berna', gtc: 500, c: [.008, [.044, 68521], [.112, 5312], [.224, 362], [.310, 47], [.297, 6]] },
  { id: 'potsdam500', de: 'potsdam', gtc: 500, c: [0, [.14, 290], [.02, 18213], [.04, 151392]], k: 516 * CO2.PPM / 500 },
  { id: 'potsdam1000', de: 'potsdam', gtc: 1000, c: [0, [.22, 322], [.02, 5440], [.07, 107949]], k: 752 * CO2.PPM / 1000 },
  { id: 'archer300', de: 'archer', gtc: 300, puntos: [[1e3, 16.8], [1e4, 9.8], [1e5, 6.7]] },
  { id: 'archer1000', de: 'archer', gtc: 1000, puntos: [[1e3, 19.2], [1e4, 9.9], [1e5, 6.5]] },
];

/* Las cinco respuestas a «¿cuánto tarda?», en años, para marcarlas en la gráfica: lo que pasa en el aire una molécula
   cualquiera, y cuándo se ha ido la mitad del exceso, cuándo queda la cuarta parte (a los 1 000 años, donde acaban los
   modelos: 25 ± 9), cuándo la décima (entre el estudio más rápido y el más lento) y hasta dónde llegan los estudios, que
   todavía encuentran algo. prio: cuál se escribe antes si no caben todas. */
const RESPUESTAS = [
  { id: 'molecula', prio: 2 }, { id: 'mitad', prio: 1 }, { id: 'cuarto', prio: 3 }, { id: 'decimo', prio: 4 }, { id: 'todo', prio: 5 },
];

/* La sala 2. El aire de 2010 y el pulso de los estudios, con un grano por cada ppm. tuyos: qué parte de las moléculas que se
   sueltan sigue en el aire: la respuesta del modelo de Berna a un pulso de solo carbono 14 (Jeltsch-Thömmes y Joos, 2020,
   tabla 2, ¹⁴C only), que no cambia la cantidad de CO₂. max: hasta cuándo se mira, en años, de uno en uno; mucho: lo que
   saltan las flechas de arriba y abajo, y las otras con mayúsculas. semilla: la de los sitios que ocupan. bomba: el año
   del máximo, desde el que se cuenta el carbono 14 de las bombas, y el año con el que se compara, de antes de las pruebas
   grandes. */
const MOLECULA = { aire: 389, pulso: 47, tuyos: [.001, [.017, 7510], [.082, 209], [.274, 15], [.629, 4]], max: 100, mucho: 10, semilla: 14, bomba: { maximo: 1964, antes: 1950 } };
/* Lo que pasa cada año del aire a la tierra y al mar (y casi lo mismo de vuelta) y lo que hay en el aire, en GtC: figura 2
   del Global Carbon Budget 2026. Lo que hay es de 2025; lo que pasa es el intercambio natural, para el que cita al IPCC
   (2021), y no una media de 2016 a 2025 */
const INTERCAMBIO = { tierra: 130, mar: 80, aire: 904 };

/* La sala 3. El mar de la cuenta: temperatura (°C), salinidad y alcalinidad (µmol/kg) medias del océano (Sarmiento y Gruber,
   2006, tabla 8.2.4) y su masa (kg): 1,3324·10⁹ km³ (Charette y Smith, 2010) a 1 036 kg/m³. ppm: el aire con el que estaba
   en equilibrio antes de la industria. gtc: lo que se suelta. El mando va de min a max, en ppm; las flechas lo mueven de
   `tecla` en `tecla` (con mayúsculas, de `mucho` en `mucho`) y, junto a un aire con nombre, a menos de `iman`, se queda
   en él */
const MAR = { T: 3.6, S: 34.73, TA: 2364, kg: 1.38e21, ppm: 280, gtc: 100, min: 280, max: 1000, tecla: 5, mucho: 50, iman: 4 };
/* Qué hace el mar con el gas: solo disolverlo; además, reaccionar con él; y, a la larga, reponer con caliza lo que gasta */
const MODOS = ['disolver', 'reaccionar', 'caliza'];

/* con qué se empieza en cada sala */
const INICIAL = { t: 100, q: 'deposito', y: 20, tuyos: true, bomba: false, ppm: 426, modo: 'reaccionar' };

/* Niveles de certeza de las notas: mod, lo que calculan modelos publicados, con su margen; calc, una cuenta que hace esta
   página y la comprobación repite; med, una medida; est, una estimación con margen; ref, el valor que da su fuente;
   convenio, una elección razonable y declarada entre varias posibles. */
const CERTEZAS = ['mod', 'calc', 'med', 'est', 'ref', 'convenio'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma, y ninguna más
   (co2-check.js lo exige y las vuelve a calcular). */
const NOTAS = [
  { id: 'pulso', z: 'mod', cifras: [2013, 15, 9, 1000, 1e11, 2010, 389, 2] },             /* el estudio; cuántos modelos, y cuántos llegan al final; lo que sueltan, sobre qué aire; las desviaciones */
  { id: 'cola', z: 'mod', cifras: [1000, 3, 1e5, 2005, 2020, 2025, 3e11, 1e12] },         /* desde cuándo; cuántos estudios, hasta cuándo y de qué año; de cuánto a cuánto sueltan */
  { id: 'salto', z: 'mod', cifras: [1000, 2013, 15, 5, 25, 9, 3] },                       /* lo que queda entonces sobre un aire y sobre el otro, con su margen; la sala */
  { id: 'granos', z: 'convenio', cifras: [100] },
  { id: 'cuanto', z: 'ref', cifras: [2.35, 50, 117, 2025, 42.8e9, 1e11, 366e9, 3] },      /* kg por litro, litros y kg; el mundo; el pulso en carbono y en CO₂; los casos */
  { id: 'cien', z: 'ref', cifras: [1990, 50, 200, 2001, 100, 2] },                        /* los informes y lo que decía el primero; el plazo; «las dos cosas» */
  { id: 'molecula', z: 'est', cifras: [4, 130e9, 80e9, 904e9, 4.3, 2021, 2013] },         /* lo que sale cada año y lo que hay, en toneladas de carbono; lo uno entre lo otro; los dos informes */
  { id: 'tuyos', z: 'mod', cifras: [2020, 14] },
  { id: 'bombas', z: 'med', cifras: [14, 2017, 2015, 1950, 1964, 100] },                  /* el estudio y hasta dónde llega; con qué se compara, y el máximo */
  { id: 'quimica', z: 'calc', cifras: [17, 1000, 15, 5, 2010, 25, 9] },                   /* lo que da la cuenta y lo que dan los modelos, sobre un aire y sobre el otro */
  { id: 'carbonato', z: 'calc', cifras: [560, 58] },
  { id: 'caliza', z: 'mod', cifras: [5000, 69000, 2] },                                   /* los dos tiempos largos del modelo de Berna */
  { id: 'fuera', z: 'convenio', cifras: [] },
];

/* Recorrido guiado. Cada parada fija una sala y lo que haga falta de ella; lo que no dice vale lo de INICIAL. En «pulso»: t,
   los años, que son uno de TIEMPOS. En «molecula»: y, los años, y bomba, si se ven las medidas del carbono 14. En «mar»:
   ppm y modo. */
const RECORRIDO = [
  { id: 'cien', vista: 'pulso', t: 0 },
  { id: 'mitad', vista: 'pulso', t: 45 },
  { id: 'siglo', vista: 'pulso', t: 100 },
  { id: 'mil', vista: 'pulso', t: 1000 },
  { id: 'salto', vista: 'pulso', t: 1100 },
  { id: 'diezmil', vista: 'pulso', t: 10000 },
  { id: 'cienmil', vista: 'pulso', t: 100000 },
  { id: 'cuatro', vista: 'molecula', y: 0 },
  { id: 'tuyos', vista: 'molecula', y: 20 },
  { id: 'bombas', vista: 'molecula', y: 20, bomba: true },
  { id: 'disolver', vista: 'mar', ppm: 280, modo: 'disolver' },
  { id: 'reaccionar', vista: 'mar', ppm: 280, modo: 'reaccionar' },
  { id: 'gasta', vista: 'mar', ppm: 426, modo: 'reaccionar' },
  { id: 'caliza', vista: 'mar', ppm: 426, modo: 'caliza' },
  { id: 'entonces', vista: 'pulso', t: 100 },
];
