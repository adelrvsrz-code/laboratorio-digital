/* Lógica de «Cuánto hay que apretar». Sin texto: lo que se lee está en gravedad-textos.<idioma>.js; las cuentas, en
   gravedad-fis.js; los datos y lo que la exposición elige enseñar, en gravedad-data.js, y lo que viene de otras exposiciones,
   en VECINAS (gravedad-partes.js). El dibujo va en un único lienzo; los mandos son DOM. Nada se mueve solo: el dibujo cambia
   cuando cambia un mando.
   Lo que va entre «<cuentas>» y «</cuentas>» no toca el documento: gravedad-check.js lo ejecuta tal cual, con todas las
   casillas de los mandos, para leer lo que la página dice de cada una. */
(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Una cifra calculada va
   con tres cifras y no más; la masa y el radio de un objeto medido, con los decimales de su fuente.
   Lo que se compara con algo (el peso con el tuyo en la Tierra, una densidad con la del agua) se dice en veces: «2,53
   veces», o «6,05 veces menos». Un tanto por ciento no llega a «100» ni se queda en «0» sin serlo.
   Una cifra que sale de una masa o de un radio medidos hereda su margen: se da entre sus dos extremos, con la unidad una
   sola vez, la del mayor («entre 23 y 27,7 km»). Si los dos extremos se escriben igual, el margen no llega a verse con
   tres cifras, y se da una. */
/* <cuentas> */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const F = BASEFMT(T.lang), prose = F.prose, N = T.nivel;
const pre = (x, n) => Number(x.toPrecision(n));
const cnt = x => x < 999500 ? F.sig(x, 3) : F.fmtCount(x);
const veces = x => x < 999500 ? T.f.veces(F.sig(x, 3)) : F.fmtTimes(x);
const VECES = F.fmtTimes(2).slice(2);                      /* la palabra, como la escribe la base */
/* Una longitud: en milímetros por debajo de uno, que la letra de los micrómetros no la trae una de las dos tipografías, y
   con tres cifras entre 1 y 10 km. uLargo: la unidad en que la escribe: [cuántos metros vale, su clave o su símbolo] */
const uLargo = m => m >= 1e-5 && m < 1e-3 ? [1e-3, 'mm'] : m >= 1e3 && m < 1e4 ? [1e3, 'km'] : F.lenUnit(m);
const largo = m => m >= 1e-5 && m < 1e-3 ? F.withUnit(F.sig(m * 1e3, 3), 'mm') : m >= 1e3 && m < 1e4 ? F.withUnit(F.sig(m / 1e3, 3), 'km') : F.fmtLen(m);
/* la unidad en que base-fmt.js escribe un tiempo (fmtTime): [cuántos segundos vale, su clave]. gravedad-check.js mira que
   siga siendo la misma */
function uTiempo(s) {
  for (const [hasta, k, u] of [[1e-15, 1e-18, 'as'], [1e-12, 1e-15, 'fs'], [1e-9, 1e-12, 'ps'], [1e-6, 1e-9, 'ns'], [1e-3, 1e-6, 'us'], [1, 1e-3, 'ms'], [60, 1, 's'], [3600, 60, 'min'], [86400, 3600, 'h']]) if (s < hasta) return [k, u];
  return s / 31557600 < .999 ? [86400, 'd'] : [31557600, 'y'];
}
/* Una velocidad, en km/s con tres cifras; cuatro desde el 99,5 % de la de la luz, y las que hagan falta para que el
   redondeo no llegue a ella */
function kms(v) {
  if (v < 1.5e8) return F.fmtVel(v);
  const k = v / 1e3; let n = v / GRAV.C < .995 ? 3 : 4;
  while (n < 9 && pre(k, n) >= GRAV.C / 1e3) n++;
  return F.withUnit(F.num(String(pre(k, n))), 'km/s');
}
/* un tanto por ciento, y «tantos de cada 100», con dos cifras por debajo de 1 */
function pct(f) {
  const p = f * 100; if (p < 1) return F.pct(f, Math.max(0, 1 - Math.floor(Math.log10(p))));
  let d = p < 10 ? 2 : p < 99.5 ? 1 : 2; while (d < 9 && Number(p.toFixed(d)) >= 100) d++;
  return F.pct(f, d);
}
function cien(f) {
  const p = f * 100; if (p < 1) return F.sig(p, 2);
  let d = p < 10 ? 1 : p < 99.5 ? 0 : 1; while (d < 9 && Number(p.toFixed(d)) >= 100) d++;
  return F.fixed(p, d);
}
/* cuántas veces el horizonte, sin que «1,001» se quede en «1» */
const qTxt = q => q >= 1000 ? cnt(q) : q === PARADAS.limite ? F.num(String(q)) : F.num(String(pre(q, q < 1.01 ? 5 : q < 1.1 ? 4 : 3)));
const vecesHor = q => q >= 999500 ? F.fmtTimes(q) : T.f.veces(qTxt(q));
/* un ángulo pequeño, con palabras. uAngulo: [cuántos radianes vale su unidad, su clave en los textos, o «g» de grados] */
const GRADO = Math.PI / 180;
function uAngulo(rad) {
  const s = rad / GRADO * 3600;
  return s < 1e-3 ? [GRADO / 3600e6, 'micro'] : s < 1 ? [GRADO / 3600e3, 'mili'] : s < 60 ? [GRADO / 3600, 'seg'] : s < 3600 ? [GRADO / 60, 'min'] : s < 3600 * 360 ? [GRADO, 'g'] : [TAU, 'vuelta'];
}
const conAngulo = (c, u) => u === 'g' ? c + '°' : T.f.ang(c, T.ang[u]);
function angulo(rad) { const [k, u] = uAngulo(rad); return conAngulo(F.sig(rad / k, 3), u); }
/* Dos cantidades que se dicen juntas, en la unidad u (una clave de base-fmt.js, un símbolo o una palabra): [la menor, sin
   ella; la mayor, con ella] */
function juntas(a, b, u, palabra) {
  const [k, palabras] = F.scaleOf(b, u), n = x => F.sig(x / k, 3), simbolo = !palabra && F.withWord(2, u).includes('\u00A0');
  return [n(a), k === 1 && simbolo ? F.withUnit(n(b), palabras) : n(b) + ' ' + palabras];
}
/* Las clases de cantidad: uno, como se escribe una; dos, como se escriben dos juntas, de menor a mayor */
const Q = {
  veces: { uno: veces, dos: (a, b) => juntas(a, b, VECES, true) },
  hor: { uno: vecesHor, dos: (a, b) => b >= 1000 ? juntas(a, b, VECES, true) : [qTxt(a), T.f.veces(qTxt(b))] },
  largo: { uno: largo, dos: (a, b) => { const [k, u] = uLargo(b); return juntas(a / k, b / k, u); } },
  tiempo: { uno: s => F.fmtTime(s), dos: (a, b) => { const [k, u] = uTiempo(b); return juntas(a / k, b / k, u); } },
  vel: { uno: kms, dos: (a, b) => b < 999.5 ? [F.sig(a, 3), F.fmtVel(b)] : [F.sig(a / 1e3, 3), kms(b)] },
  angulo: { uno: angulo, dos: (a, b) => { const [k, u] = uAngulo(b), n = x => F.sig(x / k, 3); return [n(a), u === 'g' ? n(b) + '°' : n(b) + ' ' + T.ang[u][1]]; } },
  cien: { uno: f => f >= 1 ? T.ui['v.toda'] : T.f.deCada(cien(f)), dos: (a, b) => [cien(a), b >= 1 ? T.ui['v.toda'] : T.f.deCada(cien(b))] },
};
/* una cantidad, o sus dos extremos si los trae y se distinguen. v: un número, o [el central, el menor, el mayor] */
function cifra(q, v) {
  if (!Array.isArray(v)) return q.uno(v);
  const a = q.uno(v[1]), b = q.uno(v[2]);
  return a === b ? a : T.f.entre(...q.dos(v[1], v[2]));
}
/* una cantidad que se compara con otra: f, la frase de los textos, que recibe si es más, menos o igual y las veces */
function razon(f, v) {
  const l = Array.isArray(v) ? v : [v, v, v], como = x => pre(x, 3) === 1 || pre(1 / x, 3) === 1 ? 'igual' : x > 1 ? 'mas' : 'menos', c = como(l[0]);
  if (como(l[1]) !== c || como(l[2]) !== c) return T.f.entre(razon(f, l[1]), razon(f, l[2]));
  return c === 'igual' ? f(c) : c === 'mas' ? f(c, cifra(Q.veces, v)) : f(c, cifra(Q.veces, Array.isArray(v) ? [1 / v[0], 1 / v[2], 1 / v[1]] : 1 / v));
}
/* </cuentas> */

/* ---------- datos ---------- */
const TINTE = { aprieta: '#ffd166', existe: '#5ee0ff' };       /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', LINEA = 'rgba(255,255,255,.08)';
const LUZ = '#ffd166', CAE = '#ff7a59', ROZA = '#8fd3ff', CIAN = '#5ee0ff';       /* la luz que escapa, la que vuelve, la que roza y lo elegido */
/* El fondo de la página, que cambia con el tema del sistema. De ese color van la placa de un rótulo y el cerco de una
   marca: así solo se nota lo que tapan. */
let FONDO = '#05081a';
const leeFondo = () => { FONDO = getComputedStyle(document.documentElement).getPropertyValue('--void').trim() || FONDO; };
leeFondo();
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'gravedad:estado';
/* Los objetos, por su id; la Tierra de referencia (redonda y sin giro) y lo que se pesa en ella, en m/s²; las casillas del
   mando de la masa, de menor a mayor: cada una, con su gm, y las de los objetos, con su id; y las densidades con las que
   se compara otra, de menor a mayor. */
/* <cuentas> */
const OBJ = Object.create(null); for (const o of OBJETOS) OBJ[o.id] = o;
const MS = K.gmSol, GT = OBJ.tierra.gm, G0 = GRAV.lecturas(GT, OBJ.tierra.R).peso;
const MASAS = (() => {
  const lg = g => Math.log10(g / MS), l = [];
  for (let i = 0; i <= Math.round((MANDOS.lm1 - MANDOS.lm0) / MANDOS.dm); i++) l.push({ gm: MS * 10 ** (MANDOS.lm0 + i * MANDOS.dm) });
  return l.filter(s => !OBJETOS.some(o => Math.abs(lg(o.gm) - lg(s.gm)) < MANDOS.dm / 2)).concat(OBJETOS.map(o => ({ gm: o.gm, id: o.id }))).sort((a, b) => a.gm - b.gm);
})();
const IM = Object.create(null); MASAS.forEach((s, i) => { if (s.id) IM[s.id] = i; });
const IM0 = IM[INICIAL.m], MMAX = MASAS.length - 1;
/* la casilla más cercana a una masa de tantos soles */
function casillaM(ms) { let k = 0, d = Infinity; MASAS.forEach((s, i) => { const e = Math.abs(Math.log(s.gm / MS / ms)); if (e < d) { d = e; k = i; } }); return k; }
const claveM = i => MASAS[i].id || String(pre(MASAS[i].gm / MS, 4));
/* Las casillas del mando del tamaño para una masa: u, el logaritmo de q − 1; q, cuántas veces el horizonte; que, si es una
   de las que dan un valor justo (foton, limite o real). La casilla 0 del mando, que no está aquí, es «Dentro». Las que
   darían una bola más ancha que MANDOS.tope no están: con las masas mayores el mando tiene menos casillas. */
const NU = Math.round((MANDOS.u1 - MANDOS.u0) / MANDOS.du);
const _paradas = Object.create(null);
function paradas(im) {
  if (_paradas[im]) return _paradas[im];
  const l = [], s = MASAS[im], o = s.id ? OBJ[s.id] : null;
  for (let i = 0; i <= NU; i++) { const u = MANDOS.u0 + i * MANDOS.du; l.push({ u, q: 1 + 10 ** u }); }
  const pon = (q, que) => { const u = Math.log10(q - 1); if (u >= MANDOS.u0 - MANDOS.du / 2 && u <= MANDOS.u1 + MANDOS.du / 2) l[clamp(Math.round((u - MANDOS.u0) / MANDOS.du), 0, NU)] = { u, q, que }; };
  for (const que in PARADAS) pon(PARADAS[que], que);
  if (o && o.R) pon(o.R / GRAV.rs(o.gm), 'real');
  const rs = GRAV.rs(s.gm);
  return _paradas[im] = l.filter(p => p.que || 2 * p.q * rs <= MANDOS.tope);
}
/* dónde está el mando del tamaño con una bola de q veces su horizonte: la casilla más cercana */
function posDe(q, ps) {
  if (!(q > 1)) return 0;
  const u = Math.log10(q - 1); let m = 0, d = Infinity;
  ps.forEach((p, i) => { const e = Math.abs(p.u - u); if (e < d) { d = e; m = i; } });
  return m + 1;
}
/* un ancho, en metros, como se guarda: con seis cifras, que bastan para distinguir dos casillas vecinas junto al horizonte.
   topeDe: el de la última casilla del mando con una masa, que es el mayor que se le deja tener a su bola */
const AMIN = 1e-6, AMAX = MANDOS.tope, A0 = pre(2 * OBJ[INICIAL.m].R, 6);
const ancho6 = a => pre(clamp(a, AMIN, AMAX), 6);
const topeDe = im => { const ps = paradas(im); return ancho6(2 * ps[ps.length - 1].q * GRAV.rs(MASAS[im].gm)); };
const DENS = [['aire', DENSIDADES.aire], ['agua', DENSIDADES.agua], ['tierra', GRAV.densidad(GT, OBJ.tierra.R, K.G)], ['enana', GRAV.densidad(OBJ.siriob.gm, OBJ.siriob.R, K.G)], ['nucleo', DENSIDADES.nucleo]];
/* a qué se parece una densidad, en kg/m³: «como» otra, si no llega a vez y media de ella ni baja de ella entre eso */
const PARECE = 1.5;
function parecida(d) {
  for (const [id, v] of DENS) if (d > v / PARECE && d < v * PARECE) return T.f.densComo(T.dens[id]);
  if (d < DENS[0][1]) return T.f.densMenos(T.dens[DENS[0][0]]);
  for (let i = 1; i < DENS.length; i++) if (d < DENS[i][1]) return T.f.densEntre(T.dens[DENS[i - 1][0]], T.dens[DENS[i][0]]);
  return T.f.densMas(T.dens[DENS[DENS.length - 1][0]]);
}
/* la masa, en Tierras o en soles; la de un objeto medido, con los decimales de su fuente y, si se piden, sus dos extremos */
function masa(gm) {
  const ms = gm / MS, soles = ms >= 0.01, x = soles ? ms : gm / GT;
  return cnt(x) === '1' ? T.ui[soles ? 'u.sol1' : 'u.tierra1'] : F.withWord(pre(x, 3), T.ui[soles ? 'u.soles' : 'u.tierras']);
}
function masaObj(o, extremos) {
  if (!o.ms) return masa(o.gm);
  const [k, palabras] = F.scaleOf(o.ms, T.ui['u.soles']), d = Math.max(0, o.dec + Math.round(Math.log10(k / o.en))), n = x => F.fixed(x / k, d), u = s => k === 1 ? F.withUnit(s, palabras) : s + ' ' + palabras;
  return extremos && o.dM ? T.f.entre(n(o.ms - o.dM[0]), u(n(o.ms + o.dM[1]))) : u(n(o.ms));
}
/* el objeto de «Órdenes de magnitud» de tamaño más parecido a un ancho, entre los que caben al lado a la misma escala */
function parecido(ancho) {
  let m = null, d = Infinity;
  for (const o of VECINAS.esc) { const r = o.s / ancho; if (r > DIBUJO.tope || r < 1 / DIBUJO.junto) continue; const e = Math.abs(Math.log(r)); if (e < d) { d = e; m = o; } }
  return m;
}
/* </cuentas> */

/* ---------- estado ---------- */
/* La bola, que vale en las dos salas: im, la casilla de su masa; t, su tamaño si es uno con nombre (real, dentro, foton o
   limite), y si no, null, y entonces a, su ancho en metros. En la sala 2: o, el objeto elegido. mio, lo que había al abrir
   el recorrido; hash y todo, lo que dice la dirección y lo que se guarda con ella; dicho, lo último que se ha dicho en voz
   alta, o está por decir. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  im: IM0, t: INICIAL.t, a: A0, o: INICIAL.o,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* Lo que se deduce del estado. E, la escena: gm y rs, la masa y el radio de su horizonte; pre, el objeto de esa masa, si lo
   hay; dentro, si la bola cabe en su horizonte; que, la casilla con nombre en la que está; q, cuántas veces su horizonte;
   ancho, el de la bola, o el del horizonte si está dentro; nat, el objeto, si está a su tamaño de verdad; b, la bola (gm, rs,
   R y sus lecturas, L), y ext, las bolas de los extremos del margen de un objeto medido. lect, las lecturas de la escena; ps,
   las casillas del tamaño, y pos, dónde está su mando. */
/* <cuentas> */
const D = { E: null, lect: [], ps: [], pos: 0 };
const bola = (gm, R, q) => { const rs = GRAV.rs(gm); return R === null ? { gm, rs, R: null, L: null } : { gm, rs, R, L: GRAV.lecturas(gm, R, q) }; };
/* las bolas de los extremos de un objeto medido: su masa y su radio, cada uno por su cuenta, en los bordes de su margen */
function extremos(o) {
  if (o.z !== 'med') return null;
  const ms = o.dM ? [o.ms - o.dM[0], o.ms + o.dM[1]] : [o.ms], rs = o.R && o.dR ? [o.R - o.dR[0], o.R + o.dR[1]] : [o.R], l = [];
  for (const m of ms) for (const r of rs) l.push(bola(m * MS, r));
  return l.length > 1 ? l : null;
}
function escena(im, t, a) {
  const s = MASAS[im], gm = s.gm, rs = GRAV.rs(gm), o = s.id ? OBJ[s.id] : null;
  let R = null, que = null;
  if (t === 'real' && o && o.R) { R = o.R; que = 'real'; }
  else if (t === 'foton' || t === 'limite') { R = PARADAS[t] * rs; que = t; }
  else if (t === null && a / 2 > rs) R = a / 2;
  const dentro = R === null, q = dentro ? null : que && que !== 'real' ? PARADAS[que] : R / rs, nat = o && (o.R ? que === 'real' : dentro) ? o : null;
  return { im, gm, rs, pre: o, dentro, que, q, R, ancho: dentro ? 2 * rs : 2 * R, nat, b: bola(gm, R, que && que !== 'real' ? q : undefined), ext: nat ? extremos(nat) : null };
}
/* lo que vale cada cosa en una bola */
const VAL = {
  luz: b => b.L.x <= 2 / 3 ? 1 : b.L.escapa,
  peso: b => b.L.peso / G0,
  irse: b => b.L.vesc,
  centro: b => GRAV.caida(b.gm),
  atraso: b => b.L.atraso * K.dia,
  lento: b => b.L.lento,
  roza: b => b.L.desvio,
  rojo: b => b.L.rojo * GRAV.C,
  marea: b => 2 * b.gm / (b.R === null ? b.rs : b.R) ** 3 * PERSONA.alto / G0,
  densidad: b => GRAV.densidad(b.gm, b.R === null ? b.rs : b.R, K.G) / DENSIDADES.agua,
  horizonte: b => 2 * b.rs,
  ancho: b => 2 * (b.R === null ? b.rs : b.R),
  q: b => b.R / b.rs,
};
/* el valor de una cosa en la escena: el de su bola o, si tiene extremos, [ese, el menor, el mayor] */
function tres(E, f) {
  if (!E.ext) return f(E.b);
  const l = E.ext.map(f); if (l.some(x => x === null || !isFinite(x))) return f(E.b);
  return [f(E.b), Math.min(...l), Math.max(...l)];
}
const lejosDe = gm => LEJOS.find(x => gm / MS < x[0]);
const KMH = F.withUnit(F.fixed(PERSONA.pelota * 3.6, 0), 'km/h');
function pelota(E) {
  const h = GRAV.pelota(E.gm, E.R, E.b.L.peso, PERSONA.pelota);
  return h === null ? T.ui['pelota.no'] : h < 1e-3 ? T.ui['pelota.nada'] : T.f.pelotaSube(largo(h));
}
/* Las lecturas de una escena, por su orden: id; n, su nombre; z, su nivel; v, lo que vale, y d, lo que la acompaña */
function lecturasDe(E) {
  const l = [], v = f => tres(E, f), lj = lejosDe(E.gm), L = E.b.L;
  for (const c of LECTURAS) {
    if (E.dentro ? !c.dentro : !c.fuera) continue;
    const t = T.lect[c.id]; let val, d = t.d, n = t.n;
    if (c.id === 'luz') { if (E.dentro) { val = T.ui['v.ninguna']; d = t.dd; } else val = cifra(Q.cien, v(VAL.luz)); }
    else if (c.id === 'peso') { val = razon(T.f.vPeso, v(VAL.peso)); d = T.f.dPeso(KMH, pelota(E)); }
    else if (c.id === 'irse') { val = cifra(Q.vel, v(VAL.irse)); d = E.ext ? T.ui['d.irse'] : T.f.dIrse(pct(L.beta)); }
    else if (c.id === 'centro') val = cifra(Q.tiempo, v(VAL.centro));
    else if (c.id === 'reloj') {
      if (L.lento < 2) { val = T.f.vAtraso(cifra(Q.tiempo, v(VAL.atraso))); d = T.ui['d.reloj']; } else { val = T.f.vLento(cifra(Q.veces, v(VAL.lento))); d = T.ui['d.reloj.lento']; }
    } else if (c.id === 'roza') {
      if (L.desvio === null) { const gira = L.x === 2 / 3; val = T.ui[gira ? 'v.gira' : 'v.cae']; d = T.ui[gira ? 'd.roza.gira' : 'd.roza.cae']; } else { val = cifra(Q.angulo, v(VAL.roza)); d = T.ui['d.roza']; }
    } else if (c.id === 'marea') { val = razon(T.f.vMarea, v(VAL.marea)); if (E.dentro) n = t.nd; }
    else if (c.id === 'densidad') {
      /* con la del agua; pasada la de un núcleo atómico, con esa, que las veces del agua ya no tienen palabra */
      const ro = VAL.densidad(E.b) * DENSIDADES.agua;
      if (ro > PARECE * DENSIDADES.nucleo) { val = razon(T.f.vDensNucleo, v(b => VAL.densidad(b) * DENSIDADES.agua / DENSIDADES.nucleo)); d = T.ui['d.dens']; }
      else { val = razon(T.f.vDens, v(VAL.densidad)); d = T.f.dDens(parecida(ro)); }
    }
    else if (c.id === 'horizonte') val = cifra(Q.largo, v(VAL.horizonte));
    else if (c.id === 'lejos') { val = razon(T.f.vMarea, v(b => GRAV.tiron(b.gm, lj[2]) / G0)); n = T.f.nLejos(T.lejos[lj[1]]); }
    l.push({ id: c.id, n, z: c.z, v: val, d, largo: c.id === 'lejos' });
  }
  return l;
}
/* cuántos de los rayos dibujados escapan: cada uno lleva la misma parte de la luz */
const PSI = GRAV.reparto(DIBUJO.n);
const escapan = x => 2 * PSI.filter(p => p < GRAV.cono(x)).length;
function derivar() {
  const E = D.E = escena(S.im, S.t, S.a);
  D.ps = paradas(S.im); D.pos = E.dentro ? 0 : posDe(E.q, D.ps);
  D.lect = lecturasDe(E);
}
/* de qué se habla: el objeto a su tamaño, o una masa en un ancho */
function sujeto(E) {
  if (E.nat) return T.obj[E.nat.id].nat;
  const m = E.pre ? T.obj[E.pre.id].masa : T.f.unaMasa(masa(E.gm));
  return E.dentro ? T.f.sujDentroDe(m) : T.f.sujMasa(m, largo(E.ancho));
}
/* el ancho de la bola, como va en el dibujo: con sus extremos y su nivel si es el de un objeto */
const anchoTxt = E => cifra(Q.largo, tres(E, VAL.ancho));
/* lo que cita cada parada del recorrido, con su escena */
const ARG = {
  tierra: E => [kms(E.b.L.vesc), largo(2 * E.rs)],
  marte: E => [veces(VAL.peso(E.b))],
  bennu: E => [veces(VAL.peso(E.b)), F.fmtTime(VAL.atraso(E.b))],
  moneda: E => [largo(E.ancho), vecesHor(E.q), pct(E.b.L.beta)],
  limite: E => [T.f.deCada(cien(E.b.L.escapa)), cnt(escapan(E.b.L.x) / 2), cnt(DIBUJO.n)],
  dentro: E => [F.fmtTime(GRAV.caida(E.gm))],
  m87: E => [masaObj(E.pre, true), cifra(Q.largo, tres(E, VAL.horizonte)), razon(T.f.vDens, tres(E, VAL.densidad))],
};
function textoPaso(p) {
  const t = T.pasos[p.id];
  return typeof t.d === 'function' ? t.d(...ARG[p.id](escena(IM[p.m], p.t || null, p.a || A0))) : t.d;
}
/* </cuentas> */
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L1 = { zona: [0, 0, 1, 1], lista: [0, 0, 1, 1], lado: false, px: 12, cx: 0, cy: 0, Rp: 10 };      /* dónde va cada cosa del dibujo de la sala 1 */

/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en gravedad-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (gravedad-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan: los
   primeros, en columna; los segundos, en las otras dos. La lectura tiene el alto fijo en cada paso, así que mover un mando
   no cambia el tamaño del dibujo.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su lado, en una columna que
   llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = [['ap1', 300, 200], ['ap2', 270, 175], ['ap3', 236, 150], ['ap4', 150, 150]];
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO.map(a => a[0])); salidas(); escribir(frases); }
  for (const [c, col, min] of APRIETO) { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= (S.mob ? col : min)) break; root.classList.add(c); }
  ajustarLectura();      /* siempre: el paso que se acaba de añadir puede dejarle menos renglones */
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), mas = S.mob ? 0 : 6, lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)];
  root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  G.top = top + 8; G.bot = Math.max(G.top + 60, bot - 8); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0) - mas;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  disponer();
  /* la pista habla del mando: va al pie del dibujo y no tapa la bola ni sus rayos */
  if (hint) { const o = L1; hint.style.top = Math.max(G.top + 4, G.bot - 42) + 'px'; hint.dataset.evita = [o.zona[0], o.zona[1], o.zona[2], Math.max(o.zona[1] + 20, Math.min(G.bot - 50, o.cy + o.Rp + 8))].map(Math.round).join(); }
  S.dirty = true;
}
/* Reparte el hueco de la sala 1: la lista de lecturas, a un lado si hay ancho y, si no, en unos renglones por encima; y en
   el resto (zona), la bola, con sitio a su lado para el objeto que la acompaña, que puede medir hasta DIBUJO.tope veces
   lo que ella, y debajo para tres renglones: su ancho, cuántas veces su horizonte y el nombre del de al lado. La sala 2
   ocupa el hueco entero. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, est = S.W < 560, px = est ? 11.5 : 12.5, fila = Math.round(px + 8), o = L1;
  o.px = px; o.fila = fila; o.lado = w >= 620;
  if (o.lado) { const lw = clamp(Math.round(w * .38), 250, 430); o.lista = [G.xR - lw, G.top, G.xR, G.bot]; o.zona = [G.xL, G.top, G.xR - lw - 16, G.bot]; }
  else { const n = h >= 330 ? 4 : h >= 262 ? 3 : h >= 200 ? 2 : h >= 150 ? 1 : 0; o.lista = [G.xL, G.top, G.xR, G.top + n * fila]; o.zona = [G.xL, G.top + n * fila + (n ? 2 : 0), G.xR, G.bot]; }
  const zw = o.zona[2] - o.zona[0], zh = o.zona[3] - o.zona[1];
  o.pie = Math.ceil(29 + 3.28 * px);      /* hasta el pie del tercer renglón, con lo que baja su letra */
  o.Rp = Math.max(8, Math.min(Math.min(zw, zh) * DIBUJO.bola, (zw - 28) / (3.2 + 2 * DIBUJO.tope), (zh - o.pie - 26) / 2.6, 84));
  o.cy = Math.round(Math.min(o.zona[1] + zh * .58, o.zona[3] - o.Rp - o.pie));
  o.cx = Math.round(clamp(o.zona[0] + zw * .36, o.zona[0] + o.Rp + 8, Math.max(o.zona[0] + o.Rp + 8, o.zona[2] - 8 - (1.2 + 2 * DIBUJO.tope) * o.Rp - 12)));
}

