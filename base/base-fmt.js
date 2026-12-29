/* Base compartida del laboratorio: formato de números y unidades con configuración regional.
   Funciones puras, sin DOM: se cargan igual en el navegador y en Node (base-check.js).
   Uso: const F = BASEFMT('es');  F.fmtLen(3.474e6) → «3 474 km»;  BASEFMT('en').fmtLen(3.474e6) → «3 474 km».
   Añadir un idioma = añadir una entrada a REG y sus casos a base-check.js. */
const BASEFMT = (() => {
const NB = '\u202F';                      /* espacio fino sin salto: separador de miles en todos los idiomas, como pide el SI */
const SP = '\u00A0';                      /* espacio sin salto: separa una cifra del símbolo de su unidad y, en español, de «%» */
const POR = SP + '×' + SP;                /* el de «3,5 × 10⁸», que es una sola cifra */
const LY = 9.4607e15, AU = 1.495978707e11;
const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sup = n => String(n).split('').map(c => SUP[c] || c).join('');

/* dec, mil   signo decimal y separador de miles
   scale      nombres de las potencias, de mayor a menor: [valor, texto completo cuando la cifra es 1, palabra tras la cifra]
   of         lo que va entre la palabra de escala y lo que se cuenta: «5 millones de km», «5 million km»
   pct        el signo de porcentaje con su separación: «9 %» en español, con un espacio sin salto como el que separa
              una cifra de su unidad; «9%» en inglés
   times      «vez» y «veces»
   u          unidades que se escriben con palabra o cambian con el idioma: [singular, plural]. Un símbolo no tiene plural
   El español usa la escala larga (billón = 10¹²) y el inglés la corta (billion = 10⁹). En español no hay escalón de
   «mil millones»: con cifras se escribe «93 000 millones», porque la Ortografía solo admite mezclar cifra y palabra
   con sustantivos como millón o billón, no con «mil». */
const REG = {
  es: {
    dec: ',', mil: NB, of: ' de ', pct: SP + '%', times: ['vez', 'veces'],
    scale: [[1e24, '1 cuatrillón', 'cuatrillones'], [1e18, '1 trillón', 'trillones'], [1e12, '1 billón', 'billones'], [1e6, '1 millón', 'millones']],
    u: {
      ly: ['año luz', 'años luz'], au: ['UA', 'UA'], km: ['km', 'km'],
      as: ['attosegundo', 'attosegundos'], fs: ['femtosegundo', 'femtosegundos'], ps: ['picosegundo', 'picosegundos'], ns: ['nanosegundo', 'nanosegundos'],
      us: ['microsegundo', 'microsegundos'], ms: ['milisegundo', 'milisegundos'], s: ['segundo', 'segundos'], min: ['minuto', 'minutos'], h: ['hora', 'horas'],
      d: ['día', 'días'], y: ['año', 'años'], cent: ['cent', 'cents'],
    },
  },
  en: {
    dec: '.', mil: NB, of: ' ', pct: '%', times: ['time', 'times'],
    scale: [[1e27, '1 octillion', 'octillion'], [1e24, '1 septillion', 'septillion'], [1e21, '1 sextillion', 'sextillion'], [1e18, '1 quintillion', 'quintillion'],
      [1e15, '1 quadrillion', 'quadrillion'], [1e12, '1 trillion', 'trillion'], [1e9, '1 billion', 'billion'], [1e6, '1 million', 'million']],
    u: {
      ly: ['light-year', 'light-years'], au: ['AU', 'AU'], km: ['km', 'km'],
      as: ['attosecond', 'attoseconds'], fs: ['femtosecond', 'femtoseconds'], ps: ['picosecond', 'picoseconds'], ns: ['nanosecond', 'nanoseconds'],
      us: ['microsecond', 'microseconds'], ms: ['millisecond', 'milliseconds'], s: ['second', 'seconds'], min: ['minute', 'minutes'], h: ['hour', 'hours'],
      d: ['day', 'days'], y: ['year', 'years'], cent: ['cent', 'cents'],
    },
  },
};
/* longitudes por debajo del kilómetro: [desde, factor, símbolo]. Los símbolos del SI no se traducen. */
const SI_LEN = [[1, 1, 'm'], [1e-2, 100, 'cm'], [1e-3, 1e3, 'mm'], [1e-6, 1e6, 'µm'], [1e-9, 1e9, 'nm'], [1e-12, 1e12, 'pm'], [1e-15, 1e15, 'fm'], [1e-18, 1e18, 'am']];
/* tiempos por debajo del día: [hasta, factor, divisor, unidad] */
const TIMES = [[1e-15, 1e18, 1, 'as'], [1e-12, 1e15, 1, 'fs'], [1e-9, 1e12, 1, 'ps'], [1e-6, 1e9, 1, 'ns'], [1e-3, 1e6, 1, 'us'], [1, 1e3, 1, 'ms'], [60, 1, 1, 's'], [3600, 1, 60, 'min'], [86400, 1, 3600, 'h']];
/* frecuencias: [desde, símbolo]; por encima de 10¹⁵ Hz nadie usa los prefijos (PHz, EHz) y se da en notación científica */
/* tiempos con símbolo: [hasta, factor, símbolo]. Los símbolos no se traducen */
const TSYM = [[1e-15, 1e18, 'as'], [1e-12, 1e15, 'fs'], [1e-9, 1e12, 'ps'], [1e-6, 1e9, 'ns'], [1e-3, 1e6, 'µs'], [1, 1e3, 'ms'], [60, 1, 's'], [3600, 1 / 60, 'min'], [86400, 1 / 3600, 'h']];
const FREQ = [[1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']], FREQ_SCI = 1e15;
const SCI_FROM = 1e30;                    /* a partir de aquí no hay palabra de uso corriente: notación científica */
/* los símbolos que `prose` reconoce detrás de una cifra; un compuesto («km/h», «cd/m²»), por el primero. No están «am» ni
   «as», que en inglés son palabras, y «d» no cuenta en «d. C.». Si un texto estrena una unidad, base-check.js la echa en falta */
const SYM = '[fpnµmck]?m|k?g|[fpnµm]?s|min|h|d(?!\\. C)|Ma|[kMGT]?Hz|[fpnµmkMGTP]?eV|cd|c|ppm|UA|AU|°C';
const TYPED = new RegExp('([\\d⁰¹²³⁴-⁹]) (?=(?:' + SYM + ')(?![\\p{L}\\d]))', 'gu');

function make(lang) {
  const L = REG[lang];
  if (!L) throw new Error('BASEFMT: no hay configuración regional para el idioma «' + lang + '»');

  /* pasa a la escritura regional un número ya redondeado, escrito como lo escribe JavaScript («1234.5») */
  function num(s) {
    let [i, f] = String(s).split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, L.mil);
    return f ? i + L.dec + f : i;
  }
  /* notación científica: «3,5 × 10⁸», «10⁻⁷» */
  function sci(x, sig = 2) {
    if (!x) return '0';
    let e = Math.floor(Math.log10(Math.abs(x))), m = Number((x / 10 ** e).toPrecision(sig));
    if (Math.abs(m) >= 10) { m /= 10; e += 1; }
    const ms = m.toString().replace('.', L.dec);
    return (ms === '1' ? '' : ms + POR) + '10' + sup(e);
  }
  /* tres formas de redondear. auto: más decimales cuanto menor es la cifra (Órdenes de magnitud) */
  function roundAuto(x) {
    const a = Math.abs(x);
    return a >= 100 ? Math.round(x) : a >= 10 ? Math.round(x * 10) / 10 : a >= 1 ? Math.round(x * 100) / 100 : Number(x.toPrecision(3));
  }
  function auto(x) {
    const s = roundAuto(x).toString();
    return s.includes('e') ? sci(x) : num(s);
  }
  /* fixed: decimales fijos y signo menos tipográfico (La misma Luna) */
  function fixed(x, d = 0) {
    const s = Math.abs(x).toFixed(d);
    return (x < 0 && Number(s) !== 0 ? '−' : '') + num(s);
  }
  /* sig: cifras significativas (El espectro) */
  function sig(x, n = 3) {
    const s = Number(x.toPrecision(n)).toString();
    return s.includes('e') ? sci(x, n) : num(s);
  }

  /* una cifra ya escrita y el símbolo de su unidad, sin que puedan quedar en dos renglones: «600 nm». Las unidades con
     nombre («4,2 años luz», «5 minutos») van con un espacio normal, como cualquier palabra */
  const withUnit = (c, u) => c + SP + u;
  const unitOf = u => L.u[u] || [u, u];
  /* Cifra con su palabra de escala: [texto, si lleva palabra]. «5 millones», «1 millón», «93 000 millones»; por debajo
     del millón, solo la cifra. Ante una palabra de escala la cifra lleva como mucho tres significativas («120 000
     billones», no «120 208»), y si al redondear alcanza el escalón siguiente se pasa a él («1 billón», no «1 000 000
     millones»). Desde SCI_FROM, notación científica compacta. */
  function count(r) {
    if (r < 1e6 && roundAuto(r) < 1e6) return [auto(r), false];
    const top = L.scale[0][0] * 1e6 > SCI_FROM ? SCI_FROM : L.scale[0][0] * 1e6;
    for (let i = L.scale.length - 1; i >= 0; i--) {
      const k = L.scale[i][0], next = i ? L.scale[i - 1][0] : top;
      if (r >= next) continue;
      const m = r / k, v = m >= 999.5 ? Number(m.toPrecision(3)) : roundAuto(m);
      if (v * k >= next) continue;                           /* el redondeo alcanza el escalón siguiente */
      return [v === 1 ? L.scale[i][1] : num(v.toString()) + ' ' + L.scale[i][2], true];
    }
    return [sci(r).replace(POR, '·'), false];
  }
  const fmtCount = r => count(r)[0];
  /* cifra y unidad: «4,2 años luz», «150 millones de km», «1 UA» */
  function withWord(x, unit) {
    const [sg, pl] = unitOf(unit), [c, word] = count(x);
    return word ? c + L.of + pl : sg === pl ? withUnit(c, pl) : c + ' ' + (c === '1' ? sg : pl);
  }
  /* El escalón en el que se dice una cantidad: [cuánto vale, sus palabras, la del escalón sola]. Es para quien escribe la cifra
     con los decimales que da su fuente, que count redondearía a tres: 13 787 millones de años son [1e6, 'millones de años',
     'millones'] en español y [1e9, 'billion years', 'billion'] en inglés, «13.787 billion years» */
  function scaleOf(x, unit) {
    const e = L.scale.find(([k]) => x >= k), pl = unitOf(unit)[1];
    return e ? [e[0], e[2] + L.of + pl, e[2]] : [1, pl, ''];
  }
  /* Con cuántos decimales se escriben unas cantidades que se dicen juntas (una fecha y sus extremos) al contarlas de k en k:
     los que hacen falta para que ninguna pierda cifras, y los mismos en todas. 4 100 y 3 480 millones, de mil en mil, son
     «4.10» y «3.48». Con d, los decimales con los que las da su fuente, esos y los que añade el cambio de escalón */
  function decimalsIn(xs, k, d) {
    const n = x => (String(Number((x / k).toPrecision(12))).split('.')[1] || '').length;
    return d != null ? d + n(1) : Math.max(...xs.map(n));
  }
  /* Una fecha guardada en millones de años, en el escalón de cada idioma: [las cifras, sus palabras, la del escalón sola]. xs:
     la fecha, o los dos extremos de su intervalo, que van en el escalón del más antiguo; d: con cuántos decimales la da su
     fuente, si los dice. «1 707» y «1 125», «millones de años»; en inglés, «1.707» y «1.125», «billion years». En millones,
     cada cifra va como está guardada: «252,8» y «247» */
  function fmtMa(xs, d) {
    const [k, words, word] = scaleOf(Math.max(1, ...xs) * 1e6, 'y'), n = k / 1e6, c = n > 1 ? decimalsIn(xs, n, d) : d;
    return [xs.map(x => num(c == null ? String(x) : (x / n).toFixed(c))), words, word];
  }
  /* «3 veces», «5 millones de veces» */
  function fmtTimes(r) {
    const [c, word] = count(r);
    return c + (word ? L.of : ' ') + (c === '1' ? L.times[0] : L.times[1]);
  }
  /* longitud en metros con la unidad más legible, del attómetro a los años luz */
  /* La unidad con la que fmtLen escribe una longitud: [cuántos metros vale, su clave (ly, au, km) o su símbolo del SI]. Para
     quien dice dos longitudes juntas, o una con su margen, y las quiere en la misma: «entre 3,7 y 27 km», «4,4 ± 0,3 cm» */
  function lenUnit(m) {
    if (m >= LY * .9) return [LY, 'ly'];
    if (m >= AU * .999) return [AU, 'au'];
    if (m >= 1e4) return [1e3, 'km'];
    for (const [from, k, u] of SI_LEN) if (m >= from) return [1 / k, u];
    return [1, 'm'];
  }
  function fmtLen(m) {
    if (m >= LY * .9) return withWord(m / LY, 'ly');
    if (m >= AU * .999) return withWord(m / AU, 'au');
    if (m >= 1e4) return withWord(m / 1e3, 'km');
    for (const [from, k, u] of SI_LEN) if (m >= from) return withUnit(auto(m * k), u);
    return withUnit(sci(m), 'm');
  }
  /* duración en segundos con la unidad más legible, del attosegundo a los miles de millones de años */
  function fmtTime(s) {
    if (s < 1e-18) return withUnit(sci(s), 's');
    for (const [to, k, div, u] of TIMES) if (s < to) return withWord(s * k / div, u);
    const y = s / 31557600;
    return y < .999 ? withWord(s / 86400, 'd') : withWord(y, 'y');
  }

  /* frecuencia en hercios con el prefijo más legible y n cifras significativas (El espectro, Suma de ondas):
     «220 Hz», «44,1 kHz», «1,42 GHz»; desde 10¹⁵ Hz y por debajo de 1 Hz, notación científica */
  function fmtFreq(f, n = 3) {
    if (f >= FREQ_SCI * .9995) return withUnit(sci(f, n), 'Hz');
    for (const [k, u] of FREQ) if (f >= k * .9995) return withUnit(sig(f / k, n), u);
    return withUnit(sci(f), 'Hz');
  }
  /* porcentaje a partir de una fracción, con d decimales: pct(0.0895) → «9 %» en español, «9%» en inglés */
  const pct = (x, d = 0) => fixed(x * 100, d) + L.pct;
  /* frecuencia en hercios con d decimales y sin prefijos, para comparar dos notas cercanas (Por qué doce notas):
     «659,3 Hz» junto a «660,0 Hz» */
  const fmtHz = (f, d = 1) => withUnit(fixed(f, d), 'Hz');
  /* intervalo musical en cents con d decimales; con sign, el signo también cuando es positivo: «702,0 cents»,
     «+23,46 cents», «−5,38 cents». Si al redondear queda en cero, no lleva signo */
  function fmtCents(c, d = 1, sign = false) {
    const s = fixed(c, d), u = unitOf('cent');
    return (sign && c > 0 && Number(Math.abs(c).toFixed(d)) !== 0 ? '+' : '') + s + ' ' + (s === '1' ? u[0] : u[1]);
  }

  /* tiempo en microsegundos con d decimales (El reloj que adelanta): con su palabra, «38,6 microsegundos»; con sym,
     con el símbolo, «38,6 µs»; con sign, el signo también cuando es positivo: «+38,6 µs», «−7,2 µs». Si al redondear
     queda en cero, no lleva signo */
  function fmtMicro(s, d = 1, sign = false, sym = false) {
    const x = s * 1e6, t = fixed(x, d), u = unitOf('us');
    return (sign && x > 0 && Number(Math.abs(x).toFixed(d)) !== 0 ? '+' : '') + (sym ? withUnit(t, 'µs') : t + ' ' + (t === '1' ? u[0] : u[1]));
  }
  /* velocidad en metros por segundo, escrita en km/s con d decimales: «3,87 km/s» */
  const fmtSpeed = (v, d = 2) => withUnit(fixed(v / 1e3, d), 'km/s');
  /* duración en segundos, escrita en horas y minutos con los símbolos del SI: «11 h 58 min», «24 h», «45 min» */
  function fmtHM(s) {
    const m = Math.round(s / 60), h = Math.floor(m / 60), r = m % 60, hh = h ? withUnit(num(String(h)), 'h') : '';
    return h && !r ? hh : (h ? hh + ' ' : '') + withUnit(r, 'min');
  }

  /* velocidad en metros por segundo con la unidad más legible y tres cifras (El gemelo que vuelve más joven):
     «10 m/s», «250 m/s», «3,87 km/s», «192 km/s» */
  const fmtVel = v => v < 999.5 ? withUnit(sig(v, 3), 'm/s') : withUnit(sig(v / 1e3, 3), 'km/s');
  /* velocidad como fracción de la de la luz, con n cifras significativas: «0,8 c», «0,995 c», «0,338 c» */
  const fmtC = (beta, n = 3) => withUnit(sig(beta, n), 'c');
  /* duración en segundos con el símbolo más legible y tres cifras, del attosegundo a los días, para donde no cabe la
     palabra (los ejes de una gráfica): «1 fs», «83,5 ps», «7,21 µs», «1,67 s», «14,4 h». Con sign, lleva «+» */
  function fmtTimeSym(s, sign = false) {
    const a = Math.abs(s), pre = s < 0 ? '−' : sign && s > 0 ? '+' : '';
    for (const [to, k, u] of TSYM) if (a < to * .9995) return pre + withUnit(sig(a * k, 3), u);
    return pre + withUnit(sig(a / 86400, 3), 'd');
  }

  /* longitud de onda en nanómetros con d decimales (Por qué el cielo es azul): «477 nm», «476,2 nm» */
  const fmtNm = (nm, d = 0) => withUnit(fixed(nm, d), 'nm');
  /* luminancia en candelas por metro cuadrado, con tres cifras: «1 160 cd/m²», «4,37 cd/m²», «0,276 cd/m²» */
  const fmtLum = cd => withUnit(sig(cd, 3), 'cd/m²');
  /* ángulo en grados con d decimales, con su signo y sin espacio antes del símbolo: «60°», «−4°», «0,5°» */
  const fmtDeg = (x, d = 0) => fixed(x, d) + '°';
  /* temperatura en grados Celsius con d decimales (Relativa a qué): «20 °C», «22,4 °C». El símbolo es «°C» entero y va
     separado de la cifra, como el de cualquier unidad; el de un ángulo, «°» a secas, va pegado */
  const fmtTemp = (x, d = 0) => withUnit(fixed(x, d), '°C');

  /* cifras escritas a mano dentro de un texto, para que no se partan entre dos líneas: el espacio de los miles («13 800
     millones») pasa a ser fino y sin salto; el que va delante de «%», el de pct; el que va delante del símbolo de una unidad
     («600 nm»), el de withUnit, y los de una potencia («3,5 × 10⁸»), los de sci. En las fuentes se escriben con espacio
     normal. Un buscador que mire en estos textos tiene que igualar los tres espacios: se teclea el normal. */
  const prose = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1' + L.mil).replace(/(\d) %/g, '$1' + L.pct)
    .replace(/(\d) × (?=10[⁻⁰¹²³⁴-⁹])/g, '$1' + POR).replace(TYPED, '$1' + SP);

  return { lang, num, sci, sup, auto, fixed, sig, fmtCount, fmtMult: fmtCount, fmtTimes, withUnit, withWord, scaleOf, decimalsIn, fmtMa, fmtLen, lenUnit, fmtTime, fmtFreq, fmtHz, fmtCents, fmtMicro, fmtSpeed, fmtHM, fmtVel, fmtC, fmtTimeSym, fmtNm, fmtLum, fmtDeg, fmtTemp, pct, prose };
}
make.REG = REG;                          /* a la vista para las comprobaciones */
return make;
})();
