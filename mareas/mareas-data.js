/* Datos de «Dos mareas al día». Sin texto: los textos están en mareas-textos.<idioma>.js. Las ondas de cada puerto vienen en
   mareas-puertos.js (MEDIDOS, de sus mareógrafos) y en mareas-mar.js (ATLAS, siete puertos sacados del atlas de satélites, y MAR,
   el atlas entero); aquí va lo que la exposición elige enseñar. De dónde sale cada cosa, y por qué está, en mareas-NOTAS.md. */
const VISTAS = ['caer', 'luna-y-sol', 'mar'];
/* las maneras de mirar la sala 1 y la 3 */
const MODOS = { caer: ['clavada', 'suelta', 'tierra'], mar: ['dibujo', 'real', 'acierto'] };

/* La sala 1. CAIDA: cuántos minutos se deja caer y de cuánto en cuánto va su mando. LEJOS: a cuántos km está la Luna, de lo más
   cerca a lo más lejos que llega en la primera mitad de este siglo (356 448, el 25 de noviembre de 2034, y 406 706, el 14 de marzo de
   2002; mareas-check.js los vuelve a buscar), y a cuántos de media */
const CAIDA = { max: 180, paso: 5 }, LEJOS = { min: 356400, max: 406700, media: 384400, paso: 100 };

/* Los puertos: en qué huso se dan sus horas y en qué trozo de la lista van. es, España; eu, Europa; na, América del Norte; ca,
   México, Centroamérica y el Caribe; sa, América del Sur; af, África; as, Asia, y oc, Oceanía */
const HUSOS = {
  es: { 'Europe/Madrid': 'santander bilbao gijon coruna vigo huelva cadiz tarifa algeciras malaga alicante valencia barcelona palma', 'Africa/Ceuta': 'ceuta', 'Atlantic/Canary': 'arrecife las-palmas tenerife' },
  eu: {
    'Europe/Lisbon': 'cascais', 'Atlantic/Azores': 'ponta-delgada', 'Europe/Paris': 'brest saint-malo marsella', 'Europe/Rome': 'napoles venecia', 'Europe/Amsterdam': 'ijmuiden', 'Europe/Berlin': 'cuxhaven',
    'Europe/Oslo': 'bergen', 'Europe/Stockholm': 'estocolmo', 'Atlantic/Reykjavik': 'reikiavik', 'Europe/London': 'newlyn avonmouth southampton dover liverpool leith', 'Europe/Dublin': 'dublin',
  },
  na: {
    'America/Toronto': 'tasiujaq', 'America/Halifax': 'spencers-island', 'America/Moncton': 'saint-john', 'America/Vancouver': 'vancouver', 'America/New_York': 'boston nueva-york miami', 'America/Chicago': 'pensacola',
    'America/Los_Angeles': 'los-angeles san-francisco seattle', 'Pacific/Honolulu': 'honolulu',
  },
  ca: {
    'America/Tijuana': 'san-felipe', 'America/Mazatlan': 'mazatlan', 'America/Mexico_City': 'acapulco veracruz', 'America/Merida': 'progreso', 'America/Costa_Rica': 'puerto-limon', 'America/Panama': 'balboa colon',
    'America/Puerto_Rico': 'san-juan', 'America/Santo_Domingo': 'puerto-plata',
  },
  sa: {
    'America/Bogota': 'cartagena buenaventura', 'America/Caracas': 'la-guaira', 'America/Guayaquil': 'la-libertad', 'Pacific/Galapagos': 'galapagos', 'America/Lima': 'callao', 'America/Santiago': 'antofagasta valparaiso puerto-montt',
    'Pacific/Easter': 'pascua', 'America/Argentina/Ushuaia': 'ushuaia', 'America/Argentina/Catamarca': 'puerto-madryn', 'America/Argentina/Buenos_Aires': 'mar-del-plata buenos-aires', 'America/Sao_Paulo': 'rio', 'America/Fortaleza': 'fortaleza',
  },
  af: { 'Africa/Cairo': 'alejandria', 'Africa/Dakar': 'dakar', 'Africa/Johannesburg': 'ciudad-del-cabo durban', 'Africa/Dar_es_Salaam': 'zanzibar' },
  as: {
    'Asia/Muscat': 'mascate', 'Asia/Karachi': 'karachi', 'Asia/Colombo': 'colombo', 'Asia/Singapore': 'singapur', 'Asia/Jakarta': 'yakarta', 'Asia/Manila': 'manila', 'Asia/Ho_Chi_Minh': 'hon-dau', 'Asia/Hong_Kong': 'hong-kong', 'Asia/Tokyo': 'tokio',
  },
  oc: {
    'Australia/Perth': 'fremantle broome', 'Australia/Adelaide': 'port-adelaide', 'Australia/Melbourne': 'melbourne', 'Australia/Sydney': 'sidney', 'Australia/Brisbane': 'cairns karumba', 'Australia/Darwin': 'darwin', 'Pacific/Auckland': 'auckland wellington',
    'Pacific/Tahiti': 'papeete',
  },
};
const PUERTOS = Object.keys(HUSOS).flatMap(g => Object.keys(HUSOS[g]).flatMap(tz => HUSOS[g][tz].split(' ').map(id => ({ id, g, tz }))));

