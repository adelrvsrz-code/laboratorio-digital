/* Comprueba la base compartida sin navegador: los formateadores de base-fmt.js en cada idioma, el extractor de
   cifras de base-cifras.js, la cabecera, la comprobación y el mapa de base-sitio.js, el enlace entre exposiciones
   de base-build.js, la atmósfera de referencia de base-atm.js, el universo de referencia de base-cosmos.js, el azar con
   semilla de base-azar.js, cuándo mide de cero la interfaz que se aprieta (base-apriete.js) y, en cada
   exposición, las teclas que deja al navegador, los sitios que cubre base-toque.js, que el nombre de cada sala la abra
   (base-salas.js), los nombres de sus iconos
   (base-controles.css), que lo elegido cambie de color sin fundido, la región que habla a quien no ve la página y que los miles se
   separen siempre con el mismo espacio (base-fino.css), también en las notas y en la portada.
   Uso: node base-check.js
   Cada caso lleva el resultado esperado en cada idioma, en el orden de LANGS. En esos textos, «_» representa
   el espacio fino de los miles (U+202F) y «~», el espacio sin salto que va delante del símbolo de una unidad y de
   «%» (U+00A0). Un idioma nuevo en base-fmt.js necesita su columna aquí. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { figures, sameFigures, lowScale } = require('./base-cifras.js');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', ctx);
const { BASEFMT } = ctx, REG = BASEFMT.REG;
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };

const LANGS = ['es', 'en'];
const CASES = [
  /* escritura de números y redondeos */
  ['num', ['1234567.891'], '1_234_567,891', '1_234_567.891'],
  ['auto', [3474], '3_474', '3_474'],
  ['auto', [12.345], '12,3', '12.3'],
  ['auto', [1.2345], '1,23', '1.23'],
  ['auto', [0.012345], '0,0123', '0.0123'],
  ['auto', [1e-7], '10⁻⁷', '10⁻⁷'],
  ['fixed', [-1234.5, 1], '−1_234,5', '−1_234.5'],
  ['fixed', [-0.04, 1], '0,0', '0.0'],
  ['sig', [0.000123456, 3], '0,000123', '0.000123'],
  ['sig', [123456, 3], '123_000', '123_000'],
  ['sci', [3.5e8], '3,5~×~10⁸', '3.5~×~10⁸'],
  ['sci', [1e-7], '10⁻⁷', '10⁻⁷'],
  ['sci', [1.616e-35, 3], '1,62~×~10⁻³⁵', '1.62~×~10⁻³⁵'],
  /* longitudes, de la de Planck al universo observable */
  ['fmtLen', [1.616e-35], '1,6~×~10⁻³⁵~m', '1.6~×~10⁻³⁵~m'],
  ['fmtLen', [5e-4], '500~µm', '500~µm'],
  ['fmtLen', [1.7], '1,7~m', '1.7~m'],
  ['fmtLen', [3.474e6], '3_474~km', '3_474~km'],
  ['fmtLen', [1e9], '1 millón de km', '1 million km'],
  ['fmtLen', [1.3927e9], '1,39 millones de km', '1.39 million km'],
  ['fmtLen', [1.495978707e11], '1~UA', '1~AU'],
  ['fmtLen', [9.4607e15], '1 año luz', '1 light-year'],
  ['fmtLen', [3.99e16], '4,22 años luz', '4.22 light-years'],
  ['fmtLen', [2.4e22], '2,54 millones de años luz', '2.54 million light-years'],
  ['fmtLen', [9.4607e24], '1_000 millones de años luz', '1 billion light-years'],
  ['fmtLen', [8.8e26], '93_000 millones de años luz', '93 billion light-years'],
  /* duraciones */
  ['fmtTime', [5.39e-44], '5,4~×~10⁻⁴⁴~s', '5.4~×~10⁻⁴⁴~s'],
  ['fmtTime', [3.3e-9], '3,3 nanosegundos', '3.3 nanoseconds'],
  ['fmtTime', [1], '1 segundo', '1 second'],
  ['fmtTime', [499], '8,32 minutos', '8.32 minutes'],
  ['fmtTime', [7200], '2 horas', '2 hours'],
  ['fmtTime', [259200], '3 días', '3 days'],
  ['fmtTime', [31557600], '1 año', '1 year'],
  ['fmtTime', [31557600 * 2.5e6], '2,5 millones de años', '2.5 million years'],
  ['fmtTime', [31557600 * 1.38e10], '13_800 millones de años', '13.8 billion years'],
  /* frecuencias: prefijos del SI hasta el terahercio, notación científica desde 10¹⁵ Hz y por debajo de 1 Hz */
  ['fmtFreq', [220], '220~Hz', '220~Hz'],
  ['fmtFreq', [999.4], '999~Hz', '999~Hz'],
  ['fmtFreq', [999.6], '1~kHz', '1~kHz'],
  ['fmtFreq', [8000], '8~kHz', '8~kHz'],
  ['fmtFreq', [44100], '44,1~kHz', '44.1~kHz'],
  ['fmtFreq', [1420405751.768, 6], '1,42041~GHz', '1.42041~GHz'],
  ['fmtFreq', [5.45e14], '545~THz', '545~THz'],
  ['fmtFreq', [2.5e17], '2,5~×~10¹⁷~Hz', '2.5~×~10¹⁷~Hz'],
  ['fmtFreq', [.5], '5~×~10⁻¹~Hz', '5~×~10⁻¹~Hz'],
  /* hercios con decimales y sin prefijos, y cents con y sin signo (Por qué doce notas) */
  ['fmtHz', [659.2551], '659,3~Hz', '659.3~Hz'],
  ['fmtHz', [1308.13, 2], '1_308,13~Hz', '1_308.13~Hz'],
  ['fmtCents', [701.955], '702,0 cents', '702.0 cents'],
  ['fmtCents', [23.46, 2, true], '+23,46 cents', '+23.46 cents'],
  ['fmtCents', [-5.3766, 2, true], '−5,38 cents', '−5.38 cents'],
  ['fmtCents', [1, 0], '1 cent', '1 cent'],
  ['fmtCents', [0.004, 2, true], '0,00 cents', '0.00 cents'],
  /* microsegundos con palabra o con símbolo, con y sin signo; kilómetros por segundo; horas y minutos (El reloj que adelanta) */
  ['fmtMicro', [3.857529e-5], '38,6 microsegundos', '38.6 microseconds'],
  ['fmtMicro', [1e-6, 0], '1 microsegundo', '1 microsecond'],
  ['fmtMicro', [3.857529e-5, 1, true, true], '+38,6~µs', '+38.6~µs'],
  ['fmtMicro', [-7.2132e-6, 1, true, true], '−7,2~µs', '−7.2~µs'],
  ['fmtMicro', [-2.44e-5, 1], '−24,4 microsegundos', '−24.4 microseconds'],
  ['fmtMicro', [2e-9, 1, true, true], '0,0~µs', '0.0~µs'],
  ['fmtMicro', [1.2345e-3, 0, false, true], '1_235~µs', '1_235~µs'],
  ['fmtSpeed', [3873.83], '3,87~km/s', '3.87~km/s'],
  ['fmtSpeed', [7660.1, 1], '7,7~km/s', '7.7~km/s'],
  ['fmtHM', [43082], '11~h 58~min', '11~h 58~min'],
  ['fmtHM', [86164.1], '23~h 56~min', '23~h 56~min'],
  ['fmtHM', [86400], '24~h', '24~h'],
  ['fmtHM', [2700], '45~min', '45~min'],
  /* velocidades con la unidad más legible o como fracción de la de la luz, y tiempos con símbolo (El gemelo que vuelve más joven) */
  ['fmtVel', [10], '10~m/s', '10~m/s'],
  ['fmtVel', [2.8538], '2,85~m/s', '2.85~m/s'],
  ['fmtVel', [3873.83], '3,87~km/s', '3.87~km/s'],
  ['fmtVel', [192226.6], '192~km/s', '192~km/s'],
  ['fmtVel', [999.7], '1~km/s', '1~km/s'],
  ['fmtVel', [1e6], '1_000~km/s', '1_000~km/s'],
  ['fmtC', [0.8], '0,8~c', '0.8~c'],
  ['fmtC', [0.995], '0,995~c', '0.995~c'],
  ['fmtC', [0.97561], '0,976~c', '0.976~c'],
  ['fmtC', [1.2247, 2], '1,2~c', '1.2~c'],
  ['fmtTimeSym', [1e-15], '1~fs', '1~fs'],
  ['fmtTimeSym', [8.3485e-11], '83,5~ps', '83.5~ps'],
  ['fmtTimeSym', [7.2131e-6, true], '+7,21~µs', '+7.21~µs'],
  ['fmtTimeSym', [-0.0177], '−17,7~ms', '−17.7~ms'],
  ['fmtTimeSym', [1.6667], '1,67~s', '1.67~s'],
  ['fmtTimeSym', [0.99996], '1~s', '1~s'],
  ['fmtTimeSym', [1000], '16,7~min', '16.7~min'],
  ['fmtTimeSym', [51840], '14,4~h', '14.4~h'],
  ['fmtTimeSym', [172800], '2~d', '2~d'],
  /* una unidad que no tiene formateador propio; con palabra en vez de símbolo, el espacio es el normal */
  ['withUnit', ['600', 'nm'], '600~nm', '600~nm'],
  ['withUnit', ['426', 'ppm'], '426~ppm', '426~ppm'],
  ['withWord', [2166086, 'km²'], '2,17 millones de km²', '2.17 million km²'],
  ['withWord', [587041, 'km²'], '587_041~km²', '587_041~km²'],
  ['withWord', [2.5, 'y'], '2,5 años', '2.5 years'],
  /* longitud de onda, luminancia y ángulo (Por qué el cielo es azul) */
  ['fmtNm', [476.98], '477~nm', '477~nm'],
  ['fmtNm', [476.21, 1], '476,2~nm', '476.2~nm'],
  ['fmtLum', [1157.4], '1_160~cd/m²', '1_160~cd/m²'],
  ['fmtLum', [4.368], '4,37~cd/m²', '4.37~cd/m²'],
  ['fmtLum', [0.2758], '0,276~cd/m²', '0.276~cd/m²'],
  ['fmtDeg', [60], '60°', '60°'],
  ['fmtDeg', [-4], '−4°', '−4°'],
  ['fmtDeg', [5.25, 1], '5,3°', '5.3°'],
  ['fmtDeg', [-0.01, 1], '0,0°', '0.0°'],
  /* temperatura (Relativa a qué): el símbolo es «°C» y va separado, sin salto; un cero no lleva signo */
  ['fmtTemp', [20], '20~°C', '20~°C'],
  ['fmtTemp', [22.4426, 1], '22,4~°C', '22.4~°C'],
  ['fmtTemp', [-0.04, 1], '0,0~°C', '0.0~°C'],
  ['fmtTemp', [-4], '−4~°C', '−4~°C'],
  /* porcentajes a partir de una fracción: en español el signo va separado por un espacio sin salto (U+00A0); en inglés, pegado */
  ['pct', [0.0894899], '9~%', '9%'],
  ['pct', [0.973, 1], '97,3~%', '97.3%'],
  ['pct', [1], '100~%', '100%'],
  ['pct', [-0.004], '0~%', '0%'],
  /* escala larga en español, corta en inglés: la misma cantidad cambia de palabra. En español, con cifras,
     «2 500 millones» y no «2,5 mil millones»; ante palabra de escala, tres cifras significativas como mucho */
  ['fmtCount', [999999], '999_999', '999_999'],
  ['fmtCount', [1e6], '1 millón', '1 million'],
  ['fmtCount', [7.5e6], '7,5 millones', '7.5 million'],
  ['fmtCount', [999999.6], '1 millón', '1 million'],
  ['fmtCount', [1e9], '1_000 millones', '1 billion'],
  ['fmtCount', [2.5e9], '2_500 millones', '2.5 billion'],
  ['fmtCount', [1.3787e10], '13_800 millones', '13.8 billion'],
  ['fmtCount', [9.996e11], '1 billón', '1 trillion'],
  ['fmtCount', [5.4e12], '5,4 billones', '5.4 trillion'],
  ['fmtCount', [2e16], '20_000 billones', '20 quadrillion'],
  ['fmtCount', [1.20208e17], '120_000 billones', '120 quadrillion'],
  ['fmtCount', [7.5e18], '7,5 trillones', '7.5 quintillion'],
  ['fmtCount', [3e22], '30_000 trillones', '30 sextillion'],
  ['fmtCount', [6e25], '60 cuatrillones', '60 septillion'],
  ['fmtCount', [4e28], '40_000 cuatrillones', '40 octillion'],
  ['fmtCount', [5.4e61], '5,4·10⁶¹', '5.4·10⁶¹'],
  ['fmtTimes', [1], '1 vez', '1 time'],
  ['fmtTimes', [3.7], '3,7 veces', '3.7 times'],
  ['fmtTimes', [1e6], '1 millón de veces', '1 million times'],
  ['fmtTimes', [4.2e7], '42 millones de veces', '42 million times'],
  ['fmtTimes', [1.2e10], '12_000 millones de veces', '12 billion times'],
  ['fmtTimes', [5.4e61], '5,4·10⁶¹ veces', '5.4·10⁶¹ times'],
  /* cifras escritas a mano dentro de un texto: el espacio de los miles pasa a ser fino y sin salto; los años no se tocan */
  ['prose', ['En 2019. Con 6 500 millones, 1 350 y 100 000; año 1054 y 24 horas: 25 900.'], 'En 2019. Con 6_500 millones, 1_350 y 100_000; año 1054 y 24 horas: 25_900.', 'En 2019. Con 6_500 millones, 1_350 y 100_000; año 1054 y 24 horas: 25_900.'],
  /* el espacio que va delante de «%», también: queda como lo escribe pct. Lo ya afinado no cambia */
  ['prose', ['Entre el 1,7 y el 22 %, un 0,0035 % y un 1 000 %.'], 'Entre el 1,7 y el 22~%, un 0,0035~% y un 1_000~%.', 'Entre el 1,7 y el 22%, un 0,0035% y un 1_000%.'],
  ['prose', ['9%, 9\u00A0% y 1\u202F000\u00A0%'], '9%, 9~% y 1_000~%', '9%, 9~% y 1_000~%'],
  /* y el que separa una cifra del símbolo de su unidad, pero no el de una palabra; una potencia es una sola cifra */
  ['prose', ['De 380 a 450 nm, 6 371 km, 36 km/h, 124 cd/m², 2 166 086 km², (2,45 GHz), 11 h 58 min, 1 UA y 3,3 × 10¹⁵ Hz.'], 'De 380 a 450~nm, 6_371~km, 36~km/h, 124~cd/m², 2_166_086~km², (2,45~GHz), 11~h 58~min, 1~UA y 3,3~×~10¹⁵~Hz.', 'De 380 a 450~nm, 6_371~km, 36~km/h, 124~cd/m², 2_166_086~km², (2,45~GHz), 11~h 58~min, 1~UA y 3,3~×~10¹⁵~Hz.'],
  ['prose', ['De 280 ppm a 1 000 ppm, y 426 ppm.'], 'De 280~ppm a 1_000~ppm, y 426~ppm.', 'De 280~ppm a 1_000~ppm, y 426~ppm.'],
  ['prose', ['A 22,4 °C quedan 20 g, y a 9 °C, 8,8 g; un giro de 30° no es 30 °C.'], 'A 22,4~°C quedan 20~g, y a 9~°C, 8,8~g; un giro de 30° no es 30~°C.', 'A 22,4~°C quedan 20~g, y a 9~°C, 8,8~g; un giro de 30° no es 30~°C.'],
  ['prose', ['3 metros, 7 días, 12 mapas, 24 horas, 2 cents, 10 as long, 9 am, 55 d. C.'], '3 metros, 7 días, 12 mapas, 24 horas, 2 cents, 10 as long, 9 am, 55 d. C.', '3 metros, 7 días, 12 mapas, 24 horas, 2 cents, 10 as long, 9 am, 55 d. C.'],
];

