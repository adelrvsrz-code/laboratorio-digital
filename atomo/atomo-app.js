/* Lógica de «Vacío para quién». Sin texto: lo que se lee está en atomo-textos.<idioma>.js; la física, en atomo-fis.js; la tabla
   de las nubes, en atomo-nube.js, y lo que la exposición elige enseñar, en atomo-data.js. El dibujo va en un único lienzo; los
   mandos son DOM.
   Lo que va entre «<cuentas>» y «</cuentas>» no toca el documento: atomo-check.js lo ejecuta tal cual, con todas las escenas
   de los mandos, para leer lo que la página dice de cada una. */
(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos.
   Un grosor del mando es una cifra redonda y va entera («1,25 cm»); los dos hitos, como los da su exposición: el diámetro de
   la Tierra, en kilómetros enteros, y la distancia a Próxima, con los cuatro decimales que le deja el margen de su paralaje.
   Lo que sale de una cuenta (un camino medio, un alcance, cuántos átomos hay de lado a lado, 1 de cada cuántos) va con dos
   cifras. Entre la órbita de la Tierra y el año luz se sigue en kilómetros, con su palabra («160 millones de km»), y no en
   unidades astronómicas. El borde de una nube, en picómetros enteros. */
/* <cuentas> */
const F = BASEFMT(T.lang), prose = F.prose;
const pre = (x, n) => Number(x.toPrecision(n));
function larga(m, n) {
  let [k, u] = F.lenUnit(m); if (u === 'au') { k = 1e3; u = 'km'; }
  const x = pre(m / k, n); return u === 'ly' || u === 'km' ? F.withWord(x, u) : F.withUnit(F.auto(x), u);
}
const cuenta = x => F.fmtCount(Math.min(9.9e29, pre(x, 2)));
const unidades = (x, m) => F.withWord(pre(x, 2), m.id === 'agua' ? T.ui['u.moleculas'] : T.ui['u.atomos']);
const entero = x => F.fixed(x, 0);
const pmDe = b => Math.round(b * ATOMO.A0 * 1e12), pmTxt = b => F.withUnit(entero(pmDe(b)), 'pm');
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
/* el grosor de una casilla, como se lee */
function grosorTxt(k) {
  const x = GR.L[k];
  if (k === GR.de.tierra) return F.withUnit(entero(x / 1e3), 'km');
  if (k === GR.de.proxima) { const al = x / ATOMO.LY; return F.fixed(al, 4) + ' ' + F.scaleOf(al, 'ly')[1]; }
  return larga(x, 3);
}
/* Cuántas veces más ancha es la nube de un átomo de la tabla con exclusión que sin ella, y cuántas veces más sitio tiene:
   salen de los dos bordes como se enseñan, en picómetros enteros, y el sitio, de las veces como se enseñan, para que quien
   haga la cuenta con lo que lee llegue a lo mismo. Devuelve las dos, ya escritas. */
function veces(at) { const f = pre(pmDe(at.con.b) / pmDe(at.sin.b), 2); return [F.auto(f), F.auto(pre(f * f * f, 2))]; }
/* </cuentas> */

/* ---------- datos ---------- */
const TINTE = { muro: '#ffd166', pisos: '#5ee0ff' };       /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', CLARA = '#c9cff0', LINEA = 'rgba(255,255,255,.09)', BLANCO = '#ffffff';
/* El fondo de la página, que cambia con el tema del sistema. De ese color van la placa de un rótulo y el cerco de una
   marca: así solo se nota lo que tapan. */
let FONDO = '#05081a';
const leeFondo = () => { FONDO = getComputedStyle(document.documentElement).getPropertyValue('--void').trim() || FONDO; };
leeFondo();
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'atomo:estado';
/* Los grosores del mando, con sus dos hitos, y lo que la cuenta necesita de los neutrinos. RMAX: el borde más ancho de la
   tabla, que fija la escala de la sala 2: todos los átomos se dibujan a la misma. */
/* <cuentas> */
const GR = ATOMO.casillas(MURO, ATOMO.hitos(VECINAS).filter(h => MURO.hitos.includes(h.id))), KMAX = GR.L.length - 1, NU = ATOMO.neutrinos(NEUTRINO);
const ZMAX = NUBE.hasta, RMAX = Math.max(...NUBE.atomos.slice(1).map(a => a.con.b));
const aK = x => ATOMO.casilla(x, GR.L);
/* la casilla de un ejemplo o de una parada: la de su grosor, o la del hito que nombra */
const kDe = o => 'hito' in o ? GR.de[o.hito] : aK(o.g);
const K_LAMINA = aK(LAMINA.g);
/* </cuentas> */

/* ---------- estado ---------- */
/* Sala 1: m, de qué es el muro; k, la casilla de su grosor; c, la calle que se mira. Sala 2: z, los electrones del átomo;
   sin, si se ha quitado el principio de exclusión. mio, lo que había al abrir el recorrido; hash y todo, lo que dice la
   dirección y lo que se guarda con ella; dicho, lo último que se ha dicho en voz alta, o está por decir. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  m: INICIAL.m, k: aK(INICIAL.g), c: INICIAL.c, z: INICIAL.z, sin: INICIAL.sin,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* lo que se deduce del estado. Sala 1: mat, el material; L, el grosor en metros; calles, lo de cada una (c, la cosa; lam, su
   camino medio o su alcance; p, la fracción que pasa; d, lo que se dice de ella; g, cuántos de sus granos pasan; fin, en qué
   parte del muro se queda cada grano, o -1 si pasa); sel, la que se mira; caso, el ejemplo que coincide con los tres mandos.
   Sala 2: at, el átomo en la tabla */
/* <cuentas> */
const D = { mat: null, L: 0, calles: [], sel: null, caso: null, at: null };
/* </cuentas> */
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { m: null, p: null };                      /* dónde va cada cosa del dibujo de cada sala */

/* ---------- los granos ---------- */
/* Cada calle lleva GRANOS granos. A cada uno le toca, con un azar con semilla y siempre el mismo, una centésima del reparto
   (PERM), una altura dentro de su calle (YF) y un desfase en el vuelo (FASE). Pasan los de las centésimas más altas, tantos
   como dice la cifra de la calle: así el dibujo y la cifra cuentan lo mismo. */
/* <cuentas> */
function baraja(n, semilla) {
  const r = BASEAZAR.azar(semilla), a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
const PERM = baraja(GRANOS, 11), YF = baraja(GRANOS, 23).map(v => (v + .5) / GRANOS), FASE = baraja(GRANOS, 37).map(v => (v + .5) / GRANOS);

/* ---------- modelo ---------- */
function derivar() {
  const M = D.mat = MATERIALES.find(m => m.id === S.m), Lm = D.L = GR.L[S.k];
  D.calles = COSAS.map(c => {
    if (c.tipo === 'mano') return { c, lam: 0, p: 0, d: ATOMO.dice(c, M, Lm, NU), g: 0, fin: null };
    const lam = ATOMO.camino(c, M, NU), p = ATOMO.fraccion(c, M, Lm, NU), g = ATOMO.granosQuePasan(p);
    const hondo = u => c.tipo === 'frena' ? ATOMO.dondePara(u, lam, c.reparto) : ATOMO.dondeToca(u, lam);
    return { c, lam, p, d: ATOMO.dice(c, M, Lm, NU), g, fin: PERM.map(r => r >= GRANOS - g ? -1 : clamp(hondo((r + .5) / GRANOS) / Lm, 0, 1)) };
  });
  D.sel = D.calles.find(q => q.c.id === S.c);
  D.caso = (CASOS.find(q => q.m === S.m && kDe(q) === S.k && q.c === S.c) || {}).id || null;
  D.at = NUBE.atomos[S.z];
}
/* el nivel de certeza del borde de la nube: exacto en el hidrógeno; un modelo, si se ha quitado la exclusión y eso cambia
   algo; y si no, un cálculo */
const nivelCon = () => S.z === 1 ? 'mat' : 'calc', nivelPisos = () => S.sin && S.z > 2 ? 'mod' : nivelCon();
/* </cuentas> */
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en atomo-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (atomo-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan: los
   primeros, en columna; los segundos, en las otras dos. La lectura tiene el alto fijo en cada paso, así que mover un mando
   no cambia el tamaño del dibujo.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una columna que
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
  /* la pista habla del muro: va al pie del dibujo y no lo tapa */
  if (hint) { const o = L.m, g = muro(); hint.style.top = Math.max(G.top + 4, G.bot - 42) + 'px'; hint.dataset.evita = [g.xa - 8, o.y0, g.xb + 14, o.y0 + o.alto].map(Math.round).join(); }
  if (apretar !== true) elegidasALaVista();      /* la fila de fichas puede haberse estrechado */
  S.dirty = true;
}
/* Reparte el hueco.
   Sala 1: una cabecera (cab) con el rótulo del muro y, debajo, las calles, una por cosa, de alto `fila`. A la izquierda, sus
   nombres (colL); a la derecha, sus cifras (colR), con su nivel de certeza debajo si la calle tiene alto, o al lado si no; en
   medio, de x0 a x1, el muro y los granos. El muro mide de wmin a wmax píxeles, según la casilla del mando.
   Sala 2: la nube, en un cuadrado centrado en (cx, cy) de radio R, a `esc` píxeles por radio de Bohr; y la gráfica (gr: x, y,
   ancho y alto de sus ejes), al lado si la pantalla es ancha y debajo si queda alto para ella. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, est = S.W < 560;
  {
    const cab = est ? 34 : 32, y0 = G.top + cab, alto = Math.max(24, G.bot - y0), fila = alto / COSAS.length;
    const pxN = est ? 12.5 : 14, pxS = est ? 10.5 : 12, pxZ = est ? 10 : 11, conSub = fila >= 40;
    fuente(pxN, 600); let colL = Math.max(...COSAS.map(c => ancho(T.cosas[c.id][est ? 'c' : 'n'])));
    if (conSub) { fuente(pxS); colL = Math.max(colL, ...COSAS.map(c => ancho(T.cosas[c.id].s))); }
    colL = Math.ceil(colL) + (est ? 18 : 26);
    const tn = clamp(fila * .5, 14, est ? 20 : 30); fuente(tn, 800, true);
    const wNum = Math.ceil(Math.max(ancho(T.f.cvMas(entero(GRANOS - 1))), ancho(T.f.cvMenos(entero(1))), ancho(entero(88))));
    fuente(pxZ); const wNiv = Math.ceil(Math.max(...COSAS.flatMap(c => MATERIALES.map(m => ancho(T.nivel[c.z[m.id]])))));
    const bajo = fila >= 27, alLado = !bajo;      /* el nivel va siempre: bajo la cifra si la calle da para dos renglones, y si no, a su lado */
    const colR = (bajo ? Math.max(wNum, wNiv) : alLado ? wNum + 8 + wNiv : wNum) + (est ? 10 : 16);
    const x0 = G.xL + colL, x1 = G.xR - colR, zona = Math.max(60, x1 - x0), ent = Math.max(16, zona * .09), sal = Math.max(34, zona * .2), wmin = 8, wmax = Math.max(wmin + 20, zona - ent - sal);
    L.m = { est, cab, y0, alto, fila, pxN, pxS, pxZ, conSub, tn, wNum, bajo, alLado, x0, x1, ent, wmin, wmax };
  }
  {
    const ancha = w >= 720, hg = !ancha && h >= 300 ? 92 : 0, zw = ancha ? w * .6 : w, zh = h - hg, R = Math.max(30, Math.min(zw, zh) / 2 - 4);
    let gr = null;
    if (ancha) { const gw = w - zw - 44, gh = clamp(h - 70, 40, 240); gr = [G.xL + zw + 34, G.top + (h - gh) / 2 + 6, gw, gh]; }
    else if (hg) gr = [G.xL + 30, G.top + zh + 22, w - 40, hg - 40];
    L.p = { est, ancha, zw, zh, R, cx: G.xL + zw / 2, cy: G.top + zh / 2, esc: R / (RMAX * 1.12), gr };
  }
}
/* dónde está el muro ahora: de xa a xb, con wm de ancho */
function muro() { const o = L.m, wm = o.wmin + (o.wmax - o.wmin) * S.k / KMAX, xa = o.x0 + o.ent; return { xa, xb: xa + wm, wm }; }