/* Hasta dónde llega el eje de una curva, a cada lado del nivel medio, en metros: el primero en el que cabe la suma de sus ondas.
   Nunca baja de medio metro, para que una marea de nada se vea como lo que es */
const TOPES = [.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12];
/* entre qué dos años se puede mover el calendario */
const ANOS = [2000, 2050];

/* Con qué se empieza: la Tierra clavada; en el mapa, el mar de verdad; y la hora, la de ahora mismo (mareas-app.js) */
const INICIAL = { p: 'cadiz', h: CAIDA.max, d: LEJOS.media, caer: 'clavada', mar: 'real' };

/* Niveles de certeza: med, sale de medidas publicadas; cal, sale de una cuenta exacta; mod, sale de un modelo; doc, un hecho leído
   en su fuente; convenio, una elección declarada */
const CERTEZAS = ['med', 'cal', 'mod', 'doc', 'convenio'];
/* las fichas que se abren, en su orden, con su nivel; la de un puerto que sale del atlas lleva el del atlas */
const FICHAS = [{ id: 'caida', z: 'cal' }, { id: 'dibujo', z: 'mod' }, { id: 'puerto', z: 'med' }, { id: 'atlas', z: 'mod' }, { id: 'acierto', z: 'cal' }];
/* las notas de «Fuera de la pantalla» (mareas-textos.*, notas), en su orden */
const NOTAS = [
  { id: 'navegar', z: 'convenio' }, { id: 'centrifuga', z: 'cal' }, { id: 'maestros', z: 'doc' }, { id: 'galileo', z: 'doc' }, { id: 'canal', z: 'cal' }, { id: 'fundy', z: 'doc' }, { id: 'una', z: 'cal' },
  { id: 'suelo', z: 'mod' }, { id: 'kelvin', z: 'doc' }, { id: 'satelites', z: 'mod' }, { id: 'relojes', z: 'cal' }, { id: 'fuera', z: 'convenio' },
];

/* El recorrido guiado (mareas-textos.*, pasos). Cada parada pone su sala y lo que se ve en ella; lo que no dice vuelve a lo de
   siempre. v: la manera de mirar; h: los minutos de caída; t: la hora, UTC; p: el puerto; anda: si el mar se mueve solo */
const RECORRIDO = [
  { id: 'clavada', vista: 'caer', v: 'clavada' },
  { id: 'suelta', vista: 'caer', v: 'suelta', anda: true },
  { id: 'tierra', vista: 'caer', v: 'tierra' },
  { id: 'vivas', vista: 'luna-y-sol', t: '2026-12-24T01:30', p: 'cadiz' },
  { id: 'muertas', vista: 'luna-y-sol', t: '2026-12-17T06:00', p: 'cadiz' },
  { id: 'empate', vista: 'luna-y-sol', t: '2027-05-15T02:30', p: 'port-adelaide' },
  { id: 'dibujo', vista: 'mar', v: 'dibujo', t: '2026-12-24T01:00', p: 'cadiz', anda: true },
  { id: 'real', vista: 'mar', v: 'real', t: '2026-12-24T01:00', p: 'cadiz', anda: true },
  { id: 'acierto', vista: 'mar', v: 'acierto', t: '2026-12-24T05:00', p: 'cadiz' },
  { id: 'panama', vista: 'mar', v: 'real', t: '2026-12-24T20:00', p: 'colon', anda: true },
  { id: 'compas', vista: 'mar', v: 'real', t: '2026-12-24T12:00', p: 'alicante', anda: true },
];
