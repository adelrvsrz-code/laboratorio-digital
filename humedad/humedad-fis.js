/* Física de «Relativa a qué»: cuánta agua hay, como vapor, en un espacio cerrado; cuánta habría con agua de sobra; y qué le
   pasa a un aire cuando se le cambia la temperatura. Funciones puras, sin DOM y sin leer los datos: se cargan igual en el
   navegador y en Node (humedad-check.js). Las temperaturas entran y salen en grados Celsius; las presiones, en pascales; el
   agua, en gramos por metro cúbico.

   La presión de vapor. Sobre agua líquida, el vapor llega a una presión que solo depende de la temperatura. Es la de la
   formulación industrial de IAPWS (IAPWS-IF97, región 4): la ecuación 30 da la presión a partir de la temperatura y la 31,
   la temperatura a partir de la presión; una es la inversa exacta de la otra. Valen desde 273,15 K, o sea, desde 0 °C: por
   debajo el agua puede estar helada y la cuenta es otra, que esta exposición no hace.
       «Revised Release on the IAPWS Industrial Formulation 1997 for the Thermodynamic Properties of Water and Steam»,
       Lucerna, agosto de 2007; ecuaciones 30 y 31, tabla 34 (coeficientes) y tablas 35 y 36 (valores de verificación).

   El aire. Con aire encima, a una atmósfera, la presión de vapor en equilibrio es un poco mayor: se multiplica por un factor
   que entre 0 y 40 °C va de 1,0039 a 1,0047. Es el ajuste de Greenspan a los cálculos de Hyland:
       L. Greenspan, «Functional equations for the enhancement factors for CO2-free moist air», Journal of Research of the
       National Bureau of Standards 80A (1976), 41-44; ecuaciones 1 a 3 y tabla 1 (sobre agua, de 0 a 100 °C).
   Se toma siempre a una atmósfera. En la caja de la sala 1, que está cerrada, la presión del aire sube al calentarla (un
   10,6 % de 10 a 40 °C) y el factor con ella: lo que se deja de contar no llega al 0,05 % (humedad-check.js lo acota).

   De la presión a los gramos. El vapor se trata como un gas ideal, con aire y sin él, y así la humedad relativa, que se
   define con presiones, es también lo que hay en gramos partido por lo que habría con agua de sobra. Frente a un programa
   de referencia (CoolProp 8.2.0, con sus valores tecleados en humedad-check.js), la cuenta con aire se queda entre un 0,06
   y un 0,10 % por debajo de 0 a 40 °C; sin aire, donde el vapor a solas se parece menos a un gas ideal, entre un 0,06 y un
   0,29 %. */
