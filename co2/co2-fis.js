/* Cuentas de «Cuánto tarda en irse el CO₂». Funciones puras, sin DOM ni texto: se cargan igual en el navegador y en Node
   (co2-check.js las mide contra las cifras publicadas y contra otra implementación de la química).
     CO2.curva(c)             suma de exponenciales, como publican sus curvas los estudios
     CO2.pulso(tab, t)        de 100 unidades soltadas, cuántas siguen en el aire y cuántas han ido al mar y a la tierra
                              «a los t años» (de 0 a 1 000), con su margen: lo que dan los modelos
     CO2.antes(tab, t)        lo mismo, solo el aire, si se sueltan sobre el aire de antes de la industria
     CO2.cola(est, t)         lo que da un estudio largo, de 1 000 a 100 000 años
     CO2.banda(ests, t)       lo menos y lo más que dan varios
     CO2.granos(tab, ests, t) el reparto en 100 granos: en cada sitio, los seguros y los dudosos
     CO2.cuando(f, y, a, b)   en qué momento una curva que baja pasa por y
     CO2.mar(o)               la química del mar: qué parte de un pulso se queda en el aire cuando el mar entero y el aire
                              vuelven a estar en equilibrio
     CO2.azar(n), CO2.baraja(n, semilla)   azar con semilla
   Todas las partes van en tanto por ciento de lo que se soltó. El carbono, en GtC (miles de millones de toneladas de
   carbono); lo que hay en el aire, en ppm (partes por millón). */
