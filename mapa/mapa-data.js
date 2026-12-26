/* Datos de «El mapa que miente». Sin textos: los nombres y las frases están en mapa-textos.<idioma>.js.
   Las siluetas (SILUETAS) vienen de mapa-piezas.js, que escribe mapa-piezas-gen.js; la geometría, de mapa-geo.js. */

/* Las tres salas: pieza, un país que se arrastra por el mapa de Mercator; precio, qué conserva y qué estropea cada
   mapa; cascara, por qué ninguno puede conservarlo todo. */
const VISTAS = ['pieza', 'precio', 'cascara'];

/* Las piezas que se pueden coger. ref: su superficie de referencia, en km², tal como la da su fuente. de: la fuente.
     onu     anuario demográfico de las Naciones Unidas, edición de 2024, tabla 3 («surface area»)
     suma    África: la suma de los países y territorios de esa tabla, más Sudán (1 878 000 km², Banco Mundial), que la
             tabla deja en blanco
     bas     British Antarctic Survey: la Antártida con sus plataformas de hielo y sus islas
     censo   Oficina del Censo de los Estados Unidos (2010): de Alaska, la tierra firme; del país, la tierra firme,
             las aguas interiores y los Grandes Lagos, sin las aguas costeras ni el mar territorial
   Una pieza solo está aquí si su silueta mide lo que dice su fuente con un 2 % de margen (MARGEN; lo exige
   mapa-check.js, que vuelve a teclear estas cifras). Las que llevan `holgada` entran con más, hasta un 5 % (HOLGURA):
   de cada una la exposición dice, al elegirla, cuánto se aparta su silueta de su cifra y por qué, hasta donde se ha
   medido (`porque`, en los textos; las medidas y lo que falta por explicar, en mapa-NOTAS.md, decisión 5). Una
   pieza que cabe en el 2 % no puede llevar la marca. El orden no es el de la lista que ve el visitante, que va por
   orden alfabético en cada idioma.
   La última no es un país: un círculo de `radio` km, con el centro donde dice `c` [longitud, latitud]; su superficie
   es la de un casquete de esfera y se calcula. */
const MARGEN = 0.02, HOLGURA = 0.05;
const PIEZAS = [
  { id: 'groenlandia', ref: 2166086, de: 'onu' },
  { id: 'africa', ref: 30283585, de: 'suma' },
  { id: 'antartida', ref: 13829430, de: 'bas' },
  { id: 'rusia', ref: 17098246, de: 'onu' },
  { id: 'canada', ref: 9984670, de: 'onu' },
  { id: 'alaska', ref: 1477953, de: 'censo' },
  { id: 'eeuu', ref: 9525060, de: 'censo' },
  { id: 'brasil', ref: 8510417, de: 'onu' },
  { id: 'australia', ref: 7692024, de: 'onu' },
  { id: 'mexico', ref: 1964375, de: 'onu' },
  { id: 'rdcongo', ref: 2345410, de: 'onu' },
  { id: 'kazajistan', ref: 2724910, de: 'onu' },
  { id: 'indonesia', ref: 1892410, de: 'onu' },
  { id: 'mongolia', ref: 1564116, de: 'onu' },
  { id: 'peru', ref: 1285216, de: 'onu' },
  { id: 'colombia', ref: 1141748, de: 'onu' },
  { id: 'sudafrica', ref: 1221037, de: 'onu' },
  { id: 'madagascar', ref: 587041, de: 'onu' },
  { id: 'espana', ref: 506009, de: 'onu' },
  { id: 'francia', ref: 551500, de: 'onu' },
  { id: 'alemania', ref: 357581, de: 'onu' },
  { id: 'italia', ref: 302068, de: 'onu' },
  { id: 'noruega', ref: 323772, de: 'onu' },
  { id: 'suecia', ref: 438574, de: 'onu' },
  { id: 'finlandia', ref: 336884, de: 'onu' },
  { id: 'nuevazelanda', ref: 268164, de: 'onu' },
  { id: 'china', ref: 9600000, de: 'onu', holgada: true },
  { id: 'india', ref: 3287263, de: 'onu', holgada: true },
  { id: 'argelia', ref: 2381741, de: 'onu', holgada: true },
  { id: 'chile', ref: 756102, de: 'onu', holgada: true },
  { id: 'ucrania', ref: 603500, de: 'onu' },
  { id: 'filipinas', ref: 300000, de: 'onu', holgada: true },
  { id: 'reinounido', ref: 244376, de: 'onu', holgada: true },
  { id: 'islandia', ref: 103000, de: 'onu', holgada: true },
  { id: 'circulo', radio: 1000, c: [0, 0] },
];
/* con qué se empieza: la pieza que se arrastra y la que se queda en su sitio para comparar */
const INICIAL = { a: 'groenlandia', b: 'africa' };
/* Con cuántas celdas de lado se guarda cada pieza (RAS.mascara). Es la misma en todas las pantallas, para que lo
   que se mida sobre ella (el mapa de Winkel) no cambie de un aparato a otro. */
