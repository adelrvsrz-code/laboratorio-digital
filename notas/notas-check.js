/* Comprobaciones de las notas, sin navegador y sin instalar nada: node notas/notas-check.js
   1. datos: exposiciones, rutas, fechas, slugs, enlaces y figuras de cada nota
   2. cifras: las que salen de las matemáticas de la exposición, recalculadas aquí por otro camino
   3. textos: mismas claves, mismos bloques y mismas cifras en todos los idiomas; cada cifra calculada se usa
   4. páginas: todas se componen en los tres modos, sin restos, y sus enlaces internos llevan a páginas que existen
   Si algo falla, sale con error y el despliegue no publica nada. */
const fs = require('fs'), path = require('path');
const N = require('./notas-lib.js'), S = require('../base/base-sitio.js');
const { figures, sameFigures, lowScale } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.resolve(here, f), 'utf8');
let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('ERROR:', ...a); };
const ok = (cond, ...a) => { n++; if (!cond) fail(...a); };

const D = N.datos(), langs = N.idiomas();
ok(langs.includes('es'), 'falta notas-textos.es.js');
ok(langs.length === Object.keys(D.SECCION).length, 'hay rutas de sección para idiomas sin archivo de textos:', Object.keys(D.SECCION).filter(l => !langs.includes(l)).join(', '));
for (const l of langs) ok(S.LANGS[l], 'base-sitio.js no conoce el idioma', l);