const HUM = (() => {
'use strict';
const K0 = 273.15;                     /* 0 °C, en kelvin */
const ATM = 101325;                    /* una atmósfera, Pa */
const R = 8.314462618;                 /* constante de los gases, J/(mol·K): exacta desde 2019 */
const M = 0.01801528;                  /* masa molar del agua, kg/mol */
const RV = R / M;                      /* constante del vapor de agua, J/(kg·K) */
const T_MAX = 100;                     /* hasta dónde vale el factor del aire, °C; la exposición llega a 40 */

/* ---------- la presión de vapor del agua (IAPWS-IF97, región 4) ---------- */
const N = [0, 0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.12020824702470e5, -0.32325550322333e7,
  0.14915108613530e2, -0.48232657361591e4, 0.40511340542057e6, -0.23855557567849, 0.65017534844798e3];
/* ecuación 30: presión de vapor, en Pa, a T kelvin */
function pSatK(T) {
  const th = T + N[9] / (T - N[10]);
  const A = th * th + N[1] * th + N[2], B = N[3] * th * th + N[4] * th + N[5], C = N[6] * th * th + N[7] * th + N[8];
  const r = 2 * C / (-B + Math.sqrt(B * B - 4 * A * C));
  return r * r * r * r * 1e6;
}
/* ecuación 31: temperatura, en kelvin, a la que la presión de vapor es p, en Pa */
function tSatK(p) {
  const be = Math.pow(p / 1e6, .25);
  const E = be * be + N[3] * be + N[6], F = N[1] * be * be + N[4] * be + N[7], G = N[2] * be * be + N[5] * be + N[8];
  const D = 2 * G / (-F - Math.sqrt(F * F - 4 * E * G));
  return (N[10] + D - Math.sqrt((N[10] + D) * (N[10] + D) - 4 * (N[9] + N[10] * D))) / 2;
}
const pSat = t => pSatK(t + K0), tSat = p => tSatK(p) - K0;

/* ---------- el aire (Greenspan, 1976) ---------- */
const GA = [3.53624e-4, 2.93228e-5, 2.61474e-7, 8.57538e-9], GB = [-10.7588, 6.32529e-2, -2.53591e-4, 6.33784e-7];
/* por cuánto se multiplica la presión de vapor cuando sobre el agua hay aire a la presión P, a t °C */
function fAire(t, P = ATM) {
  let al = 0, be = 0;
  for (let i = 3; i >= 0; i--) { al = al * t + GA[i]; be = be * t + GB[i]; }
  const es = pSat(t);
  return Math.exp(al * (1 - es / P) + Math.exp(be) * (P / es - 1));
}

/* ---------- con agua de sobra ---------- */
/* la presión del vapor cuando queda agua líquida, a t °C: el tope. Con aire a una atmósfera o, si sinAire, sin él */
const pTope = (t, sinAire) => pSat(t) * (sinAire ? 1 : fAire(t));
/* gramos de vapor en un metro cúbico cuando su presión es e, a t °C */
const gramos = (e, t) => 1000 * e / (RV * (t + K0));
/* gramos por metro cúbico con agua de sobra */
const tope = (t, sinAire) => gramos(pTope(t, sinAire), t);
/* La temperatura a la que el tope vale g gramos por metro cúbico. El tope crece siempre con la temperatura: se busca partiendo
   el intervalo por la mitad hasta agotar las cifras. Fuera de lo que cubren las fórmulas (de 0 a 100 °C), NaN. */
function tDeTope(g, sinAire) {
  let a = 0, b = T_MAX;
  if (!(g >= tope(a, sinAire) && g <= tope(b, sinAire))) return NaN;
  for (let i = 0; i < 80 && b - a > 1e-13; i++) { const m = (a + b) / 2; if (tope(m, sinAire) < g) a = m; else b = m; }
  return (a + b) / 2;
}
/* El punto de rocío de un aire, a una atmósfera, cuyo vapor tiene la presión e: la temperatura a la que ese vapor sería el
   tope. Sin el factor del aire sería la ecuación 31 tal cual; con él se repite unas pocas veces, porque el factor apenas cambia
   con la temperatura. Si queda bajo cero, NaN: ahí lo que aparece es escarcha, y no se cuenta. */
function rocio(e) {
  if (!(e >= pTope(0, false))) return NaN;
  let t = tSat(e);
  for (let i = 0; i < 20; i++) { const u = tSat(e / fAire(t)); if (Math.abs(u - t) < 1e-12) { t = u; break; } t = u; }
  return Math.max(0, t);
}

/* ---------- sala 1: una caja cerrada con agua ---------- */
/* Un metro cúbico cerrado, con `agua` gramos de agua dentro, a t °C y con todo el tiempo del mundo. Mientras quede líquido, el
   vapor está en su tope y lo demás sigue en el plato; cuando no queda, todo está en el aire y el tope sigue subiendo solo.
     tope   gramos que habría en el aire con agua de sobra      aire   gramos que hay       plato  gramos que siguen líquidos
     hr     humedad relativa, en tanto por ciento               falta  gramos que faltan para el tope */
function caja(t, agua, sinAire) {
  const tp = tope(t, sinAire), aire = Math.min(agua, tp);
  return { tope: tp, aire, plato: agua - aire, hr: aire < tp ? 100 * aire / tp : 100, falta: tp - aire };
}
/* la temperatura a la que se acaba el plato: la que pone el tope en toda el agua de la caja */
const finPlato = (agua, sinAire) => tDeTope(agua, sinAire);

/* ---------- sala 2: el mismo aire, a otra temperatura ---------- */
/* Un metro cúbico de aire a t1 °C y con una humedad relativa h1 (en tanto por ciento) se lleva a t2 °C sin cambiarle la
   presión, que es la de fuera: una atmósfera. Al calentarlo se dilata y al enfriarlo se encoge, pero lleva la misma agua, y
   la presión de su vapor no cambia mientras no se condense nada. Si al enfriarlo esa presión pasa del tope, lo que sobra se
   queda en gotas: el vapor baja al tope y el aire seco, que no se pierde, ocupa lo que le toca.
     e      presión del vapor al principio, Pa      g      gramos de agua que lleva      td     su punto de rocío, °C
     hr     humedad relativa al final               V      metros cúbicos que ocupa al final
     aire   gramos que siguen en el aire            rocio  gramos que se han quedado en gotas
     tope1, tope2   gramos que llevaría con agua de sobra, al principio y al final (en lo que ocupa entonces)
     moja   si se ha condensado algo */
function mismo(t1, h1, t2) {
  const e = h1 / 100 * pTope(t1, false), g = gramos(e, t1), p2 = pTope(t2, false), td = rocio(e), T1 = t1 + K0, T2 = t2 + K0;
  const tope1 = tope(t1, false);
  if (e <= p2 * (1 + 1e-12)) { const V = T2 / T1; return { e, g, td, tope1, moja: false, hr: Math.min(100, 100 * e / p2), V, aire: g, rocio: 0, tope2: tope(t2, false) * V }; }
  const V = T2 / T1 * (ATM - e) / (ATM - p2), aire = gramos(p2, t2) * V;
  return { e, g, td, tope1, moja: true, hr: 100, V, aire, rocio: g - aire, tope2: aire };
}

/* ---------- la casilla justa ---------- */
/* Lo que se busca con un mando (el momento en que se acaba el plato, el punto de rocío) no cae en uno de sus pasos. La casilla
   más cercana da ese valor, justo, y las demás, lo que marcan: así se llega con el dedo, con las flechas y con un enlace. */
const casilla = (x, paso) => Math.round(x / paso) * paso;
const enCasilla = (marca, buscado, paso) => isFinite(buscado) && casilla(buscado, paso) === marca ? buscado : marca;

/* ---------- lo que se ve ---------- */
/* El porcentaje, como se enseña: sin decimales, salvo donde el redondeo diría otra cosa. Una humedad que no llega al 100 %
   no se enseña como «100 %» (se queda, como mucho, en «99,9 %»), ni una que no es nula, como «0 %»: en esos dos extremos
   lleva un decimal. Devuelve [valor, decimales]. */
function porCiento(hr) {
  if (hr >= 100) return [100, 0];
  const r = Math.round(hr);
  if (r >= 100) return [Math.min(99.9, Math.round(hr * 10) / 10), 1];
  if (r <= 0) return [Math.max(.1, Math.round(hr * 10) / 10), 1];
  return [r, 0];
}
/* Los gramos que se dicen son los granos que se dibujan. Las cifras en gramos de una escena (`dice`) salen de contar sus
   granos, y no de redondear cada una por su cuenta: redondeadas una a una, tres cifras que tienen que sumar dejan de
   hacerlo en una de cada cuatro escenas de la sala 2 (4,9 g que hay y 13,8 g que faltan no son los 18,6 g que habría). Se
   redondea al grano lo que tiene nombre propio (el agua que lleva el aire, la que habría con agua de sobra, el rocío), y lo
   que es una resta (lo que queda en el plato, lo que falta, lo que sigue en el aire cuando sobra) es la resta de los
   granos: puede apartarse de su valor exacto hasta un grano, que es lo que el dibujo distingue. El porcentaje no sale de
   los granos: es el de la cuenta exacta. */
const deGranos = (k, grano) => k * grano;

/* La sala 1 con el mando de temperatura en la casilla `marca`, que va de `paso` en `paso` grados: si esa casilla es la más
   cercana al momento en que se acaba el plato, la escena es la de ese momento justo; si no, la de la casilla. A lo que da
   `caja` le añade: t, la temperatura de la escena; fin, a la que se acaba el plato; justo, si es esa; seca, si ya no queda
   agua líquida. Y los granos de `grano` gramos: n, los que hay en la caja, que siempre son enteros; nAire, los que están en
   el aire (los demás, en el plato); nSitios, los sitios que se dibujan en el aire: los ocupados y, con la caja seca, los que
   faltan para el 100 %. Y lo que se dice en gramos, contado en esos granos (`dice`): aire, plato, tope y falta. */
function escenaCaja(marca, agua, sinAire, paso, grano) {
  const fin = finPlato(agua, sinAire), justo = isFinite(fin) && casilla(fin, paso) === marca, t = justo ? fin : marca, c = caja(t, agua, sinAire);
  if (justo) { c.tope = agua; c.aire = agua; c.plato = 0; c.hr = 100; c.falta = 0; }
  const seca = !justo && c.plato <= 0, n = Math.round(agua / grano), nAire = justo || seca ? n : Math.min(n, Math.round(c.aire / grano));
  const nSitios = seca ? Math.max(n, Math.round(c.tope / grano)) : nAire, g = k => deGranos(k, grano);
  return Object.assign(c, { t, fin, justo, seca, n, nAire, nSitios, dice: { aire: g(nAire), plato: g(n - nAire), tope: g(nSitios), falta: g(nSitios - nAire) } });
}
/* La sala 2 con el mando de «allí» en la casilla `marca`: si es la más cercana al punto de rocío de ese aire, la escena es la
   del punto de rocío justo. La excepción es la casilla de la temperatura de «aquí», que siempre es «la misma temperatura»:
   un aire casi saturado tiene el punto de rocío en esa misma casilla, y entonces ninguna lo da justo. A lo que da `mismo`
   le añade: t2, la temperatura de la escena; justo, si es el punto de rocío; igual, si es la de partida. Y los granos: n,
   los que lleva el aire; nSitios1, los sitios de la primera caja; nRocio, los que se quedan en gotas en la segunda; nAire2,
   los que siguen en su aire, que son los demás, para que no se pierda ninguno; nSitios2, los sitios de la segunda caja. Y
   lo que se dice en gramos, contado en esos granos (`dice`): agua, la que lleva el aire; falta1, lo que le falta «aquí»
   para el 100 %; aire2 y rocio, lo que sigue en el aire «allí» y lo que se queda en gotas; tope2 y falta2, lo que habría
   «allí» con agua de sobra, en lo que ocupa ese aire, y lo que le falta para tenerlo. */
function escenaAire(t1, h1, marca, paso, grano) {
  const td = rocio(h1 / 100 * pTope(t1, false)), justo = isFinite(td) && marca !== t1 && casilla(td, paso) === marca, t2 = justo ? td : marca, r = mismo(t1, h1, t2);
  if (justo) { r.moja = false; r.hr = 100; r.V = (t2 + K0) / (t1 + K0); r.aire = r.g; r.rocio = 0; r.tope2 = r.g; }
  if (marca === t1) r.hr = h1;      /* a la misma temperatura, la misma humedad: sin el último decimal de la división */
  const n = Math.round(r.g / grano), nRocio = r.moja ? Math.min(n, Math.round(r.rocio / grano)) : 0, nAire2 = n - nRocio;
  const nSitios1 = Math.max(n, Math.round(r.tope1 / grano)), nSitios2 = r.moja ? nAire2 : Math.max(n, Math.round(r.tope2 / grano)), g = k => deGranos(k, grano);
  return Object.assign(r, { t2, justo, igual: marca === t1, n, nSitios1, nRocio, nAire2, nSitios2,
    dice: { agua: g(n), falta1: g(nSitios1 - n), aire2: g(nAire2), rocio: g(nRocio), tope2: g(nSitios2), falta2: g(nSitios2 - nAire2) } });
}

return { K0, ATM, R, M, RV, N, T_MAX, pSatK, tSatK, pSat, tSat, fAire, pTope, gramos, tope, tDeTope, rocio, caja, finPlato, mismo, casilla, enCasilla, porCiento, escenaCaja, escenaAire };
})();