/* ---------- dibujo ---------- */
let puestos = [];         /* los rótulos que ya lleva escritos el fotograma */
const fuente = (px, peso, display) => { ctx.font = `${peso || 500} ${px}px ${display ? FD : FT}`; };
const ancho = s => ctx.measureText(s).width;
const pisa = c => puestos.some(q => c[0] < q[2] && q[0] < c[2] && c[1] < q[3] && q[1] < c[3]);
/* Un rótulo se escribe solo si cabe entero en su zona (z: x0, y0, x1, y1; si no se dice, el hueco del dibujo) y no pisa
   a otro; devuelve si lo ha escrito. prueba: solo lo mira. fondo: con el dibujo tapado por debajo */
function escribe(s, x, y, o) {
  o = o || {}; const px = o.px || 12; fuente(px, o.peso, o.display);
  const w = ancho(s), x0 = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x, c = [x0 - 2, y - px * .86, x0 + w + 2, y + px * .28];
  const z = o.zona || [G.xL, G.top, G.xR, G.bot];
  if (!s || c[0] < z[0] - .5 || c[2] > z[2] + .5 || c[1] < z[1] - .5 || c[3] > z[3] + .5) return false;
  if (pisa(c)) return false;
  if (o.prueba) return true;
  if (o.fondo) { ctx.globalAlpha = .82; ctx.fillStyle = FONDO; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0 - 3, y - px + 1, w + 6, px + 4, 3); else ctx.rect(x0 - 3, y - px + 1, w + 6, px + 4); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.fillStyle = o.col || TINTA; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x0, y);
  puestos.push(c); return true;
}
/* un rótulo centrado en x, corrido lo que haga falta para que no se salga de su zona */
function centrado(s, x, y, o) {
  fuente(o.px, o.peso); const w = ancho(s), z = o.zona;
  return escribe(s, clamp(x, z[0] + w / 2 + 3, Math.max(z[0] + w / 2 + 3, z[2] - w / 2 - 3)), y, { ...o, al: 'center' });
}
const disco = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
/* Los iconos de «Órdenes de magnitud» llegan como SVG, en un cuadro de 100 unidades: cada uno se pasa a imagen la primera
   vez que hace falta, con MARCO unidades más por cada lado, para que el resplandor de una estrella o el disco de un agujero
   negro, que se salen del cuadro, no queden cortados en línea recta. */