/* ---------- 1. datos ---------- */
for (const [id, e] of Object.entries(D.EXPOS)) {
  const build = path.resolve(here, '..', id, id + '-build.js');
  ok(fs.existsSync(build), 'EXPOS.' + id + ': no existe', build);
  if (!fs.existsSync(build)) continue;
  const src = fs.readFileSync(build, 'utf8');
  ok(e.rutas.es, 'EXPOS.' + id + ' no tiene ruta en español');
  for (const [l, r] of Object.entries(e.rutas)) ok(/^([a-z0-9-]+\/)+$/.test(r) && src.includes("'" + r + "'"), 'EXPOS.' + id + '.rutas.' + l + ' («' + r + '») no es la ruta que declara ' + id + '-build.js');
  ok(/^#[0-9a-f]{6}$/.test(e.tinte), 'EXPOS.' + id + '.tinte no es un color');
  for (const f of e.fuentes || []) ok(fs.existsSync(path.resolve(here, f)), 'EXPOS.' + id + ': no existe la fuente', f);
}
const fechaOk = f => /^\d{4}-\d{2}-\d{2}$/.test(f) && !isNaN(Date.parse(f + 'T12:00:00Z')) && new Date(f + 'T12:00:00Z').toISOString().slice(0, 10) === f;
const ids = new Set(), slugs = {};
D.NOTAS.forEach((nota, i) => {
  const w = 'nota «' + nota.id + '»: ';
  ok(/^[a-z0-9-]+$/.test(nota.id) && !ids.has(nota.id), w + 'id repetido o mal escrito'); ids.add(nota.id);
  ok(D.EXPOS[nota.expo], w + 'exposición desconocida «' + nota.expo + '»');
  ok(fechaOk(nota.fecha), w + 'fecha mal escrita');
  if (nota.cambio !== undefined) {   /* una fecha para todos los idiomas, o una por cada idioma revisado */
    const unaPorIdioma = typeof nota.cambio === 'object', quienes = unaPorIdioma ? Object.keys(nota.cambio) : [];
    ok((unaPorIdioma ? Object.values(nota.cambio) : [nota.cambio]).every(f => fechaOk(f) && f >= nota.fecha), w + 'la fecha de cambio está mal escrita o es anterior a la de publicación');
    ok(!unaPorIdioma || (quienes.length && quienes.every(l => langs.includes(l))), w + 'la fecha de cambio nombra un idioma que no hay');
  }
  if (i) ok(D.NOTAS[i - 1].fecha >= nota.fecha, w + 'las notas van de la más reciente a la más antigua');
  for (const l of langs) {
    const s = nota.slug[l];
    ok(typeof s === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s !== 'feed', w + 'slug en ' + l + ' ausente o mal escrito');
    ok(!(slugs[l] = slugs[l] || new Set()).has(s), w + 'slug repetido en ' + l); slugs[l].add(s);
  }
  const enlaces = D.EXPOS[nota.expo] ? N.enlacesDe(nota) : {}, e = D.EXPOS[nota.expo];
  ok(typeof enlaces.expo === 'string', w + 'falta el enlace «expo», el del botón final');
  for (const [k, h] of Object.entries(enlaces)) {
    ok(/^[\w.,:=&-]*$/.test(h), w + 'el enlace «' + k + '» lleva caracteres que no caben en un hash');
    ok(typeof e.vale === 'function' && e.vale(N.expo(nota.expo), h), w + 'el enlace «' + k + '» no es un estado que la exposición entienda: ' + h);
  }
  for (const f of nota.figuras || []) ok(typeof D.FIGURAS[f] === 'function', w + 'no existe la figura «' + f + '»');
});

/* ---------- 2. cifras recalculadas ---------- */
/* Lo que aquí se sabe por otro camino, por nota: clave → valor exacto, [valor, tolerancia] o una función que dice si
   la cifra (y las demás de la nota) cuadra. Toda cifra de toda nota tiene que estar. */
const cents = r => 1200 * Math.log2(r);
const coma = cents(Number(3n ** 12n) / Number(2n ** 19n)), sintonica = cents(81 / 80), DO = 440 / Math.pow(2, 9 / 12);
const entre = (a, b) => v => v >= a && v <= b;
/* universo: las mismas integrales con otra variable (u = ln a) y otra regla (punto medio) */
const COSMOS = (() => {
  const H0 = 67.4, Om = 0.315, z = 1090, h = H0 / 100, Or = 2.473e-5 * (1 + 0.2271 * 3.046) / (h * h), OL = 1 - Om - Or;
  const tH = 3.0856775814913673e22 / (H0 * 1e3) / 31557600, E = a => Math.sqrt(Or / a ** 4 + Om / a ** 3 + OL);
  const medio = (f, u0) => { const n = 400000, d = -u0 / n; let s = 0; for (let i = 0; i < n; i++) s += f(Math.exp(u0 + (i + .5) * d)); return s * d; };
  const edad = tH * medio(a => 1 / E(a), -40), dist = u0 => tH * medio(a => 1 / (a * E(a)), u0);
  const radio = dist(-40), fondo = dist(-Math.log(1 + z)), t = 2e-6;
  return { expo: [8.8e26 / (299792458 * 31557600), 1], edad: [edad, edad * t], viaje: [edad, edad * t], radio: [radio, radio * t], diametro: [2 * radio, radio * 2 * t],
    hubble: 299792.458 / H0 * 3.0856775814913673e22 / (299792458 * 31557600), veces: [radio / tH, 1e-5], fondo: [fondo, fondo * t], emision: [fondo / 1091, fondo * t / 1091],
    estira: 1091, h0: H0, materia: Om };
})();
/* rayos X: coeficientes de atenuación del aire de las tablas de NIST (cm²/g a 1, 10 y 30 keV) y presiones de la
   U.S. Standard Atmosphere 1976 a alturas redondas (Pa), interpoladas en logaritmo; la exposición integra su propio perfil */
const AIRE = (() => {
  const MU = { 1: 3606, 10: 5.120, 30: 0.3538 }, P = { 0: 101325, 40: 287.14, 45: 149.10, 60: 21.958, 70: 5.2209, 100: 0.032011, 110: 0.0071042 }, G0 = 9.80665, RT = 6356.766, RHO = 1.225e-3;
  const g = km => G0 * (RT / (RT + km)) ** 2, col = km => P[km] / g(km) * .1;                 /* g/cm² de aire por encima */
  const alt = (kev, a, b) => a + (b - a) * Math.log(col(a) * MU[kev]) / Math.log(col(a) / col(b));
  const tropo = km => (1 - 0.0065 * km * 1000 / 288.15) ** (G0 * 0.0289644 / (8.31446 * 0.0065));   /* presión relativa en la troposfera */
  return { alt1: [alt(1, 100, 110), 1], alt10: [alt(10, 60, 70), 1], altGlobo: [alt(30, 40, 45), 1], aire1: 10 / (MU[1] * RHO), aire10: 1 / (MU[10] * RHO) / 100,
    columna: [P[0] / G0 / 1e4, 1e-4], agua: [P[0] / G0 / 1e3, 1e-3], gtc: 2.267, sobreGtc: [tropo(2.267), .003], globo: 40, sobreGlobo: [col(40) / col(0), 5e-5] };
})();
/* ruedas: aritmética del neumático 205/55 R16, cinco radios y 24 fotogramas por segundo, escrita de otra manera. La rueda
   es la de la sala 3 de «Suma de ondas» (más abajo se mira que la sala se abra con ella y adónde llevan los enlaces) */
const RUEDAS = (() => {
  const cm = 16 * 2.54 + 2 * 20.5 * .55, m = Math.PI * cm / 100, kmh = huecos => huecos * 24 / 5 * m * 3.6, t = 1e-9;
  return { fps: 24, radios: 5, hueco: 72, diam: [cm, t], perim: [m, t], real: [64.8, t], visto: [72 - 64.8, t], vueltas: [4.32, t], vistas: [4.8 - 4.32, t],
    vAtras: [kmh(.9), t], vQuieta: [kmh(1), t], vAdelante: [kmh(1.1), t], vLimite: [kmh(.5), t], vQuieta2: [2 * kmh(1), t] };
})();
/* Luna: geometría de bolsillo. Al pasar por el meridiano la Luna está a 90° − |latitud − declinación| menos la
   paralaje (0,95°·cos altura); el norte lunar queda cerca de la vertical al norte de ella y cabeza abajo al sur; las
   horas se comparan con las de unas efemérides externas. */
const LUNA = (() => {
  const M = { lat: 40.42, lon: -3.7 }, K = { lat: -33.92, lon: 18.42 }, rad = Math.PI / 180;
  const alt = c => (v, o) => { const a = 90 - Math.abs(c.lat - o.frontera[0]); return Math.abs(v - (a - .95 * Math.cos(a * rad))) < .3; };
  /* las tres horas, las del U.S. Naval Observatory (aa.usno.navy.mil, datos de un día), que las da al minuto:
     paso por el meridiano en Madrid a las 19:24 y en Ciudad del Cabo a las 18:52, puesta en Quito a las 00:51 */
  const usno = (...f) => [Date.UTC(...f, 30), 60e3];
  return { dia: 15, horaMadrid: usno(2027, 2, 15, 18, 24), horaCabo: usno(2027, 2, 15, 16, 52), horaQuito: usno(2027, 2, 16, 5, 51),
    altMadrid: alt(M), altCabo: alt(K), norteMadrid: entre(-25, 25), norteCabo: entre(155, 205), giro: entre(177, 183), norteQuito: entre(65, 115),
    latitudes: [M.lat - K.lat, 1e-9], frontera: (v, o) => v > 18 && v <= o.tope[0], tope: [28.72, .05] };   /* el tope, en los máximos de 1969, 1987, 2006, 2025 y 2043 según la efeméride DE421 del JPL: de 28,71 a 28,73 */
})();
/* reloj: las fórmulas del ritmo escritas otra vez con las constantes tecleadas aquí (WGS 84 y la UAI) y la velocidad
   sacada del contorno y el periodo; donde hay valor publicado, se usa ese: la proporción y la frecuencia de fábrica de
   la especificación del GPS (IS-GPS-200) y los 23 ns de Ashby (2003). Los errores de posición salen de un modelo y
   solo se acotan con el error de cada distancia, como hace reloj-check.js. */
const GPS = (() => {
  const c = 299792458, GM = 3.986004418e14, LG = 6.969290134e-10, RE = 6378137, SIDEREO = 86164.0905, DIA = 86400, us = DIA * 1e6, PUB = 4.4647e-10;
  const T = SIDEREO / 2, a = Math.cbrt(GM * T * T / (4 * Math.PI ** 2)), v = 2 * Math.PI * a / T, iss = RE + 400e3;
  return {
    neto: [PUB * us, 1e-3], gana: [(LG - GM / (a * c * c)) * us, 1e-4], pierde: [v * v / (2 * c * c) * us, 1e-4],
    altura: [(a - RE) / 1e3, .05], v: [v / 1e3, 1e-5], partes: [PUB * 1e12, .01], anos: [1 / (PUB * 31557600), .005],
    fabrica: [10.22999999543, 5e-12], nominal: 10.23,
    iss: [(3 * GM / (2 * iss * c * c) - LG) * us, 1e-6], hIss: 400, cruce: [(3 * GM / (2 * c * c * LG) - RE) / 1e3, 1e-6],
    km: [c * PUB * DIA / 1e3, 5e-4], movil: 4.9, segundos: [4.9 / (c * PUB), .005],
    perfecto: (x, o) => x > o.km[0] && x < 2.1 * o.km[0],                        /* más que el error de cada distancia y menos que el cruce de arcos más lejano */
    real: (x, o) => x > 0 && x < o.km[0] * 100,                                  /* en cm: menos de una milésima del error de cada distancia */
    vaiven: [23, .5], vaivenM: (x, o) => Math.abs(x - c * o.vaiven[0] * 1e-9) < 1e-6,
  };
})();
/* átomos: la cuenta del cuerpo hecha otra vez, sin las funciones ni los datos de la exposición. De cada elemento del
   hombre de referencia de la ICRP 23 se teclean aquí los gramos, la masa atómica y su reparto entre las fraguas en
   veinteavos (el 5 % al que redondea la exposición): de Kobayashi, Karakas y Lugaro (2020), 49 % del carbono y 74 %
   del nitrógeno de estrellas pequeñas, y 39 % del calcio, 29 % del azufre y 60 % del hierro de enanas blancas. El
   yodo, de la fracción r de Prantzos et al. (2020), 0,968. La edad del sistema solar, la de Connelly et al. (2012). */
const CUERPO = (() => {
  const v = x => Math.round(x * 20);
  const E = {
    O: [43000, 15.999, { gra: 20 }], C: [16000, 12.011, { peq: v(.49), gra: 20 - v(.49) }], H: [7000, 1.008, { bb: 20 }], N: [1800, 14.007, { peq: v(.74), gra: 20 - v(.74) }],
    Ca: [1000, 40.078, { ena: v(.39), gra: 20 - v(.39) }], P: [780, 30.974, { gra: 20 }], S: [140, 32.06, { ena: v(.29), gra: 20 - v(.29) }], K: [140, 39.098, { gra: 20 }],
    Na: [100, 22.990, { gra: 20 }], Cl: [95, 35.45, { gra: 20 }], Mg: [19, 24.305, { gra: 20 }], Fe: [4.2, 55.845, { ena: v(.60), gra: 20 - v(.60) }],
  };
  const todos = Object.values(E), suma = f => todos.reduce((s, e) => s + f(e), 0), g = suma(e => e[0]), moles = suma(e => e[0] / e[1]);
  const masa = fr => suma(e => e[0] * (e[2][fr] || 0) / 20) / g, num = fr => suma(e => e[0] / e[1] * (e[2][fr] || 0) / 20) / moles, t = 1e-9;
  return {
    kilos: [70, .1], elementos: 12, oKg: 43, cKg: 16, hKg: 7, nKg: 1.8, cuatro: [(43 + 16 + 7 + 1.8) * 1e3 / g, t],
    feG: 4.2, feEna: .6, feEnaG: [4.2 * .6, t], nPeq: .75,
    graMasa: [masa('gra'), t], peqMasa: [masa('peq'), t], bbMasa: [7000 / g, t], enaMasa: [masa('ena'), t],
    graAtomos: [num('gra'), t], peqAtomos: [num('peq'), t], bbAtomos: [7000 / 1.008 / moles, t], enaAtomos: [num('ena'), t],
    graKg: [masa('gra') * g / 1e3, 1e-6], oMasa: [43000 / g, t], cMasa: [16000 / g, t], veces: [15.999 / 1.008, t],
    /* los extremos: las estrellas grandes sin nada de carbono y con todo */
    graMin: [masa('gra') - 16000 / g * E.C[2].gra / 20, t], graMax: [masa('gra') + 16000 / g * E.C[2].peq / 20, t],
    paso: 1 / 20, yRap: [v(.968) / 20, t], sistema: [4567.30, .5],
    /* y que las cuatro partes cierran: no hay fragua que la nota no cuente */
    cierra: Math.abs(masa('gra') + masa('peq') + masa('bb') + masa('ena') - 1) < t && Math.abs(num('gra') + num('peq') + num('bb') + num('ena') - 1) < t,
  };
})();
ok(CUERPO.cierra, 'la cuenta del cuerpo recalculada no suma 1'); delete CUERPO.cierra;
/* gemelos: el viaje, por el camino de Bondi (todo sale del factor Doppler k, sin la transformación de Lorentz), y la
   media vuelta a 1 g con logaritmos: la rapidez de β es ln k */
const GEMELOS = (() => {
  const b = .8, d = 4, k = Math.sqrt((1 + b) / (1 - b)), T = 2 * d / b, c = 299792458, g = 9.80665, ano = 365.25 * 86400;
  const tau = T * 2 * k / (k * k + 1);                                            /* γ = (k + 1/k)/2 */
  /* el «ahora» de casa para la nave que se aleja, por el convenio del radar: un destello que la nave manda cuando
     marca t/k llega a casa cuando allí es t, y su eco vuelve a la nave cuando marca k·t. Ese instante de casa es
     simultáneo, para la nave, con la mitad de su espera: (t/k + k·t)/2. En la media vuelta eso vale tau/2 */
  const antes = tau / (k + 1 / k), vida = 2.1969811;
  return {
    v: b, d, casa: T, nave: [tau, 1e-12], medio: T / 2, tramo: [tau / 2, 1e-12], factor: [(k + 1 / k) / 2, 1e-12],
    regreso: [(k ** 4 - 1) / (k ** 4 + 1), 1e-12],                                /* dos cambios de punto de vista seguidos: el Doppler se multiplica */
    antes: [antes, 1e-12], despues: [T - antes, 1e-12], salto: [T - 2 * antes, 1e-12],
    k: [k, 1e-12], ve: [tau / 2 * k, 1e-12],                                      /* la luz de la media vuelta llega a casa k veces más tarde de lo que marca la nave */
    gamma: 29.33, reposo: vida, anillo: x => Math.abs(x - 64.419) / x < 2e-3 && Math.abs(x - 64.368) / x < 2e-3,   /* contra lo medido (Bailey y otros, 1977) */
    giro: [2 * c / g * Math.log(k) / ano, 1e-9], giroCasa: [c / g * (k - 1 / k) / ano, 1e-9],
  };
})();
/* fechas: las dataciones tecleadas otra vez como las dan sus fuentes, y el año comprimido contado en días desde su
   comienzo en lugar de en segundos hasta su final (el otro extremo de la misma regla de tres) */
const FECHAS = (() => {
  const bb = 13787e6, sol = 4567.3e6, solM = .16e6, sap = 315e3, sapM = 34e3, dias = t => 365 * (1 - t / bb);   /* días transcurridos del año */
  const dSol = dias(sol), dSap = dias(sap), hSap = (dSap - Math.floor(dSap)) * 24;
  const hastaSeptiembre = 31 + 28 + 31 + 30 + 31 + 30 + 31 + 31, hastaDiciembre = hastaSeptiembre + 30 + 31 + 30;
  return {
    sol: 4567.3, solM, solPct: [solM / sol, 1e-12], sap, sapM, sapPct: [sapM / sap, 1e-12],
    masA: [4568.36 - 4567.3, 1e-9], masB: [4568.7 - 4567.3, 1e-9], conDuda: [1.4 / 4567.3, 1e-9],       /* Desch y otros, 2023, y Piralla y otros, 2023 */
    veces: v => v === Number(((sapM / sap) / (solM / sol)).toPrecision(2)) && v > 3000 && v < 3200,
    bb: 13787, porSeg: [bb / (365 * 86400), 1e-9],
    solDia: Math.floor(dSol) - hastaSeptiembre + 1, solMin: [solM / bb * 365 * 1440, 1e-9],
    sapDia: Math.floor(dSap) - hastaDiciembre + 1, sapH: Math.floor(hSap), sapMin: Math.floor((hSap - Math.floor(hSap)) * 60),
    faltan: [(365 - dSap) * 1440, 1e-6], sapSeg: [sapM / bb * 365 * 86400, 1e-9],
    vidaA: 4100, vidaB: 3480, vidaAncho: 620, pin: [53500 - 2300, 1e-6],
  };
})();
ok(FECHAS.solDia >= 1 && FECHAS.solDia <= 30 && FECHAS.sapDia === 31, 'fechas: el sistema solar ya no nace en septiembre, o nuestra especie no aparece el 31 de diciembre');
/* hongos: las fechas tecleadas otra vez como las dan sus estudios (animales y hongos, Betts 2018; los seres vivos con
   núcleo, Strassert 2021, Parfrey 2011, Mahendrarajah 2023 y Betts 2018; los vertebrados con mandíbula, Irisarri
   2017), y lo que el texto dice de ellas */
const HONGOS = { opA: 1707, opB: 1125, opAncho: 582, eucA: 2386, eucB: 1958, parA: 1954, parB: 1601, mahA: 1930, mahB: 1840, betA: 1842, betB: 1210, tibA: 465, tibB: 438 };
{
  const h = HONGOS, x = N.expo('primos'), A = x.PRI.arbol(x.SERES, x.CRUCES), t = A.trio('humano', 'champinon', 'roble');
  ok(t.solo === 'roble' && t.firme, 'hongos: en la exposición el que queda fuera ya no es el roble, o la respuesta depende de una rama en debate');
  ok(h.eucB > h.parA && h.eucB > h.mahA && h.eucB > h.betA, 'hongos: el texto dice que no todos los márgenes del antepasado de los seres vivos con núcleo se tocan');
  ok((Math.min(h.opA, h.betA) - Math.max(h.opB, h.betB)) / (h.opA - h.opB) > .8, 'hongos: el texto dice que el último margen se solapa casi entero con el de animales y hongos');
  ok(h.tibA < h.opAncho, 'hongos: el texto dice que todo lo que va del antepasado común con el tiburón a hoy cabe en el margen del otro');
}
/* billon: la cuenta de los antepasados, tecleada otra vez. Nacer en 2000 y 30 años por generación (entre 25 y 35);
   las filas de la tabla de población de la Oficina del Censo de Estados Unidos que hacen falta, en millones y de la
   estimación más baja a la más alta (800: 220–224; 1100: 301–320; 1200: 360–450), con crecimiento constante entre
   dos fechas; los nacidos hasta 2022 (Kaneda y Haub); el árbol de Carlos II como lo cuenta abuelos-check.js; el
   pueblo de 100 con su tirada de entrada; las cuatro fechas de Rohde, Olson y Chang (2004); los 2 257 europeos de
   Ralph y Coop (2013); la cuenta aproximada de Coop (22 pares y 33 cortes por generación y progenitor) y lo que
   miden los mapas de Bhérer, Campbell y Auton (2017) en morgans: 26,06 el de los hombres y 40,87 el de las mujeres */
const BILLON = (() => {
  const nace = 2000, anos = 30, ano = g => nace - anos * g, dos = v => Number(v.toPrecision(2));
  const filas = { 800: [220, 224], 1100: [301, 320], 1200: [360, 450] };
  const entre = (y, a, b, k) => filas[a][k] * (filas[b][k] / filas[a][k]) ** ((y - a) / (b - a)) * 1e6;
  const nacidos = 117020448575, mapas = 26.06 + 40.87, coop = k => 2 ** k * (1 - Math.exp(-(22 + 33 * (k - 1)) / 2 ** (k - 1)));
  const cabe = g => 2 ** g < entre(ano(g), 1100, 1200, 0), noCabe = g => 2 ** g > entre(ano(g), 1100, 1200, 1);
  ok(cabe(28) && noCabe(29) && ano(29) === 1130 && ano(28) === 1160, 'billon: la primera generación que no cabe ya no es la 29, hacia 1130');
  ok(2 ** 36 < nacidos && 2 ** 37 > nacidos, 'billon: los puestos ya no pasan de los nacidos en la generación 37');
  ok(ano(40) === 800 && 2 ** 40 > 1e12 && 2 ** 39 < 1e12, 'billon: la generación 40 ya no cae en el año 800, el de la coronación de Carlomagno, o no es la primera con más de un billón de puestos');
  /* los bisabuelos de quien tiene por padres a dos primos hermanos: los cuatro abuelos de cada uno, con dos en común */
  ok(new Set(['a', 'b', 'c', 'd', 'a', 'b', 'e', 'f']).size === 6, 'billon: el hijo de dos primos hermanos no tiene 6 bisabuelos');
  ok(Math.abs(Math.log2(100) - 7) < .5 && 2 ** 7 > 100 && 2 ** 6 < 100, 'billon: log₂ 100 ya no es la generación en que el árbol de un vecino deja de caber en el pueblo');
  return {
    anos, nace, anosMin: 25, anosMax: 35, durMadre: 28.9, durPadre: 34.5, p10: 1024, p20: 1048576,
    gCruce: 29, anoCruce: 1130, pCruceTodo: 536870912, pobCruceA: dos(entre(1130, 1100, 1200, 0)) / 1e6, pobCruceB: dos(entre(1130, 1100, 1200, 1)), tablaA: 1100, tablaB: 1200,
    g40: 40, ano40: 800, p40: 1099511627776, pob40: filas[800][0] * 1e6, nacidos: 117e9, gNacidos: 37, hasta: 2022,
    puestos: 2 + 4 + 8 + 16 + 32, personas: 32, genRey: 5, puestos5: 32, personas5: 18, veces: 1 + 4,
    tam: 100, T: 7, U: 14, todos: 80, nadie: (v, c) => v === 20 && c.todos[0] + v === c.tam[0],
    chang: 1.77, comunPoca: 1415, igualesPoca: 5353, comunMas: 55, igualesMas: 2158, europeos: 2257, milAnos: 1000,
    gAdn: 10, antAdn: 1024, conAdn: [436.08, .005], coop: [coop(10), 1e-9], pares: 22, cortes: [mapas, .005],
    trozos40: v => v === dos(2 * 22 + mapas * 39) && v === 2700,
  };
})();
{
  /* lo que el texto dice del árbol de Carlos II sin dar la cuenta: que sus padres eran tío y sobrina (la madre de ella
     es hermana de él) y que el enlace del emperador Fernando I lleva a un puesto que ocupa él */
  const x = N.expo('abuelos'), de = id => x.REAL.personas.find(p => p.id === id), rey = de(x.REAL.raiz), padre = de(rey.p), abuela = de(de(rey.ma).ma);
  ok(padre.p === abuela.p && padre.ma === abuela.ma && padre.id !== abuela.id, 'billon: los padres de Carlos II ya no son tío y sobrina');
  const k = Number(new URLSearchParams(N.enlacesDe(D.NOTAS.find(n => n.id === 'billon')).rey.split('&').slice(1).join('&')).get('k'));
  ok(x.ABU.arbol(x.REAL).sitios.some(q => q.k === k && q.id === 'fernando1'), 'billon: el enlace «rey» ya no lleva a un puesto del emperador Fernando I');
}
{
  /* ruedas: lo que el texto dice de la sala 3 de «Suma de ondas» sin dar la cuenta. Que se abre con la rueda y la cámara de
     la nota, a la velocidad de su ejemplo y girando al revés; que el enlace «quieta» lleva a la casilla del mando que da la
     primera parada, y «borron», a una foto en la que los radios ya no se distinguen */
  const x = N.expo('ondas'), nota = D.NOTAS.find(n => n.id === 'ruedas'), e = N.enlacesDe(nota), R = x.RUEDA, A = x.ASPAS, coche = A.objetos.coche;
  const porKmh = 1 / (3.6 * x.MAT.contorno(R)), de = h => new URLSearchParams(h.split('&').slice(1).join('&'));
  const pasos = v => x.MAT.pasos(coche.n, x.MAT.vueltasDe(v, coche.paso, porKmh, coche.n, A.camara), A.camara);
  ok(Object.keys(A.objetos)[0] === 'coche' && coche.n === R.radios && A.camara === R.fps, 'ruedas: la sala 3 ya no se abre con la rueda y la cámara de la nota');
  ok(e.expo === 'aspas' && coche.inicial === Math.round(N.crudas(nota).vAtras[0]) && x.MAT.corto(pasos(coche.inicial)) < 0, 'ruedas: la sala 3 ya no se abre a la velocidad del ejemplo de la nota, con la rueda girando al revés');
  ok(Math.abs(pasos(Number(de(e.quieta).get('v'))) - 1) < 1e-12, 'ruedas: el enlace «quieta» ya no lleva a la primera parada de la rueda');
  ok(de(e.borron).get('larga') === '1' && !de(e.borron).has('v') && x.MAT.contraste(pasos(coche.inicial)) < A.borron, 'ruedas: el enlace «borron» ya no lleva a una foto en la que los radios no se distinguen');
}
/* violeta: la luz que el aire desvía de un rayo de sol, contada otra vez sin las funciones de la exposición. De ella
   solo se toman las tablas por bandas (el Sol, el observador de 1931 y los conos). Lo demás va tecleado: la
   profundidad óptica del aire al nivel del mar a 400, 450, 500, 550, 600, 650 y 700 nm y sus secciones eficaces a
   400, 450 y 700 nm (tabla 3 de Bodhaine y otros, 1999), unidas aquí con una ley de potencias entre cada dos filas;
   la fórmula de Kasten y Young (1989) para el aire que cruza la luz del Sol en el horizonte; lo que publicó Smith
   (2005); y lo que responden los conos S a 400 nm frente a su máximo (fila de 400 nm de los fundamentales de conos
   de la CIE de 2006: 0,05665002), que además se coteja con la banda de 395 a 400 nm: es la media de esa fila y la de
   395 nm (0,02382484), porque la tabla va de 5 en 5 nm y entre dos filas se une con una recta. El color puro al que equivale una luz se busca cortando el contorno de los colores puros con la recta que
   va del blanco a esa luz. */
const VIOLETA = (() => {
  const x = N.expo('cielo'), T = x.TABLAS, n = T.n, lam = Array.from({ length: n }, (_, i) => T.desde + T.paso * (i + .5));
  const FILAS = [[400, .36022], [450, .22111], [500, .14336], [550, .097069], [600, .068092], [650, .049188], [700, .036424]], SEC = { 400: 1.6738e-26, 450: 1.0274e-26, 700: 1.6926e-27 };
  const tau = nm => { let i = FILAS.findIndex(f => f[0] > nm) - 1; if (i < 0) i = nm < FILAS[0][0] ? 0 : FILAS.length - 2; const [a, ta] = FILAS[i], [b, tb] = FILAS[i + 1]; return ta * (nm / a) ** (Math.log(tb / ta) / Math.log(b / a)); };
  const ky = 1 / (.50572 * 6.07995 ** -1.6364);                                     /* Kasten y Young, con el Sol a 0° */
  const croma = luz => { let X = 0, Y = 0, Z = 0; luz.forEach((v, i) => { X += v * T.x[i]; Y += v * T.y[i]; Z += v * T.z[i]; }); return [X / (X + Y + Z), Y / (X + Y + Z)]; };
  const borde = lam.map((_, i) => { const t = T.x[i] + T.y[i] + T.z[i]; return [T.x[i] / t, T.y[i] / t]; });
  const equivale = (luz, sol) => {
    const w = croma(sol), c = croma(luz), dx = c[0] - w[0], dy = c[1] - w[1];
    for (let i = 0; i + 1 < n; i++) {
      const [ax, ay] = borde[i], ex = borde[i + 1][0] - ax, ey = borde[i + 1][1] - ay, det = ex * dy - ey * dx; if (!det) continue;
      const u = (ex * (ay - w[1]) - ey * (ax - w[0])) / det, t = (dx * (ay - w[1]) - dy * (ax - w[0])) / det;
      if (u > 0 && t >= 0 && t <= 1) { const pureza = 1 / u, yd = ay + t * ey; return { lam: lam[i] + t * T.paso, pureza, parte: pureza * yd / (pureza * yd + (1 - pureza) * w[1]) }; }
    }
    return null;
  };
  const plano = T.sol.map(() => 1), desviado = sol => sol.map((v, i) => v * (1 - Math.exp(-tau(lam[i])))), des = desviado(T.sol), d = equivale(des, T.sol), dp = equivale(desviado(plano), plano);
  const suma = (v, a, b, peso) => v.reduce((t, e, i) => t + (lam[i] >= a && lam[i] < b ? e * (peso ? peso[i] : 1) : 0), 0);
  const eV = suma(des, 380, 450) / suma(des, 380, 780), eA = suma(des, 450, 490) / suma(des, 380, 780), yV = suma(des, 380, 450, T.y) / suma(des, 380, 780, T.y);
  const puesta = equivale(T.sol.map((v, i) => v * Math.exp(-tau(lam[i]) * ky)), T.sol);
  const sMax = Math.max(...T.s), S400 = .05665002, S395 = .02382484;
  /* lo que el texto afirma sin dar la cuenta */
  ok(eV > eA && eV / 70 > eA / 40, 'violeta: en la luz desviada ya no hay más violeta que azul, ni contando por nanómetro');
  ok(suma(T.sol, 380, 450) / 70 < suma(T.sol, 450, 490) / 40, 'violeta: el Sol ya no da menos luz violeta que azul');
  ok(Math.abs(d.lam - dp.lam) < 1 && Math.round(d.lam) === Math.round(dp.lam), 'violeta: con un Sol plano el tono ya no es el mismo');
  ok(d.lam > 450 && d.lam < 490 && d.pureza < .5, 'violeta: lo desviado ya no equivale a un azul pálido');
  ok(puesta.lam > 585 && puesta.lam < 625, 'violeta: la luz que llega derecha del Sol del horizonte ya no equivale a un naranja');
  ok(Math.abs(d.lam - 474) < 4 && Math.abs(d.lam - 476) < 4, 'violeta: el azul al que equivale el cielo se aparta de los de Smith (2005)');
  ok(Math.abs((2 * T.s[(395 - T.desde) / T.paso] - S395) / S400 - 1) < 1e-5 && sMax > .99 && sMax <= 1, 'violeta: la fila tecleada de los conos S a 400 nm no casa con la banda de 395 a 400 nm de la exposición: ' + (2 * T.s[(395 - T.desde) / T.paso] - S395));
  {
    /* «con el Sol alto [el ozono] apenas cambia el color del cielo»: el cenit de la sala 2 con el Sol a 60°, con ozono y
       sin él, con el modelo de la exposición (aquí no se rehace); y «donde sí pinta es cuando el Sol ya se ha puesto» */
    const C = x.CIELO, B = C.bandas(T, x.LECTURA.bandas), blanco = C.crom(C.xyz(B, B.E)), loc = C.lugar(B);
    const cenit = (sol, ozono) => C.dominante(C.crom(C.xyz(B, C.radiancia(C.modelo(B, { pasos: 200, aire: 1, ozono }), sol, 90, 0))), blanco, loc);
    const a = cenit(60, 1), b = cenit(60, 0), c4 = cenit(-4, 1), d4 = cenit(-4, 0);
    ok(Math.abs(a.lam - b.lam) < 1 && Math.abs(a.pureza - b.pureza) < .03, 'violeta: de día, el ozono ya cambia el color del cenit: ' + [a.lam, b.lam, a.pureza, b.pureza].join(' '));
    ok(c4.lam < 490 && d4.lam > 565, 'violeta: con el Sol 4° bajo el horizonte, el cenit ya no es azul con ozono y amarillento sin él: ' + [c4.lam, d4.lam].join(' '));
  }
  return {
    azul: 450, rojo: 700, violeta: 400, vecesAR: [SEC[450] / SEC[700], .001], vecesARd: [6.07, .005], cuarta: (700 / 450) ** 4, vecesVA: [SEC[400] / SEC[450], .001], vecesVR: [SEC[400] / SEC[700], .001],
    desde: 380, hasta: 780, paso: 5, hastaAzul: 490, eVioleta: [eV, .003], eAzul: [eA, .003], yVioleta: [yV, .0005], pico: v => v === Math.round(lam[des.indexOf(Math.max(...des))] / 10) * 10,
    lam: [d.lam, .3], pureza: [d.pureza, .005], parte: [d.parte, .005], lamPlano: [dp.lam, .3],
    conoS: v => v === Math.round(lam[T.s.indexOf(sMax)] / 10) * 10 && v >= 440 && v <= 450, menosS: [1 / S400, 1e-9],
    smithIdeal: 474, smithMedido: 476, masa: v => Math.abs(v / ky - 1) < .01 && Math.round(v) === 38, lamPuesta: [puesta.lam, .5],
  };
})();
/* groenlandia: lo que el mapa de Mercator agranda una silueta, contado otra vez sin la geometría de la exposición.
   De ella solo se toman las siluetas (mapa-piezas.js), descifradas aquí: cada anillo es una lista de pares en
   centésimas de grado, el primero entero y cada uno de los demás como lo que se aparta del anterior. Lo que agranda
   el mapa se cuenta por franjas de latitud: en cada una, los grados de longitud que ocupa la silueta a media altura
   (los cruces de sus lados con esa línea, por la regla par-impar), por lo que mide la franja en el mapa (lo que
   crece ln tan(π/4 + φ/2)) y por lo que mide en la esfera (lo que crece sen φ). Para llevar Groenlandia al ecuador
   se parten sus lados y se gira cada punto con cuatro giros escritos aquí. Las superficies de referencia van
   tecleadas: Groenlandia, 2 166 086 km², y África, la suma de las filas de sus países y territorios en la tabla 3
   del anuario demográfico de la ONU de 2024 (28 405 585 km²; mapa-check.js la repite fila a fila) más Sudán
   (1 878 000 km², Banco Mundial). El casquete, con sus fórmulas cerradas sobre una esfera de 6 371,0088 km de
   radio; al de 10 km, lo que le falta se le suma con la serie de a − sen a, porque restando se pierden las cifras.
   La exposición parte los lados de una silueta cada grado y une los puntos con rectas en su propio plano, no en el
   de la longitud y la latitud: por eso su cifra de Groenlandia y la de aquí difieren en la quinta cifra (16,3789
   frente a 16,3782), y con trozos veinte veces menores coinciden hasta la séptima. */
const MAPA = (() => {
  const x = N.expo('mapa'), RAD = Math.PI / 180, R = 6371.0088, GRO = 2166086, AFR = 28405585 + 1878000;
  const anillos = id => x.SILUETAS[id].p.map(t => { let a = 0, b = 0; return t.split(' ').map((par, i) => { const [u, v] = par.split(',').map(Number); a = i ? a + u : u; b = i ? b + v : v; return [a / 100, b / 100]; }); });
  const cruces = (rings, f) => { const c = []; for (const r of rings) for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; if ((p[1] > f) !== (q[1] > f)) c.push(p[0] + (q[0] - p[0]) * (f - p[1]) / (q[1] - p[1])); } return c.sort((u, v) => u - v); };
  const ancho = (rings, f) => { const c = cruces(rings, f); let w = 0; for (let i = 0; i + 1 < c.length; i += 2) w += c[i + 1] - c[i]; return w; };
  const dentro = (rings, lon, lat) => cruces(rings, lat).filter(u => u > lon).length % 2 === 1;
  const yM = f => Math.log(Math.tan(Math.PI / 4 + f * RAD / 2)), extremos = rings => { const l = rings.flat().map(p => p[1]); return [Math.min(...l), Math.max(...l)]; };
  const agranda = (rings, paso = .005) => {
    const [a, b] = extremos(rings), n = Math.ceil((b - a) / paso), h = (b - a) / n; let mapa = 0, esfera = 0;
    for (let i = 0; i < n; i++) { const f1 = a + i * h, f2 = f1 + h, w = ancho(rings, (f1 + f2) / 2); mapa += w * (yM(f2) - yM(f1)); esfera += w * (Math.sin(f2 * RAD) - Math.sin(f1 * RAD)); }
    return { f: mapa / esfera, km2: esfera * RAD * R * R };
  };
  /* una figura llevada de un centro a otro con el norte arriba: se deshace la longitud y la latitud de su centro y
     se ponen las del nuevo. Antes se parte cada lado en trozos de un cuarto de grado como mucho */
  const llevada = (rings, de, a) => {
    const [l1, f1] = de.map(v => v * RAD), [l2, f2] = a.map(v => v * RAD);
    const gira = ([lon, lat]) => {
      const cf = Math.cos(lat * RAD), X = cf * Math.cos(lon * RAD - l1), Y = cf * Math.sin(lon * RAD - l1), Z = Math.sin(lat * RAD);
      const u = X * Math.cos(f1) + Z * Math.sin(f1), w = -X * Math.sin(f1) + Z * Math.cos(f1), u2 = u * Math.cos(f2) - w * Math.sin(f2), w2 = u * Math.sin(f2) + w * Math.cos(f2);
      return [(Math.atan2(Y, u2) + l2) / RAD, Math.asin(w2) / RAD];
    };
    return rings.map(r => r.flatMap((p, i) => { const q = r[(i + 1) % r.length], k = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / .25)); return Array.from({ length: k }, (_, j) => gira([p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k])); }));
  };
  const g = anillos('groenlandia'), af = anillos('africa'), G = agranda(g), A = agranda(af), [gSur, gNorte] = extremos(g), [aSur, aNorte] = extremos(af);
  ok(Math.abs(G.km2 / x.SILUETAS.groenlandia.km2 - 1) < 1e-4 && Math.abs(A.km2 / x.SILUETAS.africa.km2 - 1) < 1e-4, 'groenlandia: contadas por franjas, las siluetas no miden lo que dice mapa-piezas.js: ' + [G.km2, A.km2].join(' '));
  const nota = D.NOTAS.find(e => e.id === 'groenlandia'), ec = (N.enlacesDe(nota).ecuador.match(/&c=(-?[\d.]+),(-?[\d.]+)$/) || []).slice(1).map(Number);
  ok(ec.length === 2 && Math.abs(ec[1]) < 5, 'groenlandia: el enlace «ecuador» ya no deja la pieza junto al ecuador');
  const gEc = llevada(g, x.SILUETAS.groenlandia.c, ec), E = agranda(gEc);
  ok(Math.abs(E.km2 / G.km2 - 1) < 2e-4, 'groenlandia: al llevarla al ecuador, la silueta cambia de superficie: ' + E.km2 / G.km2);
  /* lo que el texto afirma sin dar la cuenta */
  ok(Math.abs(Math.cos(60 * RAD) - .5) < 1e-12, 'groenlandia: el paralelo de 60° ya no mide la mitad que el ecuador');
  ok(Math.abs(((yM(80.001) - yM(79.999)) / (.002 * RAD)) ** 2 * Math.cos(80 * RAD) ** 2 - 1) < 1e-6, 'groenlandia: lo que estira Mercator un meridiano ya no es lo que estira un paralelo');
  ok(aSur < -30 && aNorte > 30 && gSur > 55, 'groenlandia: África ya no está a caballo del ecuador, o Groenlandia ya no queda lejos de él');
  ok(GRO * G.f > AFR * A.f && GRO * G.f < 1.15 * AFR * A.f, 'groenlandia: en Mercator, Groenlandia ya no ocupa algo más que África');
  ok(Math.abs(E.f - 1) < .02, 'groenlandia: llevada al ecuador, Groenlandia ya no queda casi en su tamaño: ' + E.f);
  ok(gEc.every(r => r.every(([lon, lat]) => dentro(af, lon, lat))), 'groenlandia: llevada al ecuador, Groenlandia ya no cabe entera dentro de África');
  ok(Math.abs(yM(Math.atan(Math.sinh(Math.PI)) / RAD) - Math.PI) < 1e-9, 'groenlandia: el mapa de Mercator ya no queda cuadrado donde se corta');
  ok(Math.abs(x.CASCARA.max - Math.PI * R / 2) < 1e-6 && x.CASCARA.inicial === 3000 && x.CASCARA.min === 10, 'groenlandia: los casquetes de la exposición ya no son los de 10 km, 3 000 km y medio mundo');
  const a = 3000 / R, b = 10 / R;
  return {
    veces: AFR / GRO, africa: AFR, groenlandia: GRO, africaKm: AFR, groenlandiaKm: GRO, fG: [G.f, 2e-3], fA: [A.f, 5e-5], uno: 1, mas: [GRO * G.f / (AFR * A.f) - 1, 5e-4], fEc: [E.f, 2e-3],
    latSur: [gSur, 1e-9], latNorte: [gNorte, 1e-9], l1: 60, l2: 80, a1: [4, 1e-9], a2: [1 + Math.tan(80 * RAD) ** 2, 1e-9], corte: [Math.atan(Math.sinh(Math.PI)) / RAD, 1e-9],
    radio: 3000, borde: [2 * Math.PI * R * Math.sin(a), 1e-6], plano: [6000 * Math.PI, 1e-6], falta: [6000 * Math.PI - 2 * Math.PI * R * Math.sin(a), 1e-6], estira: [a / Math.sin(a) - 1, 1e-9], hueco: [1 - Math.sin(a) / a, 1e-9],
    huecoMedio: [1 - 2 / Math.PI, 1e-9], gajos: 12, cerca: 10, cm: [2 * Math.PI * R * (b ** 3 / 6 - b ** 5 / 120 + b ** 7 / 5040) * 1e5, 1e-6], R,
  };
})();
/* cuatro: lo que tarda en irse el CO₂, sin las tablas de la exposición ni sus cuentas; todo va tecleado de las fuentes. Lo
   que hay en el aire, lo que baja cada año y lo que se queda, del Global Carbon Budget de 2026. Del exceso, lo que dicen
   Joos y otros (2013) en su resumen (60 ± 14 % a los 20 años, 41 ± 13 a los 100 y 25 ± 9 a los 1 000) y, para lo que hay
   que contar entre esas fechas, el ajuste de su tabla 5, que de los 15 a los 100 años no se aparta un punto de la media.
   De las moléculas que se soltaron, Jeltsch-Thömmes y Joos (2020), tabla 2, la columna del pulso de solo carbono 14. Del
   carbono 14 de las bombas, Graven y otros (2017), tabla S1, hemisferio norte. Y de lo que queda a los 100 000 años, las
   tablas de los tres estudios: la 2 de Jeltsch-Thömmes y Joos, la E2 de Kaufhold y otros (2025), que da fracciones de la
   concentración máxima y no de lo emitido, y la 1 de Archer (2005). */