const LADO = 512;
/* cuánto mueve la pieza una pulsación de flecha, en grados, y con mayúsculas */
const PASO = { tecla: 1, mucho: 5 };

/* Los mapas de la sala 2. p: los de la familia cilíndrica, x = λ, y = ∫ cos^p φ dφ (GEO.cilindrico), que son los que
   recorre el mando. marca: qué conserva cada uno, por este orden: superficie, forma, distancia y dirección. 2, en
   todo el mapa; 1, solo desde un punto o a lo largo de unas líneas (las distancias a lo largo de los meridianos en
   el equirrectangular; las distancias y las direcciones desde el centro en el acimutal); 0, no. Que un mapa tenga
   uno o dos paralelos a su escala no cuenta: los tienen todos los cilíndricos. Un punto del mando que no sea una
   de las tres paradas no conserva nada (ENTRE). */
const PROPIEDADES = ['sup', 'forma', 'dist', 'dir'];
const MAPAS = [
  { id: 'lambert', p: 1, marca: [2, 0, 0, 0] },
  { id: 'equi', p: 0, marca: [0, 0, 1, 0] },
  { id: 'mercator', p: -1, marca: [0, 2, 0, 2] },
  { id: 'gallpeters', marca: [2, 0, 0, 0] },
  { id: 'equalearth', marca: [2, 0, 0, 0] },
  { id: 'acimutal', marca: [0, 0, 1, 1] },
  { id: 'winkel', marca: [0, 0, 0, 0] },
];
const ENTRE = [0, 0, 0, 0];
/* El mando: de p = 1 (Lambert) a p = −1 (Mercator) en `pasos` pasos. iman: a cuántos pasos de una parada se queda
   en ella. tecla: pasos por pulsación. latitud: a qué latitud se dice, en la lectura, cuánto estira un mapa sin
   nombre. */
const MANDO = { pasos: 200, iman: 4, tecla: 2, mucho: 10, latitud: 60 };
/* En la sala 2, cuándo una pieza que está entera parece cortada por el borde del mapa: cuando entre su punto más alejado
   del ecuador y el borde queda menos de esta parte del medio alto del mapa. Con 0,008 son un par de píxeles en una
   pantalla de escritorio, y les pasa a Groenlandia y a Canadá en Lambert y en Gall-Peters. */
const BORDE = 0.008;
/* Los círculos iguales: radio en km, y las latitudes y longitudes de sus centros. Las longitudes van corridas 15°
   para que ninguno caiga sobre el borde por donde se cortan los mapas. */
const CIRCULOS = { radio: 700, lats: [-60, -30, 0, 30, 60], lons: [-165, -135, -105, -75, -45, -15, 15, 45, 75, 105, 135, 165], lados: 48 };
/* La ruta: dos ciudades, [longitud, latitud]. Madrid, la Puerta del Sol; Tokio, su ayuntamiento. */
const CIUDADES = { madrid: [-3.7038, 40.4168], tokio: [139.6917, 35.6895] };
const RUTA = { a: 'madrid', b: 'tokio', puntos: 120 };
/* cada cuántos grados va la cuadrícula de meridianos y paralelos */
const CUADRICULA = 30;

/* La sala 3: un casquete alrededor de `centro`, de radio entre min y un cuarto de vuelta al mundo (medio mundo), en
   km; el mando es logarítmico, con `pasos` pasos. marcas: los radios con ficha ('medio' es el mayor). gajos: en
   cuántos se corta. modos: cortar o estirar. */
const CASCARA = { centro: 'madrid', min: 10, max: GEO.R * Math.PI / 2, pasos: 300, tecla: 3, mucho: 15, marcas: [10, 100, 1000, 3000, 'medio'], inicial: 3000, gajos: 12 };
const MODOS = ['cortar', 'estirar'];

/* Con qué finura se dibuja. El mapa y la pieza son mapas de píxeles: `tope`, cuántos píxeles como mucho (si la
   pantalla pide más, se dibujan con menos y se estiran); mientras algo se mueve se dibujan con la mitad por lado y,
   cuando lleva `espera` ms quieto, enteros. tierra: el ancho de la máscara de tierra y mar. disco: el lado, como
   mucho, del casquete aplanado de la sala 3 mientras se mueve el mando y cuando se queda quieto; lleva tope propio
   porque cada uno de sus píxeles cuesta siete funciones trigonométricas, y en una pantalla de doble densidad daba
   tirones. Con 640 px tiene, en medio mundo, tanto detalle como la máscara de la que sale. */