const CO2 = (() => {
const PPM = 2.124;                       /* GtC que hay en una parte por millón: la cifra del Global Carbon Project */
const MASA = 44.009 / 12.011;            /* lo que pesa el CO₂ por lo que pesa su carbono */
const { exp, log, log10, sqrt, max, min, round } = Math;

/* ---------- curvas ---------- */
/* c = [a0, [a, τ], [a, τ], …]: a0 + Σ a·exp(−t/τ) */
const curva = c => t => c.reduce((s, p, i) => i ? s + p[0] * exp(-t / p[1]) : p, 0);
/* el valor de una serie de las tablas a los t años. Las fechas de la tabla están espaciadas por igual en el logaritmo y
   entre dos se va en línea recta; antes del primer año, en línea recta desde lo que vale el día que se suelta */
function serie(tab, v, t, cero) {
  if (t < 1) return cero + (v[0] - cero) * max(0, t);
  const x = min(max(log10(t) * tab.porDecada - tab.desde, 0), v.length - 1), i = min(Math.floor(x), v.length - 2), w = x - i;
  return v[i] * (1 - w) + v[i + 1] * w;
}
function pulso(tab, t) {
  const o = {}; for (const [k, cero] of [['aire', 100], ['mar', 0], ['tierra', 0]]) { o[k] = serie(tab, tab[k], t, cero); o[k + 'D'] = serie(tab, tab[k + 'D'], t, 0); }
  return o;
}
const antes = (tab, t) => ({ aire: serie(tab, tab.antes, t, 100), aireD: serie(tab, tab.antesD, t, 0) });
/* Un estudio largo da su curva como suma de exponenciales (c), que se pasa a tanto por ciento de lo emitido con k; o
   unas pocas fechas (puntos), que se unen con rectas en el logaritmo del tiempo */
function cola(e, t) {
  if (!e.puntos) return 100 * (e.k || 1) * curva(e.c)(t);
  const P = e.puntos, i = max(0, min(P.length - 2, P.findIndex(p => t < p[0]) < 0 ? P.length - 2 : P.findIndex(p => t < p[0]) - 1));
  const w = log(t / P[i][0]) / log(P[i + 1][0] / P[i][0]); return P[i][1] * (1 - w) + P[i + 1][1] * w;
}
function banda(ests, t) { const v = ests.map(e => cola(e, t)); return { min: min(...v), max: max(...v) }; }
/* f baja al crecer t: el momento, entre a y b, en que vale y */
function cuando(f, y, a, b) { for (let i = 0; i < 80; i++) { const m = sqrt(a * b); if (f(m) > y) a = m; else b = m; } return sqrt(a * b); }

/* ---------- cien granos ---------- */
/* El reparto de los 100 granos en el momento t: en cada sitio, [los seguros, los dudosos]. Hasta los 1 000 años, cada
   sitio tiene tantos como dice la media de los modelos, y los seguros son los que quedan aun quitándole el margen. Las
   tres medias no suman 100 justos (son de conjuntos de modelos algo distintos): el aire lleva los suyos, y los demás se
   reparten entre el mar y la tierra en proporción. Después de los 1 000 años los estudios solo dicen lo que queda en el
   aire: los seguros son los del que menos deja; los dudosos, los que faltan hasta el que más, y el resto (`fuera`) está
   en el mar, en la tierra o en la roca, sin repartir. */
function granos(tab, ests, t) {
  if (t > 1000) { const b = banda(ests, t), a = round(b.min), z = round(b.max); return { aire: [a, z - a], mar: [0, 0], tierra: [0, 0], fuera: 100 - z }; }
  const p = pulso(tab, t), a = round(p.aire), m = p.mar + p.tierra ? round((100 - a) * p.mar / (p.mar + p.tierra)) : 0, l = 100 - a - m;
  const parte = (n, v, d) => { const s = min(n, max(0, round(v - d))); return [s, n - s]; };
  return { aire: parte(a, p.aire, p.aireD), mar: parte(m, p.mar, p.marD), tierra: parte(l, p.tierra, p.tierraD), fuera: 0 };
}

/* ---------- la química del mar ---------- */
/* Las constantes del equilibrio del CO₂ en agua de mar a Tc grados y salinidad S, en la superficie y con la escala total
   de pH: la solubilidad (Weiss, 1974); las dos disociaciones del ácido carbónico (Lueker, Dickson y Keeling, 2000); la
   del ácido bórico (Dickson, 1990); la del agua (Millero, 1995), y el boro que hay (Uppström, 1974), en µmol/kg. Son las
   que recoge la guía de Dickson, Sabine y Christian (2007), capítulo 5 */
function constantes(Tc, S) {
  const T = Tc + 273.15, r = sqrt(S), lT = log(T);
  return {
    K0: exp(-60.2409 + 9345.17 / T + 23.3585 * log(T / 100) + S * (0.023517 - 0.023656 * T / 100 + 0.0047036 * (T / 100) ** 2)),
    K1: 10 ** -(3633.86 / T - 61.2172 + 9.6777 * lT - 0.011555 * S + 0.0001152 * S * S),
    K2: 10 ** -(471.78 / T + 25.929 - 3.16967 * lT - 0.01781 * S + 0.0001122 * S * S),
    KB: exp((-8966.9 - 2890.53 * r - 77.942 * S + 1.728 * S * r - 0.0996 * S * S) / T + 148.0248 + 137.1942 * r + 1.62142 * S - (24.4344 + 25.085 * r + 0.2474 * S) * lT + 0.053105 * r * T),
    KW: exp(148.9652 - 13847.26 / T - 23.6521 * lT + (118.67 / T - 5.977 + 1.0495 * lT) * r - 0.01615 * S),
    B: 415.7 * S / 35,
  };
}
/* Un mar homogéneo y el aire que tiene encima. o: { T, S, TA, kg, ppm }: temperatura (°C), salinidad, alcalinidad
   (µmol/kg), masa (kg) y las ppm que había cuando todo estaba en equilibrio, antes de empezar a emitir.
   Devuelve:
     estado(p, ta)      lo que hay disuelto con p ppm encima: co2 (el gas), hco3, co3 (el carbonato) y dic, su suma, en
                        µmol/kg; y el pH
     emitido(p)         GtC que hay que haber soltado para que el aire y el mar, ya en equilibrio, estén con p ppm
     disuelve()         qué parte de un pulso se queda en el aire si el mar solo disolviera el gas, sin reaccionar
     reacciona(p, E)    con su química: se sueltan E GtC sobre un aire de p ppm. { queda, ppm, co3 }
     caliza(p, E)       y si además se disuelve caliza hasta reponer el carbonato que había antes de empezar a emitir.
                        { queda, disuelta }, con la caliza disuelta en GtC
   Es la cuenta de lo que pasa en el mar, y nada más: ni la tierra ni el calentamiento, ni cuánto tarda. */
function mar({ T, S, TA, kg, ppm }) {
  const k = constantes(T, S), GT = 12.011e-21 * kg;            /* GtC de 1 µmol/kg en todo el mar */
  const mitad = (f, a, b) => { for (let i = 0; i < 42; i++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } return (a + b) / 2; };   /* f crece */
  const resto = h => k.B * k.KB / (k.KB + h) + 1e6 * (k.KW / h - h);                       /* la alcalinidad que no es de los carbonatos */
  function estado(p, ta = TA) {
    const co2 = k.K0 * p, h = 10 ** -mitad(q => { const x = 10 ** -q, b = k.K1 * co2 / x; return b + 2 * k.K2 * b / x + resto(x) - ta; }, 6, 10);
    const hco3 = k.K1 * co2 / h, co3 = k.K2 * hco3 / h;
    return { co2, hco3, co3, dic: co2 + hco3 + co3, pH: -log10(h) };
  }
  const base = estado(ppm), emitido = p => PPM * (p - ppm) + GT * (estado(p).dic - base.dic);
  const disuelve = () => 100 * PPM / (PPM + GT * k.K0);
  function reacciona(p, E) {
    const total = emitido(p) + E, q = mitad(x => emitido(x) - total, p, p + E / PPM);
    return { queda: 100 * PPM * (q - p) / E, ppm: q, co3: 100 * estado(q).co3 / base.co3 };
  }
  /* con el carbonato en su valor de siempre, el pH sale de lo que hay en el aire, y de ahí la alcalinidad: la caliza
     disuelta es la mitad de la que falta. Trae consigo su propio carbono, que no cuenta como emitido */
  function repuesto(p) {
    const co2 = k.K0 * p, h = sqrt(k.K1 * k.K2 * co2 / base.co3), hco3 = k.K1 * co2 / h, x = (hco3 + 2 * base.co3 + resto(h) - TA) / 2;
    return { caliza: GT * x, emitido: PPM * (p - ppm) + GT * (co2 + hco3 + base.co3 - base.dic - x) };
  }
  function caliza(p, E) {
    const ya = emitido(p), en = c => mitad(x => repuesto(x).emitido - c, ppm - 1, ppm + 1 + c / PPM), a = en(ya), b = en(ya + E);
    return { queda: 100 * PPM * (b - a) / E, ppm: b, disuelta: repuesto(b).caliza };
  }
  return { k, GT, base, estado, emitido, disuelve, reacciona, caliza };
}

/* ---------- azar ---------- */
/* números entre 0 y 1, los mismos para la misma semilla (mulberry32) */
function azar(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* los números de 0 a n − 1, en un orden al azar */
function baraja(n, semilla) { const r = azar(semilla), v = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; }

return { PPM, MASA, curva, serie, pulso, antes, cola, banda, cuando, granos, constantes, mar, azar, baraja };
})();