const MARCO = 40;
const ICONOS = Object.create(null);
function icono(o) {
  let i = ICONOS[o.id];
  if (!i) {
    i = ICONOS[o.id] = { img: new Image(), ok: false };
    i.img.onload = () => { i.ok = true; S.dirty = true; };
    const lado = 100 + 2 * MARCO;
    i.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg.replace('<svg viewBox="0 0 100 100" ', `<svg width="${2 * lado}" height="${2 * lado}" viewBox="${-MARCO} ${-MARCO} ${lado} ${lado}" `));
  }
  return i;
}
/* Los rayos de la linterna: cada uno lleva la misma parte de la luz que sale hacia el cielo, así que contar los que escapan
   es leer la cifra. Se calculan una vez por escena y por tamaño del dibujo */
let RAYOS = { clave: '', lista: [], roza: null };
function rayos(x, lejos) {
  const clave = x + '|' + lejos.toFixed(1);
  if (RAYOS.clave !== clave) RAYOS = { clave, lista: PSI.map(p => GRAV.rayo(x, p, lejos, 3)), roza: GRAV.rayo(x, Math.PI / 2, lejos, 3) };
  return RAYOS;
}

/* Sala 1. La bola mide siempre lo mismo en la pantalla: lo que cambia es lo que hay alrededor. Encima, la linterna y sus
   rayos, diez por cada lado: amarillos los que escapan, naranjas los que vuelven al suelo y azul el que sale de lado. Dentro
   de la bola, en su proporción, el horizonte que tendría; fuera, de puntos, el círculo donde la luz puede dar vueltas, si
   la bola es más pequeña que él. Al lado, a la misma escala, el objeto de «Órdenes de magnitud» de tamaño más parecido.
   Debajo, el ancho de la bola (con su nivel, si es el de un objeto) y cuántas veces su horizonte mide. Y la lista de
   lecturas, cada una con su nivel: las que caben, por su orden; todas están en la ventana de las lecturas. */
