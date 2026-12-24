/* Datos de «El árbol que no cabe». Sin texto: todo lo que se lee está en abuelos-textos.<idioma>.js. Las cuentas están
   en abuelos-mat.js (ABU); aquí va lo que la exposición elige enseñar, cada cifra como la publica su fuente. Las
   fuentes, con lo que se ha contrastado de cada una, están en abuelos-NOTAS.md. */

/* vistas: la sala 1 es «cuenta» (los puestos del árbol frente a la gente que había), la sala 2, «pueblo» (un árbol
   de verdad y un pueblo simulado) y la sala 3, «herencia» (cuáles de los antepasados dejan ADN). Son también el
   enlace (#cuenta&g=29). */
const VISTAS = ['cuenta', 'pueblo', 'herencia'];

/* El día en que se cerró el catálogo. Solo sirve para enlazar una fecha con «Hace cuánto», que cuenta «hace» desde
   el día en que se abre la página (abuelos-app.js usa ese día, si es posterior). */
const HOY = [2026, 12, 16];

/* Niveles de certeza. mat: cuenta exacta; doc: consta en documentos; med: medida publicada; est: estimación;
   mod: resultado de un modelo, que vale lo que valgan sus supuestos. */
const CERTEZAS = ['mat', 'doc', 'med', 'est', 'mod'];

/* ---------- sala 1: la cuenta ---------- */
/* La persona de la que sale el árbol nace en NACE.def, y cada generación queda ANOS.def años más atrás. Los dos se
   pueden cambiar entre min y max, de paso en paso. G: la generación elegida; llega hasta donde llega la tabla de
   población con la generación más larga. */
const NACE = { min: 1940, max: 2020, paso: 10, def: 2000 };
const ANOS = { min: 25, max: 35, paso: 1, def: 30 };
const G = { min: 1, max: 250, def: 29 };
/* Lo que se ve del eje del tiempo, en años: cerca (lo de siempre al entrar), el tope al alejarse y lo menos que se
   acerca; aire: años que se dejan a la derecha del nacimiento; ms: lo que dura un cambio de vista.
   Y: el eje de las cantidades, en potencias de diez. */
const EJE = { cerca: 1500, lejos: 8600, min: 400, aire: 60, ms: 700 };
const Y = { min: 0, max: 13 };

/* Población del mundo antes de 1950: la tabla «Historical Estimates of World Population» de la Oficina del Censo de
   Estados Unidos (revisada el 4-12-2025), que reúne las estimaciones de Biraben, Durand, Haub, McEvedy y Jones,
   Thomlinson y Naciones Unidas y da, para cada año, la más baja y la más alta. En millones; a: el año (negativo, antes
   de Cristo); con una sola cifra, la tabla no da intervalo. */
const CENSO = [
  { a: -10000, lo: 1, hi: 10 }, { a: -8000, lo: 5, hi: 5 }, { a: -6500, lo: 5, hi: 10 }, { a: -5000, lo: 5, hi: 20 },
  { a: -4000, lo: 7, hi: 7 }, { a: -3000, lo: 14, hi: 14 }, { a: -2000, lo: 27, hi: 27 }, { a: -1000, lo: 50, hi: 50 },
  { a: -500, lo: 100, hi: 100 }, { a: -400, lo: 162, hi: 162 }, { a: -200, lo: 150, hi: 231 }, { a: 1, lo: 170, hi: 400 },
  { a: 200, lo: 190, hi: 256 }, { a: 400, lo: 190, hi: 206 }, { a: 500, lo: 190, hi: 206 }, { a: 600, lo: 200, hi: 206 },
  { a: 700, lo: 207, hi: 210 }, { a: 800, lo: 220, hi: 224 }, { a: 900, lo: 226, hi: 240 }, { a: 1000, lo: 254, hi: 345 },
  { a: 1100, lo: 301, hi: 320 }, { a: 1200, lo: 360, hi: 450 }, { a: 1250, lo: 400, hi: 416 }, { a: 1300, lo: 360, hi: 432 },
  { a: 1340, lo: 443, hi: 443 }, { a: 1400, lo: 350, hi: 374 }, { a: 1500, lo: 425, hi: 540 }, { a: 1600, lo: 545, hi: 579 },
  { a: 1650, lo: 470, hi: 545 }, { a: 1700, lo: 600, hi: 679 }, { a: 1750, lo: 629, hi: 961 }, { a: 1800, lo: 813, hi: 1125 },
  { a: 1850, lo: 1128, hi: 1402 }, { a: 1900, lo: 1550, hi: 1762 }, { a: 1910, lo: 1750, hi: 1750 }, { a: 1920, lo: 1860, hi: 1860 },
  { a: 1930, lo: 2070, hi: 2070 }, { a: 1940, lo: 2300, hi: 2300 }, { a: 1950, lo: 2400, hi: 2558 },
];
/* Población del mundo desde 1955: Naciones Unidas, World Population Prospects 2024, a 1 de julio de cada año (leída en
   Our World in Data). En personas. De 1950 da 2 493 092 852, dentro del intervalo de la tabla anterior. */
