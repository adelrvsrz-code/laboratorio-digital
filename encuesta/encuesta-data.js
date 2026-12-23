/* Datos de «Cuánto margen tiene una encuesta». Sin texto: los textos están en encuesta-textos.<idioma>.js. Las cuentas están
   en encuesta-mat.js (ENC) y las dos tablas de otros, en encuesta-tablas.js (TABLAS); aquí va lo que la exposición elige
   enseñar, cada cifra como la publica su fuente. De dónde sale cada una, y cómo se cotejó, está en encuesta-NOTAS.md. */
const VISTAS = ['moneda', 'encuesta', 'dos'];

/* La sala 1. Cuántas tiradas se piden, como en el experimento de The Pudding; de cuántas seguidas se marca una racha, y cuántas
   series lleva cada muro */
const MONEDA = { n: 12, racha: 4, muro: 100 };

/* La sala 2: el país inventado. p: qué parte la quiere con cebolla, en %; por debajo de la mitad sería lo mismo del otro lado.
   PAISES: cuánta gente hay. max: cuántas encuestas llegan a verse a la vez; tanda, las que se piden de golpe */
const PAISES = [{ id: 'pueblo', N: 5000 }, { id: 'ciudad', N: 100000 }, { id: 'pais', N: 49000000 }];
const VERDAD = { min: 50, max: 95 }, TANDA = 100, MAX = 200;
/* El embudo: cuántos puntos de más o de menos caben a cada lado, y de cuánta gente a cuánta va cada uno, en logaritmos: el de
   la sala 2 y el de las encuestas de verdad */
const EMBUDO = { puntos: 22, sala: [10, 100000], urnas: [70, 4000000] };

/* La sala 3. «¿Cree Ud. que la tortilla española debe hacerse con cebolla o sin cebolla?», del CIS, por teléfono. n: entrevistas
   hechas; con, sin, igual: los que dicen con cebolla, sin cebolla y las dos por igual, en %; margen: el que publica su ficha
   técnica, en puntos, a dos desviaciones típicas y con la opinión a medias; est: el número del estudio y de la pregunta; de, a:
   de qué día a qué día se hizo [mes, día] */
const CIS = [
  { id: '2023', est: 3419, pre: 13, de: [7, 31], a: [8, 11], n: 4538, con: 70.4, sin: 20.9, igual: 8, margen: 1.5 },
  { id: '2024', est: 3471, pre: 20, de: [7, 18], a: [7, 26], n: 4024, con: 71.8, sin: 21.3, igual: 6.5, margen: 1.6 },
  { id: '2025', est: 3521, pre: 9, de: [7, 28], a: [7, 31], n: 2896, con: 74.9, sin: 18.9, igual: 5.8, margen: 1.9 },
  { id: '2026', est: 3573, pre: 12, de: [7, 13], a: [7, 21], n: 6029, con: 71.2, sin: 22, igual: 6.1, margen: 1.3 },
];
/* cuántos pares de encuestas se repiten. Las cifras del CIS van redondeadas a una décima, así que una separación de 3,7 puntos
   puede ser de 3,65: es la que se cuenta */
const PARES = 1000, REDONDEO = .05;
/* Las que preguntaron a muchísima gente y no a toda por igual, y una pequeña bien sorteada. n: cuántas respuestas; e: cuántos
   puntos se fueron; votos: lo que contó la revista y lo que contaron las urnas, [Landon, Roosevelt] */
const GRANDES = [
  { id: 'digest', ano: 1936, n: 2266566, conto: [1293669, 972897], votos: [16679491, 27751841] },
  { id: 'facebook', ano: 2021, n: 250000, e: 17 },
  { id: 'ipsos', ano: 2021, n: 1000, e: 4.2 },
];
/* cuántas veces más contestan los de un lado: hasta dónde llega el mando y de cuánto en cuánto va. En los enlaces, r=2.2 es a
   un lado y r=-2.2, al otro */
const RESPONDE = { max: 2.5, paso: .05 };
/* desde qué tamaño se cuentan las encuestas de verdad: el de la entrada, que las coge todas, y el tope del corte, donde aún quedan
   unas cuantas */
const DESDE = { min: 70, max: 20000 };

/* Con qué se empieza. Las semillas se han elegido para que lo primero que se ve sea corriente: que salga lo que toca de media.
   En la 11 642, 55 de cada 100 series llevan una racha de cuatro o más y 61 se quedan entre cinco y siete cruces; en la 814, 95
   de las 100 encuestas caen dentro del margen, se pregunte a 100, a 1 000 o a 4 000; y en la 382 hay tantos pares alejados como
   da la cuenta */
const INICIAL = { moneda: 11642, tira: 22, encuesta: 814, n: 1000, p: 72, pais: 'pais', k: 1, modo: 'tortilla', a: '2023', b: '2024', dos: 382, desde: 70, r: 1 };
const SEMILLAS = 99999;

/* Niveles de certeza: med, lo publica quien lo midió; cal, sale de una cuenta exacta; mod, sale de un sorteo hecho aquí; est,
   una estimación con su margen; deb, en debate; convenio, una elección declarada */
const CERTEZAS = ['med', 'cal', 'mod', 'est', 'deb', 'convenio'];
/* las fichas que se abren, en su orden, con su nivel */
const FICHAS = [{ id: 'gente', z: 'med' }, { id: 'sorteo', z: 'mod' }, { id: 'cis', z: 'med' }, { id: 'urnas', z: 'med' }, { id: 'digest', z: 'med' }, { id: 'facebook', z: 'med' }, { id: 'ipsos', z: 'med' }];
/* las notas de «Fuera de la pantalla» (encuesta-textos.*, notas), en su orden */
const NOTAS = [
  { id: 'suelo', z: 'cal' }, { id: 'ventaja', z: 'cal' }, { id: 'sigmas', z: 'convenio' }, { id: 'peso', z: 'cal' }, { id: 'pregunta', z: 'med' }, { id: 'corregir', z: 'med' },
  { id: 'iguales', z: 'med' }, { id: 'moneda', z: 'med' }, { id: 'inventar', z: 'med' }, { id: 'pocas', z: 'est' }, { id: 'tortilla', z: 'mod' }, { id: 'fuera', z: 'convenio' },
];

/* El recorrido guiado (encuesta-textos.*, pasos). Cada parada pone su sala y lo que se ve en ella; lo que no dice vuelve a lo de
   siempre. ver: en la sala 1, si ya se ven los muros; foco: lo que se enseña */
const RECORRIDO = [
  { id: 'inventa', vista: 'moneda' },
  { id: 'rachas', vista: 'moneda', ver: true, foco: 'rachas' },
  { id: 'reparto', vista: 'moneda', ver: true, foco: 'reparto' },
  { id: 'una', vista: 'encuesta', k: 1 },
  { id: 'cien', vista: 'encuesta', k: 100 },
  { id: 'iguales', vista: 'encuesta', k: 100, foco: 'monton' },
  { id: 'cuadruple', vista: 'encuesta', k: 100, n: 4000 },
  { id: 'pais', vista: 'encuesta', k: 100, pais: 'pueblo' },
  { id: 'sube', vista: 'dos', modo: 'tortilla', a: '2023', b: '2024' },
  { id: 'baja', vista: 'dos', modo: 'tortilla', a: '2025', b: '2026' },
  { id: 'urnas', vista: 'dos', modo: 'urnas' },
  { id: 'grandes', vista: 'dos', modo: 'urnas', r: -2.2, foco: 'grandes' },
  { id: 'mil', vista: 'dos', modo: 'urnas', foco: 'grandes' },
];