/* 1. la configuración regional de cada idioma está completa y tiene su columna de casos */
for (const lang of Object.keys(REG)) if (!LANGS.includes(lang)) fail('base-fmt.js tiene el idioma', lang, 'y base-check.js no tiene sus casos');
const ref = REG[LANGS[0]];
for (const lang of LANGS) {
  const L = REG[lang];
  if (!L) { fail('falta la configuración regional de', lang); continue; }
  for (const k of ['dec', 'mil', 'of', 'pct']) if (typeof L[k] !== 'string' || !L[k]) fail(lang + ': falta', k);
  if (!Array.isArray(L.times) || L.times.length !== 2) fail(lang + ': times debe ser [singular, plural]');
  for (let i = 0; i < L.scale.length; i++) {
    const r = L.scale[i];
    if (r.length !== 3 || !(r[0] >= 1e6) || !r[1] || !r[2]) fail(lang + ': escalón de escala mal formado', JSON.stringify(r));
    if (i && !(r[0] < L.scale[i - 1][0])) fail(lang + ': la escala debe ir de mayor a menor');
  }
  if (L.scale[L.scale.length - 1][0] !== 1e6) fail(lang + ': la escala debe acabar en el millón');
  for (const u of Object.keys(ref.u)) if (!Array.isArray(L.u[u]) || L.u[u].length !== 2) fail(lang + ': falta la unidad', u);
  for (const u of Object.keys(L.u)) if (!ref.u[u]) fail(lang + ': unidad', u, 'que no existe en', LANGS[0]);
}

/* 2. casos */
const conMarcas = s => s.replace(/\u202F/g, '_').replace(/\u00A0/g, '~');
/* la unidad con la que fmtLen escribe una longitud: la misma en los dos idiomas, con los mismos umbrales que él */
for (const lang of LANGS) {
  const F = BASEFMT(lang);
  for (const [m, vale, u] of [[1.616e-35, 1, 'm'], [5e-4, 1e-6, 'µm'], [.0044, 1e-3, 'mm'], [.044, 1e-2, 'cm'], [1.7, 1, 'm'], [9999, 1, 'm'], [1e4, 1e3, 'km'], [3.474e6, 1e3, 'km'], [1.3927e9, 1e3, 'km'], [1.495978707e11, 1.495978707e11, 'au'], [9.4607e15, 9.4607e15, 'ly'], [8.8e26, 9.4607e15, 'ly']]) {
    const r = F.lenUnit(m);
    if (!(Math.abs(r[0] - vale) <= 1e-12 * vale) || r[1] !== u || r.length !== 2) fail('lenUnit(' + m + ') en', lang, 'debería dar', vale, u, 'y da', r.join(' '));
  }
}
for (const [fn, args, ...want] of CASES) LANGS.forEach((lang, i) => {
  if (typeof want[i] !== 'string') return fail('caso sin resultado esperado para', lang + ':', fn, args.join(', '));
  if (!REG[lang]) return;
  const got = conMarcas(BASEFMT(lang)[fn](...args));
  if (got !== want[i]) fail(`${lang} ${fn}(${args.join(', ')}): sale «${got}» y se esperaba «${want[i]}»`);
});
/* el escalón en el que se dice una cantidad, para ponerle los decimales de su fuente: el inglés tiene uno en los mil millones y el español, no */
for (const [x, u, ...want] of [
  [13787e6, 'y', [1e6, 'millones de años', 'millones'], [1e9, 'billion years', 'billion']], [1e9, 'y', [1e6, 'millones de años', 'millones'], [1e9, 'billion years', 'billion']],
  [999.9e6, 'y', [1e6, 'millones de años', 'millones'], [1e6, 'million years', 'million']], [1e6, 'y', [1e6, 'millones de años', 'millones'], [1e6, 'million years', 'million']],
  [315000, 'y', [1, 'años', ''], [1, 'years', '']], [9.46e12, 'km', [1e12, 'billones de km', 'billones'], [1e12, 'trillion km', 'trillion']],
]) LANGS.forEach((lang, i) => { const sale = BASEFMT(lang).scaleOf(x, u); if (JSON.stringify(sale) !== JSON.stringify(want[i])) fail(`${lang} scaleOf(${x}, ${u}): sale ${JSON.stringify(sale)} y se esperaba ${JSON.stringify(want[i])}`); });
/* y la fecha que se guarda en millones de años, escrita en él sin perder cifras: los dos extremos de un intervalo, con los mismos decimales al cambiar
   de escalón y como están guardados si no se cambia; y con los decimales de su fuente, si los dice */
const EN_MA = [
  [[[1707, 1125]], '1_707–1_125 millones de años', '1.707–1.125 billion years'], [[[4100, 3480]], '4_100–3_480 millones de años', '4.10–3.48 billion years'],
  [[[1842, 1210]], '1_842–1_210 millones de años', '1.842–1.210 billion years'], [[[1100, 900]], '1_100–900 millones de años', '1.1–0.9 billion years'],
  [[[4567.3], 2], '4_567,30 millones de años', '4.56730 billion years'], [[[1000]], '1_000 millones de años', '1 billion years'], [[[999.9]], '999,9 millones de años', '999.9 million years'],
  [[[252.8, 247]], '252,8–247 millones de años', '252.8–247 million years'], [[[48.1, 47.66], 2], '48,10–47,66 millones de años', '48.10–47.66 million years'], [[[.5]], '0,5 millones de años', '0.5 million years'],
];
for (const [args, ...want] of EN_MA) LANGS.forEach((lang, i) => { const [cifras, palabras] = BASEFMT(lang).fmtMa(...args), sale = conMarcas(cifras.join('–') + ' ' + palabras); if (sale !== want[i]) fail(`${lang} fmtMa(${JSON.stringify(args).slice(1, -1)}): sale «${sale}» y se esperaba «${want[i]}»`); });
/* una cifra tecleada con espacios normales y pasada por prose tiene que quedar como la escriben los formateadores: en
   los casos de arriba y en cada unidad de sus tablas. Menos «am» y «as», que en inglés son palabras */
for (const lang of LANGS) {
  const F = BASEFMT(lang), salen = CASES.filter(c => c[0] !== 'prose').map(([fn, args]) => F[fn](...args));
  for (let e = -20; e <= 30; e++) for (const fn of ['fmtLen', 'fmtTime', 'fmtTimeSym', 'fmtFreq', 'fmtVel', 'fmtHM']) salen.push(F[fn](3 * 10 ** e));
  for (const s of salen) { const t = F.prose(s.replace(/[\u202F\u00A0]/g, ' ')); if (t !== s && !/ a[ms]$/.test(t)) fail(`${lang}: «${conMarcas(s)}», tecleado, queda como «${conMarcas(t)}»`); }
}
/* y prose tiene que conocer todas las unidades que usan los textos de las exposiciones y de las notas. Parece un símbolo
   lo que va detrás de una cifra, o de un dato en una frase, y no tiene vocales, lleva una mayúscula dentro («km», «kWh»,
   «hPa») o es uno de los que se escriben como una palabra; unas siglas («190 000 BC»), no. De paso se mira que ninguno diga
   en millones lo que en inglés son miles de millones: «1 707 million» es «1.707 billion» */