const ONU = [
  [1955, 2740213796], [1960, 3015470889], [1965, 3334533710], [1970, 3694683794], [1975, 4070735279], [1980, 4447606240],
  [1985, 4868943457], [1990, 5327803106], [1995, 5758878977], [2000, 6171702992], [2005, 6586970132], [2010, 7021732143],
  [2015, 7470491876], [2020, 7887001289], [2023, 8091734933],
];
const ONU_1950 = 2493092852;
/* Cuántas personas han nacido: la estimación de Kaneda y Haub (Population Reference Bureau, 2022), que cuenta desde
   el 190 000 a. C. y llega hasta 2022. Sus autores la llaman «semicientífica». */
const NACIDOS = { n: 117020448575, hasta: 2022, desde: -190000 };

/* Cuánto dura una generación (la edad media de los padres cuando nace un hijo), en tres estudios. quebec: genealogías
   de Saguenay (Tremblay y Vézina, 2000); islandia: linajes de madre a hija y de padre a hijo, cada uno en dos cohortes
   (Helgason y otros, 2003); largo: la media de los últimos 250 000 años deducida de las mutaciones (Wang y otros, 2023), con el
   método en discusión. */
const DURA = {
  quebec: { todo: 31.7, madre: 28.9, padre: 34.5 },
  islandia: { madre: [28.12, 28.72], padre: [31.13, 31.93] },
  largo: { v: 26.9, e: 3.4, anos: 250000 },
};

/* El mundo entero en un modelo: Rohde, Olson y Chang (Nature, 2004) simularon la población del planeta, con sus
   continentes, países y migraciones, y dieron la fecha media del antepasado común más reciente de todos los vivos
   (comun) y la del momento a partir del cual cada persona es antepasada de todos o de nadie (iguales). Dos juegos de
   supuestos: poca migración y más migración. Años del calendario; negativos, antes de Cristo. tope: la población
   simulada no pasa de 55 millones. Se marcan en el eje de la sala 1 cuando se aleja. */
const MUNDO = [
  { id: 'poca', comun: -1415, iguales: -5353 },
  { id: 'mas', comun: 55, iguales: -2158 },
];
const MUNDO_TOPE = 55e6;

/* ---------- sala 2: un árbol de verdad ---------- */
/* Los antepasados de Carlos II de España hasta la quinta generación. De cada persona: n y m, los años en que nació y
   murió; p y ma, su padre y su madre (los de la quinta generación no los llevan: ahí acaba el dibujo). Padres y
   fechas son los de Wikidata (consultada el 16-12-2026) y coinciden con los de la Wikipedia en inglés, cuyo árbol de
   los antepasados de Carlos II cita para cada pareja a Wurzbach, la Neue Deutsche Biographie, la Britannica de 1911
   y otras obras. El id no se traduce. */