function dibAprieta() {
  const o = L1, E = D.E, { cx, cy, Rp, px, zona } = o;
  const X = (ro, fi, s) => cx + s * Rp * ro * Math.sin(fi), Y = (ro, fi) => cy - Rp * ro * Math.cos(fi);
  const par = parecido(E.ancho), x0 = cx + Rp + Math.max(12, Rp * .2);
  ctx.save(); ctx.beginPath(); ctx.rect(zona[0] - 2, zona[1], zona[2] - zona[0] + 4, zona[3] - zona[1]); ctx.clip();
  /* el de al lado */
  if (par) {
    /* a la escala de la bola y apoyado donde ella: lado es lo que mide el objeto; caja, el cuadro de su icono */
    const lado = 2 * Rp * par.s / E.ancho, caja = lado * 100 / par.u, k = caja / 100, i = icono(par);
    if (i.ok && lado >= 7) { ctx.globalAlpha = .92; ctx.drawImage(i.img, x0 + lado / 2 - (50 + MARCO) * k, cy + Rp - lado / 2 - (50 + MARCO) * k, (100 + 2 * MARCO) * k, (100 + 2 * MARCO) * k); ctx.globalAlpha = 1; }
    else { const r = Math.max(2, lado / 2); ctx.fillStyle = TENUE; disco(x0 + r, cy + Rp - r, r); ctx.fill(); }
  }
  /* la bola, o el horizonte si ya está dentro */
  if (E.dentro) {
    ctx.fillStyle = '#000'; disco(cx, cy, Rp); ctx.fill(); ctx.strokeStyle = LUZ; ctx.lineWidth = 2; ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(cx - Rp * .35, cy - Rp * .4, Rp * .1, cx, cy, Rp);
    g.addColorStop(0, '#3c56a6'); g.addColorStop(1, '#1b2a57');
    ctx.fillStyle = g; disco(cx, cy, Rp); ctx.fill(); ctx.strokeStyle = '#6f86d6'; ctx.lineWidth = 1.2; ctx.stroke();
    const rh = Rp * E.b.L.x;
    if (rh >= .6) { ctx.fillStyle = '#000'; disco(cx, cy, rh); ctx.fill(); if (rh >= 3) { ctx.strokeStyle = LUZ; ctx.lineWidth = 1.2; ctx.stroke(); } }
  }
  /* donde la luz da vueltas: 1,5 veces el horizonte, si queda fuera de la bola */
  const rf = E.dentro ? PARADAS.foton * Rp : PARADAS.foton * E.b.L.x * Rp, hayRf = E.dentro || E.b.L.x > 2 / 3;
  if (hayRf) { ctx.setLineDash([4, 5]); ctx.strokeStyle = CIAN; ctx.lineWidth = 1; ctx.globalAlpha = .7; disco(cx, cy, rf); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
  /* la luz */
  let vuelven = false;
  if (!E.dentro) {
    const lejos = Math.hypot(Math.max(cx - zona[0], zona[2] - cx), Math.max(cy - zona[1], zona[3] - cy)) / Rp + .5, R = rayos(E.b.L.x, lejos);
    const traza = (r, col, gr, alfa) => {
      for (const s of [-1, 1]) {
        ctx.beginPath(); r.pts.forEach(([ro, fi], i) => { const x = X(ro, fi, s), y = Y(ro, fi); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
        ctx.strokeStyle = col; ctx.lineWidth = gr; ctx.globalAlpha = alfa; ctx.stroke();
      }
    };
    ctx.lineJoin = 'round';
    for (const r of R.lista) if (r.fin === 'sale') traza(r, LUZ, 1.4, .9);
    for (const r of R.lista) if (r.fin !== 'sale') { traza(r, CAE, 2, 1); vuelven = true; }      /* los que vuelven, encima */
    traza(R.roza, ROZA, 1.2, .95);
    ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; disco(cx, cy - Rp, 3); ctx.fill();
  }
  ctx.restore();
  /* la lista de lecturas, que es lo primero que no se puede pisar */
  lista();
  /* la medida, debajo de la bola */
  const yl = cy + Rp + 11, y1 = yl + px + 7, y2 = y1 + px + 5, y3 = y2 + px + 5;
  ctx.strokeStyle = TENUE; ctx.lineWidth = 1; ctx.beginPath();
  ctx.moveTo(cx - Rp, yl); ctx.lineTo(cx + Rp, yl); ctx.moveTo(cx - Rp, yl - 4); ctx.lineTo(cx - Rp, yl + 4); ctx.moveTo(cx + Rp, yl - 4); ctx.lineTo(cx + Rp, yl + 4); ctx.stroke();
  const an = prose(T.f.ancho(anchoTxt(E)) + (E.nat ? ' ' + T.f.cvNivel(N[E.nat.z]) : ''));
  centrado(an, cx, y1, { px: px + .5, peso: 600, zona, fondo: true });
  if (!E.dentro) centrado(prose(T.f.cvHor(cifra(Q.hor, tres(E, VAL.q)))), cx, y2, { px, col: TENUE, zona, fondo: true });
  if (par) { const t = prose(T.f.cvVecino(par.n, largo(par.s))); fuente(px); escribe(t, clamp(x0, zona[0] + 3, Math.max(zona[0] + 3, zona[2] - ancho(t) - 3)), E.dentro ? y2 : y3, { px, col: TENUE, zona, fondo: true }); }
  /* dentro de la bola y sobre ella */
  if (E.dentro) centrado(T.ui['cv.nada'], cx, cy - rf - 8, { px, col: TENUE, zona, fondo: true });
  else if (Rp * E.b.L.x >= 30) centrado(T.ui['cv.horizonte'], cx, cy + 4, { px: px - .5, col: TENUE, zona });
  if (hayRf) escribe(T.ui['cv.vueltas'], cx - rf * .72 - 6, cy - rf * .72 - 4, { px: px - .5, col: CIAN, zona, fondo: true, al: 'right' });
  /* qué es cada color */
  if (!E.dentro) {
    let x = zona[0] + 3; const y = zona[1] + px + 3;
    for (const [col, k, si] of [[LUZ, 'cv.sale', true], [CAE, 'cv.cae', vuelven], [ROZA, 'cv.roza', true]]) {
      if (!si) continue; const s = T.ui[k];
      if (!escribe(s, x + 18, y, { px: px - .5, col: TENUE, zona, fondo: true })) break;      /* con su placa: los rayos pasan por detrás */
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x + 13, y - 4); ctx.stroke();
      fuente(px - .5); x += 18 + ancho(s) + 14;
    }
  }
}
/* La lista de lecturas. A un lado, con los nombres en una columna y lo que valen en otra; si una no cabe en un renglón, en
   dos (y siempre en dos la de nombre largo, que dice a qué distancia se mide: no ensancha la columna de las demás), y si lo
   que vale tampoco cabe en el suyo, partido en dos por un espacio; el nivel va junto al nombre o, si ahí no cabe, detrás
   de lo que vale. Por encima del dibujo, los renglones que se le han dado, con las primeras que quepan. Una lectura sin su
   nivel no se escribe. */
/* un texto en un renglón de ancho w o, si no cabe, en dos, partido por un espacio; si tampoco, nada */
function parte(t, peso, px, w) {
  fuente(px, peso); if (ancho(t) <= w) return [t];
  const pal = t.split(' '); let k = pal.length - 1;
  while (k > 0 && ancho(pal.slice(0, k).join(' ')) > w) k--;
  return k > 0 && ancho(pal.slice(k).join(' ')) <= w ? [pal.slice(0, k).join(' '), pal.slice(k).join(' ')] : null;
}
function lista() {
  const o = L1, [x0, y0, x1, y1] = o.lista, px = o.px, zona = [x0 - 3, y0 - 3, x1 + 3, y1 + 3], w = x1 - x0, filas = D.lect.map(r => ({ n: prose(r.n), v: prose(r.v), z: T.f.cvNivel(N[r.z]), largo: r.largo }));
  fuente(px); const col = o.lado ? Math.max(...filas.filter(r => !r.largo).map(r => ancho(r.n))) + 12 : 0;
  let y = y0 + px + 2, n = 0;
  for (const r of filas) {
    if (y > y1 - 2) break;
    fuente(px); const wN = ancho(r.n); fuente(px, 600); const wV = ancho(r.v); fuente(px - 1); const wZ = ancho(r.z), xV = x0 + (o.lado ? col : wN + 8);
    if (!(o.lado && r.largo) && xV + wV + 7 + wZ <= x1) {
      escribe(r.n, x0, y, { px, col: TENUE, zona }); escribe(r.v, xV, y, { px, peso: 600, zona }); escribe(r.z, xV + wV + 7, y, { px: px - 1, col: TENUE, zona });
      y += o.fila; n++; continue;
    }
    if (!o.lado) continue;
    /* en varios renglones: el nombre, con su nivel al lado si cabe; debajo, lo que vale; y el nivel, si no cupo arriba,
       detrás de lo que vale o, si tampoco, en un renglón suyo. El nombre y lo que vale, cada uno en un renglón o, si no
       cabe, partido en dos por un espacio. El nivel no se quita: si la fila no cabe entera, no se escribe */
    const nom = parte(r.n, 500, px, w), val = parte(r.v, 600, px, w); if (!nom || !val) continue;
    fuente(px); const wF = ancho(nom[nom.length - 1]); fuente(px, 600); const wU = ancho(val[val.length - 1]);
    const arriba = wF + 7 + wZ <= w, detras = !arriba && wU + 7 + wZ <= w, salto = px + 4, yN = y + (nom.length - 1) * salto, yV = yN + val.length * salto;
    const alto = yV - y + (arriba || detras ? 0 : salto);
    if (wZ > w || y + alto > y1 - 2) continue;
    nom.forEach((t, i) => escribe(t, x0, y + i * salto, { px, col: TENUE, zona })); if (arriba) escribe(r.z, x0 + wF + 7, yN, { px: px - 1, col: TENUE, zona });
    val.forEach((t, i) => escribe(t, x0, yN + (i + 1) * salto, { px, peso: 600, zona }));
    if (!arriba) escribe(r.z, detras ? x0 + wU + 7 : x0, detras ? yV : yV + salto, { px: px - 1, col: TENUE, zona });
    y += o.fila + alto; n++;
  }
  if (o.lado && n < filas.length && y <= y1 - 2) escribe(T.ui['cv.mas'], x0, y, { px: px - 1, col: TENUE, zona });
}

/* Sala 2: el plano. De lado a lado, la masa; de abajo arriba, el ancho; los dos, en potencias de diez. La recta amarilla es
   el horizonte de cada masa: lo que quedara por debajo estaría dentro. Las dos líneas de puntos son dos densidades medias,
   la del agua y la de un núcleo atómico, hasta donde cortan el horizonte. Cada objeto es un punto (un disco negro, si es un
   agujero negro), y el elegido lleva un aro; un punto hueco es lo que da otro estudio del mismo objeto. La cruz es la bola
   que se dejó en la sala 1. En una esquina, la lupa de las estrellas de neutrones. */
let PUNTOS = [];
const LHOR = Math.log10(2 * GRAV.rs(MS));                 /* el ancho del horizonte de 1 Sol, en potencias de diez */
const laDens = (lm, ro) => Math.log10(GRAV.anchoDe(MS * 10 ** lm, ro, K.G));
const lmDe = o => Math.log10(o.gm / MS), laDe = o => Math.log10(o.R ? 2 * o.R : 2 * GRAV.rs(o.gm));
const ROT = { luna: [8, 4, 'left'], tierra: [8, 4, 'left'], jupiter: [8, 4, 'left'], sol: [8, 4, 'left'], siriob: [-8, 4, 'right'], j0437: [-9, -5, 'right'], cygx1: [9, 12, 'left'], sgra: [10, 15, 'left'], m87: [-9, -4, 'right'] };
function dibExiste() {
  const l = G.xL + 2, r = G.xR - 2, t = G.top + 2, b = G.bot - 19, w = r - l, h = b - t, est = S.W < 560, px = est ? 11 : 12, zona = [l, t, r, b];
  const X = lm => l + (lm - MAPA.x0) / (MAPA.x1 - MAPA.x0) * w, Y = la => b - (la - MAPA.y0) / (MAPA.y1 - MAPA.y0) * h;
  /* rejilla */
  ctx.lineWidth = 1; ctx.strokeStyle = LINEA; ctx.beginPath();
  for (let la = -3; la <= 15; la += 3) { ctx.moveTo(l, Y(la)); ctx.lineTo(r, Y(la)); }
  for (let lm = -9; lm <= 9; lm += 3) { ctx.moveTo(X(lm), t); ctx.lineTo(X(lm), b); }
  ctx.stroke();
  /* dentro: por debajo de la recta del horizonte; y las dos densidades */
  ctx.save(); ctx.beginPath(); ctx.rect(l, t, w, h); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.beginPath(); ctx.moveTo(X(MAPA.x0), Y(LHOR + MAPA.x0)); ctx.lineTo(X(MAPA.x1), Y(LHOR + MAPA.x1)); ctx.lineTo(X(MAPA.x1), Y(MAPA.y0)); ctx.lineTo(X(MAPA.x0), Y(MAPA.y0)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = LUZ; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(MAPA.x0), Y(LHOR + MAPA.x0)); ctx.lineTo(X(MAPA.x1), Y(LHOR + MAPA.x1)); ctx.stroke();
  const COL = { agua: '#7fb6ff', nucleo: '#f58ef5' }, cortes = Object.create(null);
  for (const id of MAPA.densidades) {
    const ro = DENSIDADES[id], corte = cortes[id] = (LHOR - laDens(0, ro)) / (1 / 3 - 1);
    ctx.setLineDash([5, 5]); ctx.strokeStyle = COL[id]; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(X(MAPA.x0), Y(laDens(MAPA.x0, ro))); ctx.lineTo(X(corte), Y(laDens(corte, ro))); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = COL[id]; disco(X(corte), Y(laDens(corte, ro)), 3.5); ctx.fill();
  }
  ctx.restore();
  /* la lupa, que guarda su sitio antes que ningún rótulo */
  lupa(l, t, r, b, X, Y);
  /* los objetos */
  PUNTOS = [];
  for (const o of OBJETOS) {
    const x = X(lmDe(o)), y = Y(laDe(o)), sel = S.o === o.id;
    PUNTOS.push({ id: o.id, x, y });
    if (o.otro) { ctx.strokeStyle = TENUE; ctx.lineWidth = 1; disco(X(lmDe(o.otro)), Y(laDe(o.otro)), 3.5); ctx.stroke(); }
    if (o.R) { ctx.fillStyle = TINTA; disco(x, y, 4); ctx.fill(); } else { ctx.fillStyle = '#000'; ctx.strokeStyle = LUZ; ctx.lineWidth = 1.5; disco(x, y, 5); ctx.fill(); ctx.stroke(); }
    if (sel) { ctx.strokeStyle = CIAN; ctx.lineWidth = 2; disco(x, y, 10); ctx.stroke(); }
  }
  /* sus nombres: primero el del elegido. Las tres estrellas de neutrones, que caen casi en el mismo punto, llevan uno solo */
  const grupo = OBJETOS.filter(o => o.clase === 'neutrones').map(o => o.id), selG = grupo.includes(S.o);
  const rotulo = (id, s, sel) => {
    const p = PUNTOS.find(q => q.id === id), [dx, dy, al] = ROT[id], ops = { px, peso: sel ? 700 : 500, col: sel ? CIAN : TINTA, zona, fondo: true };
    return escribe(s, p.x + dx, p.y + dy, { ...ops, al }) || escribe(s, p.x - dx, p.y + dy, { ...ops, al: al === 'left' ? 'right' : 'left' }) || escribe(s, p.x + dx, p.y - dy - 6, { ...ops, al });
  };
  const nombre = id => id === 'j0437' ? (selG ? T.obj[S.o].n : T.ui['cv.neutrones']) : T.obj[id].n;
  const orden = OBJETOS.map(o => o.id).filter(id => ROT[id]).sort((p, q) => (q === S.o || q === 'j0437' && selG) - (p === S.o || p === 'j0437' && selG));
  for (const id of orden) rotulo(id, nombre(id), id === S.o || id === 'j0437' && selG);
  /* dónde se dejó la sala 1 */
  const E = D.E;
  if (!E.nat) {
    const ex = X(Math.log10(E.gm / MS)), ey = Y(Math.log10(E.ancho)), s = T.ui[E.dentro ? 'cv.tubola.dentro' : 'cv.tubola'], ops = { px: px - .5, col: LUZ, zona, fondo: true };
    if (ex >= l && ex <= r && ey >= t && ey <= b) {
      ctx.strokeStyle = LUZ; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(ex - 7, ey); ctx.lineTo(ex + 7, ey); ctx.moveTo(ex, ey - 7); ctx.lineTo(ex, ey + 7); ctx.stroke();
      escribe(s, ex + 10, ey - 9, ops) || escribe(s, ex + 10, ey + 20, ops) || escribe(s, ex - 10, ey - 9, { ...ops, al: 'right' }) || escribe(s, ex - 10, ey + 20, { ...ops, al: 'right' }) || centrado(s, ex, ey - 13, ops) || centrado(s, ex, ey + 24, ops);
    }
  }
  /* los nombres de las rectas, a lo largo de ellas, donde quepan */
  const giro = (s, lm, la, m, dy, col, peso) => {
    const x = X(lm), y = Y(la), a = -Math.atan2(Y(la) - Y(la + m), X(lm + 1) - X(lm)); fuente(px, peso); const an = ancho(s);
    const esq = [[0, dy - px], [an, dy - px], [0, dy + 3], [an, dy + 3]].map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)]);
    const c = [Math.min(...esq.map(p => p[0])), Math.min(...esq.map(p => p[1])), Math.max(...esq.map(p => p[0])), Math.max(...esq.map(p => p[1]))];
    if (c[0] < l || c[2] > r || c[1] < t || c[3] > b || pisa(c)) return false;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, 0, dy); ctx.restore();
    puestos.push(c); return true;
  };
  const enRecta = (s, m, dy, col, peso, la0, donde) => { for (const lm of donde) if (giro(s, lm, la0(lm), m, dy, col, peso)) return true; return false; };
  enRecta(T.ui['cv.horizonte'], 1, -7, LUZ, 600, lm => LHOR + lm, [4.2, 2.6, -4, -7, -9.5]);
  enRecta(T.ui['cv.dentro'], 1, px + 5, TENUE, 500, lm => LHOR + lm, [4.2, 2.6, -4, -7, -9.5]);
  enRecta(T.ui['cv.agua'], 1 / 3, -6, COL.agua, 500, lm => laDens(lm, DENSIDADES.agua), [1.1, 2.6, -4.5, -7.5, -10.3]);
  enRecta(T.ui['cv.nucleo'], 1 / 3, -6, COL.nucleo, 500, lm => laDens(lm, DENSIDADES.nucleo), [-10.3, -8.5, -6.5, -4.5]);
  /* los ejes: lo que mide cada raya */
  const kmDe = la => la >= 6 ? F.withWord(10 ** (la - 3), 'km') : largo(10 ** la);
  for (let la = -3; la <= 15; la += 3) escribe(prose(kmDe(la)), l + 4, Y(la) + px + 1, { px: px - 1, col: TENUE, zona });
  const solesDe = lm => lm === 0 ? T.ui['u.sol1'] : lm > 0 ? F.withWord(10 ** lm, T.ui['u.soles']) : T.ui[lm === -3 ? 'eje.m3' : 'eje.m6'];
  fuente(px - 1);
  for (const lm of [0, -6, 6, -3, 3, 9]) { const s = prose(solesDe(lm)), an = ancho(s) / 2; escribe(s, clamp(X(lm), l + an + 2, r - an - 2), b + px + 4, { px: px - 1, col: TENUE, al: 'center', zona: [G.xL, t, G.xR, G.bot + 2] }); }
}
/* La lupa: las tres estrellas de neutrones con el margen de su masa y de su radio, en ejes sin potencias de diez, y las
   rectas del horizonte, de 9/8 y de 1,5 veces. Solo si hay sitio: lo que enseña está también en la ficha de cada una.
   Va entera en lo oscuro, por debajo de la recta del horizonte: sobre la recta están los agujeros negros, con su cerco
   cuando se eligen, y por encima todo lo demás, y la lupa no tapa nada de eso. Si con su forma no cabe ahí, se hace más
   baja, y después más pequeña; por debajo de 170 × 104, o de lo que ocupa su título, no se pone. Ocupa algo menos de la
   mitad del ancho del plano; en un móvil estrecho, donde eso no llega a su ancho mínimo, hasta seis décimas. */