const COMO_PALABRA = ['Pa', 'Ma', 'Ga', 'mol', 'rad', 'bar'];
const parece = t => COMO_PALABRA.includes(t) || ((!/[aeiouyáéíóúü]/i.test(t) || /.\p{Lu}/u.test(t)) && !/^\p{Lu}{2,}$/u.test(t));
let nTextos = 0;
for (const expo of fs.readdirSync(path.join(__dirname, '..'))) for (const lang of LANGS) {
  const f = path.join(__dirname, '..', expo, expo + '-textos.' + lang + '.js'); if (!fs.existsSync(f)) continue;
  const c = {}; vm.createContext(c); vm.runInContext(fs.readFileSync(f, 'utf8') + '\nthis.T = T;', c);
  (function mira(o, clave) {
    if (o && typeof o === 'object') { for (const k of Object.keys(o)) mira(o[k], clave + '.' + k); return; }
    if (typeof o !== 'string' && typeof o !== 'function') return;
    nTextos++;
    for (const m of String(o).matchAll(/[\d⁰¹²³⁴-⁹}] (°?\p{L}{1,4})(?![\p{L}\d])/gu)) if (parece(m[1]) && BASEFMT(lang).prose('1 ' + m[1]) === '1 ' + m[1]) fail(expo + '-textos.' + lang + '.js, ' + clave.slice(1) + ': «' + m[1] + '» detrás de una cifra parece una unidad que prose no conoce; si lo es, va en SYM, en base-fmt.js');
    const baja = lowScale(String(o), lang); if (baja.length) fail(expo + '-textos.' + lang + '.js, ' + clave.slice(1) + ': dice en un escalón más bajo del que le toca en su idioma', baja.join(' y '));
  })(c.T, '');
}
/* la lógica tampoco las pone a mano con un espacio normal («+ ' km'», «${x} km»): para eso está withUnit */
for (const expo of fs.readdirSync(path.join(__dirname, '..'))) {
  const f = path.join(__dirname, '..', expo, expo + '-app.js'); if (!fs.existsSync(f)) continue;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:\+ *['"`]|\$\{[^{}]*\}) (\p{L}{1,4})(?![\p{L}\d])/gu)) if (BASEFMT('es').prose('1 ' + m[1]) !== '1 ' + m[1]) fail(expo + '-app.js: «' + m[0] + '» separa la unidad con un espacio normal y se puede quedar en otro renglón; va con withUnit');
}

/* 3. un idioma sin configuración debe fallar, no salir en otro idioma */
try { BASEFMT('xx'); fail('BASEFMT acepta un idioma sin configuración'); } catch (e) {}

/* 4. extractor de cifras (base-cifras.js): la misma cantidad, escrita en cada idioma, debe dar las mismas cifras */
const SAME = [
  ['13 800 millones de años', '13.8 billion years', [1.38e10]],
  ['unos 20 000 billones de hormigas', 'about 20 quadrillion ants', [2e16]],
  ['unos 7,5 trillones de granos', 'about 7.5 quintillion grains', [7.5e18]],
  ['9,46 billones de kilómetros', '9.46 trillion kilometres', [9.46e12]],
  ['entre 100 000 y 400 000 millones de estrellas', 'between 100 and 400 billion stars', [1e11, 4e11]],
  ['hace dos millones y medio de años', 'two and a half million years ago', [2.5e6]],
  ['diez mil millones de veces y siete millones de veces', 'ten billion times and seven million times', [7e6, 1e10]],
  ['mil veces menor, en los próximos cien mil años', 'a thousand times smaller, in the next hundred thousand years', [1000, 1e5]],
  ['decenas de miles de millones de transistores de unas decenas de nanómetros', 'tens of billions of transistors tens of nanometres across', ['~1e1', '~1e10']],
  ['en 2019. Con 6 500 millones y el 99,8 %', 'in 2019. With 6.5 billion and 99.8%', [99.8, 2019, 6.5e9]],
  ['un protón y uno más: Voyager 1, M87* y A380', 'one proton and one more: Voyager 1, M87* and A380', [1, 87, 380]],
  ['de unos milímetros a la decena de metros, y una docena de huevos', 'from a few millimetres to about ten metres, and a dozen eggs', [10, 12]],
  ['1,6 × 10⁻³⁵ m; once años luz', '1.6 × 10⁻³⁵ m; eleven light-years, going once around', [1.6e-35, 11]],
  ['entre 4 100 y 3 480 millones de años: una regla de tres, y tres más', 'between 4.10 and 3.48 billion years: simple proportion, and three more', [3, 3.48e9, 4.1e9]],
  /* el intervalo que calla la escala porque la acaba de decir otro, o porque la dice el que va detrás; y los que no la callan, porque son de otra cosa */
  ['entre 4 520 y 4 320 millones de años según un estudio; otro lo pone entre 4 330 y 4 090. En 2024', 'between 4.52 and 4.32 billion years according to one study; another, between 4.33 and 4.09. In 2024', [2024, 4.09e9, 4.32e9, 4.33e9, 4.52e9]],
  ['dan entre 1 954 y 1 601, entre 1 930 y 1 840 y entre 1 842 y 1 210 millones de años', 'give between 1.954 and 1.601, between 1.93 and 1.84 and between 1.842 and 1.210 billion years', [1.21e9, 1.601e9, 1.84e9, 1.842e9, 1.93e9, 1.954e9]],
  ['entre 2 y 3 millones de personas, entre 15 y 29 años, y del 5 al 6', 'between 2 and 3 million people, between 15 and 29 years old, and 5 to 6', [5, 6, 15, 29, 2e6, 3e6]],
];
for (const [es, en, want] of SAME) {
  const a = figures(es, 'es'), b = figures(en, 'en');
  if (JSON.stringify(a) !== JSON.stringify(want)) fail('cifras de «' + es + '»: salen', JSON.stringify(a), 'y se esperaban', JSON.stringify(want));
  if (sameFigures(es, 'es', en, 'en')) fail('cifras distintas entre «' + es + '» y «' + en + '»:', JSON.stringify(a), JSON.stringify(b));
}
/* y un error de escala debe verse: «billones» no es «billion» */
if (!sameFigures('9,46 billones de kilómetros', 'es', '9.46 billion kilometres', 'en')) fail('el extractor no distingue billones de billion');
if (!sameFigures('la decena de metros', 'es', 'a dozen metres or so', 'en')) fail('el extractor no distingue una decena de una docena');
if (!sameFigures('3 474 kilómetros', 'es', '3,474 kilometres', 'en')) fail('el extractor acepta la coma de miles en inglés');
/* lo que se dice en un escalón más bajo del que le toca: en inglés, los miles de millones en millones, también donde solo llega a mil el primer
   extremo; en español no, que no tiene ese escalón */
for (const [s, lang, n] of [['1 707 million years', 'en', 1], ['between 1 707 and 900 million years', 'en', 1], ['between 2 580 and 1 840 million; another, between 2 053 and 1 210', 'en', 4], ['1.707 billion years, 999.9 million and 4 705 species', 'en', 0],
  ['1 707 millones de años', 'es', 0], ['93 000 millones', 'es', 0], ['1 000 000 millones', 'es', 1]]) if (lowScale(s, lang).length !== n) fail('de «' + s + '» se dicen en un escalón bajo', lowScale(s, lang).join(' y ') || 'ninguna', 'y deberían ser', n);

/* 5. sitio (base-sitio.js): cabecera, nombres de las imágenes, comprobación de un sitio pequeño, mapa del sitio */
const S = require('./base-sitio.js'), os = require('os');
let nSitio = 0; const sit = (ok, ...a) => { nSitio++; if (!ok) fail('sitio:', ...a); };
sit(S.CONFIG.url.endsWith('/'), 'CONFIG.url debe acabar en «/»');
for (const [r, want] of [['', 'compartir/portada.jpg'], ['en/', 'compartir/en-portada.jpg'], ['el-espectro/', 'compartir/el-espectro.jpg'], ['en/sum-of-waves/', 'compartir/en-sum-of-waves.jpg']])
  sit(S.imagen(r) === want, 'imagen de «' + r + '»: sale', S.imagen(r), 'y se esperaba', want);
for (const l of Object.keys(S.LANGS)) for (const k of ['name', 'also', 'close', 'mas', 'locale']) sit(typeof S.LANGS[l][k] === 'string', 'LANGS.' + l + ' sin ' + k);
for (const l of Object.keys(S.LANGS)) for (const k of ['imagen', 'imagenPortada', 'errores', 'asunto']) sit(typeof S.LANGS[l][k] === 'function' && typeof S.LANGS[l][k]('x') === 'string', 'LANGS.' + l + ' sin ' + k);
const tpl = '<html lang="es"><head><title>A &amp; B · {{SITIO}}</title>\n<meta name="description" content="Una &quot;prueba&quot;">\n{{CABECERA}}</head><body><h1>A &amp; B</h1><p class="sub">Sub</p><a href="../">x</a>{{ERRORES}}</body></html>';
const suelto = S.rellenar(tpl);
sit(!/canonical|og:/.test(suelto) && suelto.includes('A &amp; B · ' + S.escHtml(S.CONFIG.nombre)), 'rellenar sin ruta debe dejar la cabecera vacía y poner el nombre');
const es = S.rellenar(tpl, { lang: 'es', route: 'ab/', alt: [{ lang: 'en', route: 'en/ab/' }] });
sit(es.includes(`<link rel="canonical" href="${S.CONFIG.url}ab/">`), 'falta canonical');
sit(es.includes(`<meta property="og:title" content="A &amp; B">`), 'og:title debe ser el título sin el nombre y sin escapar dos veces');
sit(es.includes(`<meta property="og:description" content="Una &quot;prueba&quot;">`), 'og:description debe ser la descripción');
sit(es.includes(`hreflang="x-default" href="${S.CONFIG.url}en/ab/"`), 'x-default debe ir a la versión en ' + S.XDEFAULT);
sit(es.includes('og:locale:alternate" content="en_GB"') && es.includes('twitter:card'), 'faltan locale alternativo o tarjeta de Twitter');
sit(!es.includes('cloudflareinsights') || S.CONFIG.cfBeacon, 'analítica sin token configurado');
try { S.rellenar('<title>x</title>{{CABECERA}}'); sit(false, 'rellenar acepta una plantilla sin {{SITIO}}'); } catch (e) { nSitio++; }
{ const keep = S.CONFIG.cfBeacon; S.CONFIG.cfBeacon = '0123456789abcdef0123456789abcdef';
  const g = S.rellenar(tpl, { lang: 'es', route: 'ab/' });
  sit(g.includes('https://static.cloudflareinsights.com/beacon.min.js') && g.includes('0123456789abcdef0123456789abcdef') && g.includes('navigator.webdriver') && !/document\.cookie|localStorage\.setItem/.test(g), 'la analítica debe cargar el beacon con el token, sin cookies ni guardar nada');
  S.CONFIG.cfBeacon = keep; }
/* enlace de idioma: uno por versión, con lo que base-idioma.js necesita para hacer de él un aviso, en el idioma de destino */
sit(S.enlaceIdioma([]) === '', 'sin otras versiones no debe haber enlace de idioma');
sit(S.enlaceIdioma([{ lang: 'en', href: 'en/a&b/' }]) === '<p class="idioma"><a href="en/a&amp;b/" hreflang="en" lang="en" data-largo="' + S.LANGS.en.also + '" data-cerrar="' + S.LANGS.en.close + '">' + S.LANGS.en.name + '</a></p>', 'enlace de idioma mal formado:', S.enlaceIdioma([{ lang: 'en', href: 'en/a&b/' }]));
sit((S.enlaceIdioma([{ lang: 'en', href: 'x' }, { lang: 'es', href: 'y' }]).match(/<a /g) || []).length === 2, 'con dos versiones, dos enlaces');
/* y, en una exposición, el enlace a la portada al lado: en el idioma de la página y sin hreflang, que es lo que mira base-idioma.js */
{ const mas = '<a class="mas" href="a&amp;b/">' + S.LANGS.es.mas + '</a>', solo = S.enlaceIdioma([], { lang: 'es', href: 'a&b/' }), dos = S.enlaceIdioma([{ lang: 'en', href: 'x' }], { lang: 'es', href: 'a&b/' });
  sit(solo === '<p class="idioma">' + mas + '</p>', 'enlace a la portada mal formado:', solo);
  sit(dos === S.enlaceIdioma([{ lang: 'en', href: 'x' }]).replace('</p>', ' ' + mas + '</p>'), 'el enlace a la portada debe ir detrás del de idioma:', dos); }
for (const f of [() => S.enlaceIdioma([{ lang: 'xx', href: 'x' }]), () => S.enlaceIdioma([], { lang: 'xx', href: 'x' })]) { let salta = false; try { f(); } catch (e) { salta = true; } sit(salta, 'enlaceIdioma acepta un idioma que no conoce'); }
/* enlace al tutorial en vídeo: lo que se lee con el texto largo y con el corto, que se elige en base-tutorial.css, y lo
   que oye quien usa un lector de pantalla; a la dirección del vídeo tal cual y en otra pestaña; y nada si no hay tutorial */
{ const v = { id: 'ab-cd_EFgh1', dura: '2:33' }, sin = (h, c) => h.replace(new RegExp('<span class="' + c + '">[^<]*</span>', 'g'), '').replace(/<[^>]*>/g, '');
  for (const [l, largo, corto] of [['es', 'Ver el tutorial en vídeo (2:33), en YouTube, en otra pestaña', 'Tutorial (2:33), vídeo en YouTube, en otra pestaña'], ['en', 'Watch the video tutorial (2:33), on YouTube, in a new tab', 'Tutorial (2:33), video on YouTube, in a new tab']]) {
    const h = S.enlaceTutorial(l, v);
    sit(sin(h, 'tuto-c') === largo && sin(h, 'tuto-l') === corto, 'enlace al tutorial en', l + ':', sin(h, 'tuto-c'), '/', sin(h, 'tuto-l'));
    sit(/^<p class="tuto"><a href="https:\/\/www\.youtube\.com\/watch\?v=ab-cd_EFgh1" target="_blank" rel="noopener"><svg [^>]*aria-hidden="true">/.test(h) && !/utm_|noreferrer/.test(h), 'el enlace al tutorial va al vídeo sin más parámetros, en otra pestaña y diciendo de qué web sale:', h);
    sit(S.enlaceTutorial(l, undefined) === '', 'sin tutorial no debe haber enlace');
  }
  for (const [l, t] of [['xx', v], ['es', { id: v.id + '&t=5', dura: v.dura }], ['es', { id: 'https://youtu.be/' + v.id, dura: v.dura }], ['es', { id: v.id }], ['es', { id: v.id, dura: '2:3' }], ['es', { id: v.id, dura: '2:33 min' }]]) { let salta = false; try { S.enlaceTutorial(l, t); } catch (e) { salta = true; } sit(salta, 'enlaceTutorial acepta', l, JSON.stringify(t)); } }
/* el dos de «CO₂»: un subíndice donde se lee, el carácter en un atributo, y de vuelta al leer el subtítulo de una página */
{ const h = '<a title="CO₂">El CO₂ y <em>más CO₂</em></a>', c = S.conSubindices(h);
  sit(c === '<a title="CO₂">El CO<sub>2</sub> y <em>más CO<sub>2</sub></em></a>' && S.sinSubindices(c) === h, 'conSubindices solo debe cambiar el texto, y sinSubindices deshacerlo:', c);
  sit(S.leerPagina('<p class="lede">' + S.conSubindices('<b>El CO₂ &amp; tú</b>') + '</p>').sub === 'El CO₂ & tú', 'leerPagina debe devolver el subtítulo con el carácter'); }
/* las portadas: una por idioma, con rutas y archivos distintos */
sit(Object.keys(S.PORTADAS).sort().join() === Object.keys(S.LANGS).sort().join() && ['route', 'file'].every(k => new Set(Object.values(S.PORTADAS).map(p => p[k])).size === Object.keys(S.LANGS).length), 'debe haber una portada por idioma, cada una con su ruta y su archivo');
sit(S.esPortada('') && S.esPortada('en/') && !S.esPortada('notas/'), 'esPortada no distingue las portadas');
/* aviso de errores: un mailto al correo de CONFIG con el título en el asunto, en el idioma de la página, escrito sin
   que la dirección esté tal cual en el HTML; el mismo en una página suelta y en el sitio; y nada si no hay correo */
{ const dec = h => h.replace(/&#(x[0-9a-f]+|\d+);/gi, (m, n) => String.fromCodePoint(n[0] === 'x' ? parseInt(n.slice(1), 16) : +n));
  const keep = S.CONFIG.correo; S.CONFIG.correo = 'avisos@example.org';
  for (const [l, asunto] of [['es', 'Error en «A & B»'], ['en', 'Mistake in “A & B”']]) {
    const a = S.avisoErrores(l, 'A & B'), m = a.match(/^<p class="errores">([^<]+)<a href="([^"]+)">([^<]+)<\/a>([^<]*)<\/p>$/);
    sit(m && dec(m[3]) === 'avisos@example.org' && dec(m[2]) === 'mailto:avisos@example.org?subject=' + encodeURIComponent(asunto), 'aviso de errores en', l + ':', a);
    sit(!a.includes('example.org') && !a.includes('mailto') && !/avisos/.test(a), 'el aviso de errores lleva la dirección tal cual:', a);
    sit(m && S.LANGS[l].errores('\u0000') === m[1] + '\u0000' + m[4], 'el aviso de errores no dice el texto de LANGS.' + l);
  }
  const g = S.rellenar(tpl.replace('{{ERRORES}}', '{{ERRORES}}<dialog>{{ERRORES}}</dialog>')), p = S.leerPagina(g);
  sit(!g.includes('{{') && p.errores.length === 2 && p.errores.every(e => e.texto === 'avisos@example.org' && e.href === 'mailto:avisos@example.org?subject=' + encodeURIComponent('Error en «A & B»')) && !p.correoALaVista, 'rellenar debe poner el aviso en cada marcador ERRORES, con el título sin el nombre:', JSON.stringify(p.errores));
  sit(S.leerPagina(S.rellenar(tpl.replace('lang="es"', 'lang="en"'), { lang: 'en', route: 'en/ab/' })).errores[0].href.includes(encodeURIComponent('Mistake in')), 'el aviso de errores debe ir en el idioma de la página');
  sit(S.leerPagina(g.replace('</body>', 'avisos@example.org</body>')).correoALaVista, 'leerPagina no ve un correo escrito tal cual');
  S.CONFIG.correo = '';
  sit(S.avisoErrores('es', 'x') === '' && !/errores|\{\{/.test(S.rellenar(tpl)), 'sin correo configurado no debe haber aviso');
  S.CONFIG.correo = keep; }
/* y lo que le añade base-errores.js en el navegador: la dirección de la vista, solo si la página está servida */
{ const vm = require('vm'), src = fs.readFileSync(path.join(__dirname, 'base-errores.js'), 'utf8');
  const probar = href => {
    const on = {}, a = { href: 'mailto:a@b.c?subject=x', getAttribute() { return this.href; }, setAttribute(k, v) { this.href = v; }, addEventListener(ev, f) { on[ev] = f; } };
    vm.runInNewContext(src, { location: { href, protocol: href.split('/')[0] }, document: { querySelectorAll: () => [a] }, encodeURIComponent });
    for (const ev of ['pointerdown', 'click']) if (on[ev]) on[ev]();   /* dos veces: no debe acumular */
    return a.href;
  };
  sit(probar('https://x.org/ab/#tierra') === 'mailto:a@b.c?subject=x&body=' + encodeURIComponent('\n\nhttps://x.org/ab/#tierra'), 'base-errores.js debe añadir la dirección con su hash:', probar('https://x.org/ab/#tierra'));
  sit(probar('https://x.org/ab/#' + 'z'.repeat(700)) === 'mailto:a@b.c?subject=x&body=' + encodeURIComponent('\n\nhttps://x.org/ab/'), 'base-errores.js debe quitar un hash muy largo');
  sit(probar('file:///home/alguien/ab.html#tierra') === 'mailto:a@b.c?subject=x', 'base-errores.js no debe enviar la ruta de un archivo abierto desde el disco'); }
/* un sitio de dos páginas enlazadas y una de prueba con noindex */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-sitio-'));
const put = (r, html) => { fs.mkdirSync(path.join(tmp, r), { recursive: true }); fs.writeFileSync(path.join(tmp, r, 'index.html'), html); };
put('ab/', es);
put('en/ab/', S.rellenar(tpl.replace('lang="es"', 'lang="en"'), { lang: 'en', route: 'en/ab/', alt: [{ lang: 'es', route: 'ab/' }] }));
put('pruebas/x/', '<html lang="es"><head><meta name="robots" content="noindex"></head></html>');
fs.mkdirSync(path.join(tmp, 'compartir'));
const pags = S.paginas(tmp);
sit(S.comprobar(tmp, pags).length === 2 && S.comprobar(tmp, pags).every(e => /imagen/.test(e)), 'sin imágenes, la comprobación debe quejarse solo de ellas:', S.comprobar(tmp, pags).join('; '));
for (const r of ['ab/', 'en/ab/']) fs.writeFileSync(path.join(tmp, S.imagen(r)), '');
sit(S.comprobar(tmp, pags).length === 0, 'un sitio correcto no pasa la comprobación:', S.comprobar(tmp, pags).join('; '));
const map = S.sitemap(pags);
sit((map.match(/<loc>/g) || []).length === 2 && !map.includes('pruebas'), 'el mapa debe tener las dos páginas y no la de noindex');
sit(S.robots().includes('Sitemap: ' + S.CONFIG.url + 'sitemap.xml'), 'robots.txt debe apuntar al mapa');
/* una página con fecha (una nota): artículo en Open Graph, exposición de la que sale y fecha en el mapa */
{ const art = S.rellenar(tpl.replace('{{CABECERA}}', '{{CABECERA}}\n<meta name="lab:expo" content="ab/">'), { lang: 'es', route: 'n/', articulo: { fecha: '2026-01-02T12:00:00Z', cambio: '2026-03-04T12:00:00Z' } });
  const p = S.leerPagina(art);
  sit(art.includes('og:type" content="article"') && art.includes('article:published_time" content="2026-01-02T12:00:00Z"'), 'una página con fecha debe ser un artículo con su fecha de publicación');
  sit(p.expo === 'ab/' && p.cambio === '2026-03-04T12:00:00Z', 'leerPagina no ve la exposición o la fecha de cambio de una nota');
  sit(S.sitemap([Object.assign({ route: 'n/' }, p)]).includes('<lastmod>2026-03-04</lastmod>') && !map.includes('lastmod'), 'el mapa debe dar la fecha de las páginas que la tienen, y solo de esas');
  sit(es.includes('og:type" content="website"') && !es.includes('article:'), 'una página sin fecha no es un artículo'); }
/* una página sin el aviso de errores, o con el correo a la vista, debe verse */
if (S.CONFIG.correo) {
  put('ab/', es.replace(/<p class="errores">[\s\S]*?<\/p>/, ''));
  sit(S.comprobar(tmp, S.paginas(tmp)).some(e => /falta el aviso de errores/.test(e)), 'la comprobación no ve una página sin aviso de errores');
  put('ab/', es.replace('</body>', S.CONFIG.correo + '</body>'));
  sit(S.comprobar(tmp, S.paginas(tmp)).some(e => /tal cual/.test(e)), 'la comprobación no ve un correo escrito tal cual');
  put('ab/', es);
}
/* una página desde la que no se llega a la portada de su idioma debe verse; la portada no tiene que enlazarse a sí misma */
{ const mal = h => { put('ab/', es.replace('<a href="../">', '<a href="' + h + '">')); return S.comprobar(tmp, S.paginas(tmp)).some(e => /no enlaza con la portada/.test(e)); };
  for (const h of ['#', '../en/', '../#tierra', '../otra/', 'https://example.org/']) sit(mal(h), 'la comprobación no ve que «' + h + '» no lleva a la portada');
  for (const h of ['../', S.CONFIG.url]) sit(!mal(h), 'la comprobación no reconoce «' + h + '» como la portada');
  put('ab/', es);
  put('', S.rellenar(tpl.replace('<a href="../">x</a>', ''), { lang: 'es', route: '' }));
  sit(!S.comprobar(tmp, S.paginas(tmp)).some(e => /no enlaza con la portada/.test(e)), 'la comprobación pide a la portada que se enlace a sí misma');
  fs.rmSync(path.join(tmp, 'index.html')); }
/* y una versión que no enlaza de vuelta debe verse */
put('en/ab/', S.rellenar(tpl.replace('lang="es"', 'lang="en"'), { lang: 'en', route: 'en/ab/' }));
sit(S.comprobar(tmp, S.paginas(tmp)).some(e => /no enlaza de vuelta/.test(e)), 'la comprobación no ve un hreflang sin vuelta');
fs.rmSync(tmp, { recursive: true, force: true });

/* ---------- ensamblado: el enlace de una exposición a otra ({{EXPO:id}} y la opción vecinas de base-build.js) y el del
   tutorial en vídeo ({{TUTORIAL}} y la opción tutorial) ---------- */
let nBuild = 0; const bld = (ok, ...a) => { nBuild++; if (!ok) fail('ensamblado:', ...a); };
{
  const B = require('./base-build.js'), raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-build-')), d = path.join(raiz, 'expo');
  fs.mkdirSync(d);
  fs.writeFileSync(path.join(d, 't.es.js'), "const T = { lang: 'es', ui: { x: 'y' } };");
  const plantilla = cuerpo => fs.writeFileSync(path.join(d, 'p.html'), '<html lang="{{LANG}}"><head><title>x · {{SITIO}}</title><meta name="description" content="d">{{CABECERA}}</head><body>{{IDIOMA}}' + cuerpo + '{{ERRORES}}<script>{{TEXTOS}}</script></body></html>');
  const callado = f => { const log = console.log; console.log = () => {}; try { return f(); } finally { console.log = log; } };
  const opciones = vecinas => ({ dir: d, template: 'p.html', parts: {}, texts: () => 't.es.js', names: { es: 'ab' }, routes: { es: 'ab/' }, vecinas });
  const href = f => (fs.readFileSync(f, 'utf8').match(/<a id="v" href="([^"]*)"/) || [])[1], casa = f => (fs.readFileSync(f, 'utf8').match(/<a class="mas" href="([^"]*)"/) || [])[1];
  plantilla('<a id="v" href="{{EXPO:tiempo}}">{{t:x}}</a>');
  /* la dirección de la vecina depende de cómo se ensambla: ruta relativa en el sitio, archivo vecino en dist/ y dirección pública en un HTML suelto */
  callado(() => B.buildAll(opciones(['tiempo']), ['--sitio', path.join(raiz, 'sitio')]));
  bld(href(path.join(raiz, 'sitio', 'ab', 'index.html')) === '../hace-cuanto/', 'en el sitio, la vecina es una ruta relativa:', href(path.join(raiz, 'sitio', 'ab', 'index.html')));
  bld(casa(path.join(raiz, 'sitio', 'ab', 'index.html')) === '../', 'en el sitio, la portada es una ruta relativa:', casa(path.join(raiz, 'sitio', 'ab', 'index.html')));
  callado(() => B.buildAll(opciones(['tiempo']), []));
  bld(href(path.join(raiz, 'dist', 'ab.html')) === 'hace-cuanto.html', 'en dist/, la vecina es el archivo de al lado:', href(path.join(raiz, 'dist', 'ab.html')));
  bld(casa(path.join(raiz, 'dist', 'ab.html')) === S.PORTADAS.es.file, 'en dist/, la portada es el archivo de al lado:', casa(path.join(raiz, 'dist', 'ab.html')));
  callado(() => B.buildAll(opciones(['tiempo']), ['--suelto', path.join(raiz, 'sueltos')]));
  bld(href(path.join(raiz, 'sueltos', 'ab.html')) === S.CONFIG.url + 'hace-cuanto/', 'en un HTML suelto, la vecina es su dirección pública:', href(path.join(raiz, 'sueltos', 'ab.html')));
  bld(casa(path.join(raiz, 'sueltos', 'ab.html')) === S.CONFIG.url, 'en un HTML suelto, la portada es su dirección pública:', casa(path.join(raiz, 'sueltos', 'ab.html')));
  /* lo que no cuadra entre la plantilla y el build se para al ensamblar */
  const falla = (f, que) => { try { callado(f); bld(false, que); } catch (e) { nBuild++; } };
  falla(() => B.buildAll(opciones(undefined), []), 'se ensambla una plantilla que enlaza una exposición que el build no declara');
  falla(() => B.buildAll(opciones(['tiempo', 'luna']), []), 'se ensambla un build que declara una vecina que la plantilla no enlaza');
  falla(() => B.buildAll(opciones(['nohay']), []), 'se ensambla un build que declara una vecina que no existe');
  plantilla('<a id="v" href="#">{{t:x}}</a>');
  callado(() => B.buildAll(opciones(undefined), []));
  bld(href(path.join(raiz, 'dist', 'ab.html')) === '#', 'una plantilla sin vecinas se ensambla como siempre');
  /* el tutorial sale en cada marcador, solo en los idiomas en que está grabado; sin él, los marcadores se quedan en nada */
  fs.writeFileSync(path.join(d, 't.en.js'), "const T = { lang: 'en', ui: { x: 'y' } };"); fs.writeFileSync(path.join(d, 'base-tutorial.css'), '.tuto{}'); fs.writeFileSync(path.join(d, 'x.css'), '');
  const v = { id: 'ab-cd_EFgh1', dura: '2:33' }, dos = (tutorial, css = ['x.css', 'base-tutorial.css']) => ({ dir: d, template: 'p.html', parts: { CSS: css }, texts: l => 't.' + l + '.js', names: { es: 'ab', en: 'cd' }, routes: { es: 'ab/', en: 'en/cd/' }, tutorial });
  const tutos = f => { const h = fs.readFileSync(path.join(raiz, 'dist', f + '.html'), 'utf8'); return h.includes('{{') ? 'queda un marcador' : (h.match(/<p class="tuto">.*?<\/p>/g) || []).join('\n'); };
  plantilla('<style>{{CSS}}</style>{{TUTORIAL}}<dialog>{{TUTORIAL}}</dialog>{{t:x}}');
  callado(() => B.buildAll(dos({ es: v }), []));
  bld(tutos('ab') === [1, 2].map(() => S.enlaceTutorial('es', v)).join('\n') && tutos('cd') === '', 'el tutorial debe salir en cada marcador de su idioma, y en los demás idiomas nada:', tutos('ab'), '/', tutos('cd'));
  callado(() => B.buildAll(dos(undefined, ['x.css']), []));
  bld(tutos('ab') === '' && tutos('cd') === '', 'una exposición sin tutorial se ensambla sin enlace:', tutos('ab'), '/', tutos('cd'));
  falla(() => B.buildAll(dos({ fr: v }), []), 'se ensambla un tutorial en un idioma que la exposición no tiene');
  falla(() => B.buildAll(dos({ es: v }, ['x.css']), []), 'se ensambla un tutorial sin sus estilos');
  plantilla('<style>{{CSS}}</style>{{t:x}}');
  falla(() => B.buildAll(dos({ es: v }), []), 'se ensambla un tutorial que la plantilla no pone en ningún sitio');
  /* base-toque.js, base-pista.js y base-fino.js van siempre en BASE, detrás de lo que pide la exposición, aunque su build no los nombre;
     y base-pista.css y base-fino.css, en CSS */
  fs.writeFileSync(path.join(d, 'b.js'), '/* b */');
  plantilla('{{t:x}}<script>{{BASE}}</script>');
  for (const BASE of ['b.js', ['b.js']]) {
    callado(() => B.buildAll(Object.assign(opciones(undefined), { parts: { BASE } }), []));
    bld(fs.readFileSync(path.join(raiz, 'dist', 'ab.html'), 'utf8').includes('<script>/* b */\n' + ['base-toque.js', 'base-pista.js', 'base-fino.js'].map(x => fs.readFileSync(path.join(__dirname, x), 'utf8')).join('\n') + '</script>'), 'el ensamblado no pone base-toque.js, base-pista.js y base-fino.js detrás de lo que la exposición pide en BASE');
  }
  fs.writeFileSync(path.join(d, 'c.css'), 'i{}'); plantilla('{{t:x}}<style>{{CSS}}</style>');
  for (const CSS of ['c.css', ['c.css']]) {
    callado(() => B.buildAll(Object.assign(opciones(undefined), { parts: { CSS } }), []));
    bld(fs.readFileSync(path.join(raiz, 'dist', 'ab.html'), 'utf8').includes('<style>i{}\n' + ['base-pista.css', 'base-fino.css'].map(x => fs.readFileSync(path.join(__dirname, x), 'utf8')).join('\n') + '</style>'), 'el ensamblado no pone base-pista.css y base-fino.css detrás de los estilos que pide la exposición');
  }
  /* base-salas.js va con los nombres de las salas en todos los idiomas, y solo si hay pestañas */
  const pestana = dentro => plantilla('<button role="tab" id="t-a" aria-selected="true"><b>1</b><span>' + dentro + '</span></button><script>{{BASE}}</script><style>{{CSS}}</style>');
  const conSalas = () => Object.assign(dos(undefined, ['x.css']), { parts: { BASE: 'b.js', CSS: 'x.css' } });
  fs.writeFileSync(path.join(d, 't.en.js'), "const T = { lang: 'en', ui: { x: 'z' } };"); pestana('{{t:x}}');
  callado(() => B.buildAll(conSalas(), []));
  for (const f of ['ab', 'cd']) bld(fs.readFileSync(path.join(raiz, 'dist', f + '.html'), 'utf8').includes(['base-salas.js', 'base-toque.js', 'base-pista.js', 'base-fino.js'].map(x => fs.readFileSync(path.join(__dirname, x), 'utf8')).join('\n') + '\nBASESALAS({"a":["y","z"]});</script>'), f + ': el ensamblado no pone base-salas.js con el nombre de cada sala en los dos idiomas');
  /* y con los de lo que no es una sala y también se abre por su nombre, si el build da el grupo de los textos en que están (partes): en n o a secas */
  for (const [l, x, n] of [['es', 'y', 'v'], ['en', 'z', 'w']]) fs.writeFileSync(path.join(d, 't.' + l + '.js'), `const T = { lang: '${l}', ui: { x: '${x}' }, g: { q: { n: '${n}', sub: 'u' }, k: '${n}${n}' } };`);
  const pide = () => { callado(() => B.buildAll(Object.assign(conSalas(), { partes: 'g' }), [])); return (/BASESALAS\((\{.*\})\);<\/script>/.exec(fs.readFileSync(path.join(raiz, 'dist', 'cd.html'), 'utf8')) || [])[1]; };
  bld(pide() === '{"a":["y","z"],"q":["v","w"],"k":["vv","ww"]}', 'lo que da partes no va detrás de las salas:', pide());
  plantilla('{{t:x}}<script>{{BASE}}</script><style>{{CSS}}</style>'); bld(pide() === '{"q":["v","w"],"k":["vv","ww"]}', 'lo que da partes no va si no hay pestañas:', pide());
  pestana('y'); falla(() => B.buildAll(conSalas(), []), 'se ensambla una pestaña cuyo nombre no sale de los textos');
  fs.rmSync(raiz, { recursive: true, force: true });
}

/* ---------- la atmósfera de referencia (base-atm.js) ---------- */
/* Contra la tabla de la U.S. Standard Atmosphere 1976, a altitudes geométricas: [km, K, Pa, kg/m³]. La densidad de
   la tabla sale de la constante de los gases de la norma; aquí, de la de Boltzmann de hoy, y difieren en 2 de cada
   100 000. */
let nAtm = 0; const atm = (ok, ...a) => { nAtm++; if (!ok) fail('atmósfera:', ...a); };
{
  const c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'base-atm.js'), 'utf8') + '\nthis.ATM76 = ATM76;', c);
  const A = c.ATM76, cerca = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b), kg = z => A.density(z) * A.M0 * 1e-3 / 6.02214076e23;
  for (const [z, t, p, d] of [[0, 288.150, 101325, 1.2250], [5, 255.676, 54048, .73643], [11, 216.774, 22700, .36480], [20, 216.650, 5529.3, .088910]]) {
    atm(Math.abs(A.temperature(z) - t) < 6e-4, 'la temperatura a', z, 'km debería ser', t, 'y es', A.temperature(z));
    atm(cerca(A.pressure(z), p, 2e-5), 'la presión a', z, 'km debería ser', p, 'y es', A.pressure(z));
    atm(cerca(kg(z), d, 6e-5), 'la densidad a', z, 'km debería ser', d, 'y es', kg(z));
  }
  /* las fórmulas por capas y los valores tabulados se encuentran en el techo, a 86 km (0,37338 Pa en la tabla) */
  atm(cerca(A.pressure(A.TOP - 1e-9), A.pressure(A.TOP), 1e-5) && A.pressure(A.TOP) === .37338 && A.TOP === 86, 'la presión da un salto en el techo de las fórmulas por capas');
  for (let z = 1; z <= 120; z++) atm(A.pressure(z) < A.pressure(z - 1) && A.pressure(z) > 0, 'la presión debe caer con la altitud, a', z, 'km');
  atm(cerca(A.H0, 8.4345, 1e-5), 'la altura de escala al nivel del mar debería ser 8,4345 km:', A.H0);
  atm(A.gravity(0) === A.G0 && cerca(A.gravity(A.R0), A.G0 / 4, 1e-12), 'la gravedad no cae con el cuadrado de la distancia al centro');
  let salta = false; try { A.temperature(A.TOP + 1); } catch (e) { salta = true; }
  atm(salta, 'por encima del techo no hay temperatura que dar');
}

