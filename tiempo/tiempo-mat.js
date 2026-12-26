/* Cuentas de «Hace cuánto». Funciones puras, sin DOM ni texto: se cargan igual en el navegador y en Node
   (tiempo-check.js las mide contra casos con solución exacta).
     TMP.anoDecimal(fecha)            una fecha [año, mes, día] o [año] como año con decimales
     TMP.aAnos(suceso, hoy)           lo que hace de un suceso, en años: { t, viejo, joven, centro }
     TMP.comprimir(t, origen, total)  segundos que faltan para el final cuando todo lo que va del origen a hoy cabe en `total`
     TMP.partes(resto, unidad)        ese instante como fecha y hora del año, del día o de la hora comprimidos
     TMP.niveles(unidad)              las tiras de la sala 2: la unidad entera y, cada vez, el último trozo de la anterior
     TMP.nivelDe(resto, niveles)      la tira más fina en la que cabe un instante
     TMP.colocar(cosas, carriles, hueco)   reparte rótulos en carriles sin que se pisen
     TMP.limitar(c, z, eje)           una vista de la línea logarítmica, dentro de sus topes
     TMP.aLaVista(suceso, vista)      si asoma algo de un suceso en esa vista
     TMP.acercar(vista, f, sucesos, elegido, eje)   esa vista, `f` veces más ancha, sin quedarse sin sucesos
     TMP.decimales(suceso, k)         con cuántos decimales se escribe su fecha en unidades de `k` años */
