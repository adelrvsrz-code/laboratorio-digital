/* Cuentas de «Qué verían hoy de nosotros». Funciones puras, sin DOM ni texto: se cargan igual en el navegador y en Node
   (mirada-check.js las mide contra valores publicados y contra otro camino). El universo (cuánto ha viajado la luz que llega
   hoy a un sitio lejano) es el de la base: base/base-cosmos.js, que se le pasa a quien lo necesita.
     MIRADA.AL, UA, PC, ANO, DIA         el año luz, la unidad astronómica y el pársec, en metros; el año juliano y el día, en segundos
     MIRADA.KR                           el 1,22 del criterio de Rayleigh: el primer cero de la mancha de difracción de un espejo redondo
     MIRADA.anoDecimal(ms)               un instante del reloj (milisegundos, como los de Date) como año con decimales
     MIRADA.aAnoDecimal(fecha)           [año, mes, día], [año, mes] o [año] como año con decimales: lo más pronto que cabe en esa fecha
     MIRADA.lugar(g, hoy, K)             un lugar de los datos, con su distancia de hoy en años luz y los años que ha viajado la
                                         luz que llega allí: { d, dlo, dhi, t, tlo, thi, centro, medida, otra }
     MIRADA.espejo(tam, d, onda, z)      el diámetro del espejo que separa dos puntos a tam metros uno de otro desde d metros
     MIRADA.separa(D, d, onda, z)        lo que separa un espejo de D metros desde d metros
     MIRADA.fotones(tierra)              los fotones de luz del Sol que la Tierra devuelve al espacio cada segundo
     MIRADA.llegan(n, D, d, z)           de n fotones por segundo repartidos por igual, los que recoge un espejo de D metros a d metros
                                         (z, en las tres: el desplazamiento al rojo, si el universo se ha estirado por el camino)
     MIRADA.contraste(tierra)            cuántas veces brilla menos la Tierra que el Sol, vista de lado (media Tierra iluminada)
     MIRADA.senal(s, hoy, K, suceso)     una señal de la sala 3: { alcance, frente, flo, fhi, visible } en años luz
     MIRADA.veredicto(d, s)              qué pasa con esa señal a d años luz: 'si', 'debil', 'aun' o 'lejos'
     MIRADA.hay(tlo, thi, de, a)         si un momento, con su margen, cae dentro de un periodo: 'si', 'quiza' o 'no'
     MIRADA.casilla(x, m), enCasilla(i, m)   la casilla de un mando para un valor, y el valor de una casilla
   Las distancias medidas (paralajes, pársecs) se toman como la distancia de hoy, y los años de viaje de la luz, iguales a sus
   años luz: hasta el cúmulo de Coma, lo que el universo se estira por el camino cambia la cuenta un 1,3 % como mucho, menos
   que el margen de la propia distancia. Donde solo hay desplazamiento al rojo, las dos cosas salen del modelo. */
