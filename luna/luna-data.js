/* Contenido de «La misma Luna»: lugares, catálogo para dibujar la Luna, fases y recorrido. Sin texto: los nombres y
   todo lo que se lee están en luna-textos.<idioma>.js, con el mismo id. */

/* Lugares: id (enlace profundo, solo minúsculas y dígitos; el mismo en todos los idiomas), latitud, longitud (este
   positivo) y zona horaria IANA. Su nombre está en `lugares` de los textos. Coordenadas del centro urbano redondeadas
   a la centésima de grado. El primero es el lugar inicial. */
const CITIES = [
  { id: 'madrid', lat: 40.42, lon: -3.70, tz: 'Europe/Madrid' },
  { id: 'santiago', lat: 42.88, lon: -8.54, tz: 'Europe/Madrid' },
  { id: 'laspalmas', lat: 28.12, lon: -15.43, tz: 'Atlantic/Canary' },
  { id: 'londres', lat: 51.51, lon: -0.13, tz: 'Europe/London' },
  { id: 'reikiavik', lat: 64.15, lon: -21.94, tz: 'Atlantic/Reykjavik' },
  { id: 'tromso', lat: 69.65, lon: 18.96, tz: 'Europe/Oslo' },
  { id: 'moscu', lat: 55.76, lon: 37.62, tz: 'Europe/Moscow' },
  { id: 'elcairo', lat: 30.04, lon: 31.24, tz: 'Africa/Cairo' },
  { id: 'dakar', lat: 14.69, lon: -17.45, tz: 'Africa/Dakar' },
  { id: 'nairobi', lat: -1.29, lon: 36.82, tz: 'Africa/Nairobi' },
  { id: 'elcabo', lat: -33.92, lon: 18.42, tz: 'Africa/Johannesburg' },
  { id: 'nuevayork', lat: 40.71, lon: -74.01, tz: 'America/New_York' },
  { id: 'mexico', lat: 19.43, lon: -99.13, tz: 'America/Mexico_City' },
  { id: 'quito', lat: -0.18, lon: -78.47, tz: 'America/Guayaquil' },
  { id: 'lima', lat: -12.05, lon: -77.04, tz: 'America/Lima' },
  { id: 'rio', lat: -22.91, lon: -43.17, tz: 'America/Sao_Paulo' },
  { id: 'buenosaires', lat: -34.60, lon: -58.38, tz: 'America/Argentina/Buenos_Aires' },
  { id: 'ushuaia', lat: -54.80, lon: -68.30, tz: 'America/Argentina/Ushuaia' },
  { id: 'losangeles', lat: 34.05, lon: -118.24, tz: 'America/Los_Angeles' },
  { id: 'anchorage', lat: 61.22, lon: -149.90, tz: 'America/Anchorage' },
  { id: 'honolulu', lat: 21.31, lon: -157.86, tz: 'Pacific/Honolulu' },
  { id: 'tokio', lat: 35.68, lon: 139.69, tz: 'Asia/Tokyo' },
  { id: 'pekin', lat: 39.90, lon: 116.40, tz: 'Asia/Shanghai' },
  { id: 'bombay', lat: 19.08, lon: 72.88, tz: 'Asia/Kolkata' },
  { id: 'singapur', lat: 1.35, lon: 103.82, tz: 'Asia/Singapore' },
  { id: 'darwin', lat: -12.46, lon: 130.84, tz: 'Australia/Darwin' },
  { id: 'sidney', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' },
  { id: 'auckland', lat: -36.85, lon: 174.76, tz: 'Pacific/Auckland' },
  { id: 'mcmurdo', lat: -77.85, lon: 166.67, tz: 'Antarctica/McMurdo' }
];

/* Catálogo para dibujar la cara visible de la Luna. Es un dibujo esquemático propio: cada mar se compone
   con uno o varios casquetes circulares colocados en sus coordenadas selenográficas (latitud norte y
   longitud este positivas). Centros de mares, lagos y bahías: nomenclatura de la UAI (Gazetteer of
   Planetary Nomenclature). Radios y brillos están ajustados a ojo para que el conjunto se reconozca. */
const MOON = {
  /* mares: [latitud, longitud, radio en grados, brillo de 0 a 1] */
  seas: [
    /* Océano de las Tormentas y su unión con el Mar de las Lluvias */
    [42, -58, 9, .47], [30, -58, 11.5, .45], [18, -57, 12.5, .44], [6, -52, 11.5, .45], [-5, -47, 8, .47],
    [21, -43, 8.5, .46], [52, -55, 5, .5], [10, -67, 7, .47], [-1, -61, 5.5, .48], [29, -37, 5.5, .47], [38, -42, 5, .48],
    /* Mar de las Lluvias, Bahía del Arcoíris y Pantano de la Podredumbre */
    [33, -16.5, 17, .45], [44.1, -31.5, 4.2, .46], [26.5, .4, 3.2, .5],
    /* Mar de la Serenidad, Lago de los Sueños y Lago de la Muerte */
    [27.5, 18.5, 10.6, .41], [38, 30, 4.6, .52], [45, 27.2, 2.6, .52],
    /* Mar de la Tranquilidad y Bahía de la Aspereza */
    [9, 30.5, 11.2, .40], [15.5, 37.5, 5.5, .42], [2, 25.5, 5, .43], [-4, 27.4, 3.6, .46],
    /* Mar del Néctar, Mar de la Fecundidad y Mar de las Crisis */
    [-15.2, 35.5, 5.6, .46],
    [-3.5, 52, 8.4, .45], [-12, 53, 6, .47], [3, 47.5, 4.6, .47],
    [17, 56.6, 6.5, .40], [17, 61.6, 6.5, .40],
    /* centro del disco: Mar de los Vapores, Bahía Central y Bahía del Hervor */
    [13.3, 3.6, 3.4, .53], [2.4, 1.7, 2.6, .60], [10.9, -8.8, 3.8, .54], [9.5, -15, 3.2, .56],
    /* suroeste: Mar de las Islas, Mar Conocido, Mar de las Nubes, Mar de la Humedad y Pantano de las Epidemias */
    [7.5, -30.9, 7.4, .47], [-1, -27, 4.6, .49], [-10, -23.1, 5.6, .46], [-21.3, -16.6, 10.4, .47], [-24.4, -38.6, 6.6, .43], [-32, -28.2, 3.4, .52],
    /* Mar del Frío */
    [55, -36, 4, .53], [57, -23, 4, .53], [58, -10, 3.8, .53], [57, 2, 4, .53], [56, 14, 4, .53], [55, 26, 4.4, .53], [53, 37, 3.8, .54],
    /* limbo oriental: Humboldt, Marginal, Smyth, de las Olas, de la Espuma y Austral */
    [56.8, 81.5, 4.4, .5], [13.3, 86.1, 5.2, .5], [1.3, 87.5, 5.4, .48], [6.8, 68.4, 3, .5], [1.1, 65.1, 2.2, .5], [-38.9, 93, 7.5, .56],
    /* limbo occidental: Mar Oriental y Lago de la Primavera */
    [-19.4, -92.8, 4.6, .5], [-16.5, -86.1, 3, .55]
  ],
  /* cráteres de fondo oscuro: Platón, Grimaldi, Endimión, Riccioli y Schickard */
  floors: [[51.6, -9.4, 1.7, .42], [-5.4, -68.4, 2.8, .40], [53.9, 57, 2.1, .44], [-3.3, -74.6, 1.6, .46], [-44.3, -55.3, 2.6, .58]],
  /* manchas brillantes: [latitud, longitud, radio, ganancia]. Aristarco, Proclo, Langrenus, Menelao, Censorino, Dionisio, Stevinus, Tales, Eratóstenes y Arquímedes */
  spots: [[23.7, -47.5, 1.3, .38], [16.1, 46.8, 1, .3], [-8.9, 61.1, 2, .18], [16.3, 16, .8, .25], [-.4, 32.7, .7, .3], [2.8, 17.3, .7, .22], [-32.5, 54.2, 1.2, .2], [61.8, 50.3, 1, .2], [14.5, -11.3, 1, .12], [29.7, -4, 1.3, .1]],
  /* sistemas de rayos: [latitud, longitud, halo, alcance, brazos, semilla, ganancia]. Tycho, Copérnico, Kepler, Byrgius, Anaxágoras y Furnerius */
  rays: [[-43.3, -11.4, 1.5, 42, 13, 7, .26], [9.6, -20.1, 1.7, 13, 10, 3, .22], [8.1, -38, 1.0, 7, 8, 5, .2], [-24.5, -63.7, .9, 8, 6, 9, .18], [73.5, -10.2, 1.0, 11, 7, 2, .18], [-33.5, 59, .9, 8, 6, 4, .16]],
  /* accidentes que se rotulan junto al disco cuando están iluminados: uno al este (el Mar de las Crisis), uno al sur
     y uno al oeste. Su nombre está en `luna` de los textos */
  labels: [
    { id: 'crisis', lat: 17, lon: 59.1 },
    { id: 'tycho', lat: -43.3, lon: -11.4 },
    { id: 'grimaldi', lat: -5.4, lon: -68.4 }
  ]
};

/* Fases: cuál es según la elongación (diferencia de longitud eclíptica Luna − Sol, en grados); su nombre está en
   `fases` de los textos. Las cuatro fases principales ocupan ±6°, medio día a cada lado del instante exacto. */
const PHASES = [
  [6, 'nueva'], [84, 'creciente'], [96, 'cuartoC'], [174, 'gibosaC'],
  [186, 'llena'], [264, 'gibosaM'], [276, 'cuartoM'], [354, 'menguante'], [360, 'nueva']
];
/* Fases a las que se puede saltar desde el panel de datos: [elongación, fase] */
const JUMPS = [[0, 'nueva'], [90, 'cuartoC'], [180, 'llena'], [270, 'cuartoM']];

/* Palabras que valen en un enlace además de los lugares y el instante: los nombres de los botones, en cualquiera de los
   dos idiomas, y lo que abre cada una */
const PALABRAS = { comparar: 'comparar', compare: 'comparar', datos: 'datos', data: 'datos', recorrido: 'recorrido', tour: 'recorrido' };

/* Recorrido guiado. `id` es la clave de su título y su texto en `pasos` de los textos; `go`, la acción que prepara la
   escena (definidas en luna-app.js); `demo` dice si el paso tiene una animación que se puede repetir con un botón,
   cuyo texto está también en `pasos`. */
const TOUR = [
  { id: 'fase', go: 'intro' },
  { id: 'vertical', go: 'vertical' },
  { id: 'vuelta', go: 'orbit', demo: true },
  { id: 'horas', go: 'night', demo: true },
  { id: 'frontera', go: 'border' }
];