/* ---------- el universo de referencia (base-cosmos.js) ---------- */
/* Contra un programa independiente: astropy 8.0.3, FlatLambdaCDM(H0 = 67,4, Om0 = 0,315, Tcmb0 = 2,7255, Neff = 3,046 y neutrinos
   sin masa), el 28-12-2026; los dos horizontes, que astropy no da, con las mismas integrales en scipy 1.18.1 (quad). Los valores
   van tecleados, en miles de millones de años y de años luz. Los dos programas no parten de la misma radiación (astropy la saca
   de la temperatura del fondo; aquí va tecleada con cuatro cifras), y se nota en la séptima: de ahí la holgura. */
let nCos = 0; const cos = (ok, ...a) => { nCos++; if (!ok) fail('universo:', ...a); };
{
  const c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'base-cosmos.js'), 'utf8') + '\nthis.COSMOS = COSMOS;', c);
  const K = c.COSMOS, G = 1e9, cerca = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.abs(b);
  cos(K.H0 === 67.4 && K.Om === .315 && K.z === 1090 && cerca(K.rh2, 4.1837e-5, 1e-5) && cerca(K.Or, 9.209605e-5, 1e-5) && cerca(K.OL, .6849079, 1e-7), 'los parámetros no son los de Planck 2018 que usa la nota del universo');
  cos(cerca(K.tH / G, 14.507302992, 1e-9), 'el tiempo de Hubble debería ser de 14,507302992 Ga:', K.tH / G);
  cos(cerca(K.edad / G, 13.790686825), 'la edad debería ser de 13,790686825 Ga:', K.edad / G);
  cos(cerca(K.borde / G, 46.132820351), 'el borde debería estar a 46,132820351 miles de millones de años luz:', K.borde / G);
  cos(cerca(K.sucesos / G, 16.679351385), 'la luz de hoy no debería pasar de 16,679351385 miles de millones de años luz:', K.sucesos / G);
  cos(K.dist(0) === K.borde && cerca(K.dist(1 / 1091) / G, 45.219275487), 'lo que emitió el fondo cósmico debería estar hoy a 45,219275487:', K.dist(1 / 1091) / G);
  /* [z, años de viaje, distancia de hoy] */
  for (const [z, t, d] of [[.01, .144011213, .144729505], [.158, 2.048755241, 2.204487837], [.375, 4.217571800, 4.939713011], [1, 7.949944828, 11.092368485], [3, 11.652261365, 21.215123286], [14.32, 13.505103503, 33.779940097], [1090, 13.790315698, 45.219275487]]) {
    const r = K.deZ(z); cos(cerca(r.t / G, t) && cerca(r.d / G, d), 'con z =', z, 'deberían salir', t, 'y', d, 'y salen', r.t / G, 'y', r.d / G);
  }
  /* [años de viaje, distancia de hoy], y la vuelta */
  for (const [t, d] of [[.001, .001000034], [.066052, .066202705], [.315, .318456805], [2.46, 2.688147982], [4.5, 5.332756150], [4.5673, 5.427828387], [13, 28.469662262]]) {
    cos(cerca(K.dDeT(t * G) / G, d), 'la luz de hace', t, 'Ga debería ir por', d, 'y va por', K.dDeT(t * G) / G);
    cos(cerca(K.tDeD(d * G) / G, t), 'a', d, 'debería llegar la luz de hace', t, 'Ga y llega la de hace', K.tDeD(d * G) / G);
  }
  /* cerca, los años de viaje y los años luz son el mismo número, y lo que los separa es lo que dice la ley de Hubble: t²/(2·tH) */
  cos(cerca(K.dDeT(1e-7), 1e-7, 1e-14) && cerca(K.tDeD(4e-8), 4e-8, 1e-14), 'a un segundo luz, la distancia y el tiempo no son el mismo número');
  for (const t of [1, 4.2465, 1e3, 1e6]) cos(cerca(K.dDeT(t) - t, t * t / (2 * K.tH), 2e-3) && cerca(t - K.tDeD(t), t * t / (2 * K.tH), 2e-3), 'a', t, 'años luz, la distancia no se aparta del tiempo lo que debe:', K.dDeT(t) - t);
  /* de la distancia de hoy al desplazamiento al rojo: [años luz, z], con z_at_value de astropy; y la vuelta de deZ */
  for (const [d, z] of [[1e6, 6.89319230228654e-5], [65231280, .004501237018678652], [321264000, .022262612370552465], [1e9, .07010672394006623], [5e9, .3801042991646764], [3e10, 8.250657343080007]]) cos(cerca(K.zDeD(d), z), 'lo que hoy está a', d, 'años luz debería verse con z =', z, 'y sale', K.zDeD(d));
  for (const z of [1e-12, 1e-6, .158, .375, 1, 14.32, 1090]) cos(cerca(K.zDeD(K.deZ(z).d), z, 1e-9), 'de z =', z, 'a su distancia y vuelta sale', K.zDeD(K.deZ(z).d));
  cos(K.zDeD(0) === 0 && K.zDeD(-1) === 0 && K.zDeD(K.borde) === Infinity && K.zDeD(2 * K.borde) === Infinity && cerca(K.zDeD(4e-8), 4e-8 / K.tH, 1e-9), 'el desplazamiento al rojo no se queda en sus extremos, o a un segundo luz no es el de la ley de Hubble:', K.zDeD(4e-8), 4e-8 / K.tH);
  { let sube = true, antes = 0; for (let x = -7; x <= 10.66; x += .01) { const z = K.zDeD(10 ** x); if (!(z > antes)) sube = false; antes = z; } cos(sube, 'el desplazamiento al rojo no crece siempre con la distancia'); }
  cos(K.dDeT(0) === 0 && K.tDeD(0) === 0 && K.deZ(0).d === 0 && K.dDeT(2 * K.edad) === K.borde && K.tDeD(2 * K.borde) === K.edad, 'fuera de lo que hay (antes del principio, más allá del borde) no se queda en el extremo');
  { let sube = true, antes = 0; for (let x = -7; x <= 10.6; x += .01) { const t = K.tDeD(10 ** x); if (!(t > antes)) sube = false; antes = t; } cos(sube, 'los años de viaje no crecen siempre con la distancia'); }
  /* con el otro valor de H0 y lo demás igual, también contra astropy */
  const K73 = K.con({ H0: 73 });
  cos(K73.H0 === 73 && K73.Om === .315 && K.H0 === 67.4 && cerca(K73.edad / G, 12.733516746) && cerca(K73.dDeT(4.5673e9) / G, 5.516170856) && cerca(K73.borde / G, 42.655048146) && cerca(K73.sucesos / G, 15.399722341), 'con H0 = 73 no sale lo que da astropy:', K73.edad / G, K73.dDeT(4.5673e9) / G, K73.borde / G, K73.sucesos / G);
}