const REAL = {
  raiz: 'carlos2', gen: 5,
  personas: [
    { id: 'carlos2', n: 1661, m: 1700, p: 'felipe4', ma: 'mariana' },
    { id: 'felipe4', n: 1605, m: 1665, p: 'felipe3', ma: 'margarita' },
    { id: 'mariana', n: 1634, m: 1696, p: 'fernando3', ma: 'mariaana' },
    { id: 'felipe3', n: 1578, m: 1621, p: 'felipe2', ma: 'ana1549' },
    { id: 'margarita', n: 1584, m: 1611, p: 'carlosestiria', ma: 'mariabav1551' },
    { id: 'fernando3', n: 1608, m: 1657, p: 'fernando2', ma: 'mariabav1574' },
    { id: 'mariaana', n: 1606, m: 1646, p: 'felipe3', ma: 'margarita' },
    { id: 'felipe2', n: 1527, m: 1598, p: 'carlos5', ma: 'isabel' },
    { id: 'ana1549', n: 1549, m: 1580, p: 'maximiliano2', ma: 'maria' },
    { id: 'carlosestiria', n: 1540, m: 1590, p: 'fernando1', ma: 'anabohemia' },
    { id: 'mariabav1551', n: 1551, m: 1608, p: 'alberto5', ma: 'ana1528' },
    { id: 'fernando2', n: 1578, m: 1637, p: 'carlosestiria', ma: 'mariabav1551' },
    { id: 'mariabav1574', n: 1574, m: 1616, p: 'guillermo5', ma: 'renata' },
    { id: 'carlos5', n: 1500, m: 1558, p: 'felipe1', ma: 'juana' },
    { id: 'isabel', n: 1503, m: 1539, p: 'manuel1', ma: 'mariaaragon' },
    { id: 'maximiliano2', n: 1527, m: 1576, p: 'fernando1', ma: 'anabohemia' },
    { id: 'maria', n: 1528, m: 1603, p: 'carlos5', ma: 'isabel' },
    { id: 'fernando1', n: 1503, m: 1564, p: 'felipe1', ma: 'juana' },
    { id: 'anabohemia', n: 1503, m: 1547, p: 'vladislao2', ma: 'anafoix' },
    { id: 'alberto5', n: 1528, m: 1579, p: 'guillermo4', ma: 'mariajacoba' },
    { id: 'ana1528', n: 1528, m: 1590, p: 'fernando1', ma: 'anabohemia' },
    { id: 'guillermo5', n: 1548, m: 1626, p: 'alberto5', ma: 'ana1528' },
    { id: 'renata', n: 1544, m: 1602, p: 'francisco1', ma: 'cristina' },
    { id: 'felipe1', n: 1478, m: 1506 },
    { id: 'juana', n: 1479, m: 1555 },
    { id: 'manuel1', n: 1469, m: 1521 },
    { id: 'mariaaragon', n: 1482, m: 1517 },
    { id: 'vladislao2', n: 1456, m: 1516 },
    { id: 'anafoix', n: 1484, m: 1506 },
    { id: 'guillermo4', n: 1493, m: 1550 },
    { id: 'mariajacoba', n: 1507, m: 1580 },
    { id: 'francisco1', n: 1517, m: 1545 },
    { id: 'cristina', n: 1521, m: 1590 },
  ],
};

/* ---------- sala 2: un pueblo ---------- */
/* Un pueblo cerrado y de tamaño fijo: en cada generación hay las mismas personas, la mitad mujeres, puestas en
   corro. Cada una tiene una madre y un padre de la generación anterior, sacados al azar de entre los que vivían a
   menos de cierta distancia de su sitio. Con todo el pueblo al alcance es el modelo de Chang (1999) con dos sexos.
     tam      los tamaños que se ofrecen, y el de entrada
     alcance  hasta dónde se busca pareja, en fracción del corro: todo el pueblo, el barrio o la calle
     gen      generaciones que se simulan       semilla  la tirada de entrada (cada tirada es un número, y va en el enlace)
     ms       lo que tarda en encenderse cada fila al seguir a una persona */
const PUEBLO = {
  tam: [50, 100, 200], tamDef: 100,
  alcance: [{ id: 'todo', v: 1 }, { id: 'barrio', v: 0.2 }, { id: 'calle', v: 0.1 }],
  gen: 40, semilla: 1, semillas: 9999, ms: 110,
};
/* Lo que dice la teoría de ese modelo (Chang, 1999), con los decimales del artículo: con n personas, el primer
   antepasado común de todos aparece hacia la generación log₂ n; hacia la 1,77 · log₂ n, todos los de entonces son
   antepasados de todos o de nadie, y de nadie lo es una fracción 0,20319. abuelos-mat.js las recalcula. */
const CHANG = { iguales: 1.77, nadie: 0.20319 };

/* ---------- sala 3: la herencia ---------- */
/* Longitud genética de cada autosoma, del 1 al 22, en centimorgans: cuántos cruces hace, de media, en una meiosis
   (100 cM = un cruce). h: en los hombres; m: en las mujeres. Son los mapas refinados de Bhérer, Campbell y Auton
   (Nature Communications, 2017), hechos con 104 246 meiosis: la última posición de cada mapa, redondeada a la
   centésima. Los cromosomas sexuales y el ADN mitocondrial quedan fuera. */