/* ---------- la nube ---------- */
/* Los puntos de un átomo: a cada piso le tocan en proporción a sus electrones, y dentro de él se reparten por igual entre
   las partes de su tabla, con una dirección al azar. r es su radio con exclusión y rs, sin ella, en radios de Bohr; en el
   hidrógeno y el helio son el mismo, que ahí la exclusión no cambia nada. El azar lleva semilla: el mismo átomo sale siempre
   igual. */
let PUNTOS = [], puntosDe = '';
function nube(z, np) {
  const rnd = BASEAZAR.azar(PISOS.semilla + z), a = NUBE.atomos[z], P = [];
  for (const [n, e, q] of a.con.p) {
    const k = Math.max(1, Math.round(np * e / z));
    for (let i = 0; i < k; i++) {
      const cz = 2 * rnd() - 1, fi = TAU * rnd(), s = Math.sqrt(1 - cz * cz), r = ATOMO.radioDe(q, (i + rnd()) / k);
      P.push({ ux: s * Math.cos(fi), uy: s * Math.sin(fi), r, rs: r, piso: n });
    }
  }
  if (z > 2) { const orden = baraja(P.length, PISOS.semilla + z); P.forEach((p, i) => { p.rs = ATOMO.radioDe(a.sin.q, (orden[i] + rnd()) / P.length); }); }
  return P;
}