const CARBONO = (() => {
  const x = N.expo('co2'), nota = D.NOTAS.find(e => e.id === 'cuatro'), caso = nota.caso(x);
  const suma = (a, tau) => t => a.reduce((s, v, i) => s + v * (i ? Math.exp(-t / tau[i - 1]) : 1), 0);
  const AIRE = 904, PLANTAS = 130, MAR = 80, baja = PLANTAS + MAR, QUEDA = { mar: 3.0, tierra: 2.5 }, neto = QUEDA.mar + QUEDA.tierra, PPM = 2.124;
  const RESUMEN = { 20: [60, 14], 100: [41, 13], 1000: [25, 9] }, exceso = suma([21.73, 22.40, 28.24, 27.63], [394.4, 36.54, 4.304]), sueltas = suma([.1, 1.7, 8.2, 27.4, 62.9], [7510, 209, 15, 4]);
  const C14 = { 1950: -24.8, 1964: 835.7, 1974: 400.8, 1984: 209.3, 2015: 13.8 }, sobra = a => (C14[a] - C14[1950]) / (C14[1964] - C14[1950]);
  const LARGOS = [suma([.8, 4.4, 11.2, 22.4, 31.0, 29.7], [68521, 5312, 362, 47, 6])(1e5), ...[[500, 516, [0, .14, .02, .04], [290, 18213, 151392]], [1000, 752, [0, .22, .02, .07], [322, 5440, 107949]]].map(([gtc, pico, a, tau]) => 100 * suma(a, tau)(1e5) * pico * PPM / gtc), 6.7, 6.5], SUELTAN = [300, 500, 1000];
  /* en qué año pasa por la mitad una curva que baja, paso a paso */
  const mitad = f => { let t = 1; while (f(t) > 50) t += .01; return t; };
  for (let t = 15; t <= 100; t++) ok(Math.abs(exceso(t) - caso.exceso(t).v) < 1, 'cuatro: a los ' + t + ' años, el exceso de la exposición se aparta del ajuste del artículo: ' + [caso.exceso(t).v, exceso(t)].join(' '));
  for (const t of Object.keys(RESUMEN)) ok(Math.round(caso.exceso(+t).v) === RESUMEN[t][0] && Math.round(caso.exceso(+t).d) === RESUMEN[t][1], 'cuatro: a los ' + t + ' años, el exceso no es el del resumen del artículo');
  for (let t = 0; t <= 100; t++) ok(Math.abs(caso.tuyos(t) - Math.min(100, sueltas(t))) < 1e-9, 'cuatro: la curva de las moléculas que se soltaron no es la de su tabla');
  /* lo que el texto afirma sin dar la cuenta */
  ok(caso.bomba.every(([t, p]) => t < 5 || (t < 35 ? p > sueltas(t) + 2 : t < 45 || p < sueltas(t) - 1)), 'cuatro: el carbono 14 medido ya no va primero por encima de la curva de las moléculas que se soltaron y al final por debajo');
  ok(Math.abs(sobra(1974) - .5) < .01, 'cuatro: a los 10 años ya no quedaba la mitad del carbono 14 que sobraba: ' + sobra(1974));
  ok(Math.round(mitad(t => caso.exceso(t).v - caso.exceso(t).d)) === 15 && Math.round(mitad(t => caso.exceso(t).v + caso.exceso(t).d)) === 143, 'cuatro: con el margen, la mitad del exceso ya no se va entre los 15 y los 143 años');
  ok(Math.min(...SUELTAN) === 300 && Math.max(...SUELTAN) === 1000 && x.ESTUDIOS.every(e => SUELTAN.includes(e.gtc)) && new Set(x.ESTUDIOS.map(e => e.de)).size === 3, 'cuatro: los estudios largos ya no son tres o ya no sueltan entre 300 000 millones y 1 billón de toneladas');
  return {
    vida: [AIRE / baja, 1e-9], vida0: 4, aire: AIRE * 1e9, plantas: PLANTAS * 1e9, mar: MAR * 1e9, baja: 210e9, neto: 5.5e9, netoMar: 3e9, netoTierra: 2.5e9, netoPct: [neto / baja, 1e-9],
    ano: 1964, ano20: 1984, veces: [(1000 + C14[1964]) / (1000 + C14[1950]), 1e-9], b20: [sobra(1984), 1e-9], pulso: 1e11, modelos: 15, n: Math.round(100 / PPM),
    mas20: Math.round(47 * exceso(20) / 100), tuyos20: Math.round(47 * sueltas(20) / 100), mitad: [mitad(exceso), .5],
    a100: [RESUMEN[100][0] / 100, .005], d100: [RESUMEN[100][1], .5], a1000: [RESUMEN[1000][0] / 100, .005], d1000: [RESUMEN[1000][1], .5],
    fin0: [Math.min(...LARGOS) / 100, 1e-9], fin1: [Math.max(...LARGOS) / 100, 1e-9],
  };
})();
/* siete: lo que queda del cuerpo, sin los datos de la exposición ni sus cuentas. Cuántas células hay y cuánto pesan van tecleadas de
   la hoja de cálculo de Sender y otros (2016), en billones y en kilos, y lo que dura cada parte, de su estudio, siempre en tres:
   lo más corto, lo central y lo más largo. Si las células viven un plazo, lo que queda se suma por tandas, una por cada duración
   posible. De la edad media del músculo y de la pared del intestino, que es lo que se midió, sale lo que se cambia al año
   siguiendo esa edad de un paso al siguiente en un tejido que crece hasta los 20 años */