const MIRADA = (() => {
const C = 299792458, ANO = 31557600, DIA = 86400, AL = C * ANO, UA = 149597870700, PC = 3.0856775814913673e16;
const KR = 3.8317059702075125 / Math.PI;                 /* el primer cero de la función de Bessel J₁, entre π: 1,21967 */
const KB = 1.380649e-23;                                 /* constante de Boltzmann, J/K (exacta desde 2019) */
const FOTON = Math.PI ** 4 / (30 * 1.2020569031595942);  /* la energía media de un fotón de un cuerpo negro, en veces kT: π⁴/(30·ζ(3)) = 2,701 */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cuad = (...v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0));

/* un instante como año con decimales: la parte del año que ha pasado, con lo que dura ese año */
function anoDecimal(ms) {
  const f = new Date(ms), y = f.getFullYear(), a = new Date(y, 0, 1).getTime(), b = new Date(y + 1, 0, 1).getTime();
  return y + (ms - a) / (b - a);
}
/* una fecha de los datos, como año con decimales: el principio de ese día, de ese mes o de ese año, que es lo más pronto
   que pudo ser. Sin horas: no depende del huso de quien mira */
const bisiesto = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
function aAnoDecimal(f) {
  const [y, m = 1, d = 1] = f, meses = [31, bisiesto(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let n = d - 1; for (let i = 0; i < m - 1; i++) n += meses[i];
  return y + n / (bisiesto(y) ? 366 : 365);
}

/* El margen de una cifra de los datos: [hacia abajo, hacia arriba]. e: simétrico, o dos que se suman en cuadratura; mas y
   menos, si no lo es. */
function margen(o) {
  if (o.mas != null) return [o.menos, o.mas];
  const e = Array.isArray(o.e) ? cuad(...o.e) : o.e || 0; return [e, e];
}
/* una distancia medida, en años luz: [la más corta, la central, la más larga] */
function medida(o, hoy) {
  if (o.pc != null) { const [ab, ar] = margen(o); return [o.pc - ab, o.pc, o.pc + ar].map(v => v * PC / AL); }
  /* una paralaje p, en milésimas de segundo de arco: 1000/p pársecs, con el mismo margen relativo. Si es de otro año y la
     estrella se acerca o se aleja, lo que ha andado desde entonces, en línea recta */
  const d = 1000 / o.plx * PC / AL, anda = o.epoca != null ? o.vr * 1e3 * (hoy - o.epoca) * ANO / AL : 0;
  const m = cuad(d * o.e / o.plx, o.epoca != null ? o.evr * 1e3 * (hoy - o.epoca) * ANO / AL : 0);
  return [d + anda - m, d + anda, d + anda + m];
}
function lugar(g, hoy, K) {
  let d, dlo, dhi, t, tlo, thi, centro = true, med = false, otra = null;
  if (g.borde) { d = dlo = dhi = K.borde; t = tlo = thi = K.edad; }
  else if (g.z != null) {
    const r = K.deZ(g.z), a = K.deZ(g.z - (g.zmenos || 0)), b = K.deZ(g.z + (g.zmas || 0));
    d = r.d; dlo = a.d; dhi = b.d; t = r.t; tlo = a.t; thi = b.t;
  } else {
    if (g.km) { [dlo, d, dhi] = g.km.map(v => v == null ? null : v * 1e3 / AL); if (d == null) { d = (dlo + dhi) / 2; centro = false; } }
    else if (g.dias != null) d = dlo = dhi = g.dias * DIA / ANO;
    else { [dlo, d, dhi] = medida(g, hoy); med = true; }
    if (g.otra) { const o = medida(g.otra, hoy); otra = { d: o[1], dlo: o[0], dhi: o[2] }; dlo = Math.min(dlo, o[0]); dhi = Math.max(dhi, o[2]); }
    t = d; tlo = dlo; thi = dhi;                           /* los años de viaje, iguales a los años luz */
  }
  return { id: g.id, c: g.c, d, dlo, dhi, t, tlo, thi, centro, medida: med, otra, modelo: g.z != null || !!g.borde };
}

/* El criterio de Rayleigh: un espejo redondo de D metros separa, a d metros, dos puntos que estén a 1,22·λ·d/D uno de otro.
   Sin atmósfera y con el espejo entero, sin huecos. La longitud de onda es la que recoge el espejo.
   Si el universo se ha estirado 1 + z veces mientras la luz viajaba, lo que se mira estaba más cerca cuando la luz salió, y
   se ve 1 + z veces mayor de lo que tocaría a la distancia de hoy, d: la cuenta va con d/(1 + z), que es lo que los
   astrónomos llaman distancia de diámetro angular. */
const espejo = (tam, d, onda, z = 0) => KR * onda * d / ((1 + z) * tam);
const separa = (D, d, onda, z = 0) => KR * onda * d / ((1 + z) * D);

/* La luz del Sol que la Tierra devuelve: la que le cae encima (la irradiancia por el círculo que tapa) por su albedo de
   Bond. En fotones, con el fotón medio de un cuerpo negro a la temperatura del Sol. Es un orden de magnitud: ni la luz
   devuelta tiene ese reparto de colores ni sale por igual en todas direcciones. */
const potencia = t => t.irradiancia * Math.PI * t.radio * t.radio * t.bond;
const fotones = t => potencia(t) / (FOTON * KB * t.tSol);
/* n · (π·D²/4) / (4·π·d²): se reparten por una esfera con el radio de hoy. Y si el universo se ha estirado 1 + z veces por
   el camino, llegan 1 + z veces más espaciados de como salieron. */
const llegan = (n, D, d, z = 0) => n * D * D / (16 * d * d * (1 + z));
/* Vista de lado, con media cara iluminada, una esfera que devuelve la luz por igual brilla 1/π de lo que brilla de frente,
   que es su albedo geométrico por (radio/distancia al Sol)². */
const contraste = t => Math.PI / (t.geometrico * (t.radio / UA) ** 2);

/* Una señal: hasta dónde se notaría (alcance) y hasta dónde ha llegado (frente, con flo y fhi si su fecha tiene margen), en
   años luz. Sin fecha, el frente es infinito: no se sabe por dónde va, solo que ha pasado de su alcance. suceso: lo que hace
   del de «Hace cuánto» del que sale, { t, viejo, joven }, en años; su frente sale del modelo del universo. */
function senal(s, hoy, K, suceso) {
  const alcance = s.pc != null ? s.pc * PC / AL : s.alcance;
  if (s.suceso) return { id: s.id, alcance, frente: K.dDeT(suceso.t), flo: K.dDeT(suceso.joven), fhi: K.dDeT(suceso.viejo), visible: K.dDeT(s.visible) };
  const frente = s.desde ? hoy - aAnoDecimal(s.desde) : Infinity;
  return { id: s.id, alcance, frente, flo: frente, fhi: frente, visible: null };
}
/* a d años luz: se notaría (ha llegado y está dentro del alcance), llega pero demasiado débil, aún no ha llegado o, si no
   se sabe por dónde va, queda más lejos de donde se notaría */
const veredicto = (d, s) => d > s.frente ? 'aun' : d <= s.alcance ? 'si' : isFinite(s.frente) ? 'debil' : 'lejos';

/* si un momento de hace entre tlo y thi años cae en un periodo que va de hace `de` años a hace `a` (de > a) */
const hay = (tlo, thi, de, a) => tlo >= a && thi <= de ? 'si' : thi < a || tlo > de ? 'no' : 'quiza';

/* los mandos: de un valor a su casilla, y de una casilla a su valor */
const casilla = (x, m) => clamp(Math.round((x - m.min) / m.paso), 0, Math.round((m.max - m.min) / m.paso));
const enCasilla = (i, m) => Number((m.min + i * m.paso).toFixed(6));

return { C, ANO, DIA, AL, UA, PC, KR, KB, FOTON, anoDecimal, aAnoDecimal, margen, medida, lugar, espejo, separa, potencia, fotones, llegan, contraste, senal, veredicto, hay, casilla, enCasilla };
})();