/* ---------- dibujo ---------- */
let reloj = 0, puestos = [], mezcla = 0;         /* el instante del fotograma, los rótulos que ya lleva escritos y por dónde va el paso de una nube a la otra (de 0 a 1) */
const fuente = (px, peso, display) => { ctx.font = `${peso || 500} ${px}px ${display ? FD : FT}`; };
const ancho = s => ctx.measureText(s).width;
function punto(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
/* Un rótulo se escribe solo si cabe entero en su zona (z: x0, y0, x1, y1; si no se dice, el hueco del dibujo) y no pisa
   a otro; devuelve si lo ha escrito. prueba: solo lo mira, y con reserva le guarda el sitio para mirar los siguientes.
   fondo: con el dibujo tapado por debajo */
function escribe(s, x, y, o) {
  o = o || {}; const px = o.px || 12; fuente(px, o.peso, o.display);
  const w = ancho(s), x0 = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x, c = [x0 - 2, y - px * .86, x0 + w + 2, y + px * .28];
  const z = o.zona || [G.xL, G.top, G.xR, G.bot];
  if (!s || c[0] < z[0] - .5 || c[2] > z[2] + .5 || c[1] < z[1] - .5 || c[3] > z[3] + .5) return false;
  if (puestos.some(q => c[0] < q[2] && q[0] < c[2] && c[1] < q[3] && q[1] < c[3])) return false;
  if (o.prueba) { if (o.reserva) puestos.push(c); return true; }
  if (o.fondo) { ctx.globalAlpha = .82; ctx.fillStyle = FONDO; ctx.fillRect(x0 - 3, y - px + 1, w + 6, px + 4); ctx.globalAlpha = 1; }
  ctx.fillStyle = o.col || TINTA; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x0, y);
  puestos.push(c); return true;
}
/* dos renglones, o ninguno: una cifra sin su nivel no se escribe */
function escribeDos(a, b, x, y, alto, o, o2) {
  if (!escribe(a, x, y, { ...o, prueba: true }) || !escribe(b, x, y + alto, { ...o2, prueba: true })) return false;
  escribe(a, x, y, o); return escribe(b, x, y + alto, o2);
}
/* lo que dice la cifra de una calle */
const dicho = d => d[0] === 'mas' ? T.f.cvMas(entero(d[1])) : d[0] === 'menos' ? T.f.cvMenos(entero(d[1])) : entero(d[1]);
/* el rótulo del muro, de más largo a más corto: de qué es, su grosor y cuántos átomos, o moléculas, tiene de lado a lado */
function rotulosMuro() {
  const M = D.mat, n = T.mats[M.id].n, g = grosorTxt(S.k), u = unidades(D.L / ATOMO.hueco(M), M), mol = M.id === 'agua';
  return [T.f.cvMuro(n, g, u, mol), T.f.cvMuroM(n, g, u, mol), T.f.cvMuroC(n, g)].map(prose);
}