const RENUEVA = (() => {
  const x = N.expo('cuerpo'), caso = D.NOTAS.find(e => e.id === 'siete').caso(x), ANO = 365.25, tres = f => [-1, 0, 1].map(f);
  const plazo = (t, L, cv) => { let q = 0, w = 0; for (let z = -5; z <= 5; z += .01) { const vida = L * (1 + cv * z), p = Math.exp(-z * z / 2); q += p * Math.max(0, vida - t); w += p * vida; } return q / w; };
  const media = (r, T) => { let m = 0; const h = 1 / 1000; for (let t = h; t < T; t += h) m += h * (1 - m * (r + (t < 20 ? 1 / t : 0))); return m; };
  const recambio = (m, T) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const r = (a + b) / 2; if (media(r, T) > m) a = r; else b = r; } return a; };
  const azar = r => t => r.map(y => Math.exp(-y * t / ANO)), MUSCULO = tres(s => recambio(15.1 + 2 * s, 37.5)), PARED = tres(s => recambio(15.9 + 2 * s, 34.8));
  /* cuántas, cuánto pesan y, de cada una, qué parte ya estaba hace t días; null, si nadie lo ha medido */
  const P = {
    rojos: [24.877, 2.4877, t => tres(s => plazo(t, 106 + 21 * s, .15))], plaquetas: [1.45, .0609, t => tres(s => plazo(t, (224 + 23 * s) / 24, 0))], medula: [.753, 1.6566, t => tres(() => plazo(t, 6.6, 0))],
    vasos: [.76455, .2045, azar([1 / 6, 1 / 6, 0])], linfocitos: [.46, .1014, t => tres(s => 5 / 8 * Math.exp(-t / [311, 484, 1245][s + 1]) + 3 / 8 * Math.exp(-(.019 - .01 * s) * t))],
    higado: [.241, 1.299, azar([.77, 1 / 3, .11])], epidermis: [.137, .2939, t => tres(() => plazo(t, 39, 0))], neuronas: [.086, .5, () => [1, 1, 1]],
    glia: [.085, .5, t => { const g = Math.exp(-.025 * t / ANO), b = Math.exp(-.0032 * t / ANO); return [g, (g + b) / 2, b]; }], grasa: [.05, 13.1316, azar([.1495, .0835, .0175])],
    intestino: [.0167, .64, t => tres(s => plazo(t, 3.48 + 1.55 * s, 0)), t => azar(PARED)(t).map((q, i) => .58 * q + .42 * plazo(t, 3.48 + 1.55 * (i - 1), 0))],
    corazon: [.006, .17, azar([.005, .005, .005])], musculo: [.00025, 19.7579, azar(MUSCULO)],
    pulmon: [.2745, .3022, null], dermis: [.02665, .0674, null], rinon: [.0103, .14, null], otras: [.43005, 4.6869, null],
  };
  const todo = i => Object.values(P).reduce((s, p) => s + p[i], 0), CELULAS = todo(0), PESO = todo(1), sin = i => Object.values(P).reduce((s, p) => s + (p[2] ? 0 : p[i]), 0) / todo(i);
  const queda = (i, t) => Object.values(P).filter(p => p[2]).reduce((s, p) => (p[i ? p.length - 1 : 2])(t).map((q, k) => s[k] + p[i] * q / todo(i)), [0, 0, 0]);
  ok(Math.abs(CELULAS - 29.668) < 1e-9 && Math.abs(PESO - 46) < 1e-9, 'siete: las partes ya no suman las células y los kilos del censo');
  for (const t of [1, 30, 80, 120, ...[1, 2, 5, 7, 10, 15, 20].map(a => a * ANO)]) for (const [i, modo] of [[0, 'contar'], [1, 'pesar']]) {
    const a = queda(i, t), b = caso.queda(modo, t); ok(a.every((q, k) => Math.abs(100 * q - b[k]) < .1), 'siete: lo que queda a los ' + t + ' días, al ' + modo + ', no es lo de la exposición: ' + a.map(q => 100 * q) + ' y ' + b);
  }
  /* lo que el texto y la figura de las mitades afirman sin dar la cifra */
  const mitad = id => caso.mitad(id)[1] / ANO, hoy = 24.877 / 106 + .753 / 6.6 + .137 / 39 + .0167 / 3.48 + .46 * (5 / 8 / 484 + 3 / 8 * .019), sangre = 24.877 / 106 + .753 / 6.6;
  ok(Object.values(P).filter(p => p[0] > 1.45).length === 1 && 224 / 24 < 10, 'siete: las plaquetas ya no son las segundas en número, o llegan a los diez días');
  ok(['intestino', 'plaquetas', 'epidermis', 'rojos', 'higado'].every(id => mitad(id) < 7) && ['grasa', 'musculo'].every(id => mitad(id) > 7 && mitad(id) < 50) && mitad('corazon') > 100 && mitad('neuronas') === Infinity, 'siete: la raya de los siete años ya no separa las partes que dice la figura');
  /* en toda una vida, el corazón cambia casi un 40 %, dice el texto, y más de la mitad son las de nacer: en 90 años, sin contar que de niño va más deprisa */
  ok(1 - Math.exp(-.005 * 90) < .4 && 1 - Math.exp(-.005 * 90) > .33, 'siete: el corazón ya no cambia en toda una vida lo que dice el texto');
  ok(Math.abs(mitad('higado') - 3 * Math.LN2) < 1e-6 && Math.abs(mitad('musculo') - Math.LN2 / MUSCULO[1]) < .03 && Math.abs(mitad('intestino') * ANO - 1.74) < 1e-6, 'siete: las mitades de la figura no son las que salen de los estudios');
  ok(80 * hoy > .9 * CELULAS && 80 * hoy < CELULAS && sangre > .5 * hoy, 'siete: en 80 días ya no se fabrican casi tantas células como hay, o la mayoría ya no son de la sangre');
  const [n7a, n7, n7b] = queda(0, 7 * ANO), [p7a, p7, p7b] = queda(1, 7 * ANO), t = 1e-3;
  return {
    kg: 70, celulas: 30e12, rojos: [2487.7 / 29.668, 1e-9], carneN: [.05025 / 29.668, 1e-9], carneKg: [32.8895 / 46, 1e-9], n7: [n7, t], n7a: [n7a, t], n7b: [n7b, t], p7: [p7, t], p7a: [p7a, t], p7b: [p7b, t],
    n120: [queda(0, 120)[1], t], n80: [queda(0, 80)[1], t], p80: [queda(1, 80)[1], t], sin: [sin(1), 1e-9], vida: 106, piel: 39, forro: 3.48, grasa: .0835, musculo: 15.1, corazon: .005, agua: [Math.log(.5) / -.099, 1e-9],
  };
})();
/* imperio: los principios y finales de «Mientras tanto», contados otra vez con las lecturas que se teclearon aparte
   (mientras-lecturas.js) y sin las cuentas de la exposición: ni su lector de fechas ni su manera de decidir si dos fuentes
   coinciden. Cada año se cuenta desde el nacimiento de la era, sin año cero. Los años que el texto cita uno a uno van tecleados.
   Se cuentan los de los lugares que la exposición enseña al entrar (DEFECTO), que es lo que dice la nota: con los de la reserva
   saldrían otras cifras y, desde 1500, un caso más (el final de Joseon, entre 1897 y 1910) */
const IMPERIOS = (() => {
  const x = N.expo('mientras'), dicen = new Map(), seguido = a => a < 0 ? a + 1 : a, casa = c => /^met |^m(isl|sur|chi|rom|biz|mes|jap|far|tut|seg)$/.test(c) ? 'met' : x.FUENTES[c][0];
  for (const [c, l] of Object.entries(require('../mientras/mientras-lecturas.js'))) for (const [id, f] of l.split(',').map(t => t.trim().split(' '))) if (!f.includes('..')) {
    const [a, b = a] = f.replace(/~/g, '').split('/').map(Number); dicen.set(id, [...dicen.get(id) || [], { c: casa(c), a: seguido(a), b: seguido(b) }]); }
  const ids = new Set(); for (const [k, l] of Object.entries(x.ESTADOS)) if (x.DEFECTO.includes(k)) for (const [, i, z] of l) for (const id of [i, z]) if (id) ids.add(id);
  const no = [...ids].filter(id => { const l = dicen.get(id); return new Set(l.map(q => q.c)).size > 1 && l.some(q => q.a !== l[0].a || q.b !== l[0].b); }).map(id => { const l = dicen.get(id), a = Math.min(...l.map(q => q.a)), b = Math.max(...l.map(q => q.b)); return { id, a, b, d: b - a }; });
  /* la distancia que supera la mitad: la mayor a la que llega al menos una de cada dos */
  const mitad = l => Math.max(...l.map(q => q.d).filter(d => l.filter(q => q.d >= d).length >= l.length / 2)), antes = no.filter(q => q.b < 1000), desde = no.filter(q => q.a >= 1500), quedan = desde.filter(q => q.d >= 10);
  const ano = (id, ...v) => ok(v.every(a => dicen.get(id).some(q => q.a === a)), 'imperio: ninguna fuente da ya ' + v.join(' o ') + ' para ' + id);
  ano('edo', 1600, 1603, 1615); ano('yuan', 1271, 1279); ano('safavidas-caen', 1722, 1736); ano('vijayanagar-cae', 1565, 1646); ano('mali-acaba', 1645); ano('incas-se-expanden', 1401, 1438); ano('cae-roma', 476); ano('constantinopla-cae', 1453);
  ok(quedan.map(q => q.id).sort().join(' ') === 'edo mali-acaba safavidas-caen vijayanagar-cae', 'imperio: desde 1500 ya no son los Tokugawa, los safávidas, Vijayanagar y Malí los que se separan diez años o más: ' + quedan.map(q => q.id));
  ok(antes.filter(q => q.d > 10).length > antes.length / 2 && desde.filter(q => q.d === 1).length > desde.length / 2, 'imperio: la figura ya no enseña lo que dice su texto alternativo');
  ok([...ids].filter(id => new Set(dicen.get(id).map(q => q.c)).size < 2).length < ids.size / 50, 'imperio: ya no están casi todos leídos en dos fuentes');
  /* quién mandaba en 1603, de una punta a otra del año; y lo lejos que está el alto Loa (Turi) de Cuzco */
  const reina = (l, id) => { const r = x.REINADOS[l].find(q => q[0] === id); if (!r) return false; const [i, z] = r[1].split(' ')[0].replace(/^[^:]*:/, '').split('..').map(t => +t.replace('~', '')); return i < 1603 && z > 1603; };
  ok([['esp', 'felipe3'], ['ira', 'abas1'], ['ind', 'akbar'], ['chi', 'wanli']].every(([l, id]) => reina(l, id)), 'imperio: en 1603 ya no reinan los cuatro que dice la nota');
  const g = Math.PI / 180, [A, B] = [[-13.52, -71.97], [-22.24, -68.3]], km = 12742 * Math.asin(Math.sqrt(Math.sin((B[0] - A[0]) * g / 2) ** 2 + Math.cos(A[0] * g) * Math.cos(B[0] * g) * Math.sin((B[1] - A[1]) * g / 2) ** 2));
  ok(Math.abs(km - 1000) < 100, 'imperio: de Cuzco al alto Loa no hay unos mil kilómetros: ' + km);
  return { batalla: 1600, titulo: 1603, rival: 1615, corte: 1603, extremos: ids.size, difieren: no.length, antes: 1000, desde: 1500, mitadAntes: mitad(antes), mitadDesde: mitad(desde), lejos: 10, quedan: quedan.length,
    capital: 1722, sahs: 1736, saqueo: 1565, dinastia: 1646, mali: 1645, nombre: 1271, vence: 1279, dos: 8, inca: 1438, chileA: 1401, chileB: 1437, roma: 476, bizancio: 1453, entre: 977 };
})();
/* honradas: dos encuestas con la misma pregunta, sin las cuentas de la exposición. Las probabilidades se suman caso a caso, con
   la binomial hecha con logaritmos. Las encuestas de la figura se vuelven a sacar, persona a persona, con el mismo azar escrito
   con enteros largos. Lo que dio el CIS va tecleado de sus resultados, y las encuestas de Estados Unidos se leen de la tabla con
   el decodificador de Node */
const HONRADAS = (() => {
  const x = N.expo('encuesta'), caso = D.NOTAS.find(e => e.id === 'honradas').caso(x), P = .72, GENTE = 50e6, SEMILLA = 814, SALTO = 131072n, lf = [0];
  for (let i = 1; i <= 7000; i++) lf[i] = lf[i - 1] + Math.log(i);
  const bin = (n, p) => Array.from({ length: n + 1 }, (_, k) => Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)));
  const lejos = (n, m, p, d) => { const a = bin(n, p), b = bin(m, p); let s = 0; a.forEach((q, i) => { if (q > 1e-14) for (let j = 0; j <= m; j++) if (100 * Math.abs(i / n - j / m) >= d - 1e-9) s += q * b[j]; }); return s; };
  const margen = (p, n) => 196 * Math.sqrt(p * (1 - p) / n), M = 2n ** 32n, PASO = 1831565813n;
  const dado = salto => { let a = (BigInt(SEMILLA) + salto * PASO) % M; return () => { a = (a + PASO) % M; let t = (a ^ a >> 15n) * (a | 1n) % M; t ^= (t + (t ^ t >> 7n) * (t | 61n) % M) % M; return Number(t ^ t >> 14n) / 2 ** 32; }; };
  const una = i => { const r = dado(BigInt(i) * SALTO); let si = 0; for (let k = 0; k < 1000; k++) if (r() < (GENTE * P - si) / (GENTE - k)) si++; return si; };
  const dan = Array.from({ length: 15 }, (_, i) => [una(2 * i), una(2 * i + 1)]), dif = dan.map(([a, b]) => Math.abs(a - b)).sort((a, b) => a - b);
  ok(caso.p === P && dan.every((q, i) => q.every((v, k) => Math.abs(v / 10 - caso.parejas[i][k]) < 1e-9)), 'honradas: las encuestas de la figura no son las que salen con la semilla de la exposición: ' + dan.join(' '));
  /* lo que dio el CIS: entrevistas y porcentaje de cebolla. d: la diferencia más pequeña que puede haber detrás de unas cifras redondeadas a la décima */
  const CIS = { 2023: [4538, 70.4], 2024: [4024, 71.8], 2025: [2896, 74.9], 2026: [6029, 71.2] };
  const por = (a, b, parte = 1) => { const [[n, p], [m, q]] = [CIS[a], CIS[b]].map(([n, p]) => [Math.round(n * parte), p]); return lejos(n, m, (n * p + m * q) / (n + m) / 100, Math.abs(p - q) - .05); };
  const b = Buffer.from(x.TABLAS.urnas, 'base64'); let i = 0, gente = 0, total = 0, dentro = 0;
  while (i < b.length) { let d = 0, k = 0; do d |= (b[i] & 127) << 7 * k++; while (b[i++] > 127); gente += d; total++; if (Math.abs(b.readInt16BE(i)) / 100 <= margen(.5, gente)) dentro++; i += 2; }
  /* lo que el texto y las figuras afirman sin dar la cuenta */
  ok(margen(.5, 1000).toFixed(1) === '3.1' && (margen(.5, 1000) * 2 ** .5).toFixed(1) === '4.4', 'honradas: con la opinión a medias, los márgenes ya no son 3,1 y 4,4');
  ok((margen(P, 500) * 2 ** .5).toFixed(1) === '5.6' && (margen(P, 1e4) * 2 ** .5).toFixed(1) === '1.2', 'honradas: la curva de la figura ya no va de 5,6 a 1,2 puntos');
  ok(Math.abs(lejos(1000, 1000, P, margen(P, 1000) * 2 ** .5) - .05) < .005, 'honradas: la distancia que abarca a 95 de cada 100 parejas ya no es el margen por la raíz de dos');
  ok(dif[0] === 0 && dif[1] > 0, 'honradas: la primera pareja de la figura ya no es la única que coincide');
  for (const [a, b, fuera] of [[2023, 2024, false], [2024, 2025, true], [2025, 2026, true]]) { const [n, m] = [CIS[a][0], CIS[b][0]], q = caso.cis(String(a), String(b)); ok(Math.abs(q.n - 2 * n * m / (n + m)) < 1e-6 && Math.abs(q.d - (CIS[b][1] - CIS[a][1])) < 1e-9 && (Math.abs(q.d) > caso.entre(q.n)) === fuera, 'honradas: de ' + a + ' a ' + b + ', el punto de la figura no está donde dice el texto'); }
  ok(Math.round(249 * .55) === 137, 'honradas: el 55 por ciento de 249 ya no son 137');
  const t = 1e-6;
  return {
    p: [72, 1e-9], n: 1000, iguales: [100 * bin(1000, P).reduce((s, q) => s + q * q, 0), t], tercio: [1 / lejos(1000, 1000, P, 2), t], lejos: 2, margen: [margen(P, 1000), t], entre: [margen(P, 500), t], doble: [margen(P, 250), t], raiz: [2 ** .5, t],
    grande: 4000, entreGrande: [margen(P, 2000), t], juntas: 2000, margenJuntas: [margen(P, 2000), t], parejas: 15, encuestas: 30, separadas: dif.filter(d => d >= 20).length, mayor: [dif[14] / 10, 1e-9],
    sube: [1.4, 1e-9], unaSube: [1 / por(2023, 2024), 1e-4], baja: [3.7, 1e-9], unaBaja: Math.round(1 / por(2025, 2026) / 100) * 100, unaPesa: Math.round(1 / por(2025, 2026, 2 / 3) / 10) * 10, total, dentro: [100 * dentro / total, 1e-9],
  };
})();
/* mediterraneo: la marea de cada puerto, con las fórmulas de Pugh (1987) para dónde van la Luna y el Sol y para el nodo, que no son
   las de la exposición, y mirada de cinco en cinco minutos. Lo que entra por el Estrecho, con el periodo de la Luna. El mar cerrado,
   celda a celda, con el tirón de una Luna que da la vuelta sobre el ecuador a su distancia media. Y qué parte casi no se mueve, con
   el atlas leído otra vez y un Mediterráneo que se busca él solo, de celda en celda, desde las Baleares */