/* ---------- el azar con semilla (base-azar.js) ---------- */
/* Los primeros números de unas semillas, guardados: si cambian, cambian todas las tiradas de las exposiciones, también las
   de los enlaces ya compartidos. Están multiplicados por 2³², que es como salen del generador: enteros exactos. */
let nAz = 0; const az = (ok, ...a) => { nAz++; if (!ok) fail('azar:', ...a); };
{
  const c = {}; vm.createContext(c);
  vm.runInContext(fs.readFileSync(path.join(__dirname, 'base-azar.js'), 'utf8') + '\nthis.BASEAZAR = BASEAZAR;', c);
  const { azar } = c.BASEAZAR, saca = (f, n) => Array.from({ length: n }, f), enteros = (s, n = 4) => saca(azar(s), n).map(x => x * 2 ** 32).join();
  for (const [s, want] of [[0, '1144304738,1416247,958946056,627933444'], [1, '2693262067,11749833,2265367787,4213581821'], [42, '2581720956,1925393290,3661312704,2876485805'], [4294967295, '3850105811,813802916,3073704848,4054706436']]) az(enteros(s) === want, 'la semilla', s, 'empieza por', enteros(s), 'y no por', want);
  az(enteros(1) !== enteros(2) && enteros(2 ** 32 + 7) === enteros(7), 'dos semillas distintas dan la misma serie, o la semilla no se lee en 32 bits');
  /* saltar es sacar y tirar: también más allá de los 32 bits del contador, donde la serie vuelve a empezar */
  for (const s of [1, 42, 4000000000]) for (const salto of [0, 1, 13, 1000, 131072]) { const f = azar(s); for (let i = 0; i < salto; i++) f(); az(saca(f, 20).join() === saca(azar(s, salto), 20).join(), 'saltar', salto, 'números no es sacarlos, con la semilla', s); }
  az(saca(azar(5, 2 ** 32 - 3), 6).slice(3).join() === saca(azar(5), 3).join(), 'la serie no se repite a los 2³² números');
  /* reparte por igual: en veinte cajones, y sin que un número diga nada del siguiente. Con 200 000 números, la chi cuadrado de
     19 grados pasa de 44 menos de una vez de cada mil, y la correlación, de 0,0074 una de cada mil; la tirada es fija */
  const N = 200000, f = azar(2026), v = saca(f, N), cajon = Array(20).fill(0); for (const x of v) cajon[Math.floor(x * 20)]++;
  az(v.every(x => x >= 0 && x < 1) && cajon.length === 20, 'da números fuera de [0, 1)');
  az(cajon.reduce((s, k) => s + (k - N / 20) ** 2 / (N / 20), 0) < 44, 'no reparte por igual:', cajon.join());
  let cor = 0; for (let i = 1; i < N; i++) cor += (v[i] - .5) * (v[i - 1] - .5); az(Math.abs(cor / (N - 1) * 12) < .0074, 'un número anuncia el siguiente:', cor / (N - 1) * 12);
}