function lupa(l, t, r, b, X, Y) {
  const w = r - l, h = b - t; if (h < 210) return;
  fuente(11, 600); const min = Math.max(170, Math.ceil(ancho(T.ui['cv.lupa'])) + 16), bajo = lw => Math.max(104, Math.round(lw * .5));
  const holgura = 13 * Math.hypot(1, (Y(LHOR + 1) - Y(LHOR)) / (X(1) - X(0))), recta = x => Y(LHOR + MAPA.x0 + (x - l) / w * (MAPA.x1 - MAPA.x0));
  let lw = Math.round(Math.min(250, Math.max(w * .47, Math.min(min, w * .6)), (h - 20) * 1.1)), lh = Math.round(lw * .74);
  const libre = () => recta(r - 4 - lw) + holgura <= b - 6 - lh;
  while (!libre() && lh > bajo(lw)) lh--;
  while (!libre() && lw >= min) { lw -= 2; lh = bajo(lw); }
  if (lw < min || !libre()) return;
  const x0 = r - 4 - lw, y0 = b - 6 - lh, px = 10.5;
  const pxm = m => x0 + 30 + (m - LUPA.m0) / (LUPA.m1 - LUPA.m0) * (lw - 38), pyr = km => y0 + lh - 22 - (km - LUPA.r0) / (LUPA.r1 - LUPA.r0) * (lh - 44);
  const ns = OBJ.j0437;
  ctx.strokeStyle = TENUE; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.moveTo(X(lmDe(ns)) + 5, Y(laDe(ns)) + 5); ctx.lineTo(x0, y0); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#0a1028'; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.rect(x0, y0, lw, lh); ctx.fill(); ctx.stroke();
  const rk = GRAV.rs(MS) / 1e3, zona = [x0, y0, x0 + lw, y0 + lh];      /* km de radio del horizonte por cada Sol */
  ctx.save(); ctx.beginPath(); ctx.rect(x0 + 30, y0 + 22, lw - 38, lh - 44); ctx.clip();
  ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.beginPath(); ctx.moveTo(pxm(LUPA.m0), pyr(rk * LUPA.m0)); ctx.lineTo(pxm(LUPA.m1), pyr(rk * LUPA.m1)); ctx.lineTo(pxm(LUPA.m1), pyr(LUPA.r0)); ctx.lineTo(pxm(LUPA.m0), pyr(LUPA.r0)); ctx.fill();
  for (const [k, col, raya] of [[1, LUZ, []], [PARADAS.limite, TENUE, [2, 3]], [PARADAS.foton, CIAN, [4, 5]]]) {
    ctx.setLineDash(raya); ctx.strokeStyle = col; ctx.lineWidth = k === 1 ? 2 : 1; ctx.beginPath(); ctx.moveTo(pxm(LUPA.m0), pyr(rk * k * LUPA.m0)); ctx.lineTo(pxm(LUPA.m1), pyr(rk * k * LUPA.m1)); ctx.stroke();
  }
  ctx.setLineDash([]);
  const pts = [];                            /* lo que ocupan los puntos y sus márgenes: ningún rótulo los pisa */
  for (const o of OBJETOS) if (o.clase === 'neutrones') for (const [e, hueco] of [[o, false], [o.otro, true]]) {
    if (!e) continue;
    const ms = e.gm / MS, x = pxm(ms), y = pyr(e.R / 1e3);
    pts.push([x - 5, pyr((e.R + e.dR[1]) / 1e3), x + 5, pyr((e.R - e.dR[0]) / 1e3)]); if (e.dM) pts.push([pxm(ms - e.dM[0]), y - 5, pxm(ms + e.dM[1]), y + 5]);
    ctx.strokeStyle = hueco ? TENUE : TINTA; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, pyr((e.R + e.dR[1]) / 1e3)); ctx.lineTo(x, pyr((e.R - e.dR[0]) / 1e3));
    if (e.dM) { ctx.moveTo(pxm(ms - e.dM[0]), y); ctx.lineTo(pxm(ms + e.dM[1]), y); }
    ctx.stroke();
    disco(x, y, 3.2); if (hueco) { ctx.fillStyle = '#0a1028'; ctx.fill(); ctx.stroke(); } else { ctx.fillStyle = S.o === o.id ? CIAN : TINTA; ctx.fill(); }
  }
  ctx.restore();
  const antes = puestos; puestos = pts;      /* los rótulos de la lupa solo cuentan entre ellos y con sus puntos */
  escribe(T.ui['cv.lupa'], x0 + 8, y0 + 15, { px: 11, peso: 600, zona });
  if (lw >= 220) {
    const m = LUPA.m1 - .04;
    escribe(T.ui['cv.horizonte'], pxm(m), pyr(rk * m) + 13, { px, col: LUZ, al: 'right', zona });
    escribe('9/8', pxm(m), pyr(rk * PARADAS.limite * m) - 3, { px, col: TENUE, al: 'right', zona });
    escribe(T.f.veces(F.num(String(PARADAS.foton))), pxm(m), pyr(rk * PARADAS.foton * m) - 5, { px, col: CIAN, al: 'right', zona });
  }
  for (const km of [5, 10, 15]) escribe(String(km), x0 + 26, pyr(km) + 4, { px, col: TENUE, al: 'right', zona });
  for (const m of [1, 1.5, 2, 2.5]) escribe(F.num(String(m)), pxm(m), y0 + lh - 7, { px, col: TENUE, al: 'center', zona });
  puestos = antes; puestos.push([x0 - 4, y0 - 4, x0 + lw + 4, y0 + lh + 4]);
}
function draw() {
  ctx.clearRect(0, 0, S.W, S.H); puestos = [];
  if (S.vista === 'aprieta') dibAprieta(); else dibExiste();
}