const MEDITERRANEO = (() => {
  const x = N.expo('mareas'), caso = D.NOTAS.find(e => e.id === 'mediterraneo').caso(x), RAD = Math.PI / 180, MIN = 60000, HORA = 60 * MIN, DIA = 24 * HORA, sen = g => Math.sin(g * RAD), cos = g => Math.cos(g * RAD);
  /* cada onda: cuántas vueltas da con la hora y con las longitudes medias de la Luna, del Sol y del perigeo; de qué ángulo sale, y su nodo */
  const ONDA = { M2: [2, -2, 2, 0, 0, 'm'], S2: [2, 0, 0, 0, 0], N2: [2, -3, 2, 1, 0, 'm'], K2: [2, 0, 2, 0, 0, 'k'], K1: [1, 0, 1, 0, 90, 'a'], O1: [1, -2, 1, 0, -90, 'o'], P1: [1, 0, -1, 0, -90], Q1: [1, -3, 1, 1, -90, 'o'],
    '2N2': [2, -4, 2, 2, 0, 'm'], MU2: [2, -4, 4, 0, 0, 'm'], NU2: [2, -3, 4, -1, 0, 'm'], L2: [2, -1, 2, -1, 180, 'm'], LAMBDA2: [2, -1, 0, 1, 180, 'm'], T2: [2, 0, -1, 0, 283], EP2: [2, -5, 4, 1, 0, 'm'], RHO1: [1, -3, 3, -1, -90, 'o'],
    J1: [1, 1, 1, -1, 90, 'j'], OO1: [1, 2, 1, 0, 90, 'q'], M3: [3, -3, 3, 0, 180, 'n'] }, JUNTAS = { M4: ['M2', 'M2'], MN4: ['M2', 'N2'], MS4: ['M2', 'S2'], M6: ['M2', 'M2', 'M2'], '2MS6': ['M2', 'M2', 'S2'] };
  const NODO = { m: [1, -.037, -2.1], o: [1.009, .187, 10.8], a: [1.006, .115, -8.9], k: [1.024, .286, -17.7], j: [1.013, .168, -12.9], q: [1.103, .65, -36.7], n: [1, -.056, -3.2] };
  const cielo = t => { const y = new Date(t).getUTCFullYear(), a = y - 1900, d = (t - Date.UTC(y, 0, 1)) / DIA + Math.floor((y - 1901) / 4); return [277.02 + 129.3848 * a + 13.1764 * d, 280.19 - .2387 * a + .9857 * d, 334.39 + 40.6625 * a + .1114 * d, 259.16 - 19.3282 * a - .053 * d]; };
  const una = (k, t, [s, h, p, nodo]) => { const [T, S, H, P, g, q] = ONDA[k], [f, fc, us] = NODO[q] || [1, 0, 0]; return [15 * T * (t / HORA % 24) + S * s + H * h + P * p + g + us * sen(nodo), f + fc * cos(nodo)]; };
  const curva = id => { const L = (x.MEDIDOS[id] || x.ATLAS[id]).o.split(' ').map(w => w.split(',')); return t => { const c = cielo(t); let z = 0; for (const [k, a, g] of L) { const p = (JUNTAS[k] || [k]).map(j => una(j, t, c)); z += a / 1000 * p.reduce((m, e) => m * e[1], 1) * cos(p.reduce((m, e) => m + e[0], 0) - g / 10); } return z; }; };
  /* la mayor subida o bajada entre dos vueltas seguidas de la curva que tocan un rato. Una vuelta lo es si la curva se separa de ella 2 cm */
  const vueltas = (id, a, b) => { const f = curva(id), L = []; let que = 0, m = [a - DIA, f(a - DIA)], z0 = m[1]; for (let t = m[0]; t <= b + DIA; t += 5 * MIN) { const z = f(t); if (!que) { if (Math.abs(z - z0) > .02) { que = Math.sign(z - z0); m = [t, z]; } } else if (que * (z - m[1]) > 0) m = [t, z]; else if (que * (m[1] - z) > .02) { L.push([...m, que]); que = -que; m = [t, z]; } } return L; };
  const mueve = (id, a, b) => vueltas(id, a, b).reduce((m, v, i, L) => i && v[0] > a && L[i - 1][0] < b ? Math.max(m, Math.abs(v[1] - L[i - 1][1])) : m, 0), dia = [Date.UTC(2026, 11, 23, 23), Date.UTC(2026, 11, 24, 23)], hoy = id => mueve(id, ...dia);
  /* el atlas: sus celdas de mar desde las Baleares, sin salir por el Estrecho ni por los Dardanelos */
  const { ok: mar, F } = x.MAPA.abre(x.MAR), NX = 360, la = m => 89.5 - Math.floor(m / NX), lo = m => m % NX - 179.5, km2 = m => cos(la(m)), pasa = m => mar[m] && lo(m) > -5.4 && !(la(m) > 40 && lo(m) > 26.5), V = new Set([51 * NX + 185]);
  for (const m of V) for (const d of [1, -1, NX, -NX]) if (pasa(m + d)) V.add(m + d);
  const C = [...V], todo = C.reduce((s, m) => s + km2(m), 0), arriba = m => 2 * Math.hypot(F[0][m], F[1][m]) * x.MAR.paso / 10, quieto = C.filter(m => arriba(m) < 20).reduce((s, m) => s + km2(m), 0) / todo;
  /* el mar cerrado: lo que cede el suelo (0,693), y lo que la onda mayor pierde por lo que se inclina y se alarga la órbita de la Luna */
  const alto = .693 * .9081 * (1 - 2.5 * .0549 ** 2) * 4902.8 / 398600.4 * 6371e3 * (6371 / 384400) ** 3, sube = new Map(C.map(m => [m, [9, -9]]));
  for (let g = 0; g < 180; g += 3) { const h = C.map(m => alto * (3 * (cos(la(m)) * cos(lo(m) - g)) ** 2 - 1) / 2), media = C.reduce((s, m, i) => s + km2(m) * h[i], 0) / todo; C.forEach((m, i) => { const q = sube.get(m); q[0] = Math.min(q[0], h[i] - media); q[1] = Math.max(q[1], h[i] - media); }); }
  const inclina = f => Math.max(...C.filter(f).map(m => 100 * (sube.get(m)[1] - sube.get(m)[0]))), puntas = (inclina(m => lo(m) < 5) + inclina(m => lo(m) > 30)) / 2, medio = Math.min(...C.map(m => sube.get(m)[1] - sube.get(m)[0])) * 100;
  /* lo que el texto y las figuras afirman sin dar la cifra */
  const A = x.MAREA.astros(Date.UTC(2026, 11, 24, 1, 28)), junto = A.luna.reduce((s, v, i) => s + v * A.sol[i], 0);
  ok(junto < cos(174), 'mediterraneo: el 24 de diciembre de 2026 ya no hay luna llena');
  ok(3700 / (2 * Math.PI * 6371) < .1, 'mediterraneo: de Gibraltar al Líbano ya no hay menos de la décima parte de la vuelta al mundo');
  ok(C.length === caso.medi.length && caso.medi.every(c => V.has(Math.round((89.5 - c.la) * NX + c.lo + 179.5))), 'mediterraneo: el de la nota no es el que se encuentra yendo de celda en celda: ' + C.length + ' y ' + caso.medi.length);
  ok(medio < 2, 'mediterraneo: en medio, el mar cerrado ya no se queda casi quieto: ' + medio);
  ok(hoy('tarifa') < hoy('cadiz') / 2 && hoy('malaga') < hoy('tarifa') * .55, 'mediterraneo: la marea ya no se queda en la puerta como dice la figura');
  { const P = ['cadiz', 'tarifa', 'malaga'].map(id => vueltas(id, dia[0], dia[1] + DIA).filter(v => v[2] > 0 && v[0] > dia[0] && v[0] < dia[1] + DIA).map(v => v[0])), pasos = x.MAREA.pasos(-5.6, dia[0] - DIA / 2, dia[1] + DIA).map(p => p[0]);
    ok(P.every(l => l.length === 4) && P[0].every((t, i) => P.every(l => Math.abs(l[i] - t) < HORA)), 'mediterraneo: de Cádiz a Málaga, las pleamares ya no llegan casi a la vez');
    ok(P.every(l => l.every(t => pasos.some(p => t - p > 0 && t - p < 2.5 * HORA))), 'mediterraneo: en la figura, la pleamar ya no llega poco después de pasar la Luna'); }
  const fuera = [...Array(360 * 180).keys()].filter(m => mar[m] && lo(m) > -18 && lo(m) < -6 && la(m) > 31 && la(m) < 46), donde = (a, b, c, d) => C.filter(m => la(m) > a && la(m) < b && lo(m) > c && lo(m) < d).map(arriba);
  ok(fuera.every(m => arriba(m) > 80), 'mediterraneo: en el Atlántico de la figura, la onda de la Luna ya no pasa de 80 cm');
  ok(Math.max(...donde(44, 46, 12, 14)) > 40 && Math.max(...donde(33, 35, 10, 11)) > 80 && Math.max(...donde(38, 42, 9, 15.4)) < 40 && Math.max(...donde(31, 37, 33, 37)) < 40 && Math.max(...donde(31, 37, 33, 37)) > 20, 'mediterraneo: el mapa ya no se aclara donde dice su descripción');
  ok(Math.max(...C.filter(m => arriba(m) > 40).map(m => Math.min(Math.hypot(la(m) - 45, lo(m) - 13), Math.hypot(la(m) - 34, lo(m) - 10.5), Math.hypot(la(m) - 36, lo(m) + 5)))) < 1.7, 'mediterraneo: la onda de la Luna pasa de 40 cm fuera de Venecia, de Gabes y de la salida del Estrecho');
  const entra = [2.96, 3.6].map(q => q * 1e6 * 12.4206012 * 3600 / Math.PI / 1e9), t = .02;
  return { cadiz: [hoy('cadiz'), t], tarifa: [hoy('tarifa'), t], malaga: [100 * hoy('malaga'), .45], alicante: [100 * hoy('alicante'), .3], venecia: [hoy('venecia'), t], ano: [100 * mueve('alicante', Date.UTC(2027, 0, 1), Date.UTC(2028, 0, 1)), .3],
    entra: [entra[0], 1e-5], entraMas: [entra[1], 1e-5], sube: [(entra[0] + entra[1]) / 2 / 2.5e6 * 1e5, 1e-5], metro: 2500, largo: 3700, punta: [15, puntas > 13 && puntas < 17 ? 1e-9 : -1], parte: [10 * quieto, .1], poco: 20 };
})();
/* calefaccion: las cifras de la nota, calculadas con un programa de referencia independiente y tecleadas aquí: CoolProp
   8.2.0, sus funciones de aire húmedo (HAPropsSI) a 101 325 Pa. tope: gramos de vapor por metro cúbico de aire saturado.
   El programa no baja del punto triple, 0,01 °C, y la exposición empieza en 0 °C: de ahí la holgura mayor de lo que sale
   de esa temperatura (una centésima de grado es un 0,07 %). calor: ese aire saturado a 0,01 °C, llevado a 20 °C con la
   misma agua y a la misma presión; su humedad relativa, lo que se dilata y los gramos que le quedan a cada metro cúbico.
   fin: la temperatura a la que el tope son 20 g. frio: el aire a 20 °C y al 50 %, sus gramos, su punto de rocío y lo
   que deja de cada metro cúbico al enfriarlo a 5 °C. La exposición se queda alrededor de un 0,1 % por debajo del
   programa, que es lo que dice la nota en su tabla; las holguras son ese 0,1 % y lo del punto triple. Lo que se teclea
   en el texto sin calcular (las temperaturas de las cinco marcas) se mira después */
const REF_HUMEDAD = { tope: { 0: 4.8751, 10: 9.4415, 20: 17.3696, 30: 30.5007, 40: 51.3677 }, calor: { hr: 26.149, V: 1.07343, g: 4.5416 }, fin: 22.4318, frio: { g: 8.6844, td: 9.2744, rocio: 2.2254 } };
const HUMEDAD = (() => {
  const REF = REF_HUMEDAD;
  const de = (v, rel) => [v, Math.abs(v) * rel], T = REF.tope, falta = T[20] / 2 - REF.calor.g, veces = [T[10] / T[0], T[20] / T[10], T[30] / T[20], T[40] / T[30]];
  return {
    tFuera: 0, tDentro: 20, hFuera: 1, g: de(T[0], .0025), gDentro: de(REF.calor.g, .0025), crece: [REF.calor.V - 1, .0005], hr: [REF.calor.hr / 100, .0005],
    tope0: de(T[0], .0025), tope10: de(T[10], .0012), tope20: de(T[20], .0012), tope30: de(T[30], .0012), tope40: de(T[40], .0012),
    vecesMin: [Math.min(...veces), .001], vecesMax: [Math.max(...veces), .003],
    /* lo que añade el aire: el programa da un 0,413 % a 20 °C y crece con la temperatura; la nota dice «menos de un 0,5 %» */
    aire: v => v > .00413 && v < .005,
    /* la caja: lo del aire y lo del plato, que la nota da con un decimal, son los 20 g de la caja */
    grano: .1, agua: 20, t0: 10, aire10: de(T[10], .0012), plato10: (v, c) => Math.abs(v - (20 - T[10])) <= .012 && Math.round(c.aire10[0] * 10) + Math.round(v * 10) === c.agua[0] * 10,
    fin: [REF.fin, .02], hr30: [20 / T[30], .001], hr40: [20 / T[40], .001],
    tInt: 20, hInt: .5, tCristal: 5, gInt: de(REF.frio.g, .0012), td: [REF.frio.td, .006], rocio: [REF.frio.rocio, .005],
    /* Lo que separa el aire recién calentado del de dentro. La nota dice «algo más de 4 g» por metro cúbico, sin decimales, y
       eso tiene que valer para la cuenta exacta, para la resta de las dos cifras que da de ese aire con un decimal (8,7 menos
       4,5) y para el reparto de los gramos del salón: así ninguna cuenta que haga el lector con las cifras de la nota le
       lleva la contraria. Con un decimal decía 4,1, que no era ni esa resta (4,2) ni dejaba el salón en 207 g (205) */
    falta: (v, c) => { const dicha = Math.round(v), resta = (Math.round(c.gInt[0] * 10) - Math.round(c.gDentro[0] * 10)) / 10, reparto = Math.round(c.vaso[0]) / c.salon[0];
      return Math.abs(v - falta) <= .012 && c.falta[2] === 0 && [v, resta, reparto].every(x => x > dicha && x < dicha + .5); },
    salon: 50, vaso: [50 * falta, .6],
  };
})();
/* dinosaurios: las cifras de la nota, calculadas aparte y tecleadas aquí. Con Python: scipy da el primer cero de la función
   de Bessel J1, que entre π es la constante del criterio de Rayleigh (kr); astropy 8.0.3, el año luz y el pársec y, con su
   universo plano de H0 = 67,4 y Ωm = 0,315 (FlatLambdaCDM, con Tcmb0 = 2,7255 y Neff = 3,046), por dónde va hoy la luz
   que salió hace 66,052 millones de años (kpgD: el corrimiento al rojo de ese tiempo de viaje, con z_at_value, y su
   distancia comóvil). Lo demás son las mismas fórmulas escritas allí otra vez: la distancia a Fornax, 20,0 megapársecs, y
   sus dos márgenes en cuadratura; el espejo, kr × 550 nm × distancia / detalle, y lo que separa uno dado; Próxima, con la
   paralaje de Gaia EDR3 (768,0665 milésimas de segundo de arco en 2016,0) y lo que se ha acercado desde entonces a
   22,204 km/s; y los fotones, con la irradiancia, el radio y el albedo de la hoja de datos de la NASA y la energía media
   de un fotón de un cuerpo negro a 5 772 K. Lo que la nota toma tal cual de los datos (la fecha y su margen, los
   megapársecs, los metros de los telescopios, del detalle y del tiranosaurio, el albedo) va tecleado, sin holgura. Los
   fotones se dan con dos cifras, como órdenes de magnitud que son */
