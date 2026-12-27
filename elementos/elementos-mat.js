/* Cuentas de «Dónde se forjó cada elemento»: dónde va cada casilla de la tabla, cómo se reparte un elemento entre las
   fraguas y qué le da otro estudio, de qué está hecha una cosa (en masa y en átomos), qué parte de ella puso cada fragua y el mosaico en el
   que cada elemento ocupa lo que le toca. Funciones puras, sin DOM y sin leer los datos (se les pasan): se cargan
   igual en el navegador y en Node (elementos-check.js). */
const MAT = (() => {
'use strict';

/* ---------- la tabla ---------- */
/* Dónde va el elemento de número atómico Z en la tabla de 18 columnas: { col, fila }, contando desde 0. Las filas 0 a
   6 son los periodos; la 7 y la 8, los lantánidos y los actínidos, quince cada una, a partir de la columna 2. */
const FIN = [2, 10, 18, 36, 54, 86, 118];                    /* el último elemento de cada periodo */
function posicion(Z) {
  if (Z >= 57 && Z <= 71) return { col: Z - 55, fila: 7 };
  if (Z >= 89 && Z <= 103) return { col: Z - 87, fila: 8 };
  const fila = FIN.findIndex(f => Z <= f), n = Z - (fila ? FIN[fila - 1] + 1 : 1), largo = FIN[fila] - (fila ? FIN[fila - 1] : 0);
  if (largo === 2) return { col: n ? 17 : 0, fila };
  if (largo === 8) return { col: n < 2 ? n : n + 10, fila };
  if (largo === 18) return { col: n, fila };
  return { col: n < 2 ? n : n - 14, fila };                  /* periodos de 32: tras los quince de abajo, el hafnio va en la columna 3 */
}

/* ---------- el reparto ---------- */
/* Reparte 100 entre las claves de `partes` en múltiplos de `paso`, lo más cerca que se pueda de sus proporciones
   (método del resto mayor: a cada una, sus pasos enteros; los que faltan, a las que más cerca se quedaron del
   siguiente). Lo que se queda en cero no sale. */
function redondear(partes, paso) {
  const ks = Object.keys(partes).filter(k => partes[k] > 0), total = ks.reduce((s, k) => s + partes[k], 0), n = Math.round(100 / paso);
  const q = ks.map((k, i) => { const x = partes[k] / total * n, base = Math.floor(x + 1e-9); return { k, i, x, base, resto: x - base }; });
  const faltan = n - q.reduce((s, o) => s + o.base, 0);
  q.slice().sort((a, b) => b.resto - a.resto || b.x - a.x || a.i - b.i).slice(0, faltan).forEach(o => { o.base++; });
  const out = {};
  for (const o of q) if (o.base) out[o.k] = o.base * paso;
  return out;
}
/* El reparto de un elemento entre las fraguas, en tantos por ciento que suman 100: { fragua: % }. El escrito a mano,
   si lo tiene; si no, el que sale de sus fracciones s, r y p con la regla de los datos. null si no tiene ninguno. */
function reparto(sim, Z, D) {
  if (D.LIGEROS[sim]) return Object.assign({}, D.LIGEROS[sim]);
  const q = D.SRP[sim]; if (!q) return null;
  const R = D.REGLA, debil = Z >= R.debil[0] && Z <= R.debil[1], partes = {};
  const suma = (k, v) => { if (v > 0) partes[k] = (partes[k] || 0) + v; };
  suma(debil ? R.sDebil : R.s, q[0]); suma(R.r, q[1]); suma(R.p, q[2]);
  return redondear(partes, R.paso);
}

/* La fragua que más pone en un reparto; a partes iguales, la que va antes en el orden de las casillas. */
const mayor = (rep, D) => D.FRAGUAS.map(f => f.id).filter(k => rep[k]).sort((a, b) => rep[b] - rep[a])[0];
/* Lo que otro estudio le da a esa misma fragua: { f, v, de }. v, en %, redondeado como el reparto, o [del, al] si son varios
   modelos, que va como lo dan; de, quién lo dice. El escrito a mano, si lo hay; si no, el que sale de la segunda tabla, que
   solo separa las capturas rápidas de las lentas. null si no hay otro. */
function otro(sim, Z, D) {
  const rep = reparto(sim, Z, D), R = D.REGLA, q = D.OTRO[sim], r = D.SEGUNDA[sim], cerca = x => Math.round(x / R.paso + 1e-9) * R.paso;
  if (!rep || !q && r == null) return null;
  if (q) return { f: q[0], v: Array.isArray(q[1]) ? q[1].slice() : cerca(q[1]), de: q[2] };
  const f = mayor(rep, D); return { f, v: cerca((f === R.r ? r : 1 - r) * 100), de: D.FUENTES[D.FUENTES.length - 1] };
}

/* ---------- de qué está hecha una cosa ---------- */
/* «H2O» → { H: 2, O: 1 } */
function formula(s) {
  const out = {}; let resto = s;
  for (const m of s.matchAll(/([A-Z][a-z]?)(\d*)/g)) { out[m[1]] = (out[m[1]] || 0) + (m[2] ? Number(m[2]) : 1); resto = resto.replace(m[0], ''); }
  if (resto || !Object.keys(out).length) throw new Error('MAT.formula no sabe leer: ' + s);
  return out;
}
/* La abundancia que se toma de cada elemento del sistema solar: la de la fotosfera si la hay, salvo en los que el Sol
   ha ido gastando. */
function logeps(sim, SOLAR) {
  const q = SOLAR.logeps[sim];
  return q[0] == null || SOLAR.meteoritos.includes(sim) ? q[1] : q[0];
}
/* Fracción de la masa de una cosa que es cada elemento: { símbolo: fracción }, que suman 1.
   El sistema solar: hidrógeno y helio, los de la nube de la que se formó; el resto se reparte la fracción Z en
   proporción a su abundancia en número por su masa atómica. Las demás, de su receta. */
function masas(cosa, D) {
  const m = {}, suma = (el, v) => { m[el] = (m[el] || 0) + v; };
  if (cosa.solar) {
    const S = D.SOLAR, metal = Object.keys(S.logeps).filter(el => el !== 'H' && el !== 'He');
    const w = metal.map(el => 10 ** (logeps(el, S) - 12) * D.PESOS[el]), total = w.reduce((a, b) => a + b, 0);
    m.H = S.X; m.He = S.Y; metal.forEach((el, i) => { m[el] = S.Z * w[i] / total; });
  } else {
    for (const [f, cantidad] of cosa.receta) {
      const q = formula(f), M = Object.keys(q).reduce((s, el) => s + q[el] * D.PESOS[el], 0);
      for (const el of Object.keys(q)) suma(el, cantidad * q[el] * D.PESOS[el] / (cosa.unidad === 'moles' ? 1 : M));
    }
  }
  const total = Object.values(m).reduce((a, b) => a + b, 0);
  for (const el of Object.keys(m)) { if (!(m[el] >= 0) || !D.PESOS[el]) throw new Error('MAT.masas: falta en PESOS: ' + el); m[el] /= total; }
  return m;
}
/* de fracciones en masa a fracciones en número de átomos */
function atomos(m, PESOS) {
  const n = {}; let total = 0;
  for (const el of Object.keys(m)) { n[el] = m[el] / PESOS[el]; total += n[el]; }
  for (const el of Object.keys(n)) n[el] /= total;
  return n;
}
/* Qué parte de una cosa puso cada fragua: { fragua: fracción }. partes: { símbolo: fracción }; repartoDe(símbolo): el
   reparto de ese elemento, en %. */
function cuenta(partes, repartoDe) {
  const out = {};
  for (const el of Object.keys(partes)) { const r = repartoDe(el); for (const f of Object.keys(r)) out[f] = (out[f] || 0) + partes[el] * r[f] / 100; }
  return out;
}
/* Lo mismo para una sola fragua y con las cifras de los otros estudios: [del, al], iguales si ninguno da varios modelos. En cada
   elemento, la fragua que más pone lleva la suya y las demás se reparten lo que queda en la proporción de antes; si no había más, lo que
   pierde no se le da a ninguna, porque no se sabe de cuál es. otroDe(símbolo): lo que devuelve `otro`, o null si no hay con qué. */
function cuentaOtra(partes, repartoDe, otroDe, f) {
  const out = [0, 0];
  for (const el of Object.keys(partes)) {
    const r = repartoDe(el), o = otroDe(el), queda = o ? 100 - r[o.f] : 0;
    const l = !o ? [r[f] || 0] : [].concat(o.v).map(v => o.f === f ? v : queda ? (r[f] || 0) / queda * (100 - v) : 0);
    out[0] += partes[el] * Math.min(...l) / 100; out[1] += partes[el] * Math.max(...l) / 100;
  }
  return out;
}

/* ---------- el mosaico ---------- */
/* Reparte el rectángulo (x, y, w, h) entre los elementos de `items`, [{ id, v }] con v > 0 y de mayor a menor, de modo
   que cada uno ocupe un área proporcional a su v y las teselas salgan lo menos alargadas que se pueda (mosaico
   «cuadrado» de Bruls, Huizing y van Wijk). Devuelve { id: { x, y, w, h } }. */
function mosaico(items, x, y, w, h) {
  const out = {}, total = items.reduce((s, o) => s + o.v, 0);
  if (!(total > 0) || !(w > 0) || !(h > 0)) return out;
  const k = w * h / total;                                      /* área por unidad de v */
  /* la peor proporción de una fila de áreas `min` a `max` que suman `suma`, puesta a lo largo de un lado `lado` */
  const peor = (min, max, suma, lado) => Math.max(lado * lado * max / (suma * suma), suma * suma / (lado * lado * min));
  let i = 0, rx = x, ry = y, rw = w, rh = h;
  while (i < items.length) {
    const lado = Math.min(rw, rh); if (!(lado > 0)) break;
    let j = i, suma = 0, min = Infinity, max = 0;
    while (j < items.length) {
      const a = items[j].v * k;
      if (j > i && peor(Math.min(min, a), Math.max(max, a), suma + a, lado) > peor(min, max, suma, lado)) break;
      suma += a; min = Math.min(min, a); max = Math.max(max, a); j++;
    }
    const grosor = suma / lado; let p = 0;
    for (let q = i; q < j; q++) {
      const largo = items[q].v * k / grosor;
      out[items[q].id] = rw >= rh ? { x: rx, y: ry + p, w: grosor, h: largo } : { x: rx + p, y: ry, w: largo, h: grosor };
      p += largo;
    }
    if (rw >= rh) { rx += grosor; rw -= grosor; } else { ry += grosor; rh -= grosor; }
    i = j;
  }
  return out;
}

return { posicion, redondear, reparto, mayor, otro, formula, logeps, masas, atomos, cuenta, cuentaOtra, mosaico };
})();