const IMAGEN = { tope: 2.2e6, espera: 140, tierra: 2048, disco: [320, 640] };

/* Niveles de certeza de las notas: mat, un resultado de las matemáticas, exacto; ref, el valor que da su fuente;
   calc, un cálculo a partir de datos de referencia, que la comprobación repite; convenio, una elección razonable y
   declarada entre varias posibles; doc, un hecho documentado, leído en su fuente. */
const CERTEZAS = ['mat', 'ref', 'calc', 'convenio', 'doc'];

/* Notas «fuera de la pantalla». cifras: las que el texto de la nota debe decir, en cualquier idioma (mapa-check.js
   lo exige y recalcula las que salen de la geometría); las fuentes están en mapa-NOTAS.md. */
const NOTAS = [
  { id: 'esfera', z: 'convenio', cifras: [6371, 0.3] },                          /* km del radio; lo que está achatada, en % */
  { id: 'siluetas', z: 'ref', cifras: [1, 5e7, 2, 7, 5] },                       /* la escala; el margen, en %; cuántas piezas entran con más, y hasta cuánto */
  { id: 'holgura', z: 'calc', cifras: [7, 2, 5] },                               /* cuántas son; entre qué márgenes, en %. Detrás de su texto, la exposición pone una frase por pieza */
  { id: 'superficies', z: 'ref', cifras: [2024, 30.3e6, 2166086, 13.8e6] },      /* el anuario; África; Groenlandia; la Antártida */
  { id: 'veces', z: 'calc', cifras: [16.4] },                                    /* lo que Mercator agranda Groenlandia */
  { id: 'globo', z: 'mat', cifras: [] },
  { id: 'mercator', z: 'mat', cifras: [1569, 60, 4, 80, 33, 85.05] },            /* el año; a 60°, 4 veces; a 80°, 33; el corte */
  { id: 'familia', z: 'mat', cifras: [1, 0, 1772] },                             /* los exponentes; Lambert */
  { id: 'mapas', z: 'ref', cifras: [1855, 1973, 45, 2018, 1921] },               /* Gall y Peters, su paralelo; Equal Earth; Winkel */
  { id: 'circulos', z: 'mat', cifras: [700] },                                   /* km de radio */
  { id: 'ruta', z: 'calc', cifras: [2, 10762, 12559, 17] },                      /* «dos puntos»; km por el camino más corto y con rumbo fijo; % de más */
  { id: 'cascara', z: 'mat', cifras: [1775, 1827, 1969, 3] },                    /* Euler; Gauss; Milnor; la sala */
  { id: 'onu', z: 'doc', cifras: [4, 2026, 164, 1, 6] },                         /* el día y el año; los votos */
  { id: 'fuera', z: 'convenio', cifras: [] },
];

/* Recorrido guiado. Cada parada fija una sala y lo que haga falta de ella; lo que no dice vale lo de INICIAL.
   a, b: la pieza que se arrastra y la que se compara (null, ninguna). c: dónde está el centro de la primera,
   [longitud, latitud]; si falta, en su sitio. En «precio»: mapa; ci y ru, los círculos y la ruta. En «cascara»:
   r, el radio en km ('medio', el mayor), y modo. */
const RECORRIDO = [
  { id: 'mapa', vista: 'pieza' },
  { id: 'ecuador', vista: 'pieza', c: [22, 2] },
  { id: 'testigo', vista: 'pieza' },
  { id: 'corte', vista: 'pieza', a: 'antartida' },
  { id: 'formas', vista: 'precio', mapa: 'mercator', ci: true },
  { id: 'superficies', vista: 'precio', mapa: 'lambert', ci: true },
  { id: 'mando', vista: 'precio', mapa: 'equi', ci: true },
  { id: 'otros', vista: 'precio', mapa: 'equalearth', ci: true },
  { id: 'ruta', vista: 'precio', mapa: 'mercator', ru: true },
  { id: 'cascara', vista: 'cascara', r: 3000, modo: 'cortar' },
  { id: 'estirar', vista: 'cascara', r: 3000, modo: 'estirar' },
  { id: 'cerca', vista: 'cascara', r: 10, modo: 'estirar' },
  { id: 'elegir', vista: 'precio', mapa: 'equalearth' },
];