const REF_MIRADA = { kr: 1.2196698912665045, fornax: 65.23127554334867, fornaxE: 4.6698486547947065, kpgD: 66.20270518848332, justo: 4.375834251202231, justoE: .313262059056347, forma: 87.51668502404462,
  redonda: 32.489866930867784, hubbleSep: 18.23264271334263, eltSep: 1.1220087823595464, por: 14907163.251310723, proxima: 4.245646170419697, foton: 639822.1259726378, fotonHubble: 141431.74173348706, fotJusto: 6.6664975899567686e19 };
const DINOSAURIOS = (() => {
  const R = REF_MIRADA, de = (v, rel = 1e-6) => [v, Math.abs(v) * rel], dos = v => Number(v.toPrecision(2));
  return {
    kpg: 66.052, kpgFecha: 66.052, kpgE: 43000, kpgD: de(R.kpgD, 1e-5),
    fornax: de(R.fornax), fornaxE: de(R.fornaxE), mpc: 20, mpcE1: .3, mpcE2: 1.4, veces: de(R.fornaxE * 1e6 / 43000),
    /* Los dos extremos de la Tierra que llega al cúmulo se leen junto a su distancia y su margen, y son la una menos el otro
       y la una más el otro: tienen que serlo con las cifras de la nota, que van con un decimal (65,2 − 4,7 = 60,5), y sin
       apartarse de la cuenta exacta más de una décima. Redondeado por su cuenta, el primero decía 60,6 */
    fornaxLo: (v, c) => c.fornaxLo[2] === 1 && c.fornax[2] === 1 && c.fornaxE[2] === 1 && Math.round(v * 10) === Math.round(c.fornax[0] * 10) - Math.round(c.fornaxE[0] * 10) && Math.abs(v - (R.fornax - R.fornaxE)) < .1,
    fornaxHi: (v, c) => c.fornaxHi[2] === 1 && Math.round(v * 10) === Math.round(c.fornax[0] * 10) + Math.round(c.fornaxE[0] * 10) && Math.abs(v - (R.fornax + R.fornaxE)) < .1,
    kr: de(R.kr, 1e-9), onda: 550, hubble: 2.4, elt: 39, hubbleSep: de(R.hubbleSep), eltSep: de(R.eltSep),
    cosa: 12, detalle: 10, formaD: .5, justo: de(R.justo), justo0: de(R.justo), justoE: de(R.justoE), forma: de(R.forma), redonda: de(R.redonda), por: de(R.por), proxima: de(R.proxima),
    albedo: .294, foton: dos(R.foton), fotonHubble: dos(R.fotonHubble), fotJusto: dos(R.fotJusto),
  };
})();
/* mesa: las cifras de la nota, de otro programa: el de las cuentas del plan de la exposición (30-12-2026), escrito antes que
   atomo-fis.js y sin nada suyo, con las cifras que dio y redondeadas aquí como las dice la nota. En 10 cm de plomo pasa sin tocar
   nada el 2,41 % de los neutrones lentos; a un neutrino lo para 1 m de plomo 1 vez de cada 6,06·10¹⁶, y la Tierra entera de plomo,
   1 de cada 4,76·10⁹; su camino medio son 6,41 años luz, y 498 contando solo los electrones; hasta Próxima pasa el 51,5 %. Los
   caminos medios y los alcances en plomo: rayos X, 0,1755 mm; neutrones, 2,685 cm; electrones, 0,7843 g/cm² (ESTAR), y alfas,
   0,01791 g/cm² (ASTAR), entre los 11,35 g/cm³ del plomo. La lámina de 0,4 µm son 1 558 átomos de oro, y con la fórmula y una
   alfa de 5,486 MeV rebota 1 de cada 31 300: con los 5,5 MeV de aquí, (5,5/5,486)² veces menos. El protón llena 4,0105·10⁻¹⁵ de
   la bola de Bohr. El borde del hidrógeno, ln(1000/π)/2 radios de Bohr, deja fuera e^(−2b)·(1 + 2b + 2b²). Los bordes del hierro
   son los de la tabla de la exposición, que su comprobación rehace entera: aquí van tecleados, con lo que sale de ellos */
const MESA = (() => {
  const dos = v => Number(v.toPrecision(2)), b = Math.log(1000 / Math.PI) / 2, A0 = 52.9177210544, feCon = 236, feSin = 37, veces = dos(feCon / feSin);
  return {
    conAno: 2026, conCont: 1565, conContM: 155, conEsp: 1701, conEspM: 198, solAno: 2024, golpe: Math.ceil(2 * .423 * .423 / (207.2 * 931.494) * 1e6),   /* CONUS+ (arXiv:2610.37318), tecleado otra vez; y 2E²/M para el plomo, en eV */
    grosor: 10, neutrones: Math.round(2.41), nuUno: dos(6.06e16 * 10), nuLy: dos(6.41), soloE: Number((498).toPrecision(1)), tierraKm: 12742, tierraUno: dos(4.76e9),
    proxLy: [1 / .7680665 * 648000 / Math.PI * 149597870700 / (299792458 * 31557600), 1e-9], proxPasan: Math.round(51.5 + 1e-9),
    alfa: dos(.01791 / 11.35 * 1e4), rayosx: dos(.1755), electron: dos(.7843 / 11.35 * 10), neutron: dos(2.685),
    lamNm: 400, lamAtomos: dos(1558), lamDe: 20000, lamAno: 1909, lamFormula: dos(3.13e4 * Math.pow(5.5 / 5.486, 2)),
    lleno: Number((4.0105).toPrecision(1)), hPm: Math.round(b * A0), fuera: [Math.exp(-2 * b) * (1 + 2 * b + 2 * b * b), 1e-5],   /* la tabla lleva el borde con cinco cifras */
    naZ: 11, na1: 2, na2: 8, feZ: 26, feCon, feSin, feVeces: veces, feSitio: dos(veces * veces * veces),
  };
})();
/* quieto: las cifras de la nota, de otro programa: el de las cuentas del plan de la exposición (30-12-2026, con astropy, sus
   efemérides y sus giros de ejes), escrito antes que sofa-fis.js y sin nada suyo, con las cifras que dio y redondeadas aquí
   como las dice la nota. El giro: 465,10 m/s en el ecuador y 354,60 en Madrid, con una vuelta cada 86 164,1 s. Las flechas
   grandes: la de la galaxia, 561,7 km/s, a 149,7 grados del giro del Sol, del que 213,6 van en contra y 124,8 de través. A lo
   largo de 2027: de 341,09 a 399,53 km/s respecto al fondo y de 234,01 a 263,02 respecto al centro de la galaxia. Lo que se
   nota: el giro quita 0,03392 m/s² en el ecuador y 0,01969 en Madrid, donde la gravedad es de 9,8021 (9,7803 en el ecuador);
   el Sol tira 5,930 mm/s², su marea son 5,06·10⁻⁷ m/s², y lo de Gaia, 2,32·10⁻¹⁰. Lo de las fuentes (la hoja de la NASA, Reid,
   Planck, Gaia y Secrest) va tecleado otra vez */
const QUIETO = (() => {
  const dos = v => Number(v.toPrecision(2)), gMad = 9.8021, gEc = 9.7803, qEc = .03392, qMad = .01969, fMax = Math.round(399.53), fMin = Math.round(341.09), gal = Math.round(561.7), sol = 247;
  const ejeMad = 354.60 * 86164.1 / (2 * Math.PI), sin = 2 * Math.PI * Math.sqrt(6378137 / (gEc + qEc));      /* la distancia de Madrid al eje, en metros, y la vuelta de un satélite a ras de suelo */
  return {
    ejeMad: Math.round(354.60 * 3.6), ejeEc: Math.round(465.10 * 3.6), orbMedia: 29.78, orbMax: 30.29, orbMin: 29.29, aberr: [29.78 / 299792.458 * 648000 / Math.PI, 1e-6],
    sol, solM: 4, regiones: 147, beta: [1.23357e-3, 1e-12], fondoSol: 369.82, fondoM: .11,
    gal, suma: gal + sol, redondo: Math.round(369.82), angulo: Math.round(149.7), contra: Math.round(213.6), traves: Math.round(124.8),
    fMax, fMin, baja: fMax - fMin, gMax: Math.round(263.02), gMin: Math.round(234.01), hora: [.46510, 1e-5],
    pesoEc: [qEc / (gEc + qEc), 2e-6], pesoMad: [qMad / (gMad + qMad), 3e-6], tiraSol: [5.930e-3 / gMad, 1e-6], marea: dos(gMad / 5.06e-7),
    gaia: 7.33, gaiaM: .51, galUno: dos(gMad / 2.32e-10),
    dosH: [Math.pow(2 * Math.PI / 7200, 2) * ejeMad * Math.cos(40.4168 * Math.PI / 180) / (gMad + qMad), 2e-4], sinH: Math.floor(sin / 3600), sinMin: Math.round(sin / 60) % 60,
    cuasares: 1.36, debAno: 2021, sigmas: 4.9,
  };
})();
/* moneda: las cifras de la nota, de otro programa: el de las cuentas del plan de la exposición (1-1-2027, en Python, con mpmath y
   las constantes de astropy), escrito antes que gravedad-fis.js y sin nada suyo, con las cifras que dio y redondeadas aquí como
   las dice la nota. El radio del horizonte: 0,008870056 m el de la Tierra, 2 953,25 m el del Sol y 0,000109102 m el de la Luna;
   la Tierra mide 7,1826·10⁸ veces el suyo. En su suelo, sin giro: 11,1861 km/s para irse y 60,145 microsegundos de atraso al
   día (60,215 con la constante de la Unión Astronómica Internacional, que cuenta su forma y su giro). A 9/8 del horizonte
   escapan 36,17 de cada 100 partes de la luz y se pesa 1,223·10¹⁸ veces más. La casilla del ejemplo no estaba en aquella
   tabla: su parte de luz sale aquí de la fórmula del cono, escrita otra vez, y ha de caer entre las dos filas vecinas (53,23 a
   1,2 veces el horizonte y 72,02 a 1,3). Lo de las fuentes (la moneda, la Tierra, la estrella de neutrones y M87*) va tecleado
   otra vez */
const MONEDA = (() => {
  const tres = v => Number(v.toPrecision(3)), rsT = .008870056, rsSol = 2953.25, rsLuna = .000109102, UA = 149597870700, cLuz = 299792458;
  const ej = 1 + Math.pow(10, -.65), cono = q => Math.asin(1.5 * Math.sqrt(3) / q * Math.sqrt(1 - 1 / q)), sale = 100 * (1 - Math.cos(cono(ej)));
  const jM = [2.072 - .066, 2.072 + .067], jR = [12.39 - .98, 12.39 + 1.30], m = [6.5e9 - .7e9, 6.5e9 + .7e9];
  return {
    horCm: [200 * rsT, 1e-6], radMm: [1e3 * rsT, 1e-6], moneda: 2.325, tierraKm: 12742, veces: tres(7.1826e8), solKm: [2 * rsSol / 1e3, 1e-6], lunaMm: [2e3 * rsLuna, 1e-6],
    vesc: [11.1861, 1e-4], relojUs: [60.145, 1e-3], relojReal: [60.215, 1e-3],
    fotonCm: [300 * rsT, 1e-6], ejCm: [200 * rsT * ej, 1e-6], ejDe100: v => v === Math.round(sale) && sale > 53.23 && sale < 72.02, limCm: [225 * rsT, 1e-6], limDe100: Math.round(36.17),
    limPct: [Math.sqrt(8 / 9), 1e-12], limPeso: tres(1.223e18), lento: 3,
    jMa: [jM[0], 1e-9], jMb: [jM[1], 1e-9], jA: [2 * jR[0], 1e-9], jB: [2 * jR[1], 1e-9], jQa: [jR[0] * 1e3 / (rsSol * jM[1]), 1e-5], jQb: [jR[1] * 1e3 / (rsSol * jM[0]), 1e-5],
    m87M: 6.5e9, m87Mm: .7e9, m87A: [2 * rsSol * m[0] / UA, 1e-3], m87B: [2 * rsSol * m[1] / UA, 1e-3],
    centroPs: [Math.PI * rsT / (2 * cLuz) * 1e12, 1e-4],
  };
})();
const SABIDO = {
  moneda: MONEDA, quieto: QUIETO, mesa: MESA, dinosaurios: DINOSAURIOS, calefaccion: HUMEDAD, imperio: IMPERIOS, mediterraneo: MEDITERRANEO, honradas: HONRADAS, siete: RENUEVA, cuatro: CARBONO, groenlandia: MAPA, violeta: VIOLETA, billon: BILLON, hongos: HONGOS, fechas: FECHAS, gemelos: GEMELOS, atomos: CUERPO, gps: GPS, universo: COSMOS, 'luna-sur': LUNA, 'rayos-x': AIRE, ruedas: RUEDAS,
  piano: {
    quintas: 12 * cents(1.5), octavas: 8400, coma, tres: Number(3n ** 12n), dos: Number(2n ** 19n), igual: coma / 12, raiz: Math.pow(2, 1 / 12),
    meso: sintonica / 4, loboMeso: 8400 - 11 * (cents(1.5) - sintonica / 4) - cents(1.5), pura: cents(5 / 4), tercera: 400 - cents(5 / 4), doHz: DO,
    batQuinta: 1 / (3 * DO - 2 * DO * Math.pow(2, 7 / 12)), batTercera: 4 * DO * Math.pow(2, 4 / 12) - 5 * DO,
  },
};
ok(3n ** 12n === 531441n && 2n ** 19n === 524288n && 3n ** 12n > 2n ** 19n, 'la coma pitagórica no es 531 441/524 288');
for (const nota of D.NOTAS) {
  const c = N.crudas(nota), s = SABIDO[nota.id] || {};
  ok(SABIDO[nota.id] || !Object.keys(c).length, 'nota «' + nota.id + '»: sus cifras no se recalculan en notas-check.js (SABIDO)');
  for (const [k, [v, tipo, d]] of Object.entries(c)) {
    ok(Number.isFinite(v) && N.FORMATOS[tipo] && (tipo === 'hora' ? typeof d === 'string' : tipo === 'ma' && Array.isArray(d) ? d.length === 2 && d.every(Number.isFinite) && d.includes(v) : d === undefined || (Number.isInteger(d) && d >= 0)), 'nota «' + nota.id + '»: cifra «' + k + '» mal definida');
    const e = s[k], cuadra = typeof e === 'function' ? e(v, c) : Array.isArray(e) ? Math.abs(v - e[0]) <= e[1] : k in s && Math.abs(v - e) <= 1e-9 * Math.max(1, Math.abs(e));
    ok(cuadra, 'nota «' + nota.id + '»: la cifra «' + k + '» vale ' + v + ' y recalculada, ' + (typeof e === 'function' ? 'no cuadra con las demás' : [].concat(e)[0]));
  }
}

/* calefaccion: lo que el texto teclea y adónde llevan sus enlaces. Las temperaturas de la lista son las marcas de la gráfica de
   la exposición, de diez en diez grados, que es lo que dice «con cada diez grados»; el aire de la calle y la caja son los que
   la exposición enseña al entrar en cada sala, así que «expo» y «caja» los abren sin más; «fin» y «rocio» llevan a la casilla
   del mando más cercana al final del plato y al punto de rocío que da el programa de referencia; «seca», a los 30 °C que el
   texto teclea, y «cristal», al aire de dentro junto al cristal */
{
  const x = N.expo('humedad'), nota = D.NOTAS.find(n => n.id === 'calefaccion'), e = N.enlacesDe(nota), c = N.crudas(nota), v = k => c[k][0];
  const casilla = g => Math.round(g / x.TEMP.paso) * x.TEMP.paso, dentro = `aire&t1=${v('tInt')}&h1=${Math.round(v('hInt') * 100)}&t2=`;
  ok(JSON.stringify(x.GRAFICA.marcasT) === '[0,10,20,30,40]' && x.TEMP.min === 0 && x.TEMP.max === 40, 'calefaccion: las marcas de la gráfica ya no van de 0 a 40 °C de diez en diez, que es lo que teclea el texto');
  ok(e.expo === 'aire' && x.INICIAL.t1 === v('tFuera') && x.INICIAL.h1 === Math.round(v('hFuera') * 100) && x.INICIAL.t2 === v('tDentro'), 'calefaccion: la sala 2 ya no se abre con el aire de la nota');
  ok(e.caja === 'caja' && x.INICIAL.t === v('t0') && x.INICIAL.agua === v('agua') && x.INICIAL.sin === false, 'calefaccion: la sala 1 ya no se abre con la caja de la nota');
  ok(e.fin === 'caja&t=' + casilla(REF_HUMEDAD.fin), 'calefaccion: el enlace «fin» ya no lleva a la casilla en que se acaba el plato: ' + e.fin);
  ok(e.seca === 'caja&t=30', 'calefaccion: el enlace «seca» ya no lleva a los 30 °C del texto: ' + e.seca);
  ok(e.rocio === dentro + casilla(REF_HUMEDAD.frio.td), 'calefaccion: el enlace «rocio» ya no lleva a la casilla del punto de rocío: ' + e.rocio);
  ok(e.cristal === dentro + v('tCristal'), 'calefaccion: el enlace «cristal» ya no lleva al aire de dentro junto al cristal: ' + e.cristal);
  ok(Object.keys(e).length === 6, 'calefaccion: hay un enlace que esta comprobación no mira: ' + Object.keys(e));
}