const TMP = (() => {
const DIA = 86400;
const MESES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];            /* el año comprimido no es bisiesto */
const TOTAL = { ano: 365 * DIA, dia: DIA, hora: 3600 };                     /* segundos de cada unidad */
const BP = 1950, B2K = 2000;                                               /* el «presente» de las edades de radiocarbono y de los hielos */
const bisiesto = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/* Una fecha como año con decimales. [año, mes, día]: el mediodía de ese día. [año]: la mitad del año. Un año negativo
   es antes de Cristo, y como no hubo año cero, el 3300 a. C. es el −3299 de la cuenta de los astrónomos. */
function anoDecimal(f) {
  const [y, m, d] = f, a = y < 0 ? y + 1 : y;
  if (m == null) return a + .5;
  const lista = MESES.slice(); if (bisiesto(a)) lista[1] = 29;
  let n = d - .5; for (let i = 0; i < m - 1; i++) n += lista[i];
  return a + n / (bisiesto(a) ? 366 : 365);
}

/* Lo que hace de un suceso, en años contados desde `hoy` (un año con decimales). El suceso da su fecha como la
   publica su fuente, en una de estas formas:
     ma     millones de años            ka     miles de años
     bp     años antes de 1950 (edades de radiocarbono calibradas)
     b2k    años antes de 2000 (la cuenta de capas de los hielos de Groenlandia)
     ano    año del calendario; negativo, antes de Cristo
     fecha  [año, mes, día]
   El valor es un número, con su margen en e (o en mas y menos si no es simétrico: mas hacia lo antiguo), o un par
   [más antiguo, más reciente] cuando la fuente da un intervalo y no un valor central.
   Devuelve t, el valor central (o el centro del intervalo); viejo y joven, los extremos; centro, si la fuente da un
   valor central. En millones y en miles de años no se suma lo que va de la medida a hoy: es mucho menos que su margen. */
function aAnos(s, hoy) {
  const forma = ['ma', 'ka', 'bp', 'b2k', 'ano', 'fecha'].find(k => s[k] != null);
  if (!forma) throw new Error('aAnos: ' + s.id);
  if (forma === 'fecha') { const t = hoy - anoDecimal(s.fecha); return { t, viejo: t, joven: t, centro: true }; }
  const pasa = { ma: v => v * 1e6, ka: v => v * 1e3, bp: v => v + hoy - BP, b2k: v => v + hoy - B2K, ano: v => hoy - anoDecimal([v]) }[forma];
  const k = forma === 'ma' ? 1e6 : forma === 'ka' ? 1e3 : 1, v = s[forma];
  if (Array.isArray(v)) { const viejo = pasa(v[0]), joven = pasa(v[1]); return { t: (viejo + joven) / 2, viejo, joven, centro: false }; }
  const t = pasa(v), mas = (s.mas != null ? s.mas : s.e || 0) * k, menos = (s.menos != null ? s.menos : s.e || 0) * k;
  return { t, viejo: t + mas, joven: t - menos, centro: true };
}

/* Todo lo que va de un origen (hace `origen` años) a hoy, metido en `total` segundos: lo que falta para el final
   cuando ocurre algo de hace `t` años. Es una regla de tres, y se guarda así, como lo que falta: la fecha de un
   suceso reciente sería restar dos números casi iguales. */
const comprimir = (t, origen, total) => t / origen * total;

/* Fecha y hora de un instante al que le faltan `resto` segundos para el final de la unidad comprimida. ano: mes
   (0 a 11), dia (1 a 31), h, min, s. dia: h, min, s. hora: min, s. Los segundos, sin decimales y hacia abajo, como en
   un reloj; el final mismo es el último segundo. Aquí sí se resta del total: el error es de milmillonésimas de
   segundo y solo decide en qué segundo cae; lo fino se lee en `resto`. */
function partes(resto, unidad) {
  const total = TOTAL[unidad], inst = Math.min(Math.max(0, total - resto), total - 1e-6), o = { resto };
  let sod = inst;
  if (unidad === 'ano') {
    let d = Math.floor(inst / DIA); sod = inst - d * DIA;
    let m = 0; while (d >= MESES[m]) { d -= MESES[m]; m++; }
    o.mes = m; o.dia = d + 1;
  }
  if (unidad !== 'hora') { o.h = Math.floor(sod / 3600); sod -= o.h * 3600; }
  o.min = Math.floor(sod / 60); o.s = Math.floor(sod - o.min * 60);
  return o;
}

/* Las tiras de la sala 2. La primera es la unidad entera; cada una de las siguientes es el último trozo de la
   anterior, ampliado: del año, su último día; del día, su última hora; de la hora, su último minuto; del minuto, su
   último segundo. L: segundos comprimidos que abarca. */
const ESCALERA = [['ano', TOTAL.ano], ['dia', DIA], ['hora', 3600], ['min', 60], ['s', 1]];
const niveles = unidad => ESCALERA.slice(ESCALERA.findIndex(e => e[0] === unidad)).map(([id, L]) => ({ id, L }));
/* la tira más fina en la que cabe un instante al que le faltan `resto` segundos (−1 si no cabe ni en la primera) */
function nivelDe(resto, niv) { let j = -1; for (let i = 0; i < niv.length; i++) if (resto <= niv[i].L) j = i; return j; }

/* Reparte rótulos en carriles. cosas: [{ id, a, b }], cada una con el tramo que ocupa a lo largo del eje, ya en
   orden de preferencia. Cada una va al primer carril en el que no pisa a las ya puestas (dejando `hueco` entre
   ellas); la que no cabe en ninguno se queda sin carril (−1). Devuelve { id: carril }. */
function colocar(cosas, carriles, hueco = 0) {
  const puestas = Array.from({ length: Math.max(0, carriles) }, () => []), donde = {};
  for (const c of cosas) {
    donde[c.id] = -1;
    for (let k = 0; k < puestas.length; k++) {
      if (puestas[k].some(p => c.a < p.b + hueco && c.b > p.a - hueco)) continue;
      puestas[k].push(c); donde[c.id] = k; break;
    }
  }
  return donde;
}

/* Una vista de la línea: c, el centro, y z, las décadas que abarca de lado a lado, las dos en log₁₀ de años. No se
   acerca más de zMin ni se aleja más que el eje entero con un margen a cada lado (eje.aire, en fracción de lo visto). */
function limitar(c, z, eje) {
  const lo = Math.log10(eje.min), hi = Math.log10(eje.max), todo = (hi - lo) / (1 - 2 * eje.aire);
  z = Math.min(Math.max(z, eje.zMin), todo);
  const aire = z * eje.aire, cMin = lo + z / 2 - aire, cMax = hi - z / 2 + aire;
  return { c: cMin > cMax ? (lo + hi) / 2 : Math.min(Math.max(c, cMin), cMax), z };
}

/* Si en una vista asoma algo de un suceso: de lv a lj, los dos extremos de su barra en log₁₀ de años. La cuenta es la misma
   para dibujarlo y para decir en el pie si se ve: con un 2 % de más a cada lado, donde la barra ya no está pero aún se lee
   su nombre. */
const aLaVista = (e, v) => e.lj <= v.c + v.z * .52 && e.lv >= v.c - v.z * .52;

/* Acercar (f < 1) o alejar (f > 1) con un botón. Lo que no se mueve de su sitio no es el centro, donde puede no haber nada,
   sino un suceso: el elegido, si se ve, o el más cercano al centro. Por mucho que se acerque queda uno a la vista, y alejar
   deshace lo que hizo acercar. Si no se ve ninguno, el centro. */
function acercar(v, f, sucesos, elegido, eje) {
  const punto = e => Math.min(Math.max(v.c, e.lj), e.lv), lejos = e => Math.abs(punto(e) - v.c), hay = sucesos.filter(e => aLaVista(e, v));
  const e = hay.find(x => x.id === elegido) || hay.sort((a, b) => lejos(a) - lejos(b))[0], p = e ? punto(e) : v.c, z = limitar(v.c, v.z * f, eje).z;
  return limitar(p + (v.c - p) * z / v.z, z, eje);
}

/* Con cuántos decimales se escribe una fecha dada en millones de años cuando se cuenta en unidades de `k` años: un millón o,
   en inglés, también mil millones. Si el suceso dice con cuántos la publica su fuente (dec), con esos; si no, con los que hacen
   falta para que no se pierda ninguna cifra ni de la fecha ni de sus extremos, y los mismos en todas: «4.10–3.48 billion». */
function decimales(s, k) {
  const n = k / 1e6, cuantos = x => (String(Number((x / n).toPrecision(12))).split('.')[1] || '').length, v = [].concat(s.ma);
  if (s.dec != null) return s.dec + cuantos(1);
  if (v.length < 2) v.push(v[0] + (s.mas != null ? s.mas : s.e || 0), v[0] - (s.menos != null ? s.menos : s.e || 0));
  return Math.max(...v.map(cuantos));
}

return { DIA, MESES, TOTAL, BP, B2K, anoDecimal, aAnos, comprimir, partes, niveles, nivelDe, colocar, limitar, aLaVista, acercar, decimales };
})();
