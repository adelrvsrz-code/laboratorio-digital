/* Base compartida del laboratorio: la atmósfera de referencia, U.S. Standard Atmosphere 1976 (NOAA, NASA y USAF;
   dominio público). Funciones puras, sin DOM: se cargan igual en el navegador y en Node.
   La usan «El espectro» (a qué altitud se queda un haz de rayos X o gamma: espectro-atm-gen.js) y «Por qué el cielo
   es azul» (cuánto aire cruza la luz y dónde está: cielo-fis.js).
     ATM76.pressure(z)      presión en Pa a z km geométricos: fórmulas por capas hasta 86 km y, por encima, los valores
                            tabulados de la norma, interpolados en logaritmo (hasta 120 km)
     ATM76.temperature(z)   temperatura en K, solo hasta 86 km (por encima la norma la define de otra manera y aquí
                            nadie la usa)
     ATM76.density(z)       moléculas por metro cúbico, p/(k·T), solo hasta 86 km
     ATM76.gravity(z)       aceleración de la gravedad en m/s²
     ATM76.H0               altura de escala al nivel del mar, en km: R*·T0/(M0·g0), lo que habría que subir para que
                            la presión cayera a 1/e si ni la temperatura ni la gravedad cambiaran con la altitud
   Es un convenio, no el aire de un día concreto: una atmósfera media de latitudes medias, seca y sin nubes. */
const ATM76 = (() => {
const G0 = 9.80665, R0 = 6356.766, GMR = 34.163195;  /* m/s², km, K/km (g0·M/R*) */
const KB = 1.380649e-23;                             /* constante de Boltzmann, J/K (exacta desde 2019) */
const RGAS = 8.31432, M0 = 28.9644;                  /* la constante de los gases que usa la norma, J/(mol·K), y la masa molar del aire, g/mol */
const LAYERS = [ /* [altitud geopotencial de la base (km), temperatura (K), gradiente (K/km), presión (Pa)] */
  [0, 288.15, -6.5, 101325], [11, 216.65, 0, 22632.1], [20, 216.65, 1, 5474.89], [32, 228.65, 2.8, 868.019],
  [47, 270.65, 0, 110.906], [51, 270.65, -2.8, 66.9389], [71, 214.65, -2, 3.95642],
];
const HIGH = [[86, 0.37338], [90, 0.18359], [91, 0.15381], [100, 0.032011], [110, 0.0071042], [120, 0.0025382]]; /* [km geométricos, Pa] */
const TOP = 86;                                      /* hasta dónde valen las fórmulas por capas, en km geométricos */
function layer(z) {                                  /* la capa de z y su altitud geopotencial */
  const h = R0 * z / (R0 + z); let i = 0; while (i < LAYERS.length - 1 && LAYERS[i + 1][0] <= h) i++;
  return [LAYERS[i], h];
}
function pressure(z) {            /* z en km geométricos */
  if (z >= 86) {
    let i = 0; while (i < HIGH.length - 2 && HIGH[i + 1][0] <= z) i++;
    const [z0, p0] = HIGH[i], [z1, p1] = HIGH[i + 1];
    return Math.exp(Math.log(p0) + (Math.log(p1) - Math.log(p0)) * (z - z0) / (z1 - z0));
  }
  const h = R0 * z / (R0 + z); let i = 0; while (i < LAYERS.length - 1 && LAYERS[i + 1][0] <= h) i++;
  const [hb, tb, lb, pb] = LAYERS[i];
  return lb ? pb * Math.pow(tb / (tb + lb * (h - hb)), GMR / lb) : pb * Math.exp(-GMR * (h - hb) / tb);
}
function temperature(z) {
  if (z > TOP) throw new Error('ATM76.temperature: solo hasta ' + TOP + ' km');
  const [[hb, tb, lb], h] = layer(z);
  return tb + lb * (h - hb);
}
const density = z => pressure(z) / (KB * temperature(z));
const gravity = z => G0 * (R0 / (R0 + z)) ** 2;
const H0 = RGAS * LAYERS[0][1] / (M0 * G0);          /* R*·T0/(M0·g0), en km */
return { G0, R0, GMR, KB, RGAS, M0, LAYERS, HIGH, TOP, H0, pressure, temperature, density, gravity };
})();