/* Sala 1: el muro, las calles con sus granos y, a la derecha, cuántos pasan de cada 100, con su nivel de certeza. */
function dibMuro() {
  const o = L.m, M = D.mat, { est, y0, alto, fila, x0, x1 } = o, { xa, xb, wm } = muro(), t = reloj / 1000, xL = G.xL, xR = G.xR;
  ctx.fillStyle = `rgba(${M.tinte},.15)`; ctx.fillRect(xa, y0, wm, alto);
  ctx.fillStyle = `rgba(${M.tinte},.8)`; ctx.fillRect(xa - 1, y0, 1.5, alto); ctx.fillRect(xb - .5, y0, 1.5, alto);
  /* la cabecera de las cifras y, hasta donde ella empieza, el rótulo del muro: el más largo que quepa, centrado en el muro */
  const cab = est ? [T.ui['cv.pasan1.c'], T.ui['cv.pasan2.c']] : [T.ui['cv.pasan1'], T.ui['cv.pasan2']], pxC = est ? 11 : 12;
  escribe(cab[0], xR - 2, G.top + (est ? 11 : 10), { px: pxC, col: TENUE, al: 'right' }); escribe(cab[1], xR - 2, G.top + 24, { px: pxC, col: TENUE, al: 'right' });
  fuente(pxC); const tope = xR - 2 - Math.max(ancho(cab[0]), ancho(cab[1])) - 10, pxR = est ? 12.5 : 13.5;
  fuente(pxR, 600);
  for (const r of rotulosMuro()) { const w = ancho(r); if (w > tope - xL - 2) continue; if (escribe(r, clamp((xa + xb) / 2 - w / 2, xL + 2, tope - w), G.top + (est ? 22 : 20), { px: pxR, peso: 600 })) break; }
  /* el asa del grosor */
  const ym = y0 + alto / 2;
  ctx.fillStyle = 'rgba(238,240,255,.9)'; ctx.beginPath(); ctx.roundRect(xb - 3, ym - 16, 7, 32, 3.5); ctx.fill();
  ctx.fillStyle = FONDO; ctx.fillRect(xb - .25, ym - 7, 1.5, 14);
  /* las calles */
  const Dv = x1 - x0 + 40, v = est ? 46 : 70;
  COSAS.forEach((c, i) => {
    const q = D.calles[i], tx = T.cosas[c.id], yt = y0 + i * fila, yc = yt + fila / 2, sel = c.id === S.c;
    ctx.fillStyle = LINEA; ctx.fillRect(xL, yt, xR - xL, 1);
    if (sel) { ctx.fillStyle = 'rgba(255,255,255,.055)'; ctx.fillRect(xL, yt + 1, xR - xL, fila - 1); ctx.fillStyle = c.tinte; ctx.fillRect(xL, yt + 5, 3, Math.max(2, fila - 10)); }
    const conSub = o.conSub && tx.s;
    escribe(est ? tx.c : tx.n, xL + 10, yc + (conSub ? -2 : 4.5), { px: o.pxN, peso: 600, col: sel ? BLANCO : CLARA });
    if (conSub) escribe(tx.s, xL + 10, yc + o.pxS + 3.5, { px: o.pxS, col: TENUE });
    const m1 = Math.min(7, fila * .16), hy = fila - 2 * m1;
    ctx.fillStyle = c.tinte; ctx.strokeStyle = c.tinte;
    if (c.tipo === 'mano') {
      /* cien átomos apretados contra el muro: ninguno pasa */
      const sp = Math.min(4.4, hy / 10), emp = reduced ? 0 : 1.2 * Math.sin(t * 2.2), bx = xa - 3 - 10 * sp + emp, by = yc - 5 * sp;
      ctx.globalAlpha = .9; ctx.beginPath();
      for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) { const px = bx + a * sp + sp / 2, py = by + b * sp + sp / 2, r = Math.min(1.7, sp * .4); ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, TAU); }
      ctx.fill(); ctx.globalAlpha = 1;
    } else {
      const frena = c.tipo === 'frena';
      for (let j = 0; j < GRANOS; j++) {
        const f = q.fin[j], sale = f < 0, xe = sale ? x1 : Math.min(xb - 1, xa + Math.max(1, f * wm)), y = yt + m1 + YF[j] * hy;
        if (frena && Math.min(xe, xb) - xa > 2) { ctx.lineWidth = 1; ctx.globalAlpha = .2; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(Math.min(xe, xb), y); ctx.stroke(); }      /* va frenando: deja su estela en el muro */
        if (!sale) { ctx.globalAlpha = frena ? .95 : .8; ctx.beginPath(); ctx.arc(xe, y, 1.5, 0, TAU); ctx.fill(); }
        if (reduced) { if (sale) { ctx.globalAlpha = .95; ctx.beginPath(); ctx.arc(xb + 6 + FASE[j] * Math.max(0, x1 - xb - 12), y, 1.6, 0, TAU); ctx.fill(); } }
        else {
          const x = x0 + (t * v + FASE[j] * Dv) % Dv;                /* el que va volando */
          if (x <= xe && x <= x1) { const lento = sale && x > xb && frena; ctx.globalAlpha = lento ? .6 : 1; ctx.beginPath(); ctx.arc(x, y, 1.7, 0, TAU); ctx.fill(); ctx.globalAlpha *= .35; ctx.fillRect(x - (lento ? 4 : 7), y - .6, lento ? 4 : 7, 1.2); }
        }
        ctx.globalAlpha = 1;
      }
    }
    /* la cifra y su nivel */
    const nivel = T.nivel[c.z[M.id]], yn = yc + o.tn * .36 - (o.bajo && nivel ? o.pxZ * .62 + 2 : 0);
    escribe(dicho(q.d), xR - 2, yn, { px: o.tn, peso: 800, display: true, col: c.tinte, al: 'right' });
    if (nivel && o.bajo) escribe(nivel, xR - 2, yn + o.tn * .28 + o.pxZ * .86 + 2, { px: o.pxZ, col: TENUE, al: 'right' });
    else if (nivel && o.alLado) escribe(nivel, xR - 2 - o.wNum - 8, yc + o.pxZ * .36, { px: o.pxZ, col: TENUE, al: 'right' });
  });
  ctx.fillStyle = LINEA; ctx.fillRect(xL, y0 + alto, xR - xL, 1);
}

/* Sala 2: la nube del átomo, con su borde, los pisos, una regla y la gráfica de hasta dónde llega cada átomo, con exclusión
   y sin ella. Al quitar la exclusión, cada punto va de un radio al otro. */