const MAPA = {
  h: [195.56, 186.74, 164.52, 144.12, 145.84, 135.30, 133.42, 117.06, 122.04, 127.31, 117.95, 129.16, 99.74, 96.25, 98.22, 99.55, 100.96, 94.65, 91.72, 94.52, 50.35, 61.02],
  m: [327.86, 310.68, 269.18, 256.34, 246.84, 232.37, 218.66, 202.85, 186.33, 203.95, 189.08, 196.13, 150.46, 135.59, 138.64, 150.60, 149.45, 138.22, 115.43, 119.07, 72.58, 76.31],
};
/* k: la generación que se mira, de 1 a max; semilla: la tirada de entrada. COOP: los números redondos de la cuenta
   aproximada de Graham Coop (2013), con la que se compara: 22 pares y unos 33 cruces por generación. */
const HERENCIA = { min: 1, max: 16, def: 10, semilla: 1, semillas: 9999 };
const COOP = { pares: 22, cruces: 33 };
/* Cuántos antepasados de cada generación dejan ADN, de media, en ese modelo: MEDIA[k], con dos decimales. Lo calcula
   ABU.esperados(MAPA, k), la cuenta exacta, que en un teléfono tardaría unas décimas de segundo cada vez que se
   cambia de generación: por eso va aquí ya hecha, y abuelos-check.js la repite. */
const MEDIA = [null, 2, 4, 8, 16, 31.99, 63.60, 121.52, 210.37, 320.64, 436.08, 545.13, 643.71, 732.46, 813.67, 889.66, 962.28];

/* ---------- fuera de la pantalla y recorrido ---------- */
/* Lo que los textos citan de los estudios y no dibuja ninguna sala. ano: el año de cada publicación. EUROPA: Ralph y
   Coop (2013) compararon los genomas de 2 257 europeos y estiman que dos cualesquiera comparten «millones» de
   antepasados de los últimos 1 000 años. Cuentan caminos del árbol, o sea puestos: personas distintas son, como poco,
   miles. CITAS: de las 23 personas del árbol de Carlos II que llevan a sus padres en el dibujo, el árbol de la Wikipedia
   en inglés cita una fuente para los de 20; la más reciente, la Britannica de 1911. */
const FUENTES = { censo: 2025, onu: 2024, prb: 2022, wang: 2023, chang: 1999, rohde: 2004, ralph: 2013, coop: 2013, bherer: 2017 };
const EUROPA = { n: 2257, anos: 1000 };
const CITAS = { con: 20, de: 23, britannica: 1911 };

/* Notas «fuera de la pantalla». z: su nivel de certeza (la última no lo lleva: dice lo que no ha entrado). Las cifras
   que dice cada una las recalcula abuelos-check.js a partir de estos datos. */
const NOTAS = [
  { id: 'colapso', z: 'mat' }, { id: 'poblacion', z: 'est' }, { id: 'nacidos', z: 'est' }, { id: 'generacion', z: 'med' },
  { id: 'carlos', z: 'doc' }, { id: 'modelo', z: 'mod' }, { id: 'mundo', z: 'mod' }, { id: 'europa', z: 'est' },
  { id: 'adn', z: 'mod' }, { id: 'faltan', z: null },
];

/* Recorrido guiado. Cada parada fija una sala y lo que se ve en ella, siempre con lo de entrada (nacer en 2000, 30
   años por generación, la tirada 1). En «cuenta»: g, la generación, y z, los años que abarca el eje (cerca, lejos o
   una cifra). En «pueblo»: modo; k, el puesto del árbol de verdad; alc, el alcance; pa y pb, las personas elegidas,
   contadas desde 0. En «herencia»: k, la generación. primos: el enlace a «Todos somos primos» con el que acaba. */
const RECORRIDO = [
  { id: 'doble', vista: 'cuenta', g: 3, z: 400 },
  { id: 'cruce', vista: 'cuenta', g: 29, z: 'cerca' },
  { id: 'billon', vista: 'cuenta', g: 40, z: 'cerca' },
  { id: 'rey', vista: 'pueblo', modo: 'real' },
  { id: 'repite', vista: 'pueblo', modo: 'real', k: 20 },
  { id: 'vecina', vista: 'pueblo', modo: 'pueblo', pa: 36 },
  { id: 'dos', vista: 'pueblo', modo: 'pueblo', pa: 36, pb: 79 },
  { id: 'todos', vista: 'pueblo', modo: 'pueblo' },
  { id: 'calle', vista: 'pueblo', modo: 'pueblo', alc: 'calle' },
  { id: 'mundo', vista: 'cuenta', g: 114, z: 'lejos' },
  { id: 'trozos', vista: 'herencia', k: 3 },
  { id: 'adn', vista: 'herencia', k: 10 },
  { id: 'polvo', vista: 'herencia', k: 16, primos: 'encuentro&a=humano&b=chimpance' },
];