/* dinosaurios: adónde llevan sus enlaces y lo que el texto dice sin calcularlo. El caso de la nota es la exposición como se
   abre (el cúmulo de Fornax, algo de 12 m y el espejo justo), así que «expo» y «luz» abren sus salas sin más; «hubble» lleva
   a la casilla del espejo de 2,4 m, y «punto», a una estrella desde la que la exposición dice que sí se notarían el oxígeno y
   un radar, que es lo que cuenta el último párrafo. La figura tiene los seis renglones que dice su texto, y los años de las
   fuentes son los que dan las exposiciones de las que salen */
{
  const x = N.expo('mirada'), nota = D.NOTAS.find(n => n.id === 'dinosaurios'), e = N.enlacesDe(nota), k = nota.caso(x), M = x.MIRADA, hoy = M.aAnoDecimal(nota.fecha.split('-').map(Number));
  ok(x.INICIAL.lugar === 'fornax' && x.INICIAL.cosa === 'cosa' && x.INICIAL.justo === true && x.SUCESOS_CLAVE.dinosaurios[1] === 'kpg' && k.kpg.id === 'kpg', 'dinosaurios: la exposición ya no se abre en el cúmulo de Fornax, con algo del largo de un tiranosaurio y el espejo justo, que es el caso de la nota');
  ok(e.expo === 'espejo' && e.luz === 'luz', 'dinosaurios: los enlaces «expo» y «luz» ya no abren la sala 2 y la sala 1 como se abren: ' + e.expo + ', ' + e.luz);
  ok(e.hubble === 'espejo&d=0.38' && Math.abs(10 ** .38 - 2.4) < .005, 'dinosaurios: el enlace «hubble» ya no lleva a la casilla del espejo de 2,4 m: ' + e.hubble);
  const hitos = x.PARTES.hitos('es').lista, sen = id => { const s = x.SENALES.find(q => q.id === id); return M.senal(s, hoy, x.COSMOS, s.suceso ? x.TMP.aAnos(hitos.find(h => h.id === s.suceso), hoy) : null); };
  const cerca = x.LUGARES.find(g => 'punto&lugar=' + g.id === e.punto);
  ok(cerca && ['radar', 'oxigeno'].every(id => M.veredicto(M.lugar(cerca, hoy, x.COSMOS).d, sen(id)) === 'si'), 'dinosaurios: el enlace «punto» ya no lleva a un sitio desde el que se notarían el oxígeno y un radar: ' + e.punto);
  ok(Object.keys(e).length === 4, 'dinosaurios: hay un enlace que esta comprobación no mira: ' + Object.keys(e));
  for (const l of langs) {
    const r = N.textos(l).notas.dinosaurios.figs.espejos.r(N.cifras(nota, l)), f = D.FIGURAS.espejos(x, r, null, null, nota);
    ok((f.svg.match(/<circle /g) || []).length === 6 && (f.svg.match(/<text /g) || []).length === Object.keys(r).length, 'dinosaurios, ' + l + ': la figura ya no tiene seis renglones, o no escribe todos sus rótulos');
  }
  const cita = (f, s) => fs.readFileSync(path.join(here, f), 'utf8').includes(s);
  ok(cita('../tiempo/tiempo-textos.es.js', 'Sprain y otros, GSA Bulletin, 2018') && cita('../mirada/mirada-textos.es.js', 'Blakeslee y otros (2009), The Astrophysical Journal') && cita('../mirada/mirada-textos.es.js', 'Gaia EDR3 (2020), para la paralaje; Kervella y otros (2017), para la velocidad'),
    'dinosaurios: las exposiciones ya no citan sus fuentes con los años que teclea la nota');
}

/* las fechas que en un idioma cambian de escalón, escritas en él y vueltas a teclear: los ceros finales son un dato de su fuente, y sin su valor
   no se echan en falta */
const ESCRITA = { en: {
  hongos: { opA: '1.707', opB: '1.125', eucA: '2.386', eucB: '1.958', parA: '1.954', parB: '1.601', mahA: '1.93', mahB: '1.84', betA: '1.842', betB: '1.210' },
  fechas: { sol: '4.56730', bb: '13.787', vidaA: '4.10', vidaB: '3.48' }, atomos: { sistema: '4.567' },
} };
for (const l of langs) for (const nota of D.NOTAS) {
  const debe = (ESCRITA[l] || {})[nota.id] || {}, c = N.cifras(nota, l), F = D.BASEFMT(l);
  for (const [k, [v, tipo, d]] of Object.entries(N.crudas(nota))) if (tipo === 'ma' && F.scaleOf(Math.max(...[].concat(Array.isArray(d) ? d : v)) * 1e6, 'y')[0] > 1e6 || debe[k]) ok(c[k] === debe[k], 'nota «' + nota.id + '», ' + l + ': la fecha «' + k + '» se escribe ' + c[k] + ' y vuelta a teclear es ' + debe[k]);
}

/* ---------- 3. textos ---------- */
const T = Object.fromEntries(langs.map(l => [l, N.textos(l)]));
const claves = o => Object.keys(o).sort().join(' ');
const mismas = (que, f) => { for (const l of langs) ok(claves(f(T[l])) === claves(f(T.es)), que + ': ' + l + ' no tiene las mismas claves que es'); };
mismas('ui', t => t.ui); mismas('expos', t => t.expos); mismas('cert', t => t.cert); mismas('notas', t => t.notas);
for (const l of langs) {
  ok(claves(T[l].expos) === claves(D.EXPOS), l + ': expos no nombra las mismas exposiciones que notas-data.js');
  ok(claves(T[l].cert) === [...D.CERTEZAS].sort().join(' '), l + ': cert no tiene los niveles de notas-data.js');
  ok(claves(T[l].notas) === [...ids].sort().join(' '), l + ': las notas con textos no son las de notas-data.js');
  /* el nombre de una exposición es el de su propio archivo de textos, cuando lo tiene */
  for (const id of Object.keys(D.EXPOS)) {
    const f = path.resolve(here, '..', id, id + '-textos.' + l + '.js');
    if (fs.existsSync(f)) { const m = fs.readFileSync(f, 'utf8').match(/'titulo':\s*'((?:[^'\\]|\\.)*)'/); ok(m && m[1].replace(/\\'/g, "'") === T[l].expos[id], l + ': la exposición «' + id + '» se llama «' + (m && m[1]) + '» y aquí «' + T[l].expos[id] + '»'); }
  }
}
/* las piezas de texto de una nota en un idioma, con las cifras dadas: [nombre, texto]. En una figura que mide su eje en el escalón de cada idioma,
   un rótulo que es solo una cifra se lee con la palabra del eje, que no va sola: «1 707–1 125 millones de años atrás», «1.707–1.125 billion years ago» */