/* ---------- interfaz: controles y lectura ---------- */
const rTam = $('#r-tam'), rMas = $('#r-mas'), oTam = $('#o-tam'), oMas = $('#o-mas'), sObj = $('#s-obj'), nObj = $('#n-obj'), sSel = $('#s-sel'), nSel = $('#n-sel'), bReal = $('#b-real'), dLect = $('#d-lect'), lecturaEl = $('#lectura');
function montarControles() {
  const ops = OBJETOS.map(o => `<option value="${o.id}">${esc(T.obj[o.id].n)}</option>`).join('');
  sObj.innerHTML = `<option value="" disabled hidden>${esc(T.ui['m.obj.otra'])}</option>` + ops; sSel.innerHTML = ops;
  rTam.min = 0; rTam.max = NU + 1; rTam.step = 1; rMas.min = 0; rMas.max = MMAX; rMas.step = 1;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores y los enlaces a otras exposiciones llevan un enlace */
}
/* Los dos nombres que cambian junto a un mando (el del objeto cuya masa se ha puesto y el del elegido en la sala 2) ocupan
   siempre el ancho del más largo: si no, los botones de al lado cambiarían de sitio bajo el dedo. Se miden con la letra de
   cada uno, y otra vez cuando llega la tipografía. Lo que marcan los dos deslizadores no hace falta medirlo: va en su propio
   renglón, encima del suyo. */
let medidas = '';
function salidas() {
  const letra = el => { const c = getComputedStyle(el); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; };
  const cual = [letra(nObj), letra(nSel), document.fonts ? document.fonts.status : ''].join(); if (cual === medidas) return; medidas = cual;
  /* se mide en la página y no en el lienzo, que no sabe de cifras de ancho fijo: un renglón por rótulo en una caja que no se ve y se quita enseguida, colgada del cuerpo de la página porque la sala del rótulo puede estar cerrada */
  const mide = (el, l) => {
    const c = getComputedStyle(el), caja = document.createElement('span');
    caja.setAttribute('aria-hidden', 'true'); caja.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
    for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'fontVariantNumeric', 'fontFeatureSettings', 'letterSpacing']) caja.style[k] = c[k];
    for (const s of l) { const r = document.createElement('span'); r.style.display = 'block'; r.textContent = s; caja.appendChild(r); }
    document.body.appendChild(caja); const w = caja.getBoundingClientRect().width; caja.remove(); el.style.minWidth = Math.ceil(w + 1) + 'px';
  };
  const nombres = OBJETOS.map(o => T.obj[o.id].n);
  mide(nObj, nombres.concat(T.ui['m.obj.otra'])); mide(nSel, nombres);
}
/* pone en los controles lo que dice el estado */
function sincronizar() { const E = D.E; rTam.max = D.ps.length; rTam.value = D.pos; rMas.value = S.im; sObj.value = E.pre ? E.pre.id : ''; sSel.value = S.o; }

/* La lectura, frase a frase y de más a menos necesaria. La primera es el titular, con la cifra de la escena y su nivel de
   certeza: en la sala 1, la velocidad para irse; la luz que escapa, si ya no escapa toda, y dentro, lo que se tarda en
   llegar al centro. En la sala 2, la masa y el ancho del objeto elegido. En `breve` queda lo que se dice donde no cabe ni
   el titular, con la misma cifra y el mismo nivel, de más largo a más corto: en la sala 2 son dos, y el segundo da solo el
   ancho, que con un objeto medido el primero no cabe en el renglón de un móvil tumbado. */