function dibPisos() {
  const o = L.p, a = D.at, { est, cx, cy, R, esc, zw, zh } = o, xL = G.xL, e = mezcla * mezcla * (3 - 2 * mezcla), cambia = S.z > 2;
  const np = PISOS.puntos[S.W < 560 ? 0 : 1], cual = S.z + ':' + np; if (puntosDe !== cual) { PUNTOS = nube(S.z, np); puntosDe = cual; }
  const zona = [xL, G.top, xL + zw, G.top + zh], rc = a.con.b * esc, rs = a.sin.b * esc, ra = rc + (rs - rc) * e;
  /* el borde con exclusión, de referencia, cuando se ha quitado */
  if (cambia && e > .02) { ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(153,162,204,.45)'; ctx.beginPath(); ctx.arc(cx, cy, rc, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  /* la nube: cada piso, de su color; sin exclusión, todos del color del primero */
  const rp = est ? 1.1 : 1.35;
  for (let k = 0; k < PISOS.tintes.length; k++) {
    ctx.fillStyle = PISOS.tintes[e > .5 ? 0 : k]; ctx.globalAlpha = .68; ctx.beginPath();
    for (const p of PUNTOS) {
      if (p.piso !== k + 1) continue;
      const r = (p.r + (p.rs - p.r) * e) * esc, x = cx + p.ux * r, y = cy + p.uy * r;
      if (x < zona[0] + 2 || x > zona[2] - 2 || y < zona[1] + 2 || y > zona[3] - 2) continue;
      ctx.moveTo(x + rp, y); ctx.arc(x, y, rp, 0, TAU);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1; punto(cx, cy, 1.3, BLANCO);
  ctx.setLineDash([5, 4]); ctx.lineWidth = 1.25; ctx.strokeStyle = 'rgba(238,240,255,.85)'; ctx.beginPath(); ctx.arc(cx, cy, ra, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  /* los pisos y cuántos electrones tiene cada uno */
  const pxS = est ? 11 : 12, pxB = est ? 12.5 : 13.5; let ly = G.top + 14;
  for (const [n, k] of S.sin && cambia ? [[1, S.z]] : a.con.p) {
    if (escribe(T.f.cvPiso(entero(n), entero(k)), xL + 16, ly, { px: pxS, col: CLARA, zona })) punto(xL + 6, ly - 4, 4, PISOS.tintes[n - 1]);
    ly += est ? 15 : 17;
  }
  /* la regla */
  const largo = PISOS.regla * 1e-12 / ATOMO.A0 * esc, ry = G.top + zh - 8;
  if (escribe(F.withUnit(entero(PISOS.regla), 'pm'), xL + 2, ry - 8, { px: pxS, col: TENUE, zona })) { ctx.fillStyle = 'rgba(238,240,255,.8)'; ctx.fillRect(xL + 2, ry, largo, 1.5); ctx.fillRect(xL + 2, ry - 4, 1.5, 5.5); ctx.fillRect(xL + 2 + largo - 1.5, ry - 4, 1.5, 5.5); }
  /* el borde: hasta dónde llega, con su nivel debajo; en el primer sitio de su círculo en que quepan los dos renglones */
  const asentada = mezcla === (S.sin ? 1 : 0), b = S.sin ? a.sin.b : a.con.b, rot = prose(T.f.cvBorde(pmTxt(b), S.z === 1)), niv = T.nivel[nivelPisos()];
  if (asentada) {
    fuente(pxB, 600); const wb = Math.max(ancho(rot), 40), ob = { px: pxB, peso: 600, zona, fondo: true }, on = { px: pxS, col: TENUE, zona, fondo: true };
    for (const ang of [-.76, .76, -2.4, 2.4, -1.57, 1.57]) {
      const bx = cx + Math.cos(ang) * ra, by = cy + Math.sin(ang) * ra, izq = Math.cos(ang) < -.1, tx = clamp(izq ? bx - 8 - wb : bx + 8, xL + 2, xL + zw - wb - 2), ty = clamp(by + (Math.sin(ang) > .1 ? 16 : -12), G.top + 14, G.top + zh - 22);
      if (escribeDos(rot, niv, tx, ty, pxS + 4, ob, on)) break;
    }
    if (S.sin && cambia) { const r0 = prose(T.f.cvCon(pmTxt(a.con.b))); fuente(pxS); const w0 = ancho(r0); escribe(r0, clamp(cx - w0 / 2, xL + 2, xL + zw - w0 - 2), clamp(cy + rc + 15, G.top + 14, G.top + zh - 4), { px: pxS, col: TENUE, zona }); }
  }
  /* la gráfica: hasta dónde llega la nube según cuántos electrones tiene el átomo */
  if (!o.gr) return;
  const [gx, gy, gw, gh] = o.gr, X = z => gx + (z - 1) / (ZMAX - 1) * gw, Y = r => gy + gh - r / (RMAX * 1.06) * gh, zg = [gx - 30, gy - 26, gx + gw + 12, gy + gh + 20];
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(gx, gy + gh, gw, 1); ctx.fillRect(gx, gy, 1, gh);
  /* la leyenda, a la derecha; el título, el más largo que quepa a su lado */
  let lx = gx + gw;
  for (const [r, col] of [[T.ui['cv.sin'], PISOS.sin], [T.ui['cv.con'], PISOS.con]]) {
    fuente(pxS); const w = ancho(r); if (escribe(r, lx - w, gy - 9, { px: pxS, col, zona: zg })) { ctx.fillStyle = col; ctx.fillRect(lx - w - 14, gy - 13.5, 10, 2); lx -= w + 26; }
  }
  fuente(pxS); const tit = [T.ui['cv.g.tit'], T.ui['cv.g.tit.m'], T.ui['cv.g.tit.c']].find(r => ancho(r) <= lx - gx); if (tit) escribe(tit, gx, gy - 9, { px: pxS, col: TENUE, zona: zg });
  for (const z of PISOS.marcasZ) escribe(entero(z), X(z), gy + gh + 14, { px: pxS, col: TENUE, al: 'center', zona: zg });
  const marca = PISOS.marcaR * 1e-12 / ATOMO.A0;
  if (escribe(entero(PISOS.marcaR), gx - 5, Y(marca) + 4, { px: pxS, col: TENUE, al: 'right', zona: zg })) { ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(gx, Y(marca), gw, 1); }
  for (const [k, col] of [['con', PISOS.con], ['sin', PISOS.sin]]) {
    const act = (k === 'sin') === S.sin;
    ctx.strokeStyle = col; ctx.globalAlpha = act ? 1 : .5; ctx.lineWidth = act ? 2 : 1.25; ctx.beginPath();
    for (let z = 1; z <= ZMAX; z++) { const x = X(z), y = Y(NUBE.atomos[z][k].b); if (z === 1) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke(); ctx.globalAlpha = 1;
  }
  punto(X(S.z), Y(b), 6, FONDO); punto(X(S.z), Y(b), 4.5, S.sin ? PISOS.sin : PISOS.con);
  o.grX = [X(1), X(ZMAX), gy - 26, gy + gh + 20];
}
function draw() {
  ctx.clearRect(0, 0, S.W, S.H); puestos = [];
  if (S.vista === 'muro') dibMuro(); else dibPisos();
}

/* ---------- interfaz: controles y lectura ---------- */
const rG = $('#r-g'), rZ = $('#r-z'), bSin = $('#b-sin'), oG = $('#o-g'), oZ = $('#o-z'), oC = $('#o-c'), lecturaEl = $('#lectura');
let CH = [], MT = [];
const atomoTxt = z => T.f.oZ(mayus(VECINAS.elementos[z - 1]), entero(z));
function montarControles() {
  $('#mats').innerHTML = MATERIALES.map(m => `<button type="button" data-v="${m.id}" aria-pressed="false">${esc(T.mats[m.id].n)}</button>`).join('');
  $('#casos').innerHTML = CASOS.map(k => `<button type="button" class="chipb" data-v="${k.id}" aria-pressed="false">${esc(T.casos[k.id])}</button>`).join('');
  CH = $$('#casos .chipb'); MT = $$('#mats button');
  rG.min = 0; rG.max = KMAX; rG.step = 1; rZ.min = 1; rZ.max = ZMAX; rZ.step = 1;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores y los enlaces a otras exposiciones llevan un enlace */
}
/* Los tres rótulos que cambian junto a un mando (el grosor, el átomo y la calle) ocupan siempre el ancho del más largo: si
   no, el mando cambiaría de tamaño bajo el dedo. Se miden con la letra de cada uno, y otra vez cuando llega la tipografía. */
let medidas = '';
function salidas() {
  const letra = el => { const c = getComputedStyle(el); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; }, corto = S.W < 560 || S.low;
  const cual = [letra(oG), letra(oZ), letra(oC), corto, document.fonts ? document.fonts.status : ''].join(); if (cual === medidas) return; medidas = cual;
  /* se mide en la página y no en el lienzo, que no sabe de cifras de ancho fijo: un renglón por rótulo en una caja que no se ve y se quita enseguida, colgada del cuerpo de la página porque la sala del rótulo puede estar cerrada */
  const mide = (el, l) => {
    const c = getComputedStyle(el), caja = document.createElement('span');
    caja.setAttribute('aria-hidden', 'true'); caja.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
    for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'fontVariantNumeric', 'fontFeatureSettings', 'letterSpacing']) caja.style[k] = c[k];
    for (const s of l) { const r = document.createElement('span'); r.style.display = 'block'; r.textContent = s; caja.appendChild(r); }
    document.body.appendChild(caja); const w = caja.getBoundingClientRect().width; caja.remove(); el.style.minWidth = Math.ceil(w + 1) + 'px';
  };
  mide(oG, GR.L.map((x, k) => grosorTxt(k))); mide(oZ, VECINAS.elementos.map((n, i) => atomoTxt(i + 1))); mide(oC, COSAS.map(c => T.cosas[c.id][corto ? 'c' : 'n']));
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rG.value = S.k; rZ.value = S.z; }
/* en la fila de ejemplos, que en el móvil se desplaza de lado, deja a la vista el elegido */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
const elegidasALaVista = () => { for (const c of CH) if (c.getAttribute('aria-pressed') === 'true') aLaVista(c); };

/* La lectura, frase a frase y de más a menos necesaria. La primera es el titular, con la cifra de la escena y su nivel de
   certeza. En `breve` queda lo que se dice donde no cabe ni el titular, con la misma cifra y el mismo nivel. */
/* <cuentas> */
let breve = [];
function lectura() {
  const s = [];
  if (S.vista === 'muro') {
    const q = D.sel, c = q.c, tx = T.cosas[c.id], M = D.mat, en = T.mats[M.id].en, mol = M.id === 'agua';
    if (c.tipo === 'mano') {
      const z = T.nivel[c.z[M.id]];
      if (mol) { breve = [T.f.manoAguaB(z)]; s.push(T.f.manoAgua(z), T.ui['lec.mano.aparta'], T.ui['lec.mano.sala']); }
      else { breve = [T.f.manoB(z)]; s.push(T.f.mano(z), T.ui['lec.mano.hueco'], T.ui['lec.mano.sala']); }
      breve = breve.map(prose); return s.map(prose);
    }
    const z = T.nivel[c.z[M.id]], tipo = q.d[0], n = entero(q.d[1]);
    if (c.tipo === 'libre') {
      if (tipo === 'mas') { const k = cuenta(1 / ATOMO.toca(D.L, q.lam)); breve = [T.f.libreMasB(tx.n, k, z)]; s.push(T.f.libreMas(tx.n, k, z)); }
      else if (tipo === 'n') { breve = [T.f.libreNB(tx.n, n, z)]; s.push(T.f.libreN(tx.n, n, z)); }
      else if (tipo === 'menos') { const k = cuenta(1 / q.p); breve = [T.f.libreMenosB(tx.n, k, z)]; s.push(T.f.libreMenos(tx.n, k, z)); }
      else { breve = [T.f.libreCeroB(tx.n, z)]; s.push(T.f.libreCero(tx.n, z)); }
      s.push(T.f.libreCamino(en, larga(q.lam, 2), unidades(q.lam / ATOMO.hueco(M), M), mol), tx.ve);
    } else {
      if (tipo === 'mas') { breve = [T.f.frenaMasB(tx.n, n, z)]; s.push(T.f.frenaMas(tx.n, n, z)); }
      else if (tipo === 'n') { breve = [T.f.frenaNB(tx.n, n, z)]; s.push(T.f.frenaN(tx.n, n, z)); }
      else if (tipo === 'menos') { breve = [T.f.frenaMenosB(tx.n, n, z)]; s.push(T.f.frenaMenos(tx.n, n, z)); }
      else { breve = [T.f.frenaCeroB(tx.n, z)]; s.push(T.f.frenaCero(tx.n, z)); }
      if (c.id === LAMINA.c && M.id === LAMINA.m && S.k === K_LAMINA) s.push(T.f.lamina(entero(LAMINA.de), entero(LAMINA.grados), String(LAMINA.ano)));
      s.push(c.de === 'camino' ? T.f.frenaCamino(en, larga(q.lam, 2), T.nivel.ref) : T.f.frenaHondura(en, larga(q.lam, 2), unidades(q.lam / ATOMO.hueco(M), M), mol));
      s.push(c.z[M.id] === 'mod' ? T.ui['lec.modelo'] : T.ui['lec.frena']);
    }
    breve = breve.map(prose); return s.map(prose);
  }
  const a = D.at, nom = mayus(VECINAS.elementos[S.z - 1]), con = pmTxt(a.con.b), sin = pmTxt(a.sin.b), z = T.nivel[nivelPisos()];
  if (!S.sin) {
    if (S.z === 1) { breve = [T.f.unoB(nom, con, z)]; s.push(T.f.uno(nom, con, z), T.ui['lec.solo'], T.ui['lec.borde']); }
    else if (S.z === 2) { breve = [T.f.dosB(nom, con, z)]; s.push(T.f.dos(nom, con, z), T.ui['lec.lleno'], T.ui['lec.borde']); }
    else { breve = [T.f.variosB(nom, con, z)]; s.push(T.f.varios(nom, entero(S.z), entero(a.con.p.length), T.f.lista(a.con.p.map(p => entero(p[1]))), con, z), T.ui['lec.lejos'], T.ui['lec.borde']); }
  } else if (S.z === 1) { breve = [T.f.igualB(nom, con, z, true)]; s.push(T.f.igual(nom, con, z, true), T.ui['lec.uno']); }
  else if (S.z === 2) { breve = [T.f.igualB(nom, con, z, false)]; s.push(T.f.igual(nom, con, z, false), T.ui['lec.dos']); }
  else { const [f, v] = veces(a); breve = [T.f.sinB(nom, sin, z)]; s.push(T.f.sin(nom, entero(S.z), sin, z), T.f.sinVeces(con, T.nivel[nivelCon()], f, v), T.ui['lec.sin.modelo']); }
  breve = breve.map(prose); return s.map(prose);
}
/* Lo que está en el dibujo y no en la lectura ni en los controles, para quien no lo ve. Sala 1: el muro, con los átomos que
   tiene de lado a lado, y la cifra de cada calle con su nivel. Sala 2: los pisos, lo que enseña la gráfica y que el punto del
   centro no está a escala. Es lo mismo en todas las pantallas, aunque en alguna no quepa su rótulo. */
function soloDibujo() {
  if (S.vista === 'muro') {
    const M = D.mat, pasan = d => d[0] === 'mas' ? T.f.masMas(entero(d[1])) : d[0] === 'menos' ? T.f.masMenos(entero(d[1])) : entero(d[1]);
    return [T.f.masMuro(T.mats[M.id].en, grosorTxt(S.k), unidades(D.L / ATOMO.hueco(M), M), M.id === 'agua'), T.f.masCalles(D.calles.map(q => T.f.masCalle(T.cosas[q.c.id].n, pasan(q.d), T.nivel[q.c.z[M.id]])))].map(prose);
  }
  const A = NUBE.atomos, zs = A.map((a, z) => z).slice(1), el = z => VECINAS.elementos[z - 1];
  const zMin = zs.reduce((p, z) => A[z].con.b < A[p].con.b ? z : p), zMax = zs.reduce((p, z) => A[z].con.b > A[p].con.b ? z : p);
  const pisos = S.sin && S.z > 2 ? [[1, S.z]] : D.at.con.p;
  return [T.f.masPisos(pisos.map(p => T.f.masPiso(entero(p[0]), entero(p[1])))), T.f.masGrafica(el(zMin), pmTxt(A[zMin].con.b), el(zMax), pmTxt(A[zMax].con.b), el(ZMAX), pmTxt(A[ZMAX].sin.b)), T.ui['mas.nucleo']].map(prose);
}
/* </cuentas> */
/* La lectura tiene el alto fijo y no se corta a media frase: detrás del titular van, por orden, las frases que caben
   enteras; si no cabe ni el titular, la breve, y si tampoco, nada: lo que diría está en el dibujo. Para quien usa un lector
   de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o porque solo lo dice el dibujo, va detrás de
   ella en un párrafo que no se ve (#lec-mas), sin repetir nada; y si el recorrido la retira, va ahí entera. */
let frases = [''], dibujadas = [];
const masEl = $('#lec-mas'), escribir = l => { txt($('#lec-t'), l[0] || ''); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  let l = frases; escribir(l);
  if (sobra()) {
    l = [frases[0]];
    for (const f of frases.slice(1)) { escribir(l.concat(f)); if (!sobra()) l = l.concat(f); }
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

function pintar() {
  if (S.vista === 'muro') {
    const g = grosorTxt(S.k), nombre = T.cosas[S.c];
    txt(oG, g); rG.setAttribute('aria-valuetext', g);
    for (const b of MT) b.setAttribute('aria-pressed', b.dataset.v === S.m);
    txt(oC, S.W < 560 || S.low ? nombre.c : nombre.n);
    for (const c of CH) { const on = c.dataset.v === D.caso; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  } else {
    const a = atomoTxt(S.z);
    txt(oZ, a); rZ.setAttribute('aria-valuetext', a);
    bSin.setAttribute('aria-pressed', S.sin);
  }
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.setAttribute('aria-label', v === 'muro' ? T.ui['escena.muro'] : T.ui['escena.pisos']);
  if (v !== VISTAS[0]) quitarPista();
  mezcla = S.sin ? 1 : 0;      /* al llegar, la nube está ya como dice el interruptor */
  sincronizar(); derivar(); pintar(); measure(); recalc();
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y todo lo de ella. Es un paseo: al abrirlo se aparta lo que había en las dos salas (S.mio), que
   vuelve al cerrarlo o al terminarlo; mientras dura no se guarda nada. */
const SUYO = ['m', 'k', 'c', 'z', 'sin'];
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista }; for (const k of SUYO) S.mio[k] = S[k]; }
  S.paso = i;
  for (const k of SUYO) if (k in p) S[k] = p[k];
  if ('g' in p || 'hito' in p) S.k = kDe(p);
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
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
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash (#muro&m=oro&g=4e-7&c=alfa), con
   lo de la sala que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las dos
   (todo): así, al volver o al recargar no se pierde nada. En la sala 1: m, de qué es el muro; g, su grosor en metros, con
   cinco cifras como mucho y su potencia de diez (ATOMO.clave); c, la calle que se mira. En la 2: z, los electrones, y sin=1,
   sin exclusión. Un grosor cualquiera va a la casilla más cercana del mando, y la de un hito lo da justo.
   Este bloque no toca el documento: atomo-check.js lo ejecuta tal cual para comprobar que un enlace va y vuelve. */
/* <enlace> */
const K0 = ATOMO.casilla(INICIAL.g, GR.L);
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v;
  if (en('muro')) { if (S.m !== INICIAL.m) p.push('m=' + S.m); if (S.k !== K0) p.push('g=' + ATOMO.clave(GR.L[S.k])); if (S.c !== INICIAL.c) p.push('c=' + S.c); }
  if (en('pisos')) { if (S.z !== INICIAL.z) p.push('z=' + S.z); if (S.sin !== INICIAL.sin) p.push('sin=1'); }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Un número de un enlace va a la casilla más cercana de su mando; lo que se sale, al extremo, y lo que no es un número, lo
   que no está en el catálogo y lo de la otra sala, no cuenta. todo: viene de la memoria o del historial, con lo de las dos */
const num = s => /^\d+(\.\d+)?(e-?\d{1,2})?$/.test(s || '') ? +s : null;
function aplicar(o, todo) {
  const de = v => todo === true || o.vista === v, g = de('muro') ? num(o.g) : null, z = de('pisos') ? num(o.z) : null;
  S.vista = o.vista;
  S.m = de('muro') && MATERIALES.some(m => m.id === o.m) ? o.m : INICIAL.m;
  S.k = g === null ? K0 : g > 0 ? ATOMO.casilla(g, GR.L) : 0;
  S.c = de('muro') && COSAS.some(c => c.id === o.c) ? o.c : INICIAL.c;
  S.z = z === null ? INICIAL.z : clamp(Math.round(z), 1, NUBE.hasta);
  S.sin = de('pisos') && o.sin === '1' ? true : INICIAL.sin;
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
/* En la sala 1 los granos vuelan: con movimiento, se dibuja cada fotograma; sin él, solo cuando algo cambia, y cada grano
   está ya donde acaba. En la sala 2 solo se mueve el paso de una nube a la otra, al tocar el interruptor. */
let antes = 0;
function frame(t) {
  const dt = Math.min(60, Math.max(0, t - antes)); antes = t; reloj = t;
  const vivo = !reduced && !document.hidden, meta = S.sin ? 1 : 0; let pasa = false;
  if (mezcla !== meta) { mezcla = reduced ? meta : clamp(mezcla + (meta > mezcla ? 1 : -1) * dt / 600, 0, 1); pasa = true; }
  if (vivo && S.vista === 'muro' || pasa || S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
function ponK(k) { k = clamp(Math.round(k), 0, KMAX); if (k === S.k) return; S.k = k; quitarPista(); sincronizar(); recalc(); }
function ponZ(z) { z = clamp(Math.round(z), 1, ZMAX); if (z === S.z) return; S.z = z; quitarPista(); sincronizar(); recalc(); }
function ponCalle(id) { if (id === S.c || !COSAS.some(c => c.id === id)) return; S.c = id; quitarPista(); recalc(); }
function ponMaterial(id) { if (id === S.m || !MATERIALES.some(m => m.id === id)) return; S.m = id; quitarPista(); recalc(); }
const otraCalle = d => { const i = COSAS.findIndex(c => c.id === S.c); ponCalle(COSAS[(i + d + COSAS.length) % COSAS.length].id); };
const otroMaterial = () => { const i = MATERIALES.findIndex(m => m.id === S.m); ponMaterial(MATERIALES[(i + 1) % MATERIALES.length].id); };
const ponerCaso = id => { const q = CASOS.find(c => c.id === id); if (!q) return; S.m = q.m; S.k = kDe(q); S.c = q.c; quitarPista(); sincronizar(); recalc(); };
const cambiarSin = () => { S.sin = !S.sin; quitarPista(); recalc(); };
/* El dibujo entero es un mando. En la sala 1, arrastrar de lado engorda o adelgaza el muro, y su cara va con el dedo desde
   donde se cogió; un toque sin arrastre elige la calle que hay debajo, al levantar el dedo. En la sala 2, arrastrar de lado
   pone o quita electrones: sobre la gráfica, al paso de su eje; fuera de ella, el ancho del dibujo es el mando entero. Un
   dedo que tiembla menos de 4 px no arrastra. */
let arr = null;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const enMuro = S.vista === 'muro', g = L.p.grX, sobre = !enMuro && g && L.p.gr && e.clientX >= g[0] - 30 && e.clientX <= g[1] + 12 && e.clientY >= g[2] && e.clientY <= g[3];
  arr = { id: e.pointerId, x: e.clientX, y: e.clientY, movido: false, enMuro, v: enMuro ? S.k : S.z,
    porPx: enMuro ? KMAX / (L.m.wmax - L.m.wmin) : (ZMAX - 1) / (sobre ? g[1] - g[0] : Math.max(160, G.xR - G.xL)) };
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
});
stage.addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.id) return;
  if (!arr.movido && Math.abs(e.clientX - arr.x) < 4) return;
  arr.movido = true; stage.classList.add('tira');
  const v = arr.v + (e.clientX - arr.x) * arr.porPx; if (arr.enMuro) ponK(v); else ponZ(v);
});
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; stage.classList.remove('tira');
  if (e.type !== 'pointerup' || a.movido || !a.enMuro || S.vista !== 'muro' || Math.hypot(e.clientX - a.x, e.clientY - a.y) >= 10) return;
  const i = Math.floor((e.clientY - L.m.y0) / L.m.fila); if (i >= 0 && i < COSAS.length) ponCalle(COSAS[i].id);
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

/* el control principal de cada sala (flechas a los lados: el grosor del muro o los electrones del átomo; con mayúsculas, a
   saltos) y, en la sala 1, la calle que se mira (arriba y abajo) */
const SALTO = { muro: 10, pisos: 5 };
function principal(d, mucho) { const n = d * (mucho ? SALTO[S.vista] : 1); if (S.vista === 'muro') ponK(S.k + n); else ponZ(S.z + n); }
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'muro', 2: 'pisos' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') principal(k === 'ArrowRight' ? 1 : -1, e.shiftKey);
  else if ((k === 'ArrowUp' || k === 'ArrowDown') && S.vista === 'muro') otraCalle(k === 'ArrowDown' ? 1 : -1);
  else if ((k === 'm' || k === 'M') && S.vista === 'muro') otroMaterial();
  else if ((k === 'x' || k === 'X') && S.vista === 'pisos') cambiarSin();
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
rG.addEventListener('input', () => ponK(+rG.value));
rZ.addEventListener('input', () => ponZ(+rZ.value));
bSin.addEventListener('click', cambiarSin);
$('#mats').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponMaterial(b.dataset.v); });
$('#b-ant').addEventListener('click', () => otraCalle(-1));
$('#b-sig').addEventListener('click', () => otraCalle(1));
$('#casos').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponerCaso(b.dataset.v); });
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
  montarControles(); stage.classList.add('mano'); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || estado(true) !== partida) quitarPista(true);
  setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
