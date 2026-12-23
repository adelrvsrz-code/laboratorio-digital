/* Matemáticas de «Por qué doce notas»: intervalos en cents, cadenas de quintas puras, la octava en partes iguales,
   afinaciones de doce notas y batidos entre armónicos. Funciones puras, sin DOM y sin leer los datos: se cargan igual
   en el navegador y en Node (doce-check.js). Un intervalo se mide en cents: 1 200 por octava. */
const MAT = (() => {
'use strict';
const TAU = Math.PI * 2, OCTAVA = 1200;
const cents = r => OCTAVA * Math.log2(r);                    /* de razón de frecuencias a cents */
const razon = c => Math.pow(2, c / OCTAVA);                  /* y de cents a razón */
const QUINTA = cents(3 / 2), TERCERA = cents(5 / 4);         /* la quinta y la tercera mayor puras */
const COMA_PIT = 12 * QUINTA - 7 * OCTAVA;                   /* coma pitagórica: doce quintas puras menos siete octavas */
const COMA_SIN = cents(81 / 80);                             /* coma sintónica: cuatro quintas puras menos dos octavas y una tercera pura */

/* un intervalo llevado a una sola octava, [0, 1200), y su distancia con signo al punto de partida, (−600, 600] */
const plegar = c => ((c % OCTAVA) + OCTAVA) % OCTAVA;
const cerca = c => { const p = plegar(c); return p > OCTAVA / 2 ? p - OCTAVA : p; };

/* ---------- cadena de quintas puras ---------- */
/* punto(k): dónde cae, dentro de la octava, la nota a la que se llega tras k quintas puras.
   hueco(n): a qué distancia del principio cae la quinta número n; positivo, por encima.
   escala(n): las n primeras notas de la cadena, de grave a aguda.
   pasos(n): los tamaños de los n pasos de esa escala, de mayor a menor: [{ c, veces }]. Nunca son más de tres. */
const punto = k => plegar(k * QUINTA);
const hueco = n => cerca(n * QUINTA);
function escala(n) { const p = []; for (let k = 0; k < n; k++) p.push(punto(k)); return p.sort((a, b) => a - b); }
function pasos(n) {
  const p = escala(n), out = [];
  for (let i = 0; i < n; i++) {
    const d = (i + 1 < n ? p[i + 1] : OCTAVA) - p[i], g = out.find(o => Math.abs(o.c - d) < 1e-6);
    if (g) g.veces++; else out.push({ c: d, veces: 1 });
  }
  return out.sort((a, b) => b.c - a.c);
}
/* octavas(n): las octavas que más se acercan a n quintas puras; hueco(n) es lo que sobra, o falta, para que sean justas */
const octavas = n => Math.round(n * QUINTA / OCTAVA);
/* decimales con que se escriben unos cents: dos por debajo de 30 y uno por encima */
const decimales = c => Math.abs(c) < 29.995 ? 2 : 1;
/* cuenta(n): el hueco de n quintas puras repartido entre ellas, h ÷ n = q, para enseñarlo. menos: hay que estrechar cada
   quinta (sobra hueco) y no ensancharla. dh y dq son los decimales de h y de q: los de siempre, salvo que con h así
   escrito no salga la q escrita; entonces h lleva uno más, para que la cuenta le salga a quien la repita */
function cuenta(n) {
  const g = hueco(n), h = Math.abs(g), q = h / n, dq = decimales(q), sale = d => Math.abs(h.toFixed(d) / n - q.toFixed(dq)) <= .5 / 10 ** dq + 1e-9;
  let dh = decimales(h); if (!sale(dh)) dh++;
  return { h, q, dh, dq, menos: g > 0 };
}
/* los n, de 1 a max, en los que |f(n)| es menor que en todos los anteriores */
function records(max, f) {
  const out = []; let m = Infinity;
  for (let n = 1; n <= max; n++) { const v = Math.abs(f(n)); if (v < m - 1e-9) { m = v; out.push(n); } }
  return out;
}
/* fracciones que mejor aproximan x (convergentes de su fracción continua): [[numerador, denominador], …] */
function convergentes(x, cuantos) {
  const out = []; let h0 = 0, h1 = 1, k0 = 1, k1 = 0;
  for (let i = 0; i < cuantos; i++) {
    const a = Math.floor(x); [h0, h1] = [h1, a * h1 + h0]; [k0, k1] = [k1, a * k1 + k0]; out.push([h1, k1]);
    if (x - a < 1e-12) break; x = 1 / (x - a);
  }
  return out;
}

/* ---------- la octava en n partes iguales ---------- */
/* mejor(n, c): el número de pasos m que más se acerca al intervalo c, lo que mide y el error, positivo si se pasa */
function mejor(n, c) { const p = OCTAVA / n, m = Math.round(c / p); return { m, c: m * p, e: m * p - c }; }

/* ---------- doce notas ---------- */
/* Una cadena de once quintas iguales, de q cents, que va de mi bemol a sol sostenido. La quinta que cierra el círculo,
   de sol sostenido a mi bemol, no se ajusta: mide lo que falte (lobo). CADENA da las teclas en ese orden, con do = 0,
   do sostenido = 1 … si = 11. afinacion(q) devuelve los cents de cada tecla sobre el do; intervalo(af, k, s), lo que
   hay de la tecla k a la que está s teclas más arriba. */
const CADENA = [3, 10, 5, 0, 7, 2, 9, 4, 11, 6, 1, 8];
function afinacion(q) { const af = new Float64Array(12); CADENA.forEach((tecla, i) => { af[tecla] = plegar((i - 3) * q); }); return af; }
const intervalo = (af, k, s) => plegar(af[(k + s) % 12] - af[k]);
const lobo = q => 7 * OCTAVA - 11 * q;

/* ---------- armónicos y batidos ---------- */
/* timbre(P): amplitud de los P primeros armónicos de cada nota; el k-ésimo vale 1/k.
   pares(frecs, amps, corte): las parejas de armónicos de dos notas distintas que caen a menos de `corte` hercios,
   de la más fuerte a la más débil. i, j: las notas; k, m: sus armónicos; a, b: sus amplitudes; f1, f2: sus
   frecuencias; df = f2 − f1.
   nivel(par, dfase): amplitud de la pareja sumada, entre 0 y 1, cuando el armónico de la segunda nota lleva dfase
   ciclos de adelanto sobre el de la primera. Con dfase entero se suman; con medio ciclo, se restan. */
const timbre = P => Float64Array.from({ length: P }, (_, i) => 1 / (i + 1));
function pares(frecs, amps, corte) {
  const out = [], P = amps.length;
  for (let i = 0; i < frecs.length; i++) for (let j = i + 1; j < frecs.length; j++) for (let k = 1; k <= P; k++) {
    const f1 = k * frecs[i], m = Math.round(f1 / frecs[j]), f2 = m * frecs[j];
    if (m >= 1 && m <= P && Math.abs(f2 - f1) < corte) out.push({ i, j, k, m, a: amps[k - 1], b: amps[m - 1], f1, f2, df: f2 - f1 });
  }
  return out.sort((x, y) => y.a * y.b - x.a * x.b || x.k - y.k);
}
const nivel = (p, dfase) => Math.sqrt(p.a * p.a + p.b * p.b + 2 * p.a * p.b * Math.cos(TAU * dfase)) / (p.a + p.b);

/* La fase de n notas cuya frecuencia solo cambia a saltos, en instantes conocidos: cada una guarda la fase, en
   ciclos, que llevaba en su último cambio. Con ella el dibujo del batido va a la par de lo que suena. */
function fases(n) {
  const v = Array.from({ length: n }, () => ({ f: 0, t: 0, fase: 0 }));
  return {
    poner(i, f, t) { const o = v[i]; if (f === o.f) return; o.fase += o.f * (t - o.t); o.t = t; o.f = f; },
    fase(i, t) { const o = v[i]; return o.fase + o.f * (t - o.t); },
    reiniciar(t) { for (const o of v) { o.f = 0; o.t = t; o.fase = 0; } },
  };
}

return { TAU, OCTAVA, QUINTA, TERCERA, COMA_PIT, COMA_SIN, CADENA, cents, razon, plegar, cerca, punto, hueco, escala, pasos, octavas, decimales, cuenta, records, convergentes,
  mejor, afinacion, intervalo, lobo, timbre, pares, nivel, fases };
})();