const CON_SU_EJE = { ramas: ['dentro', 'fuera'] };
function piezas(nota, l, c) {
  const t = T[l].notas[nota.id], out = [['titulo', t.titulo], ['descripcion', t.descripcion(c)], ['entrada', t.entrada(c)], ['boton', t.boton]];
  t.cuerpo(c).forEach(([tipo, v], i) => out.push(['cuerpo ' + (i + 1) + ' (' + tipo + ')', tipo === 'fig' ? '' : v]));
  for (const [f, g] of Object.entries(t.figs)) { out.push(['figura ' + f + ', alt', g.alt(c)], ['figura ' + f + ', pie', g.pie(c)]); const r = g.r(c), suyos = CON_SU_EJE[f] || []; for (const [k, v] of Object.entries(r)) if (!(suyos.length && k === 'eje')) out.push(['figura ' + f + ', rótulo ' + k, [].concat(v).join(' · ') + (suyos.includes(k) ? ' ' + r.eje : '')]); }
  t.cifras(c).forEach(([v, que, z], i) => out.push(['cifras ' + (i + 1) + ', lo que se da', v.replace(/\b\d+(st|nd|rd|th)\b/g, '')], ['cifras ' + (i + 1), que]));   /* los siglos, en español, van en números romanos */
  t.fuentes.forEach((v, i) => out.push(['fuentes ' + (i + 1), v]));
  return out;
}
/* y las marcas de esa figura, leídas también con la palabra del eje, son en todos los idiomas las mismas: de 500 en 500 millones de años */
for (const l of langs) {
  const nota = D.NOTAS.find(x => x.id === 'hongos'), { hoy, eje } = T[l].notas.hongos.figs.ramas.r(N.cifras(nota, l)), html = N.paginaNota(nota, l, 'dist');
  const marcas = [...html.matchAll(/class="f-num" text-anchor="middle">([^<]*)</g)].map(m => m[1]).filter(s => s !== hoy && s !== eje);
  ok(JSON.stringify(marcas.map(s => figures(s + ' ' + eje, l)[0])) === JSON.stringify([1, 2, 3, 4, 5].map(i => i * 5e8)), 'nota «hongos», ' + l + ': las marcas de la figura dicen ' + marcas.join(', ') + ' ' + eje);
}
/* quieto: adónde llevan sus enlaces y lo que el texto dice sin calcularlo. La exposición se abre respecto al fondo, en Madrid y
   con la vuelta de verdad; las fechas de los enlaces son los días del año en que se va más deprisa o más despacio, y el texto
   dice en qué parte de qué mes caen. Lo tecleado (la vuelta de 23 h 56 min 4 s, las dos horas, el año de la órbita) es lo de
   los datos de la exposición */
{
  const x = N.expo('sofa'), nota = D.NOTAS.find(n => n.id === 'quieto'), e = N.enlacesDe(nota), k = nota.caso(x), S = x.SOFA, mes = d => S.fechaDe(d), T0 = S.vuelta(x.TIERRA);
  ok(x.INICIAL.r === 'fondo' && x.INICIAL.lugar === 'madrid' && x.INICIAL.v === 0, 'quieto: la exposición ya no se abre respecto al fondo, en Madrid y con la vuelta de verdad');
  ok(e.expo === 'flechas' && e.giro === 'flechas&r=eje' && e.ecuador === 'flechas&r=eje&lugar=ecuador' && e.noto === 'noto' && e.dos === 'noto&v=120' && e.sinpeso === 'noto&v=84&lugar=ecuador', 'quieto: un enlace ya no lleva a la escena que dice el texto');
  ok(e.sol === 'flechas&r=sol&dia=4' && e.galaxia === 'flechas&r=galaxia&dia=153' && e.diciembre === 'flechas&dia=348' && e.junio === 'flechas&dia=164', 'quieto: los enlaces con fecha ya no llevan a los días de más y de menos velocidad');
  ok(Object.keys(e).length === 10, 'quieto: hay un enlace que esta comprobación no mira: ' + Object.keys(e));
  const en = (d, m, a, b) => mes(d)[0] === m && mes(d)[1] >= a && mes(d)[1] <= b;
  ok(en(k.sol.max[1], 1, 1, 10) && en(k.sol.min[1], 7, 1, 10), 'quieto: la órbita ya no es más rápida a primeros de enero y más lenta a primeros de julio');
  ok(en(k.fondo.max[1], 12, 11, 20) && en(k.fondo.min[1], 6, 11, 20) && en(k.galaxia.max[1], 6, 1, 10) && en(k.galaxia.min[1], 12, 1, 10), 'quieto: los extremos del año ya no caen a mediados de diciembre y de junio (fondo) y a primeros de junio y de diciembre (galaxia)');
  ok(Math.round(k.sol.max[0] * 100) / 100 === x.ORBITA.nasa.max && Math.round(k.sol.min[0] * 100) / 100 === x.ORBITA.nasa.min && Math.round(S.orbitaMedia(x.ORBITA) * 100) / 100 === x.ORBITA.nasa.media, 'quieto: la órbita calculada ya no redondea a las cifras de la hoja de la NASA');
  ok(Math.floor(T0 / 3600) === 23 && Math.floor(T0 / 60) % 60 === 56 && Math.round(T0) % 60 === 4 && x.VUELTAS.includes(120) && x.ORBITA.ano === 2027, 'quieto: la vuelta de 23 h 56 min 4 s, la de dos horas o el año de la órbita que teclea el texto ya no son los de la exposición');
  ok(k.giro('madrid') > 900 && k.giro('polo') === 0, 'quieto: Madrid ya no va más deprisa que un avión de pasajeros, o un polo gira');
  ok(k.peso('ecuador', k.sin) > 1 - 1e-12 && x.DEBATE.veces === 2 && S.modulo(k.big.sf) < (S.modulo(k.big.gf) + S.modulo(k.big.sg)) / 2, 'quieto: lo que el texto dice con palabras (sin peso en el ecuador, «más del doble», «menos de la mitad») ya no es así');
  ok(k.tira > k.marea && k.marea > k.gaia && k.peso('ecuador') > k.tira, 'quieto: el giro ya no es lo que más se nota, o la vuelta a la galaxia lo que menos');
  for (const l of langs) {
    const c = N.cifras(nota, l), t = T[l].notas.quieto, filas = t.cifras(c).map(r => figures(r.join(' '), l)), cuerpo = figures(JSON.stringify(t.cuerpo(c)), l);
    ok(filas[0].includes(23) && filas[0].includes(56) && filas[0].includes(4) && filas[0].includes(84) && filas[5].includes(x.ORBITA.ano) && filas[8].includes(2), 'quieto, ' + l + ': la vuelta, el elipsoide, el año o las dos horas que la tabla teclea ya no están');
    ok(cuerpo.includes(1729) && cuerpo.includes(23) && cuerpo.includes(56), 'quieto, ' + l + ': el cuerpo ya no dice el año de Bradley o la vuelta de 23 h 56 min');
    const fig = D.FIGURAS.suma(x, t.figs.suma.r(c), null, null, nota);
    ok((fig.svg.match(/<path /g) || []).length === 5 && (fig.svg.match(/<text /g) || []).length === 8 && Object.keys(t.figs.suma.r(c)).length === 6, 'quieto, ' + l + ': la figura no lleva sus cinco flechas y sus ocho rótulos');
  }
}
/* moneda: adónde llevan sus enlaces y lo que el texto dice sin calcularlo. El caso de la nota es la exposición como se abre, con
   la Tierra a su tamaño: «expo» la abre así y «existe», en la sala 2; «dentro», «foton» y «limite» llevan a las tres casillas con
   nombre del mando del tamaño; «ejemplo», a una casilla corriente, con su ancho como lo escribe la página; «sol», «j0740» y
   «m87», a tres objetos de verdad a su tamaño. Lo tecleado en el texto (los 9 mm, las 1,5 veces, los 9/8 y los años) es lo de
   los datos y los textos de la exposición, y lo que dice con palabras, lo que sale de su cuenta */
{
  const x = N.expo('gravedad'), nota = D.NOTAS.find(n => n.id === 'moneda'), e = N.enlacesDe(nota), k = nota.caso(x), G = k.GRAV, M = k.MANDOS, casilla = q => (Math.log10(q - 1) - M.u0) / M.du, paso = casilla(k.ej);
  ok(k.INICIAL.m === 'tierra' && k.INICIAL.t === 'real' && k.INICIAL.o === 'tierra' && k.T.id === 'tierra', 'moneda: la exposición ya no se abre con la Tierra a su tamaño, que es el caso de la nota');
  ok(e.expo === 'aprieta' && e.existe === 'existe' && e.dentro === 'aprieta&t=dentro' && e.foton === 'aprieta&t=1.5' && e.limite === 'aprieta&t=1.125' && e.sol === 'aprieta&m=sol' && e.j0740 === 'aprieta&m=j0740' && e.m87 === 'aprieta&m=m87', 'moneda: un enlace ya no lleva a la escena que dice el texto');
  ok(e.ejemplo === 'aprieta&a=0.0217116' && Math.abs(paso - Math.round(paso)) < 1e-9 && paso > 0 && k.ej > k.PARADAS.limite && k.ej < k.PARADAS.foton && [k.PARADAS.limite, k.PARADAS.foton].every(q => Math.round(casilla(q)) !== Math.round(paso)),
    'moneda: el enlace «ejemplo» ya no lleva a una casilla corriente del mando del tamaño, entre 9/8 y 1,5 veces el horizonte: ' + e.ejemplo);
  ok(Object.keys(e).length === 9, 'moneda: hay un enlace que esta comprobación no mira: ' + Object.keys(e));
  ok(k.hor < k.VECINAS.esc.find(o => o.id === 'moneda').s && Math.round(k.hor * 500) === 9 && k.PARADAS.foton === 1.5 && k.PARADAS.limite === 9 / 8 && k.hasta > k.PARADAS.foton, 'moneda: el horizonte de la Tierra ya no cabe en la moneda, su radio ya no redondea a 9 mm, o las casillas de 1,5 veces y de 9/8 ya no son esas');
  ok(G.escapa(1 / k.PARADAS.foton) === 1 && G.escapa(1 / (k.PARADAS.foton - 1e-6)) < 1 && G.escapa(1) === 0 && k.real.escapa === 1, 'moneda: la luz ya no escapa toda hasta 1,5 veces el horizonte y ninguna en él');
  ok(k.OBJETOS.filter(o => o.R).every(o => o.R / G.rs(o.gm) >= k.j.R / G.rs(k.j.gm)) && k.jQ[0] > k.PARADAS.foton && k.mDens.every(d => d < k.DENSIDADES.aire) && !k.m.R,
    'moneda: PSR J0740+6620 ya no es lo más apretado con suelo de la exposición, o M87* ya no es, de media, menos denso que el aire');
  const cita = (f, t) => fs.readFileSync(path.join(here, f), 'utf8').includes(t), es = '../gravedad/gravedad-textos.es.js', datos = '../gravedad/gravedad-data.js';
  ok(cita(es, 'Hans Buchdahl en 1959') && cita(es, 'John Synge (1966)') && cita(es, 'Event Horizon Telescope, 2019') && cita(datos, 'Riley y otros 2021 (arXiv:2105.06980): 2,072 soles') && cita(datos, 'resolución B3 de 2015'),
    'moneda: la exposición ya no cita sus fuentes con los años que teclea la nota');
  for (const l of langs) {
    const c = N.cifras(nota, l), t = T[l].notas.moneda, filas = t.cifras(c).map(r => figures(r.join(' '), l)), cuerpo = figures(JSON.stringify(t.cuerpo(c)), l), r = t.figs.escapa.r(c), fig = D.FIGURAS.escapa(x, r, null, null, nota);
    ok(cuerpo.includes(9) && cuerpo.includes(8) && cuerpo.includes(1.5) && cuerpo.includes(1959) && cuerpo.includes(100), 'moneda, ' + l + ': el cuerpo ya no dice los 9 mm, las 1,5 veces, los 9/8 o el año de Buchdahl');
    ok(filas[1].includes(1.5) && filas[1].includes(9) && filas[2].includes(1959) && filas[4].includes(2021) && filas[5].includes(2019), 'moneda, ' + l + ': las 1,5 veces, los 9/8 o un año que la tabla teclea ya no están');
    ok((fig.svg.match(/<circle /g) || []).length === 4 && (fig.svg.match(/<text /g) || []).length === Object.keys(r).length && Object.keys(r).length === 10, 'moneda, ' + l + ': la figura no lleva sus cuatro puntos y sus diez rótulos');
  }
}
/* mesa: adónde llevan sus enlaces y lo que el texto dice sin calcularlo. El caso de la nota es la exposición como se abre: un muro
   de plomo de 10 cm con la calle de los neutrones, y la sala 2 con el sodio. Lo tecleado en el texto (las energías, la velocidad,
   el corte del borde y la cifra famosa) es lo de los datos de la exposición */
{
  const x = N.expo('atomo'), nota = D.NOTAS.find(n => n.id === 'mesa'), e = N.enlacesDe(nota), k = nota.caso(x), A = x.ATOMO, cosa = id => x.COSAS.find(c => c.id === id);
  ok(x.INICIAL.m === 'plomo' && x.INICIAL.g === .1 && x.INICIAL.c === 'neutron' && x.INICIAL.z === 11 && x.INICIAL.sin === false, 'mesa: la exposición ya no se abre con el muro de plomo de 10 cm, los neutrones y el sodio');
  ok(e.expo === 'muro' && e.sodio === 'pisos' && e.neutrino === 'muro&c=neutrino' && e.mano === 'muro&c=mano' && e.hidrogeno === 'pisos&z=1' && e.sin === 'pisos&z=26&sin=1' && e.lamina === 'muro&m=oro&g=4e-7&c=alfa', 'mesa: un enlace ya no lleva a la escena que dice el texto');
  ok(/^muro&g=4\.0\d+e16&c=neutrino$/.test(e.proxima) && Math.abs(k.Lp / A.LY - 4.2465) < 5e-5 && k.Lt === 12742e3, 'mesa: el enlace «proxima» ya no lleva al muro de 4,2465 años luz, o la Tierra ya no mide 12 742 km');
  ok(Object.keys(e).length === 8, 'mesa: hay un enlace que esta comprobación no mira: ' + Object.keys(e));
  ok(k.dice('neutrino', k.g)[0] === 'mas' && k.dice('neutrino', k.Lt)[0] === 'mas' && k.dice('mano', k.g)[0] === 'cero' && k.dice('alfa', x.LAMINA.g)[0] === 'mas', 'mesa: el texto dice que casi todos los neutrinos pasan y que la mano no, y ya no');
  ok(x.NUBE.atomos[1].con.b === x.NUBE.atomos[1].sin.b && x.NUBE.atomos[2].con.b === x.NUBE.atomos[2].sin.b && x.NUBE.atomos[11].con.p.length === 3 && x.NUBE.atomos[11].con.p[2][1] === 1, 'mesa: el hidrógeno y el helio ya no son los mismos sin exclusión, o el sodio ya no deja un electrón en el tercer piso');
  ok(k.lam('alfa') < k.lam('rayosx') && k.lam('rayosx') < k.lam('electron') && k.lam('electron') < k.lam('neutron') && k.lam('neutron') < k.lam('neutrino'), 'mesa: los renglones de la figura ya no van de menos a más');
  ok(k.formula > x.LAMINA.de && k.formula < 2 * x.LAMINA.de && x.LAMINA.grados === 90, 'mesa: la fórmula de Rutherford ya no da el mismo orden que la medida');
  const [d] = A.casiTodo(A.lleno(A.A0));
  for (const l of langs) {
    const c = N.cifras(nota, l), t = T[l].notas.mesa, F = D.BASEFMT(l), todo = JSON.stringify([t.cuerpo(c), t.cifras(c)]), famosa = '99' + F.num(1.5).charAt(1) + d, filas = t.cifras(c).map(r => figures(r.join(' '), l));
    ok(todo.split(famosa).length === 3, 'mesa, ' + l + ': la cifra famosa no es ' + famosa + ' en el cuerpo y en la tabla');
    ok(filas[0].includes(Math.round(x.NEUTRINO.emax * 100) / 100) && filas[1].includes(cosa('neutron').v) && filas[2].includes(cosa('rayosx').kev) && filas[2].includes(cosa('electron').e) && filas[2].includes(cosa('alfa').e) && filas[5].includes(x.NUBE.corte) && filas[3].includes(x.LAMINA.grados), 'mesa, ' + l + ': una energía, una velocidad o el corte del borde que la tabla teclea ya no es el de la exposición');
    const fig = D.FIGURAS.caminos(x, t.figs.caminos.r(c), null, null, nota);
    ok((fig.svg.match(/<circle /g) || []).length === 5 && (fig.svg.match(/<text /g) || []).length === Object.keys(t.figs.caminos.r(c)).length, 'mesa, ' + l + ': la figura no lleva sus cinco puntos y sus ocho rótulos');
  }
}
/* el botón de la nota del imperio dice cuántos lugares enseña la exposición al entrar (DEFECTO), como la frase de la portada */
for (const l of langs) ok(JSON.stringify(figures(T[l].notas.imperio.boton, l)) === JSON.stringify([N.expo('mientras').DEFECTO.length]), 'nota «imperio», ' + l + ': el botón dice ' + JSON.stringify(figures(T[l].notas.imperio.boton, l)) + ' lugares y la exposición enseña ' + N.expo('mientras').DEFECTO.length + ' al entrar');
/* un texto sin las direcciones de sus enlaces, que llevan números que nadie lee */
const sinDireccion = s => s.replace(/\]\([^)]*\)/g, ']');
const AMERICANO = /\b(meters?|centers?|colors?|neighbors?|fibers?|liters?|gray|tuned? up|favorite|analyze[ds]?)\b/i;
for (const nota of D.NOTAS) {
  const w = 'nota «' + nota.id + '»';
  const P = {};
  for (const l of langs) {
    const t = T[l].notas[nota.id], usadas = new Set(), c = N.cifras(nota, l);
    P[l] = piezas(nota, l, new Proxy(c, { get: (o, k) => { if (typeof k === 'string') { if (!(k in o)) fail(w + ', ' + l + ': el texto pide la cifra «' + k + '» y no existe'); usadas.add(k); } return o[k]; } }));
    for (const k of Object.keys(c)) ok(usadas.has(k), w + ', ' + l + ': la cifra «' + k + '» se calcula y el texto no la usa');
    for (const k of Object.keys(N.enlacesDe(nota))) ok(k === 'expo' || P[l].some(([, v]) => v.includes('](#' + k + ')')), w + ', ' + l + ': el enlace «' + k + '» está en notas-data.js y el texto no lo usa');
    ok(t.titulo && !/[.:]$/.test(t.titulo) && t.titulo.length <= 70, w + ', ' + l + ': título vacío, con punto final o de más de 70 caracteres');
    ok(t.descripcion(c).length <= 170, w + ', ' + l + ': la descripción pasa de 170 caracteres (' + t.descripcion(c).length + ')');
    ok(t.entrada(c).length <= 200, w + ', ' + l + ': la entrada pasa de 200 caracteres y no cabe en la imagen para compartir (' + t.entrada(c).length + ')');
    ok(claves(t.figs) === [...(nota.figuras || [])].sort().join(' '), w + ', ' + l + ': las figuras con textos no son las de notas-data.js');
    const enCuerpo = t.cuerpo(c).filter(b => b[0] === 'fig').map(b => b[1]);
    ok(enCuerpo.join(' ') === (nota.figuras || []).join(' '), w + ', ' + l + ': el cuerpo no usa las figuras de notas-data.js en su orden');
    for (const [, , z] of t.cifras(c)) ok(D.CERTEZAS.includes(z), w + ', ' + l + ': nivel de certeza desconocido «' + z + '»');
    ok(t.cifras(c).length > 0 && t.fuentes.length > 0, w + ', ' + l + ': sin cifras o sin fuentes');
    for (const [k, v] of P[l]) {
      if (l === 'es') ok(!/\d\s+mil\s+millones/.test(v), w + ', es, ' + k + ': «mil millones» tras una cifra');
      if (l === 'en') ok(!AMERICANO.test(sinDireccion(v)), w + ', en, ' + k + ': ortografía no británica');
      ok(!lowScale(sinDireccion(v), l).length, w + ', ' + l + ', ' + k + ': dice en un escalón más bajo del que le toca: ' + lowScale(sinDireccion(v), l).join(' y '));
      for (const m of v.matchAll(/\]\(#([\w-]*)\)/g)) ok(m[1] === '' || m[1] in N.enlacesDe(nota), w + ', ' + l + ', ' + k + ': enlace «' + m[1] + '» desconocido');
    }
  }
  for (const l of langs.filter(x => x !== 'es')) {
    ok(P[l].length === P.es.length && P[l].every(([k], i) => k === P.es[i][0]), w + ': ' + l + ' no tiene los mismos bloques, figuras, cifras y fuentes que es');
    ok(T[l].notas[nota.id].cifras(N.cifras(nota, l)).map(x => x[2]).join(' ') === T.es.notas[nota.id].cifras(N.cifras(nota, 'es')).map(x => x[2]).join(' '), w + ': ' + l + ' no da los mismos niveles de certeza que es');
    P.es.forEach(([k, v], i) => { if (!P[l][i]) return; const d = sameFigures(sinDireccion(v), 'es', sinDireccion(P[l][i][1]), l); ok(!d, w + ', ' + k + ': es dice ' + JSON.stringify(d && d[0]) + ' y ' + l + ', ' + JSON.stringify(d && d[1])); });
    /* los mismos enlaces a la exposición, en el mismo orden */
    const en = x => x.map(([, v]) => [...v.matchAll(/\]\(#([\w-]*)\)/g)].map(m => m[1]).join(',')).join('|');
    ok(en(P[l]) === en(P.es), w + ': ' + l + ' no enlaza a la exposición en los mismos sitios que es');
  }
}

/* ---------- 4. plantilla y páginas ---------- */
const tpl = read('notas-template.html');
for (const m of ['LANG', 'TITULO', 'DESCRIPCION', 'CABECERA', 'META', 'CSS', 'TINTE', 'CONTENIDO', 'BASE']) ok(tpl.split('{{' + m + '}}').length === 2, 'la plantilla debe tener una vez el marcador', m);
ok(tpl.includes('<html lang="{{LANG}}">'), 'la plantilla debe declarar el idioma con el marcador LANG');
ok(!/>[^<{]*[a-záéíóúñ]{3,}[^<{]*</i.test(tpl.replace(/<(style|script)>[\s\S]*?<\/\1>/g, '')), 'la plantilla parece llevar texto fuera de los marcadores');

const rutas = new Set(['sitemap.xml']);
for (const l of langs) { rutas.add(S.PORTADAS[l].route).add(N.lugar.indice(l).route).add(N.lugar.feed(l).route); for (const nota of D.NOTAS) rutas.add(N.lugar.nota(nota, l).route); }
for (const e of Object.values(D.EXPOS)) for (const r of Object.values(e.rutas)) rutas.add(r);
const paginas = [];
for (const mode of ['sitio', 'dist', 'suelto']) for (const l of langs) {
  for (const nota of D.NOTAS) paginas.push([mode, l, N.lugar.nota(nota, l), () => N.paginaNota(nota, l, mode)]);
  paginas.push([mode, l, N.lugar.indice(l), () => N.paginaIndice(l, mode)]);
}
for (const [mode, l, lugar, f] of paginas) {
  const w = '/' + lugar.route + ' (' + mode + '): ';
  let html; try { html = f(); } catch (e) { fail(w + e.message); n++; continue; }
  ok(!/\{\{|\bundefined\b|\bNaN\b|\[object |=> /.test(html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<script>[\s\S]*?<\/script>/g, '')), w + 'quedan marcadores o valores sin escribir');
  ok(html.includes('<html lang="' + l + '">') && (html.match(/<h1[ >]/g) || []).length === 1, w + 'idioma o título de página');
  ok((mode === 'sitio') === html.includes('rel="canonical"'), w + 'la cabecera para el sitio solo va en el sitio');
  const escrito = html.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ');
  ok(D.BASEFMT(l).prose(escrito) === escrito, w + 'hay miles, un «%» o una unidad separados de su cifra con un espacio normal');
  for (const m of html.matchAll(/<svg[^>]*>/g)) ok(/role="img" aria-label="[^"]+"/.test(m[0]), w + 'una figura no tiene texto alternativo');
  ok(html.includes(read('../base/base-fino.css')), w + 'falta la letra del espacio de los miles, base-fino.css');
  /* el aviso de errores de la base: una vez, en el pie, en todos los modos (si hay correo configurado) */
  const p = S.leerPagina(html);
  if (S.CONFIG.correo) ok(p.errores.length === 1 && p.errores[0].texto === S.CONFIG.correo && /<p class="errores">[^]*?<\/p><\/footer>/.test(html) && !p.correoALaVista, w + 'falta el aviso de errores al final del pie, o lleva la dirección tal cual');
  if (mode !== 'sitio') continue;
  ok(p.canonical === S.CONFIG.url + lugar.route && p.alternates.length === langs.length + 1, w + 'canonical o hreflang');
  for (const m of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const u = S.unescHtml(m[1]); if (/^https:/.test(u) || (p.errores.length && m[1] === html.match(/<p class="errores">[^<]*<a href="([^"]*)"/)[1])) continue;   /* fuera del sitio, o el correo del aviso de errores */
    const dest = path.posix.join('/', lugar.route, u.split('#')[0]).slice(1);
    ok(rutas.has(dest), w + 'el enlace «' + u + '» lleva a /' + dest + ', que no existe');
  }
}
/* el feed y los enlaces desde fuera */
for (const l of langs) {
  const f = N.feed(l);
  ok(f.startsWith('<?xml') && (f.match(/<entry>/g) || []).length === D.NOTAS.length && !/undefined|NaN|&(?!amp;|lt;|gt;|quot;)/.test(f), 'feed ' + l + ': mal formado o sin todas las notas');
  ok(N.bloquePortada(l).split('<li>').length - 1 === Math.min(3, D.NOTAS.length), 'portada ' + l + ': el bloque de notas no lleva las más recientes');
  for (const id of Object.keys(D.EXPOS)) {
    const h = N.enlacesExpo(id, l, 'sitio', (D.EXPOS[id].rutas[l] || D.EXPOS[id].rutas.es));
    ok((h.match(/<a /g) || []).length === D.NOTAS.filter(x => x.expo === id).length, 'exposición ' + id + ', ' + l + ': no enlaza a todas sus notas');
    ok(N.enlacesExpo(id, l, 'suelto', D.EXPOS[id].rutas.es) === '', 'exposición ' + id + ': un HTML suelto no debe enlazar a las notas');
  }
}

console.log('notas:', D.NOTAS.length, 'en', langs.join(' y ') + ';', n, 'comprobaciones', bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
if (bad) process.exit(1);