/* <cuentas> */
let breve = [];
/* un texto, frase a frase: así la lectura pone las que caben enteras, y no se queda sin ninguna porque no quepan todas */
const frasesDe = l => l.flatMap(x => prose(x).replace(/([.!?])\s+/g, '$1\n').split('\n'));
function lectura() {
  const s = [], E = D.E, z = N.calc;
  if (S.vista === 'aprieta') {
    const suj = sujeto(E), v = f => tres(E, f);
    if (E.dentro) {
      const t = cifra(Q.tiempo, v(VAL.centro)); breve = [T.f.titDentroB(t, z)];
      if (E.nat) { s.push(T.f.titAgujero(suj, t, z), T.f.lecAgujero(cifra(Q.largo, v(VAL.horizonte))), T.ui['lec.singularidad']); if (E.ext) s.push(T.ui['lec.medida']); }
      else s.push(T.f.titDentro(suj, t, z), T.f.lecDentro(largo(2 * E.rs)), T.ui['lec.singularidad']);
      breve = breve.map(prose); return frasesDe(s);
    }
    const L = E.b.L, peso = razon(T.f.pesas, v(VAL.peso)), hor = () => T.f.lecHor(largo(2 * E.rs), veces(E.q));
    if (L.x > 2 / 3) { const c = cifra(Q.cien, v(VAL.luz)); breve = [T.f.titLuzB(c, z)]; s.push(T.f.titLuz(suj, c, z)); }
    else { const c = cifra(Q.vel, v(VAL.irse)); breve = [T.f.titIrseB(c, z)]; s.push(E.nat ? T.f.titNat(suj, c, z) : T.f.titIrse(suj, c, z)); }
    if (E.nat) {
      const id = E.nat.id;
      if (id === 'tierra') s.push(T.ui['lec.tierra'], hor());
      else if (id === 'luna') s.push(T.f.lecPesarias(peso), hor());
      else if (id === 'jupiter') s.push(T.f.lecNubes(peso), hor());
      else if (id === 'sol') s.push(T.f.lecSol(angulo(L.desvio)), T.ui['lec.sol'], hor());
      else {
        s.push(T.f.lecMedida(masaObj(E.nat, true), cifra(Q.largo, v(VAL.ancho)), cifra(Q.hor, v(VAL.q))));
        if (MEDIDAS[id] && MEDIDAS[id].rojo) s.push(T.f.lecSirio(cifra(Q.vel, v(VAL.rojo)), F.withUnit(F.fixed(MEDIDAS[id].rojo, 2), 'km/s'), F.fixed(MEDIDAS[id].margen, 2)));
        if (T.obj[id].mas) s.push(T.obj[id].mas);
        s.push(T.ui['lec.medida']);
      }
    } else if (E.que === 'foton') s.push(T.ui['lec.foton']);
    else if (E.que === 'limite') s.push(T.ui['lec.limite']);
    else if (E.q < PARADAS.limite) s.push(T.f.lecCohete(peso, T.f.vLento(veces(L.lento))), T.ui['lec.vuelve']);
    else if (E.q < PARADAS.foton) s.push(T.ui['lec.vuelve']);
    else {
      const g = L.desvio / GRADO;
      if (g >= 58) s.push(T.f.lecRoza(g >= 360 ? T.ui['roza.vuelta'] : g >= 180 ? T.ui['roza.media'] : T.f.rozaTuerce(angulo(L.desvio))), T.ui['lec.tendidos']);
      else if (g >= 1) s.push(T.f.lecTuerce(angulo(L.desvio), peso));
      else if (g >= 1 / 60) s.push(T.f.lecNota(angulo(L.desvio), peso));
      else s.push(T.f.lecNewton(peso, angulo(L.desvio), cnt(2 * E.q)));
    }
    breve = breve.map(prose); return frasesDe(s);
  }
  const o = OBJ[S.o], t = T.obj[o.id], F2 = { b: bola(o.gm, o.R), ext: extremos(o) }, v = f => tres(F2, f), m = masaObj(o, true), zo = N[o.z];
  if (o.R) {
    const a = cifra(Q.largo, v(VAL.ancho));
    breve = [T.f.titFichaB(t.n, m, a, zo), T.f.titFichaC(t.n, a, zo)];
    s.push(T.f.titFicha(t.n, t.que, m, a, zo), T.f.fichaQ(cifra(Q.hor, v(VAL.q)), cifra(Q.largo, v(VAL.horizonte))), t.ficha);
  } else {
    const a = cifra(Q.largo, v(VAL.horizonte));
    breve = [T.f.titFichaB(t.n, m, a, zo), T.f.titFichaC(t.n, a, zo)];
    s.push(T.f.titFichaAgujero(t.n, t.que, m, a, zo), T.f.fichaDens(parecida(VAL.densidad(F2.b) * DENSIDADES.agua)), t.ficha);
  }
  breve = breve.map(prose); return frasesDe(s);
}
/* Lo que está en el dibujo y no en la lectura ni en los controles, para quien no lo ve. Sala 1: la bola, sus rayos, el
   objeto de al lado y la lista de lecturas, entera y con el nivel de cada una. Sala 2: qué hay en el plano, y dónde está la
   bola de la sala 1. Es lo mismo en todas las pantallas, aunque en alguna no quepa su rótulo. */
function soloDibujo() {
  const E = D.E, l = [];
  if (S.vista === 'aprieta') {
    const par = parecido(E.ancho), a = anchoTxt(E) + (E.nat ? ' ' + T.f.cvNivel(N[E.nat.z]) : '');
    if (E.dentro) l.push(T.f.masDisco(a));
    else { const n = 2 * DIBUJO.n, sale = escapan(E.b.L.x); l.push(T.f.masBola(a, cifra(Q.hor, tres(E, VAL.q))), sale === n ? T.ui['mas.todos'] : sale ? T.f.masRayos(n, sale, n - sale) : T.ui['mas.ninguno']); }
    if (par) l.push(T.f.masVecino(par.n, largo(par.s)));
    l.push(T.f.masLecturas(D.lect.map(r => T.f.masLectura(r.n, r.v, r.d, N[r.z]))));
    return l.map(prose);
  }
  l.push(T.ui['mas.mapa'], T.ui['mas.lupa']);
  if (!E.nat) { const m = E.pre ? T.obj[E.pre.id].masa : T.f.unaMasa(masa(E.gm)); l.push(E.dentro ? T.f.masTuBolaDentro(m) : T.f.masTuBola(m, largo(E.ancho))); }
  return l.map(prose);
}
/* </cuentas> */
/* La lectura tiene el alto fijo y no se corta a media frase: detrás del titular van, por orden, las frases que caben
   enteras, hasta la primera que no quepa (cada una cuenta con la anterior, y saltarse una dejaría a la siguiente sin
   sentido); si no cabe ni el titular, la breve, y si tampoco, nada: lo que diría está en el dibujo. Para quien usa un lector
   de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o porque solo lo dice el dibujo, va detrás de
   ella en un párrafo que no se ve (#lec-mas), sin repetir nada; y si el recorrido la retira, va ahí entera. */
let frases = [''], dibujadas = [];
const masEl = $('#lec-mas'), escribir = l => { txt($('#lec-t'), l[0] || ''); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  let l = frases; escribir(l);
  if (sobra()) {
    l = [frases[0]];
    for (const f of frases.slice(1)) { escribir(l.concat(f)); if (sobra()) break; l = l.concat(f); }
    escribir(l);
    if (sobra()) { l = []; for (const b of breve.concat('')) { escribir([b]); if (!sobra()) break; } }
  }
  const vista = lecturaEl.getClientRects().length ? l : [], mas = frases.filter(f => !vista.includes(f)).concat(dibujadas).join(' ');
  masEl.hidden = !mas; txt(masEl, mas);
}
/* Lo que se oye es lo que se ve. La región viva se vacía en cuanto algo cambia, dice la lectura entera cuando el cambio se
   asienta y se vacía a los cinco segundos, para que no quede en la página un segundo pie escondido. Al abrir no dice nada,
   que la lectura ya está ahí. */
function decir(s) {
  if (s === S.dicho) return; const voz = $('#live'); S.dicho = s; clearTimeout(S.voz); txt(voz, '');
  if (s && S.listo) S.voz = setTimeout(() => { txt(voz, s); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}
/* Lo apagado se lee y dice por qué: el botón del tamaño de verdad se apaga si la masa no es la de ningún objeto (no) o si
   ya está a ese tamaño (ya), con esa explicación de título y de descripción (#n-real-no, #n-real-ya). */
function apagar(el, por) {
  el.disabled = !!por; if (por) { el.title = T.ui['m.real.' + por]; el.setAttribute('aria-describedby', 'n-real-' + por); } else { el.removeAttribute('title'); el.removeAttribute('aria-describedby'); }
}
/* la ventana de las lecturas: todas, con su nivel y lo que las acompaña */
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
function lecturasDOM() {
  const E = D.E;
  txt($('#lect-de'), prose(sujeto(E)) + '.'); txt($('#lect-que'), T.ui[E.dentro ? 'lect.dentro' : 'lect.texto']);
  $('#lect').innerHTML = D.lect.map(r => `<div class="lf"><dt>${esc(r.n)}</dt><dd><b>${esc(mayus(prose(r.v)))}</b> <span class="cz">${esc(N[r.z])}</span><span class="ld">${esc(mayus(prose(r.d)))}.</span></dd></div>`).join('');
}
function pintar() {
  const E = D.E;
  if (S.vista === 'aprieta') {
    const a = E.dentro ? T.ui['tam.dentro'] : prose(largo(E.ancho)), m = prose(E.pre ? masaObj(E.pre) : masa(E.gm));
    txt(oTam, a); rTam.setAttribute('aria-valuetext', E.dentro ? a : prose(T.f.vozTam(largo(E.ancho), vecesHor(E.q))));
    txt(oMas, m); rMas.setAttribute('aria-valuetext', prose(T.f.vozMas(m, E.pre ? T.obj[E.pre.id].masa : '')));
    txt(nObj, E.pre ? T.obj[E.pre.id].n : T.ui['m.obj.otra']);
    apagar(bReal, !E.pre ? 'no' : E.nat ? 'ya' : '');
    if (dLect.open) lecturasDOM();
  } else txt(nSel, T.obj[S.o].n);
  sincronizar();
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.setAttribute('aria-label', T.ui['escena.' + v]); stage.classList.toggle('mano', v === 'aprieta');
  if (v !== VISTAS[0]) quitarPista();
  derivar(); pintar(); measure(); recalc();
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y todo lo de ella. Es un paseo: al abrirlo se aparta lo que había en las dos salas (S.mio), que
   vuelve al cerrarlo o al terminarlo; mientras dura no se guarda nada. */
const SUYO = ['im', 't', 'a', 'o'];
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista }; for (const k of SUYO) S.mio[k] = S[k]; }
  S.paso = i;
  S.im = IM[p.m]; S.t = p.t || null; S.a = p.a ? ancho6(p.a) : A0; S.o = p.o; for (const d of $$('dialog[open]')) d.close();
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(textoPaso(p)));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 });
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
/* a otra sala desde las pestañas o el teclado: si está abierto el recorrido, se acaba */
function irSala(v) { cerrarRecorrido(true); setVista(v); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash, con lo que se ve en la sala
   abierta y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las dos (todo): así, al
   volver o al recargar no se pierde nada.
   La bola se ve en las dos salas (en la 2 es la cruz del plano), así que va en las dos direcciones: m, su masa, que es el
   id de un objeto (m=sol) o los soles que tiene (m=0.5, que va a la casilla más cercana del mando); y su tamaño, que es t,
   una casilla con nombre (t=dentro, t=1.5, t=1.125, y t=real, que no se escribe: es lo de siempre con la masa de un
   objeto), o a, su ancho en metros (a=0.0355). Sin tamaño y con una masa que no es de ningún objeto, el ancho es el de la
   escena de partida. En la sala 2, además: o, el objeto elegido; y la bola, solo si lleva su marca en el plano.
   Este bloque no toca el documento: gravedad-check.js lo ejecuta tal cual para comprobar que un enlace va y vuelve. */
/* <enlace> */
const TAM = { real: 'real', dentro: 'dentro', foton: String(PARADAS.foton), limite: String(PARADAS.limite) }, TAM_DE = Object.create(null);
for (const k in TAM) TAM_DE[TAM[k]] = k;
/* en un agujero negro, estar dentro es estar a su tamaño de verdad; sin objeto no hay tamaño de verdad, y un ancho no pasa
   del de la última casilla del mando con esa masa */
function normalizar() {
  const id = MASAS[S.im].id, o = id ? OBJ[id] : null;
  if (S.t === 'dentro' && o && !o.R) S.t = 'real';
  if (S.t === 'real' && !o) { S.t = null; S.a = A0; }
  if (S.t === null) S.a = Math.min(ancho6(S.a), topeDe(S.im));
}
/* En la sala 2 la bola se ve como una cruz en el plano, salvo que sea uno de sus objetos a su tamaño de verdad: entonces es
   ese punto, sin marca propia, y la dirección de la sala 2 no la lleva (dice solo lo que se ve). */
const sinMarca = () => !!escena(S.im, S.t, S.a).nat;
function estado(todo) {
  const p = [S.vista], id = MASAS[S.im].id, bola = todo === true || S.vista !== 'existe' || !sinMarca();
  if ((todo === true || S.vista === 'existe') && S.o !== INICIAL.o) p.push('o=' + S.o);
  if (bola && S.im !== IM0) p.push('m=' + claveM(S.im));
  if (bola) { if (S.t !== null) { if (S.t !== 'real') p.push('t=' + TAM[S.t]); } else if (id || S.a !== A0) p.push('a=' + S.a); }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Una masa de un enlace va a la casilla más cercana de su mando, y un ancho, al mismo con seis cifras; lo que se sale, al
   extremo, y lo que no es un número, lo que no está en el catálogo y lo de la otra sala, no cuenta. todo: viene de la
   memoria o del historial, con lo de las dos */
const num = s => /^\d+(\.\d+)?(e[+-]?\d+)?$/i.test(s || '') ? +s : null;
function aplicar(o, todo) {
  const m = num(o.m), a = num(o.a), t = o.t in TAM_DE ? TAM_DE[o.t] : null;
  S.vista = o.vista;
  S.o = (todo === true || o.vista === 'existe') && o.o in OBJ ? o.o : INICIAL.o;
  S.im = o.m in IM ? IM[o.m] : m !== null && m > 0 ? casillaM(m) : IM0;
  const id = MASAS[S.im].id;
  if (t && (t !== 'real' || id)) S.t = t;
  else if (a !== null && a > 0) { S.t = null; S.a = a; }
  else if (id) S.t = 'real'; else { S.t = null; S.a = A0; }
  normalizar();
  /* un enlace a la sala 2 no cambia la bola sin que se vea: la que no llevaría marca se queda en la de partida */
  if (todo !== true && S.vista === 'existe' && sinMarca()) { S.im = IM0; S.t = INICIAL.t; S.a = A0; }
}
/* </enlace> */
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), todo = estado(true); if (s === S.hash && todo === S.todo) return; escribirHash(s, todo);
  try { if (!S.mio) localStorage.setItem(CLAVE, todo); } catch (e) {}
}
function escribirHash(s, todo) { S.hash = s; S.todo = todo; try { history.replaceState(todo, '', '#' + s); } catch (e) {} }
/* la dirección dice lo que se ve: si el enlace pedía otra cosa, o el historial guardaba otra, se corrige en el acto, sin guardar nada
   para otra visita */