/* ---------- teclado: el manejador general de cada exposición ---------- */
/* Se ejecuta sin navegador, con lo demás fingido, y se mira a qué teclas les quita lo que harían solas: la barra
   espaciadora y la tecla Intro son del botón que tiene el foco, y la tecla Intro, también del enlace; con Ctrl, Alt o
   Cmd, cualquier tecla es un atajo del navegador (recargar, copiar, ampliar la letra, volver atrás). La excepción es
   Ctrl + Z, o Cmd + Z, donde hay un botón de deshacer (#b-des): lo pulsa, y solo cuando se puede pulsar. */
let nTec = 0; const tec = (ok, ...a) => { nTec++; if (!ok) fail('teclado:', ...a); };
{
  const raiz = path.join(__dirname, '..'), nada = new Proxy(function () {}, { get: (_, p) => p === Symbol.toPrimitive ? () => 0 : nada, apply: () => nada, set: () => true });
  const des = { disabled: true, offsetParent: nada, veces: 0, click() { this.veces++; } };
  const hay = { document: { querySelector: () => null, querySelectorAll: () => [] }, $: s => /^dialog/.test(s) ? null : s === '#b-des' ? des : nada, $$: () => [] };      /* ninguna ventana abierta */
  const mundo = new Proxy({}, { has: (_, p) => !(p in globalThis), get: (_, p) => p === Symbol.unscopables ? undefined : p in hay ? hay[p] : nada, set: () => true });
  for (const p of Object.keys(require('../notas/notas-lib.js').datos().EXPOS)) {
    const m = [...fs.readFileSync(path.join(raiz, p, p + '-app.js'), 'utf8').matchAll(/^addEventListener\('keydown', (e => \{\n[^]*?^\})\);$/gm)];
    tec(m.length === 1, p + ': hay', m.length, 'manejadores generales de teclas, y esta comprobación entiende uno'); if (m.length !== 1) continue;
    const h = new Function('mundo', 'with (mundo) return ' + m[0][1])(mundo);
    const quita = (key, tagName, mas) => { let q = false; h({ key, target: { tagName }, preventDefault() { q = true; }, stopPropagation() {}, ...mas }); return q; };
    tec(quita('?', 'BODY'), p + ': «?» no abre la ayuda');       /* o el manejador no se está ejecutando de verdad */
    for (const [key, tag, que] of [[' ', 'BUTTON', 'la barra espaciadora no pulsa el botón que tiene el foco'], ['Enter', 'BUTTON', 'la tecla Intro no pulsa el botón que tiene el foco'], ['Enter', 'A', 'la tecla Intro no sigue el enlace que tiene el foco']]) tec(!quita(key, tag), p + ':', que);
    const boton = fs.readFileSync(path.join(raiz, p, p + '-template.html'), 'utf8').includes(' id="b-des"');
    for (const mod of ['ctrlKey', 'altKey', 'metaKey']) for (const puede of [false, true]) {
      Object.assign(des, { disabled: !puede, veces: 0 }); const debe = boton && puede && mod !== 'altKey';
      const mal = [...'abcdefghijklmnopqrstuvwxyz0123456789+-=/', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].filter(t => quita(t, 'BODY', { [mod]: true }) !== (debe && t === 'z'));
      tec(!mal.length && des.veces === +debe, p + ':', debe ? 'con algo que deshacer, no pulsa el botón o coge atajos del navegador,' : 'coge atajos del navegador,', mod, 'con', mal.join(' '));
    }
    if (!boton) continue;
    const pulsa = (mas, b) => { Object.assign(des, { disabled: false, offsetParent: nada, veces: 0 }, b); return [quita(mas.shiftKey ? 'Z' : 'z', 'BODY', { ctrlKey: true, ...mas }), des.veces].join(); };
    tec(pulsa({ shiftKey: true }) === 'false,0', p + ': coge Ctrl + Mayúsculas + Z, que es rehacer');
    tec(pulsa({}, { offsetParent: null }) === 'false,0', p + ': deshace con el botón fuera de la vista');
    tec(pulsa({ repeat: true }) === 'true,0', p + ': con la tecla pulsada, o deshace más de una vez, o las repeticiones llegan al navegador');
  }
}

/* ---------- el toque que sigue a un arrastre rápido (base-toque.js) ---------- */
/* Se ejecuta sin navegador, con un documento fingido que apunta quién escucha el arrastre y qué hace con él. Y se mira, exposición
   por exposición, que no quede ningún sitio donde el navegador tenga prohibido desplazar («touch-action») sin cubrir. */
let nToq = 0; const toq = (ok, ...a) => { nToq++; if (!ok) fail('toque:', ...a); };
{
  const oye = {}, MANDO = 'input[type=range]', raiz = path.join(__dirname, '..');
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'base-toque.js'), 'utf8'), { Math, document: { querySelectorAll: sel => sel.split(',').map(s => ({ addEventListener(ev, f, op) { ((oye[s.trim()] = oye[s.trim()] || {})[ev] = oye[s.trim()][ev] || []).push({ f, op }); } })) } });
  const uno = (s, ev, pasivo) => { const l = (oye[s] || {})[ev] || []; return l.length === 1 && l[0].op && l[0].op.passive === pasivo; }, lista = Object.keys(oye).filter(s => s !== MANDO);
  /* un gesto: en cada paso, dónde está cada dedo, y el último es el que se mueve; devuelve cuáles de sus movimientos se anulan */
  const gesto = (s, pasos, cancelable = true) => pasos.map(([ev, ...dedos]) => { const touches = dedos.map(([clientX, clientY]) => ({ clientX, clientY })); let n = 0; for (const l of (oye[s] || {})[ev] || []) l.f({ cancelable, touches, changedTouches: touches.slice(-1), preventDefault() { n++; } }); return ev === 'touchmove' ? n : ''; }).join('');
  toq(lista.includes('#stage') && lista.every(s => uno(s, 'touchmove', false) && uno(s, 'touchstart', true)), 'lo que se arrastra debe escuchar una vez el «touchmove», y no como pasivo (con uno pasivo el navegador no espera a nadie), y una vez el «touchstart», como pasivo');
  for (const s of lista) {
    toq(gesto(s, [['touchstart', [100, 100]], ['touchmove', [108.1, 100]], ['touchmove', [140, 100]], ['touchmove', [101, 100]]]) === '111', s + ': un arrastre se anula desde el primer movimiento que Chromium enseña, a 8 px de donde se puso el dedo, y hasta que se levanta');
    toq(gesto(s, [['touchstart', [100, 100]], ['touchmove', [100, 92]], ['touchmove', [100, 91.9]]]) === '11' && gesto(s, [['touchstart', [100, 100]], ['touchmove', [105.7, 105.7]]]) === '1', s + ': el arrastre se mide en cualquier dirección');
    toq(gesto(s, [['touchstart', [100, 100]], ['touchmove', [103, 100]], ['touchmove', [103, 103]], ['touchmove', [100, 104]], ['touchmove', [100, 100]]]) === '0000', s + ': un dedo que tiembla no arrastra: si se le anula el movimiento, Safari deja sin «click» el toque');
    toq(gesto(s, [['touchstart', [100, 100]], ['touchmove', [102, 100]], ['touchmove', [120, 100]], ['touchmove', [101, 100]], ['touchstart', [300, 300]], ['touchmove', [301, 300]]]) === '0110', s + ': lo que empieza temblando y luego arrastra se anula desde que arrastra, y el toque siguiente empieza de cero');
    toq(gesto(s, [['touchstart', [100, 100]], ['touchstart', [100, 100], [200, 200]], ['touchmove', [100, 100], [200, 201]]]) === '1' && gesto(s, [['touchstart', [100, 100]], ['touchmove', [101, 100], [400, 400]]]) === '1', s + ': con dos dedos se anula siempre, se muevan lo que se muevan');
    toq(gesto(s, [['touchstart', [100, 100]], ['touchmove', [200, 100]], ['touchmove', [300, 100]]], false) === '00', s + ': lo que no se puede anular no se anula (el navegador avisa en la consola)');
  }
  toq(uno(MANDO, 'touchmove', false) && !oye[MANDO].touchstart && gesto(MANDO, [['touchmove', [100, 100]], ['touchmove', [300, 100]]]) === '00', 'base-toque.js debe escuchar los mandos deslizantes sin anular nada: si lo anula, no se mueven');
  for (const p of Object.keys(require('../notas/notas-lib.js').datos().EXPOS)) {
    const lee = f => fs.readFileSync(path.join(raiz, p, p + f), 'utf8'), tpl = lee('-template.html'), app = lee('-app.js'), reglas = [...lee('-styles.css').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, sel, r]) => { const v = /(?:^|;)\s*touch-action\s*:\s*([^;]+?)\s*(?:;|$)/.exec(r); return v ? sel.split(',').map(s => [s.trim(), v[1]]) : []; });
    toq(/\bBASE:/.test(lee('-build.js')), p + ': su build no pide nada en BASE, y ahí es donde va base-toque.js');
    toq(reglas.some(([s, v]) => s === '#stage' && v === 'none'), p + ': el visor debe llevar «touch-action: none»');
    for (const [s, v] of reglas) {
      if (v === 'none') toq(lista.includes(s), p + ':', s, 'lleva «touch-action: none» y no está en base-toque.js: tras un arrastre rápido, el toque siguiente se pierde');
      else toq(/^(auto|manipulation|pan-x pan-y( pinch-zoom)?)$/.test(v), p + ':', s, 'lleva «touch-action:', v + '»: en la dirección que falta, un arrastre rápido se come el toque siguiente. Para un panel que se desplaza, «pan-x pan-y»');
    }
    /* base-toque.js busca una sola vez, antes de que arranque la exposición: lo que se arrastra tiene que estar ya en la plantilla */
    for (const [s, v] of reglas) if (v === 'none') { const i = tpl.search(s[0] === '#' ? new RegExp(' id="' + s.slice(1) + '"') : new RegExp(' class="([^"]* )?' + s.slice(1) + '[ "]')); toq(i > 0 && i < tpl.indexOf('{{BASE}}'), p + ':', s, 'debe estar en la plantilla, y antes que BASE'); }
    toq(tpl.lastIndexOf('type="range"') < tpl.indexOf('{{BASE}}') && !/\btype\s*(=(?!=)|:)\s*\\?["'`]?range|["'`]type["'`]\s*,\s*["'`]range/.test(app), p + ': los mandos deslizantes deben estar en la plantilla, antes que BASE, y no crearlos la lógica');
    toq(!/\btouchAction\b|["'`]touch-action["'`]/.test(app), p + '-app.js cambia «touch-action» por su cuenta: revisar esta comprobación');
  }
}

/* ---------- la interfaz que se aprieta también se afloja (base-apriete.js) ---------- */
/* Se ejecuta sin navegador, con una ventana fingida que lleva su reloj y sus fotogramas: un cambio de una vez mide de cero en el acto, y con algo en
   la mano, o andando, una sola vez, al soltarlo o al pararse. Y se mira, exposición por exposición, que la que se aprieta pida la pieza y la llame
   donde acaban sus cambios. Que en cada una se vea lo que tiene que verse lo miran las pruebas en el navegador (apriete, en base-pruebas.js). */
let nApr = 0; const apr = (ok, ...a) => { nApr++; if (!ok) fail('apriete:', ...a); };
{
  const codigo = fs.readFileSync(path.join(__dirname, 'base-apriete.js'), 'utf8'), raiz = path.join(__dirname, '..');
  /* veces: cuántas se ha medido; pasa(ev, e): llega algo a la ventana; cuadro(ms): pasa ese tiempo y toca un fotograma */
  const ventana = anda => {
    let hora = 5000, n = 0; const cola = new Map(), v = { veces: 0, oye: [], filas: [], alMedir() {} };
    v.cambia = vm.runInNewContext(codigo + '\nBASEAPRIETE', {
      performance: { now: () => hora }, document: { querySelectorAll: () => v.filas }, addEventListener(ev, f, captura) { v.oye.push({ ev, f, captura: !!captura }); },
      requestAnimationFrame(f) { cola.set(++n, f); return n; }, cancelAnimationFrame(k) { cola.delete(k); },
    })(() => { v.veces++; v.alMedir(); }, anda);
    v.pasa = (ev, e) => { for (const o of v.oye) if (o.ev === ev) o.f({ target: { localName: 'input' }, ...e }); };
    v.cuadro = (ms = 16) => { hora += ms; const l = [...cola.values()]; cola.clear(); for (const f of l) f(hora); };
    return v;
  };
  const dedo = (pointerId, isPrimary = pointerId === 1, button = 0) => ({ pointerId, isPrimary, button });
  /* guion: pasos separados por espacios; ! es un cambio, . un fotograma, y lo demás, los eventos de aquí. Devuelve cuántas veces se había medido tras cada cambio y cada fotograma */
  const EV = {
    baja: ['pointerdown', dedo(1)], sube: ['pointerup', dedo(1)], quita: ['pointercancel', dedo(1)], baja2: ['pointerdown', dedo(2)], sube2: ['pointerup', dedo(2)], derecho: ['pointerdown', dedo(1, true, 2)], otro: ['pointerdown', dedo(7, true)], otrosube: ['pointerup', dedo(7, true)],
    tecla: ['keydown', { repeat: false }], repite: ['keydown', { repeat: true }], suelta: ['keyup', {}], rueda: ['wheel', {}], mueve: ['input', {}], elige: ['input', { target: { localName: 'select' } }], cambia: ['change', { target: { localName: 'select' } }], fuera: ['blur', {}],
  };
  const guion = (pasos, v = ventana()) => pasos.split(' ').flatMap(x => { if (x === '!') v.cambia(); else if (x === '.') v.cuadro(); else if (+x) v.cuadro(+x); else { v.pasa(...EV[x]); return []; } return [v.veces]; }).join('');
  for (const [pasos, veces, que] of [
    ['! ! . .', '1222', 'un cambio de una vez mide en el acto, y no vuelve a medir en el fotograma'],
    ['baja ! ! . . sube . .', '000011', 'con un dedo en la pantalla no se mide, y al levantarlo se mide una vez'],
    ['baja ! . quita .', '001', 'un gesto que se queda el navegador (pointercancel) también suelta'],
    ['baja sube . ! .', '011', 'sin nada pendiente, soltar no mide'],
    ['baja ! sube ! . .', '0111', 'un cambio de una vez se lleva por delante lo que quedaba por medir'],
    ['baja baja2 ! sube . sube2 .', '001', 'con dos dedos, hasta que se levantan los dos'],
    ['baja ! . otro . otrosube .', '0001', 'un dedo del que no se supo que se levantaba no cuenta cuando llega otro primero'],
    ['derecho ! .', '11', 'el botón derecho del ratón no coge nada'],
    ['tecla ! . repite ! ! . suelta . .', '1111122', 'una tecla pulsada una vez mide en el acto; si se repite, al soltarla'],
    ['rueda ! 150 rueda ! 150 60 .', '000011', 'con la rueda, 200 ms después de la última muesca'],
    ['baja mueve ! .', '00', 'mover un mando no es soltarlo'],
    ['baja elige ! .', '11', 'elegir en la lista del navegador, que se queda con el «pointerup», suelta'],
    ['baja cambia ! .', '11', 'elegir en la lista del navegador suelta también con «change»'],
    ['baja repite fuera ! .', '11', 'al irse a otra ventana no queda nada cogido'],
  ]) { const r = guion(pasos); apr(r === veces, que + ': «' + pasos + '» mide', r, 'y no', veces); }
  let anda = true; const v = ventana(() => anda), corre = guion('! ! . . .', v); anda = false; apr(corre === '00000' && guion('. .', v) === '11', 'con algo que anda solo se mide al pararse, y una vez');
  const { oye } = ventana(); apr(oye.length && oye.every(o => o.captura === (o.ev !== 'blur')), 'se escucha en captura, por si la exposición no deja subir el evento, salvo «blur»: en captura llegaría el de cada control, que salta justo después de «pointerdown»');
  /* las filas que se desplazan de lado se quedan donde estaban, aunque al medir se muevan; lo que no se desplaza no se toca */
  const f = ventana(); f.filas = [{ scrollWidth: 500, clientWidth: 300, scrollLeft: 120 }, { scrollWidth: 300, clientWidth: 300, scrollLeft: 0 }]; f.alMedir = () => { for (const e of f.filas) e.scrollLeft = 40; }; f.cambia();
  apr(f.filas.map(e => e.scrollLeft).join() === '120,40', 'al medir, la fila que se desplaza de lado acaba en', f.filas.map(e => e.scrollLeft).join(), 'y no donde la dejó quien visita');
  for (const p of Object.keys(require('../notas/notas-lib.js').datos().EXPOS)) {
    const lee = f => fs.readFileSync(path.join(raiz, p, p + f), 'utf8'), app = lee('-app.js'), aprieta = /^const APRIETO = /m.test(app), pide = lee('-build.js').includes("'../base/base-apriete.js'");
    apr(aprieta === /\.ap\d/.test(lee('-styles.css')), p + ': los pasos del apriete van en APRIETO, en la lógica, y en las clases ap1, ap2… de los estilos, y aquí solo están en un sitio');
    apr(aprieta === pide, p + ':', aprieta ? 'se aprieta y su build no pide ../base/base-apriete.js en BASE: nadie la aflojaría' : 'su build pide base-apriete.js, y no se aprieta'); if (!aprieta) continue;
    const cambio = /^function recalc\(\) \{(.*\}|[^]*?^\})$/m.exec(app);
    apr(/^const medirDeCero = BASEAPRIETE\(/m.test(app) && (cambio ? /\bmedirDeCero\(\);\s*\}$/.test(cambio[1]) : /\bmedirDeCero\(\)/.test(app)), p + ': lo último de recalc(), donde acaban sus cambios, es medirDeCero(), que sale de BASEAPRIETE');
  }
}

/* ---------- el nombre de una sala también la abre (base-salas.js) ---------- */
/* Se ejecuta sin navegador, con una dirección fingida. El nombre que se lee en cada pestaña, en cada idioma y escrito como lo
   escribiría cualquiera, tiene que acabar en el identificador de su sala, sin perder lo que lleve detrás; y un identificador, o lo que
   no es el nombre de ninguna sala, no se toca. Si dos salas se llamaran igual, o una como el identificador de otra, fallaría aquí. Y lo
   mismo con lo que no es una sala y se abre por su nombre: las partes que declare su build (las bandas de «El espectro», las maneras de mirar de «Dos mareas al día»). */