function corregirHash(pide) { const s = estado(), todo = estado(true), h = history.state; S.hash = s; S.todo = todo; if (pide !== s || h && h !== todo) escribirHash(s, todo); }
/* lo que esta entrada del historial guardó de las dos salas, si se recarga o se vuelve a ella; quien llega por un enlace no trae nada */
const deAntes = () => leer(typeof history.state === 'string' ? history.state : '');
/* un enlace que llega con la página abierta: se cierra lo que hubiera delante y se abre lo que pide; el de una sala que no existe deja lo
   que se veía */
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), suyo = deAntes(), o = suyo || leer(s); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); quitarPista(); aplicar(o, !!suyo); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Nada se mueve solo: se vuelve a dibujar cuando algo cambia. */
function frame(t) {
  if (S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
const cambio = () => { quitarPista(); recalc(); };
/* Lo que cada mando le hace a la bola, sin tocar el documento (gravedad-check.js lo ejecuta con todas las casillas).
   El tamaño: la casilla 0 es «Dentro»; una con nombre lo da justo, y las demás, el ancho de tantas veces el horizonte.
   La masa: al cambiarla, la bola conserva su ancho (una casilla con nombre pasa a ser ese ancho), hasta donde llega el
   mando con la masa nueva, y lo que estaba dentro sigue dentro. Un objeto: su masa, a su tamaño de verdad. */
/* <cuentas> */
function alTam(i) {
  if (i === 0) S.t = 'dentro'; else { const p = D.ps[i - 1]; if (p.que) S.t = p.que; else { S.t = null; S.a = ancho6(2 * p.q * D.E.rs); } }
  normalizar();
}
function aMasa(i) {
  const E = D.E;
  if (E.dentro) { if (S.t !== null) S.t = 'dentro'; } else if (S.t !== null) { S.a = ancho6(E.ancho); S.t = null; }
  S.im = i; normalizar();
}
function aObjeto(id) { S.im = IM[id]; S.t = 'real'; normalizar(); }
/* </cuentas> */
function ponTam(i) { i = clamp(Math.round(i), 0, D.ps.length); if (i === D.pos) { sincronizar(); return; } alTam(i); cambio(); }
function ponMasa(i) { i = clamp(Math.round(i), 0, MMAX); if (i === S.im) { sincronizar(); return; } aMasa(i); cambio(); }
function ponObjeto(id) { if (!(id in IM) || S.im === IM[id] && D.E.nat) { sincronizar(); return; } aObjeto(id); cambio(); }
function ponReal() { const E = D.E; if (!E.pre || E.nat) return; aObjeto(E.pre.id); cambio(); }
function ponSel(id) { if (!(id in OBJ) || id === S.o) { sincronizar(); return; } S.o = id; cambio(); }
const otroSel = d => { const i = OBJETOS.findIndex(o => o.id === S.o); ponSel(OBJETOS[clamp(i + d, 0, OBJETOS.length - 1)].id); };
/* de la sala 2 a la 1, con el objeto elegido a su tamaño */
function llevar() { aObjeto(S.o); quitarPista(); irSala('aprieta'); $('#t-aprieta').focus({ preventScroll: true }); }
/* El dibujo entero es un mando. Sala 1: arrastrar de lado cambia el tamaño (el ancho del dibujo son todas sus casillas).
   Sala 2: un toque en un objeto lo elige, al levantar el dedo. Un dedo que tiembla menos de 4 px no arrastra. */
let arr = null;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  arr = { id: e.pointerId, x: e.clientX, y: e.clientY, movido: false, v: D.pos, porPx: D.ps.length / Math.max(160, G.xR - G.xL) };
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
});
stage.addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.id) return;
  if (!arr.movido && Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 4) return;
  arr.movido = true; if (S.vista !== 'aprieta') return;
  stage.classList.add('tira'); ponTam(arr.v + (e.clientX - arr.x) * arr.porPx);
});
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; stage.classList.remove('tira');
  if (e.type !== 'pointerup' || a.movido || S.vista !== 'existe') return;
  let m = null, d = 26; for (const p of PUNTOS) { const q = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (q < d) { d = q; m = p; } }
  if (m) ponSel(m.id);
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

/* el control principal de cada sala (flechas a los lados: el tamaño, o el objeto; con mayúsculas, a saltos) y, en la sala 1,
   la masa (arriba y abajo) */
const SALTO = 10;
const abrir = sel => { const d = $(sel); if (d === dLect) lecturasDOM(); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'aprieta', 2: 'existe' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key, uno = S.vista === 'aprieta';
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || tag === 'select') return;      /* las listas usan sus propias teclas */
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = k === 'ArrowRight' ? 1 : -1; if (uno) ponTam(D.pos + d * (e.shiftKey ? SALTO : 1)); else otroSel(d); }
  else if ((k === 'ArrowUp' || k === 'ArrowDown') && uno) ponMasa(S.im + (k === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? SALTO : 1));
  else if ((k === 't' || k === 'T') && uno) ponReal();
  else if ((k === 'l' || k === 'L') && uno) abrir('#d-lect');
  else if (k === 'r') { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); }
  else if (k === 'i') abrir('#d-notas');
  else if (k === '?' || k === 'h') abrir('#d-help');
  else if (k === 'PageDown' && S.paso >= 0) siguiente();
  else if (k === 'PageUp' && S.paso > 0) irPaso(S.paso - 1);
  else return;
  e.preventDefault(); quitarPista();
});

$('.salas').addEventListener('keydown', e => {              /* pestañas: las flechas cambian de sala */
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const v = VISTAS[(VISTAS.indexOf(S.vista) + (e.key === 'ArrowRight' ? 1 : VISTAS.length - 1)) % VISTAS.length];
  irSala(v); $('#t-' + v).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => irSala(v));
rTam.addEventListener('input', () => ponTam(+rTam.value));
rMas.addEventListener('input', () => ponMasa(+rMas.value));
sObj.addEventListener('change', () => ponObjeto(sObj.value));
sSel.addEventListener('change', () => ponSel(sSel.value));
bReal.addEventListener('click', ponReal);
$('#b-lect').addEventListener('click', () => abrir('#d-lect'));
$('#b-ir').addEventListener('click', llevar);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Lo primero que se puede hacer. Solo en la escena de partida de la sala 1: quien llega por un enlace, o vuelve a donde lo
   dejó, ya sabe a qué viene. Se va con el primer cambio, o al rato, y no queda en la página */
let hint = $('#hint');
function quitarPista(ya) {
  if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; }
  h.classList.add('off'); setTimeout(() => h.remove(), 800);
}

/* ---------- arranque ---------- */
addEventListener('resize', measure);
{ const tema = matchMedia('(prefers-color-scheme: dark)'); if (tema.addEventListener) tema.addEventListener('change', () => { leeFondo(); S.dirty = true; }); }
/* la cabecera y el pie cambian de alto sin que cambie la ventana (el aviso de idioma al cerrarlo): cuando pasa, se vuelve
   a medir */
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => {
    if (S.remide) return;
    S.remide = requestAnimationFrame(() => {
      S.remide = 0;
      if (Math.round(arriba.getBoundingClientRect().bottom) !== S.cajas[0]) measure();
      else if (Math.round(dock.getBoundingClientRect().top) !== S.cajas[1]) measure(true);
    });
  });
  ro.observe(arriba); ro.observe(dock);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a pintar */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles(); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || estado(true) !== partida) quitarPista(true);
  setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