let nSal = 0; const sal = (ok, ...a) => { nSal++; if (!ok) fail('salas:', ...a); };
{
  const B = require('./base-build.js'), raiz = path.join(__dirname, '..'), codigo = fs.readFileSync(path.join(__dirname, 'base-salas.js'), 'utf8'), COLA = '&o=sol&x=%C3%B1&&y';
  /* una página abierta en `hash`: `queda`, su dirección, y `veces`, cuántas se ha escrito; pon(h) la cambia después de abierta */
  const abre = (salas, hash) => {
    const oye = [], p = { veces: 0, pon(h) { p.veces = 0; mundo.location.hash = h; for (const f of oye) f(); return p; }, get queda() { return mundo.location.hash; } };
    const mundo = { location: { hash }, history: { state: 'suyo', replaceState(s, _, h) { if (s !== 'suyo') throw new Error('pierde el estado'); mundo.location.hash = h; p.veces++; } }, addEventListener(ev, f) { if (ev === 'hashchange') oye.push(f); } };
    vm.runInNewContext(codigo + '\nBASESALAS(' + JSON.stringify(salas) + ');', mundo); return p;
  };
  const guiones = s => s.normalize('NFD').replace(/[\p{M}'\u2019]/gu, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), ARTICULOS = ['el', 'la', 'los', 'las', 'un', 'una', 'the', 'a', 'an'];      /* el apóstrofo no separa: «don’t» se escribe dont, como lo lee base-salas.js */
  for (const p of Object.keys(require('../notas/notas-lib.js').datos().EXPOS)) {
    const lee = f => fs.readFileSync(path.join(raiz, p, p + f), 'utf8'), tpl = lee('-template.html'), partes = (/^ +partes: '(\w+)',/m.exec(lee('-build.js')) || [])[1], textos = LANGS.map(l => B.loadTexts(path.join(raiz, p, p + '-textos.' + l + '.js'))), salas = B.nombresDeSalas(tpl, textos, partes);
    sal(!salas === !(tpl.includes('role="tablist"') || partes), p + ': tiene pestañas y no se sabe cómo se llaman, o al revés'); if (!salas) continue;
    const VISTAS = [...JSON.parse(((/^const VISTAS = (\[[^\]]*\]);/m.exec(lee('-data.js')) || [])[1] || '[]').replace(/'/g, '"')), ...Object.keys(partes ? textos[0][partes] : {})];
    sal(Object.keys(salas).length > 1 && Object.keys(salas).every(id => VISTAS.includes(id)), p + ': las pestañas son', Object.keys(salas).join(', '), 'y las vistas,', VISTAS.join(', '));
    sal(tpl.indexOf('{{BASE}}') < tpl.indexOf('{{APP}}'), p + ': BASE debe ir antes que la lógica: base-salas.js cambia la dirección antes de que la lea');
    const pagina = abre(salas, '');
    for (const id in salas) for (const n of salas[id]) {
      const g = guiones(n), formas = [n, encodeURIComponent(n), n.toUpperCase(), g.join('-'), g.join(' '), ...(ARTICULOS.includes(g[0]) && g.length > 1 ? [g.slice(1).join('-')] : [])];
      const alAbrir = abre(salas, '#' + encodeURIComponent(n) + COLA); sal(alAbrir.queda === '#' + id + COLA && alAbrir.veces <= 1, p + ': al abrir #' + encodeURIComponent(n) + ', la dirección queda en', alAbrir.queda);
      for (const f of formas) for (const cola of ['', COLA]) { pagina.pon('#' + f + cola); sal(pagina.queda === '#' + id + cola && pagina.veces === +(f !== id), p + ': #' + f + cola, 'queda en', pagina.queda, 'y es la sala', id); }
    }
    for (const id in salas) sal(pagina.pon('#' + id.toUpperCase()).queda === '#' + id, p + ': #' + id.toUpperCase(), 'queda en', pagina.queda);
    for (const h of ['', ...[...VISTAS, 'constructor', '__proto__', 'toString', 'no-existe', '%E0%A4%A', '-', '%20', ''].flatMap(v => ['#' + v, '#' + v + COLA])]) { pagina.pon(h); sal(pagina.queda === h && !pagina.veces, p + ':', h || 'la dirección limpia', 'no es el nombre de una sala, o es ya su identificador, y queda en', pagina.queda); }
  }
}

/* ---------- lo que se pulsa y la lectura (base-controles.css) ---------- */
/* Cada icono de la cabecera lleva su nombre debajo, en todos los idiomas, y ese nombre está en el accesible: quien maneja la
   página con la voz dice lo que ve escrito. El patrón entero (los nombres, los 44 px y la opción elegida) lo da la base a quien
   se lo pide; SUYO son las que lo estrenaron en sus propios estilos, y APARTE, las que aún no lo llevan. */
let nCon = 0; const con = (ok, ...a) => { nCon++; if (!ok) fail('controles:', ...a); };
{
  const SUYO = ['ondas', 'abuelos', 'doce'], APARTE = ['mientras'], HOJA = '../base/base-controles.css', raiz = path.join(__dirname, '..');
  for (const p of Object.keys(require('../notas/notas-lib.js').datos().EXPOS)) {
    if (APARTE.includes(p)) continue;
    const lee = f => fs.readFileSync(path.join(raiz, p, p + f), 'utf8'), tpl = lee('-template.html'), hojas = [...((/\bCSS:\s*\[([^\]]*)\]/.exec(lee('-build.js')) || [])[1] || '').matchAll(/'([^']+)'/g)].map(m => m[1]);
    con(SUYO.includes(p) ? !hojas.includes(HOJA) : hojas[hojas.length - 1] === HOJA, p + ': su build debe pedir', HOJA, 'la última de CSS (o estar en SUYO, si lo trae en sus estilos)');
    const iconos = [...((/ class="tools"[^>]*>([^]*?)<\/(?:div|nav)>/.exec(tpl) || [])[1] || '').matchAll(/<button class="ib(?: conmuta)?"([^>]*)>([^]*?)<\/button>/g)];
    con(iconos.length > 1, p + ': no se encuentran los iconos de la cabecera (class="tools"), y esta comprobación los busca en la plantilla');
    for (const [todo, atr] of iconos) if (todo.includes(' conmuta"')) con(/ aria-pressed="(true|false)"/.test(atr), p + ': un icono con luz (conmuta) es un interruptor, y lo dice también en aria-pressed:', atr);
    const textos = LANGS.map(l => { const c = {}; vm.createContext(c); vm.runInContext(lee('-textos.' + l + '.js') + '\nthis.T = T;', c); return [l, c.T.ui]; });
    for (const [, atr, dentro] of iconos) {
      const id = (/ id="([^"]+)"/.exec(atr) || [])[1], voz = (/ aria-label="\{\{t:([^}]+)\}\}"/.exec(atr) || [])[1], ve = (/<\/svg><span aria-hidden="true">\{\{t:([^}]+)\}\}<\/span>$/.exec(dentro) || [])[1];
      con(voz && ve, p + ': al icono', id, 'le falta su nombre debajo, <span aria-hidden="true">, o el accesible, aria-label'); if (!voz || !ve) continue;
      for (const [l, ui] of textos) {
        con(typeof ui[ve] === 'string' && ui[ve].length > 1 && ui[ve].length <= 10, p + ', ' + l + ': el nombre del icono', id, 'tiene que caber en 48 px, hasta 10 letras:', ui[ve]);
        con(String(ui[voz]).toLowerCase().includes(String(ui[ve]).toLowerCase()), p + ', ' + l + ': el nombre accesible del icono', id, 'debe contener el que se ve, «' + ui[ve] + '», y es «' + ui[voz] + '»');
      }
    }
    /* la lectura con titular va lo primero del pie, pegada al dibujo */
    if (tpl.includes(' id="lec-t"')) con(/<section class="dock"[^>]*>\s*(<div class="pie"[^>]*>\s*)?<(p|div) class="lectura"/.test(tpl), p + ': la lectura con titular (#lec-t) va lo primero del pie');
  }
  /* La pestaña de la sala y la opción elegida de un conmutador van rellenas, y al cambiar no se funden */
  for (const f of ['base/base-controles.css', ...Object.keys(require('../notas/notas-lib.js').datos().EXPOS).map(p => `${p}/${p}-styles.css`)]) {
    const reglas = [...fs.readFileSync(path.join(raiz, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    con(!reglas.some(([, sel, r]) => /\.(salas|seg)\b/.test(sel) && /\btransition(-\w+)?\s*:(?!\s*none)/.test(r)), f + ': ni las pestañas (.salas) ni los conmutadores (.seg) llevan «transition»: mientras durase el fundido, habría dos pintados a la vez');
  }
}

/* ---------- lo que oye quien no ve la página ---------- */
/* Lo dice una sola región viva, #live, que se escribe cuando la escena se asienta y se vacía a los cinco segundos (cuándo lo hace, lo miran las
   pruebas en el navegador: voz, en base-pruebas.js). Lleva aria-atomic="false": Orca guarda si un nodo tiene texto, y si la encuentra vacía cuando el foco
   llega al mando que va justo antes de ella, se calla lo que se escribe después. Así lee lo que ha entrado, y no el nodo entero, y no le pasa.
   La cifra que hay junto a un mando es un <output>, que también es una región viva y se anunciaría detrás de la del propio mando: va oculta a
   la voz. Y lo que se esconde a la vista (.sr) no se parte: en una caja de un píxel cada palabra sería un renglón, y se oiría palabra a palabra. */
let nVoz = 0; const voz = (ok, ...a) => { nVoz++; if (!ok) fail('voz:', ...a); };
{
  const raiz = path.join(__dirname, '..');
  for (const p of Object.keys(require('../notas/notas-lib.js').datos().EXPOS)) {
    const lee = f => fs.readFileSync(path.join(raiz, p, p + f), 'utf8'), tpl = lee('-template.html'), viva = [...tpl.matchAll(/<(\w+) id="live"([^>]*)>([^<]*)/g)];
    voz(viva.length === 1 && / class="sr"/.test(viva[0][2]) && / aria-live="polite"/.test(viva[0][2]) && !viva[0][3].trim(), p + ': la plantilla lleva una región viva, id="live", con class="sr" y aria-live="polite", y vacía');
    for (const v of viva) voz(/ aria-atomic="false"/.test(v[2]), p + ': #live debe llevar aria-atomic="false", o Orca se calla lo que cambia el mando que va justo antes de ella:', v[0]);
    for (const [o] of tpl.matchAll(/<output\b[^>]*>/g)) voz(/ aria-hidden="true"/.test(o), p + ': la cifra de un mando debe llevar aria-hidden="true", que el mando ya la dice (en su valor o en aria-valuetext):', o);
    voz(/(^|\n)\.sr\{[^}]*white-space:nowrap/.test(lee('-styles.css')), p + ': lo que va oculto a la vista (.sr) debe llevar white-space:nowrap');
  }
}

/* ---------- el espacio de los miles (base-fino.css) ---------- */
/* «Fino» trae el espacio de los miles, y solo se ve si va la primera en todas las listas de tipografías: donde falte, el espacio
   vuelve a ser el de cada navegador, tan estrecho que «362 400» se lee de un tirón. Los estilos escriben sus listas una vez, en
   --f-text y --f-display, y los dibujos, en la lógica de cada exposición. Lo que mide de verdad en cada página lo miran las pruebas en
   el navegador (entrada, en base-pruebas.js). */
let nFin = 0; const fin = (ok, ...a) => { nFin++; if (!ok) fail('miles:', ...a); };
{
  const raiz = path.join(__dirname, '..'), lee = f => fs.readFileSync(path.join(raiz, f), 'utf8'), sin = s => s.replace(/\/\*[\s\S]*?\*\//g, '');
  fin(/^\s*@font-face\{font-family:"Fino";font-weight:100 900;src:url\(data:font\/woff2;base64,[A-Za-z0-9+/=]{300,}\) format\("woff2"\);unicode-range:U\+202F\}\s*$/.test(sin(lee('base/base-fino.css'))), 'base-fino.css debe llevar la letra «Fino» dentro, para todos los pesos y solo para el espacio de los miles (U+202F); la escribe base-fino-gen.py');
  const expos = Object.keys(require('../notas/notas-lib.js').datos().EXPOS), hojas = dir => fs.readdirSync(path.join(raiz, dir)).filter(f => f.endsWith('.css')).map(f => dir + '/' + f);
  for (const p of [...expos, 'notas', 'portada']) for (const v of ['--f-text', '--f-display']) {
    const l = [...sin(lee(`${p}/${p}-styles.css`)).matchAll(new RegExp(v + ':([^;}]+)', 'g'))].map(m => m[1].trim());
    fin(l.length === 1 && l[0].startsWith('"Fino",'), `${p}/${p}-styles.css: «Fino» debe ser la primera letra de`, v + ', que se escribe una sola vez:', l.join(' y '));
  }
  for (const f of ['base', ...expos, 'notas', 'portada'].flatMap(hojas).filter(f => f !== 'base/base-fino.css'))
    for (const [, v] of sin(lee(f)).matchAll(/[;{\s]font(?:-family)?:\s*([^;}]+)/g)) fin(/^(var\(--f-(text|display)\)|inherit)$/.test(v), f + ': las letras son las de --f-text y --f-display, que llevan el espacio de los miles, y no', v);
  /* en la lógica, cada lista que nombra una de las dos letras del sitio */
  for (const p of expos) for (const f of fs.readdirSync(path.join(raiz, p)).filter(f => f.endsWith('.js') && !/-(check|gen|build|pruebas)\.js$/.test(f))) {
    const s = sin(lee(p + '/' + f)); for (const m of s.matchAll(/"?(Instrument Sans|Syne)\b/g)) fin(/"Fino", ?$/.test(s.slice(0, m.index)), `${p}/${f}: al escribir en el dibujo, «Fino» va delante de «${m[1]}», o los miles salen pegados`);
  }
}

console.log('base: formato,', CASES.length, 'casos en', LANGS.join(' y ') + '; unidades de', nTextos, 'textos; cifras,', SAME.length, 'pares; sitio,', nSitio, 'casos; ensamblado,', nBuild, 'casos; atmósfera,', nAtm, 'casos; universo,', nCos, 'casos; azar,', nAz, 'casos; teclado,', nTec, 'casos; toque,', nToq, 'casos; apriete,', nApr, 'casos; salas,', nSal, 'casos; controles,', nCon, 'casos; voz,', nVoz, 'casos; miles,', nFin, 'casos', bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
