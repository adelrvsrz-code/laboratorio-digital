(function () {
'use strict';
const TAU = Math.PI * 2, DIA = 86400;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Una velocidad
   se escribe en la unidad en la que se entiende: en metros o kilómetros por segundo mientras es pequeña, como
   fracción de la de la luz después y, cuando esa fracción sería una ristra de nueves, como lo que le falta. */
const F = BASEFMT(T.lang), prose = F.prose;
const veloz = st => st.beta < 1e-3 ? F.fmtVel(st.beta * REL.C) : st.falta > 1e-3 ? F.fmtC(st.beta) : T.f.casiC(F.fmtVel(st.falta * REL.C));
const anos = x => F.withWord(x, 'y'), al = x => F.withWord(x, 'ly');

/* ---------- datos ---------- */
const TINTE = { luz: '#ffd166', viaje: '#5ee0ff' };               /* acento de cada sala */
const MAL = '#ff9a6a', TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', FONDO = '#05081a';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'gemelos:estado';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* el estado (REL.estado) de cada velocidad con nombre, a partir de como la da su fuente, y su sitio en el mando */
const estadoDe = o => o.v != null ? REL.deV(o.v) : o.mph != null ? REL.deV(o.mph * REL.MPH)
  : o.vueltas != null ? REL.deV(FIS.velocidad(FIS.radioDe(FIS.DIA_SID * o.dias / o.vueltas))) : o.h != null ? REL.deV(FIS.velocidad(FIS.RE + o.h * 1e3))
  : o.beta != null ? REL.deBeta(o.beta) : o.gamma != null ? REL.deGamma(o.gamma) : REL.deEnergia(o.E, o.m);
const VELS = VELOCIDADES.map(o => { const st = estadoDe(o); return { id: o.id, medido: o.medido, st, w: Math.log10(st.g1) }; });
const WDE = Object.assign(Object.create(null), Object.fromEntries(VELS.map(o => [o.id, o.w])));
const aMando = w => Math.round(VEL.pasos * (w - VEL.min) / (VEL.max - VEL.min));          /* el mando es lineal en log₁₀(γ − 1) */
const deMando = u => VEL.min + (VEL.max - VEL.min) * u / VEL.pasos;
const LOGC = Math.log10(REL.C), Y0 = Math.log10(GRAFICA.vMin) - LOGC;                      /* el pie de la gráfica, en log₁₀(v/c) */

/* ---------- estado ---------- */
/* Sala 1: w, log₁₀(γ − 1) del reloj que pasa; pausa, si los relojes están parados. Sala 2: v, velocidad de la nave
   (en unidades de c); d, años luz hasta la estrella; desde, el punto de vista; capa, lo que se dibuja encima. Mientras
   dura el recorrido, mio es lo que había puesto quien mira, en las dos salas. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'luz',
  w: WDE[VEL.inicial], pausa: false,
  v: V.inicial, d: D.inicial, desde: DESDE[0], capa: CAPAS[0],
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, dicho: '', voz: 0, pista: false,
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* los relojes de la sala 1: T, segundos que lleva corriendo el quieto; tau, los que ha marcado el que pasa; pos, lo
   que este ha avanzado, en distancias entre espejos; antes, el instante del fotograma anterior */
const R = { T: 0, tau: 0, pos: 0, antes: 0 };
/* el punto de vista de la sala 2 mientras cambia: fi, la rapidez de quien mira respecto a casa en este fotograma;
   de, a, entre cuáles va; t0, cuándo empezó; on, si está cambiando */
const A = { fi: 0, de: 0, a: 0, t0: 0, on: false };
/* lo que se deduce del estado. Sala 1: st, el estado de la velocidad; nom, su nombre, si lo tiene; medido, lo que digan los
   datos de si ahí se ha medido. Sala 2: vj, el viaje; paso, cada cuántos años va un punto; mk, los cumpleaños; fl, los
   destellos */
const Q = { st: VELS[0].st, nom: null, medido: null, vj: null, paso: 1, mk: null, fl: null };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { o: null, g: null, d: null, r: null };    /* dónde va cada cosa del dibujo; r, el hueco de la gráfica y sus rótulos */

/* ---------- modelo ---------- */
const rapidezDe = desde => desde === 'casa' ? 0 : (desde === 'ida' ? 1 : -1) * REL.rapidez(S.v);
function derivar() {
  const n = VELS.find(o => Math.abs(o.w - S.w) < 1e-9);
  Q.nom = n ? n.id : null; Q.st = n ? n.st : REL.estado(10 ** S.w); Q.medido = n && n.medido != null ? n.medido : null;
  Q.vj = REL.viaje(S.v, S.d); Q.paso = REL.pasoMarcas(Q.vj.T, MARCAS.max, MARCAS.pasos);
  Q.mk = REL.marcas(Q.vj, Q.paso); Q.fl = REL.destellos(Q.vj, Q.paso);
  if (!A.on) A.fi = rapidezDe(S.desde);
  if (reduced) { R.T = RELOJ.quieto * RELOJ.tic; R.tau = R.T / Q.st.gamma; }      /* sin movimiento: lo que marcan tras cien tics */
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { if (S.listo) quitarPista(); derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en gemelos-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y
   en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (gemelos-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la
   acompañan en la lista de su sala: la sala 1 necesita alto para dos dibujos y la 2, para un diagrama que no se
   puede achatar. Al cambiar de tamaño, de vista o de parada se empieza de cero, y también tras cada cambio
   (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se afloja, para que la
   interfaz no baile mientras se mueve un control.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una columna que
   llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { luz: [250, 245, 240, 170], viaje: [230, 215, 200, 170] };
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO); escribir(LEC.t, LEC.z, LEC.d); }
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= MINIMO[S.vista][i]) return true; root.classList.add(c); });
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
  S.pista = !!hint; S.dirty = true;
}
/* Reparte el hueco. Sala 1: los relojes de luz (o) y la gráfica (g); si la pantalla es ancha, los relojes a la
   izquierda, en un cuadrado, y la gráfica a la derecha; si no, los relojes en una franja de lado a lado y la gráfica
   debajo, y si no hay alto para los dos, solo la gráfica, que es además un mando, salvo en las paradas del
   recorrido que hablan de los relojes. Sala 2: el diagrama (d) se queda con todo. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, ancho = w >= 560 && w >= h * 1.25;
  L.d = { x: G.xL, y: G.top, w, h };
  if (ancho) {
    const lado = Math.max(60, Math.min(h, w * .36, 400)), gx = G.xL + lado + clamp(w * .04, 18, 52), gh = Math.min(h, 440);
    L.o = { x: G.xL, y: G.top + (h - lado) / 2, w: lado, h: lado };
    L.g = { x: gx, y: G.top + (h - gh) / 2, w: G.xR - gx, h: gh };
  } else {
    const alto = h >= 240 ? Math.round(clamp(h * .4, 104, 230)) : 0, solo = !alto && S.paso >= 0 && RECORRIDO[S.paso].foco === 'relojes';
    L.o = alto ? { x: G.xL, y: G.top, w, h: alto } : solo ? { x: G.xL, y: G.top, w, h } : null;
    L.g = solo ? null : { x: G.xL, y: G.top + (alto ? alto + 12 : 0), w, h: h - (alto ? alto + 12 : 0) };
  }
}

/* ---------- dibujo ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function punto(x, y, r, col, aro) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (aro) { ctx.strokeStyle = aro; ctx.lineWidth = 1.8; ctx.stroke(); }
}
function caja(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
/* un rótulo sobre un fondo, para que las líneas no lo crucen; (x, y) es el centro de su borde izquierdo, de su
   borde derecho (al = 'right') o el suyo (al = 'center'). Devuelve su caja */
function cartel(s, x, y, col, al, borde) {
  const w = ctx.measureText(s).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  caja(x0 - 6, y - 10, w + 12, 20, 6); ctx.fillStyle = 'rgba(5,8,26,.86)'; ctx.fill();
  if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = 1; ctx.stroke(); }
  rotulo(s, x0, y + .5, col, 'left', 'middle');
  return [x0 - 6, y - 10, x0 + w + 6, y + 10];
}

/* Sala 1, los relojes de luz: el quieto y el que pasa, que cruza su calle de izquierda a derecha y vuelve a entrar.
   Si el hueco es una franja ancha y baja van uno al lado del otro, el quieto en una columna estrecha, para que los dos
   aprovechen todo el alto; si no, uno encima del otro. En los dos el destello va a la misma velocidad sobre la
   pantalla: la que hace que el quieto dé un tic cada RELOJ.tic segundos. El que pasa avanza a su fracción de esa
   velocidad, y su destello, que tiene que alcanzar un espejo que se le escapa de lado, traza un zigzag: se dibuja el
   camino que lleva recorrido. Sus espejos se dibujan estrechados en la misma proporción en la que su tic se alarga.
   Cada reloj lleva la cuenta de sus tics. */
function dibLuz() {
  const o = L.o; if (!o) return;
  const tint = TINTE.luz, st = Q.st, lado = o.w >= o.h * 1.6;
  fuente(12); const wq = lado ? Math.ceil(clamp(ctx.measureText(T.ui['cv.quieto']).width + 10, 70, o.w * .34)) : 0;
  const cajas = lado ? [[o.x, o.y, wq, o.h], [o.x + wq + 14, o.y, o.w - wq - 14, o.h]] : [[o.x, o.y, o.w, o.h / 2], [o.x, o.y + o.h / 2, o.w, o.h / 2]];
  const cab = lado ? 36 : 19, alto = cajas[0][3], hueco = clamp(alto - cab - 16, 14, 150);
  ctx.setLineDash([]); ctx.lineJoin = 'round';
  for (const i of [0, 1]) {
    const pasa = i === 1, [x0, y0, w, hb] = cajas[i], yT = y0 + cab + (hb - cab - hueco) / 2, yB = yT + hueco;
    const esp = clamp((pasa ? w : cajas[1][2]) * .13, 20, 44), tramo = w + esp;      /* ancho de los espejos; lo que recorre el reloj antes de volver a entrar */
    const t = (pasa ? R.tau : R.T) / RELOJ.tic, tics = Math.floor(t + 1e-9), fase = t - Math.floor(t);
    const yF = fase < .5 ? yB - 2 * fase * hueco : yT + (2 * fase - 1) * hueco;        /* el destello sale del espejo de abajo */
    fuente(12); rotulo(T.ui[pasa ? 'cv.marcha' : 'cv.quieto'], x0, y0 + 13, TENUE);
    fuente(14, 700); if (lado) rotulo(T.f.tics(F.num(String(tics))), x0, y0 + 31, pasa ? tint : TINTA); else rotulo(T.f.tics(F.num(String(tics))), x0 + w, y0 + 13, pasa ? tint : TINTA, 'right');
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 + cab - 1, w, hb - cab + 1); ctx.clip();
    const xc = !pasa ? x0 + (lado ? Math.min(w / 2, esp / 2 + 8) : w / 2) : reduced ? x0 + w * .62 : x0 - esp / 2 + (R.pos * hueco + esp + 6) % tramo;
    const ancho = pasa ? Math.max(2, esp / st.gamma) : esp;
    if (!pasa) { ctx.strokeStyle = hexA(tint, .3); ctx.lineWidth = 1.4; linea(xc, yT, xc, yB); }
    else {
      /* el camino: del destello hacia atrás, de rebote en rebote. Entre dos rebotes el reloj avanza beta·γ huecos */
      const pts = [[0, yF]], h = Math.floor(2 * t + 1e-9), avance = st.beta * st.gamma * hueco;
      for (let j = h, n = 0; j >= 0 && n < 60; j--, n++) {
        const dx = -(2 * t - j) * avance;
        pts.push([dx, j % 2 ? yT : yB]);
        if (dx < -(tramo + w) || (avance < .4 && n >= 1)) break;
      }
      ctx.strokeStyle = hexA(tint, .55); ctx.lineWidth = 1.5;
      for (const off of reduced ? [0] : [0, tramo]) { ctx.beginPath(); pts.forEach((p, k) => { if (k) ctx.lineTo(xc + off + p[0], p[1]); else ctx.moveTo(xc + off + p[0], p[1]); }); ctx.stroke(); }
    }
    ctx.strokeStyle = TINTA; ctx.lineWidth = 3; ctx.lineCap = 'round';
    linea(xc - ancho / 2, yT - 2, xc + ancho / 2, yT - 2); linea(xc - ancho / 2, yB + 2, xc + ancho / 2, yB + 2);
    ctx.lineCap = 'butt';
    punto(xc, yF, 6.5, hexA(tint, .25)); punto(xc, yF, 3.4, tint);
    ctx.restore();
    /* tan despacio, ni se le ve avanzar ni el zigzag se separa de una recta: se dice, al lado del reloj */
    if (pasa && st.beta * st.gamma * hueco < .4) { fuente(10.5); const s = T.ui['cv.nonota'], x = xc + esp / 2 + 12; if (x + ctx.measureText(s).width <= x0 + w) rotulo(s, x, (yT + yB) / 2, hexA('#99a2cc', .8), 'left', 'middle'); }
  }
}
/* Sala 1, la gráfica. En horizontal, lo que se alarga cada segundo del reloj que pasa (γ − 1, en escala logarítmica:
   es el mando). En vertical, la velocidad que hace falta, también logarítmica. La línea blanca es la de verdad: sube
   y se queda pegada a la velocidad de la luz. La naranja, de trazos, es la que daría la fórmula de los satélites,
   v²/(2c²): coincide con la blanca hasta muy cerca del techo y luego lo cruza. La línea vertical es la velocidad
   elegida. Los rótulos se colocan por orden de importancia y el que no cabe sin pisar a otro no se escribe. */
function dibGrafica() {
  const o = L.g, tint = TINTE.luz, st = Q.st; L.r = null; if (!o) return;
  fuente(10.5);
  const ml = Math.max(...GRAFICA.marcasY.map(v => ctx.measureText(F.fmtVel(v)).width)) + 12, mb = o.h >= 150 ? 36 : 6, mt = 20;
  const px = o.x + ml, py = o.y + mt, pw = o.w - ml - 8, ph = o.h - mt - mb;
  const X = w => px + pw * (w - VEL.min) / (VEL.max - VEL.min), Y = lb => py + ph * (GRAFICA.sobra - lb) / (GRAFICA.sobra - Y0);
  const lbDe = w => Math.log10(REL.estado(10 ** w).beta), lbAprox = w => (w + Math.log10(2)) / 2;
  L.gx = px; L.gw = pw;
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 1;
  const cajas = [];
  const libre = (x0, y0, x1, y1) => !cajas.some(c => x0 < c[2] + 6 && x1 > c[0] - 6 && y0 < c[3] + 2 && y1 > c[1] - 2);
  const pon = (s, x0, yb, col, dentro) => {
    const w = ctx.measureText(s).width, c = [x0, yb - 10, x0 + w, yb + 3];
    if (dentro !== false && (c[0] < px + 1 || c[2] > px + pw || c[1] < py - 6 || c[3] > py + ph)) return false;
    if (!libre(...c)) return false;
    cajas.push(c); rotulo(s, x0, yb, col); return true;
  };
  /* por encima de la velocidad de la luz: donde no se puede estar */
  const yc = Math.round(Y(0)) + .5;
  ctx.fillStyle = hexA(MAL, .06); ctx.fillRect(px, py, pw, yc - py);
  /* rejilla y ejes */
  for (const v of GRAFICA.marcasY) {
    const y = Math.round(Y(Math.log10(v) - LOGC)) + .5;
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; linea(px, y, px + pw, y);
    rotulo(F.fmtVel(v), px - 7, y, TENUE, 'right', 'middle');
  }
  rotulo('c', px - 7, yc, TINTA, 'right', 'middle');
  const xTit = o.x + ctx.measureText(T.ui['cv.velocidad']).width + 12;
  rotulo(T.ui['cv.velocidad'], o.x, o.y + 9, TENUE);
  if (mb > 10) {
    let fin = px - 30;
    for (const e of GRAFICA.marcasX) {
      const x = Math.round(X(e)) + .5, s = '+' + (e <= 0 ? F.fmtTimeSym(10 ** e) : F.withUnit(F.num(String(10 ** e)), 's')), w = ctx.measureText(s).width, x0 = x - w / 2;
      ctx.strokeStyle = 'rgba(255,255,255,.16)'; linea(x, py + ph, x, py + ph + 4);
      if (x0 < fin + 10 || x0 + w > px + pw + 8) continue;               /* si no cabe junto a la anterior, se queda sin cifra */
      rotulo(s, x0, py + ph + 16, TENUE); fin = x0 + w;
    }
    const s = T.ui['cv.alarga']; if (ctx.measureText(s).width <= pw) rotulo(s, px + pw, py + ph + 31, hexA('#99a2cc', .8), 'right');
  }
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; linea(px + .5, py, px + .5, py + ph); linea(px, py + ph + .5, px + pw, py + ph + .5);
  /* el techo */
  ctx.strokeStyle = 'rgba(238,240,255,.45)'; ctx.lineWidth = 1.2; linea(px, yc, px + pw, yc); cajas.push([px, yc, px + pw, yc]);
  const xc = X(-Math.log10(2)); cajas.push([xc, py, X(2 * GRAFICA.sobra - Math.log10(2)), yc]);      /* por ahí pasa la línea de la fórmula corta: xc, donde lo cruza */
  /* las dos curvas, dentro de la gráfica */
  ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  const n = Math.max(40, Math.round(pw / 3));
  const curva = (f, col, gro) => {
    ctx.strokeStyle = col; ctx.lineWidth = gro; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const w = VEL.min + (VEL.max - VEL.min) * i / n, y = Y(f(w)); if (i) ctx.lineTo(X(w), y); else ctx.moveTo(X(w), y); }
    ctx.stroke();
  };
  ctx.setLineDash([6, 5]); curva(lbAprox, hexA(MAL, .95), 1.6); ctx.setLineDash([]);
  curva(lbDe, '#eef0ff', 2.4);
  ctx.restore();
  /* la velocidad elegida: una línea, su punto en cada curva y sus cifras */
  const xm = X(S.w), ym = Y(Math.log10(st.beta)), ya = Y(lbAprox(S.w)), dos = Math.abs(ya - ym) > 14 && ya > py + 6;
  ctx.strokeStyle = hexA(tint, .55); ctx.lineWidth = 1.2; linea(xm, py, xm, py + ph);
  const marcas = [{ y: ym, col: '#eef0ff', tam: 13, peso: 700, s: veloz(st) }];
  if (dos) marcas.unshift({ y: ya, col: MAL, tam: 12, peso: 500, s: F.fmtC(REL.betaLenta(st.g1), 3) });
  for (const m of marcas) { fuente(m.tam, m.peso); m.w = ctx.measureText(m.s).width; }
  const wm = Math.max(...marcas.map(m => m.w)), der = xm + 16 + wm + 6 <= px + pw;
  const yr = marcas.map(m => clamp(m.y, py + 11, py + ph - 11));
  if (dos && yr[1] - yr[0] < 22) yr[1] = yr[0] + 22;
  marcas.forEach((m, i) => cajas.push(der ? [xm - 6, yr[i] - 10, xm + 16 + m.w + 6, yr[i] + 10] : [xm - 16 - m.w - 6, yr[i] - 10, xm + 6, yr[i] + 10]));
  const raya = [xm, py, xm, py + ph]; cajas.push(raya);    /* y que ningún rótulo cruce la línea */
  /* encima de la línea, el nombre de la velocidad */
  fuente(11.5, 600);
  if (Q.nom) { const s = T.f.mayus(T.velocidades[Q.nom]), w = ctx.measureText(s).width; pon(s, clamp(xm - w / 2, Math.max(px, xTit), px + pw - w), py - 6, tint, false); }
  /* qué es cada línea */
  fuente(11);
  { const s = T.ui['cv.c'], w = ctx.measureText(s).width; for (const x0 of [px + 8, px + pw - w - 6, px + pw * .3, xc - w - 7]) if (pon(s, x0, yc - 6, TINTA)) break; }
  if (pw >= 230 && ph >= 120) {
    const a = T.ui['cv.exacta'], b = T.ui['cv.aprox'], wa = ctx.measureText(a).width, wb = ctx.measureText(b).width;
    for (const q of [-8.5, -11.5, -5.5, -13]) { const x1 = X(q); if (pon(a, x1 - wa - 4, Y(lbDe(q)) - 9, TINTA)) break; }
    /* la de la fórmula corta, junto a donde cruza el techo, o debajo de la recta que comparten */
    if (!pon(b, xc - wb - 8, py + 13, hexA(MAL, .95))) for (const q of [-9, -12, -6]) { if (pon(b, X(q) + 8, Y(lbAprox(q)) + 15, hexA(MAL, .95))) break; }
  }
  /* las velocidades con nombre: un punto sobre la línea blanca y, donde cabe, su nombre debajo y a la derecha */
  fuente(10.5);
  for (const id of GRAFICA.rotulos) {
    const q = VELS.find(x => x.id === id), x = X(q.w), y = Y(Math.log10(q.st.beta)), sel = id === Q.nom;
    if (!sel) punto(x, y, 2.6, hexA('#99a2cc', .95), FONDO);
    if (sel || ph < 150 || Math.abs(x - xm) < 30) continue;
    const s = T.velocidades[id], w = ctx.measureText(s).width;
    if (!pon(s, x + 7, y + 13, hexA('#99a2cc', .9))) pon(s, x - w - 7, y - 7, hexA('#99a2cc', .9));
  }
  /* las cifras de la velocidad elegida, cada una en su pastilla */
  marcas.forEach((m, i) => {
    const x0 = der ? xm + 11 : xm - 11 - m.w - 10;
    caja(x0, yr[i] - 9, m.w + 10, 18, 6); ctx.fillStyle = 'rgba(5,8,26,.86)'; ctx.fill(); ctx.strokeStyle = hexA(m.col, .3); ctx.lineWidth = 1; ctx.stroke();
    if (Math.abs(yr[i] - m.y) > 3 && m.y > py) { ctx.strokeStyle = hexA(m.col, .5); linea(xm, m.y, der ? x0 : x0 + m.w + 10, yr[i]); }
    if (m.y > py - 1) punto(xm, m.y, m.col === MAL ? 3.6 : 5, m.col, FONDO);
    fuente(m.tam, m.peso); rotulo(m.s, x0 + 5, yr[i] + .5, m.col, 'left', 'middle');
  });
  L.r = { x0: px, x1: px + pw, y1: py + ph, yc, aire: ph < 200 ? 4 : 8, xm, cajas: cajas.filter(c => c !== raya), curva: x => Y(lbDe(VEL.min + (x - px) / pw * (VEL.max - VEL.min))) };
}

/* Sala 2, el diagrama: un suceso es un punto, con su tiempo en una dirección y su distancia en la otra, a la misma
   escala (años y años luz), de modo que la luz va siempre a 45°. El tiempo corre hacia la derecha si el hueco es
   ancho y hacia arriba si es alto. Todo se calcula contado desde casa (REL) y se pasa al punto de vista de este
   fotograma con la transformación de Lorentz; la escala se ajusta para que quepa el viaje entero. La línea blanca es
   casa; la de color, la nave; la de trazos, la estrella. Un punto por cumpleaños. */
function dibDiagrama() {
  const o = L.d, tint = TINTE.viaje, v = Q.vj, u = REL.deRapidez(A.fi), B = e => REL.boost(u, e);
  const a = B(v.A), b = B(v.B), c = B(v.C);
  /* la estrella, recortada a lo que dura el viaje desde este punto de vista */
  const s0 = B([0, v.d]), s1 = B([v.T, v.d]), enT = t => [t, s0[1] + (t - s0[0]) / (s1[0] - s0[0]) * (s1[1] - s0[1])];
  const e0 = enT(a[0]), e1 = enT(c[0]);
  const xs = [a[1], b[1], c[1], e0[1], e1[1]], xMin = Math.min(...xs), xMax = Math.max(...xs), tMin = a[0], tMax = c[0];
  /* los rótulos de las dos líneas, que llevan la cuenta: hay que dejarles sitio */
  const sCasa = T.f.cvCasa(anos(v.T)), sNave = T.f.cvNave(anos(v.tau));
  fuente(12.5, 600); const wCasa = ctx.measureText(sCasa).width + 14, wNave = ctx.measureText(sNave).width + 14;
  const hor = S.mob ? o.h < 190 && o.w > o.h * 1.6 : o.w >= o.h * 1.15, cab = 22, bajo = o.h < 250;
  const ml = hor ? 12 : 10, mr = hor ? 16 : 10, mt = cab + (!hor ? 14 : bajo ? 14 : 30), mb = !hor ? 12 : bajo ? 14 : 30;
  const w = o.w - ml - mr, h = o.h - mt - mb, dt = tMax - tMin, dx = Math.max(xMax - xMin, 1e-6);
  /* con el tiempo hacia arriba los rótulos van a los lados del dibujo: a cada lado se le reserva lo que su rótulo no
     pueda meter en el hueco que deja el propio triángulo, hasta la mitad del ancho entre los dos. Depende de la
     escala, y la escala de lo reservado: se afina en unas pocas vueltas */
  let k = hor ? Math.min(w / dt, h / dx) : Math.min(w / dx, h / dt), izq = 0, der = 0;
  if (!hor) for (let i = 0; i < 5; i++) {
    const xc0 = (a[1] + c[1]) / 2, cen = (a[1] + b[1] + c[1]) / 3, sale = b[1] >= cen;       /* la esquina, ¿a la derecha? */
    const nIzq = Math.max(0, (sale ? wCasa : wNave) + 18 - ((sale ? xc0 : b[1]) - xMin) * k), nDer = Math.max(0, (sale ? wNave : wCasa) + 18 - (xMax - (sale ? b[1] : xc0)) * k);
    const tope = w * .55 / Math.max(nIzq + nDer, 1e-9); izq = nIzq * Math.min(1, tope); der = nDer * Math.min(1, tope);
    k = Math.min((w - izq - der) / dx, h / dt);
  }
  const ox = o.x + ml + (hor ? (w - dt * k) / 2 : izq + (w - izq - der - dx * k) / 2), oy = o.y + mt + (hor ? (h - dx * k) / 2 : (h - dt * k) / 2);
  const P = e => hor ? [ox + (e[0] - tMin) * k, oy + (xMax - e[1]) * k] : [ox + (e[1] - xMin) * k, oy + (tMax - e[0]) * k];
  const PB = e => P(B(e)), seg = (p, q) => linea(p[0], p[1], q[0], q[1]);
  const pa = P(a), pb = P(b), pc = P(c);
  ctx.setLineDash([]); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  /* cabecera del dibujo: desde dónde se mira y, si cabe, qué es cada dirección y cada cuánto va un punto */
  fuente(12, 600); rotulo(T.desde[S.desde], o.x, o.y + 13, tint);
  { const izq = o.x + ctx.measureText(T.desde[S.desde]).width + 18; fuente(11);
    const ejes = hor ? `${T.ui['cv.tiempo']} →   ${T.ui['cv.espacio']} ↑` : `${T.ui['cv.tiempo']} ↑   ${T.ui['cv.espacio']} →`;
    const marca = Q.paso === 1 ? T.ui['cv.marca1'] : T.f.cvMarca(anos(Q.paso));
    for (const s of [ejes + '   ·   ' + marca, ejes, marca]) if (izq + ctx.measureText(s).width <= o.x + o.w) { rotulo(s, o.x + o.w, o.y + 13, hexA('#99a2cc', .85), 'right'); break; } }
  ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y + cab, o.w, o.h - cab); ctx.clip();
  /* la luz que sale con la nave, y la estrella */
  const luz = f => { const s = Math.min(tMax - a[0], Math.max(xMax - a[1], 0)) * f; return P([a[0] + s, a[1] + s]); }, hayLuz = Math.abs(luz(1)[0] - pa[0]) > 24;
  if (hayLuz) { ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(255,209,102,.55)'; ctx.lineWidth = 1.2; seg(pa, luz(1)); ctx.setLineDash([]); }
  ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(153,162,204,.6)'; ctx.lineWidth = 1.2; seg(P(e0), P(e1)); ctx.setLineDash([]);
  /* el ahora de la nave: de cada cumpleaños de a bordo al momento de casa que la nave llama «ahora»; en la media
     vuelta hay dos, y entre uno y otro, los años que se salta */
  if (S.capa === 'ahora') {
    ctx.strokeStyle = hexA(tint, .42); ctx.lineWidth = 1.1;
    for (const q of Q.mk.nave) seg(PB(q.e), PB(REL.ahora(v, q.e, q.tramo)));
    const f0 = PB([v.antes, 0]), f1 = PB([v.despues, 0]);
    ctx.strokeStyle = hexA(MAL, .85); ctx.lineWidth = 1.4; seg(pb, f0); seg(pb, f1);
  }
  /* los destellos: en blanco los que salen de casa; en color, los de la nave */
  if (S.capa === 'luz') {
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(238,240,255,.4)'; for (const q of Q.fl.deCasa) seg(PB(q.sale), PB(q.llega));
    ctx.strokeStyle = hexA(tint, .5); for (const q of Q.fl.deNave) seg(PB(q.sale), PB(q.llega));
  }
  /* las dos líneas y sus cumpleaños */
  ctx.strokeStyle = '#eef0ff'; ctx.lineWidth = 2.4; seg(pa, pc);
  if (S.capa === 'ahora') { ctx.strokeStyle = MAL; ctx.lineWidth = 4.5; seg(PB([v.antes, 0]), PB([v.despues, 0])); }
  ctx.strokeStyle = tint; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.lineTo(pc[0], pc[1]); ctx.stroke();
  const r = clamp(k * Q.paso * .16, 2.2, 4);
  for (const e of Q.mk.casa) { const p = PB(e); punto(p[0], p[1], r, '#eef0ff', FONDO); }
  for (const q of Q.mk.nave) { const p = PB(q.e); punto(p[0], p[1], r, tint, FONDO); }
  punto(pa[0], pa[1], 4.6, FONDO, '#eef0ff'); punto(pc[0], pc[1], 4.6, FONDO, '#eef0ff');
  ctx.restore();
  /* rótulos: el de la nave, más allá de la esquina; el de casa, al otro lado de su línea; los dos, dentro del hueco.
     «Más allá» es alejándose del centro del triángulo que forman salida, media vuelta y regreso. Cada uno prueba
     sus sitios por orden y se queda con el primero en el que no pisa a otro */
  const cx = (pa[0] + pb[0] + pc[0]) / 3, cy = (pa[1] + pb[1] + pc[1]) / 3, puestos = [];
  const fuera = (sitios, dist, s, col, borde, hacia) => {
    const wt = ctx.measureText(s).width; let mejor = null;
    for (const p of sitios) {
      const d = Math.hypot(p[0] - cx, p[1] - cy) || 1, ux = hacia ? hacia[0] : (p[0] - cx) / d, uy = hacia ? hacia[1] : (p[1] - cy) / d;
      const al = ux > .35 ? 'left' : ux < -.35 ? 'right' : 'center';
      let x = p[0] + ux * dist, y = p[1] + uy * (dist + 4);
      x = al === 'left' ? clamp(x, o.x + 6, o.x + o.w - wt - 6) : al === 'right' ? clamp(x, o.x + wt + 6, o.x + o.w - 6) : clamp(x, o.x + wt / 2 + 6, o.x + o.w - wt / 2 - 6);
      y = clamp(y, o.y + cab + 12, o.y + o.h - 11);
      const x0 = al === 'right' ? x - wt : al === 'center' ? x - wt / 2 : x, c = [x0 - 8, y - 12, x0 + wt + 8, y + 12];
      const cand = { x, y, al, c };
      if (!mejor) mejor = cand;
      if (!puestos.some(q => c[0] < q[2] && c[2] > q[0] && c[1] < q[3] && c[3] > q[1])) { mejor = cand; break; }
    }
    puestos.push(mejor.c); cartel(s, mejor.x, mejor.y, col, mejor.al, borde);
  };
  const en = f => [pa[0] + (pc[0] - pa[0]) * f, pa[1] + (pc[1] - pa[1]) * f];
  /* lo de la línea de casa se aparta de ella en perpendicular, hacia el lado en el que no está la nave */
  const lc = Math.hypot(pc[0] - pa[0], pc[1] - pa[1]) || 1, lado = ((pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0])) > 0 ? -1 : 1;
  const nc = [lado * (pc[1] - pa[1]) / lc, -lado * (pc[0] - pa[0]) / lc];
  fuente(12.5, 600);
  fuera([pb], 16, sNave, tint, hexA(tint, .3));
  if (S.capa === 'ahora') {
    fuera([en((v.antes + v.despues) / 2 / v.T)], 15, anos(v.salto), MAL, hexA(MAL, .35), nc);
    fuera([v.antes / 2 / v.T, (v.T + v.despues) / 2 / v.T, .04, .96, -.06, 1.06, -.16, 1.16].map(en), 15, sCasa, TINTA, 'rgba(238,240,255,.25)', nc);
  } else fuera([.5, .25, .75, .1, .9].map(en), 15, sCasa, TINTA, 'rgba(238,240,255,.25)', nc);
  fuente(10.5);
  { const p = P(e0), s = T.ui['cv.estrella'], wt = ctx.measureText(s).width; const x = hor ? p[0] + 6 : clamp(p[0] - wt / 2, o.x + 2, o.x + o.w - wt - 2), y = hor ? p[1] - 6 : p[1] + 14;
    if (y > o.y + cab + 10 && y < o.y + o.h - 2 && Math.hypot(p[0] - pa[0], p[1] - pa[1]) > 30) { rotulo(s, x, y, hexA('#99a2cc', .9)); puestos.push([x, y - 9, x + wt, y + 3]); } }
  /* el del rayo de luz, el último: a lo largo de su línea, en el primer sitio donde no pisa a los demás */
  if (hayLuz) { const s = T.ui['cv.luz'], wt = ctx.measureText(s).width;
    for (const f of [.82, .7, .58, .46, .94]) { const p = luz(f), x = hor ? p[0] - 4 - wt : p[0] + 7, y = p[1] + (hor ? -6 : 4);
      if (x < o.x || x + wt > o.x + o.w || y < o.y + cab + 10 || puestos.some(q => x - 3 < q[2] && x + wt + 3 > q[0] && y - 11 < q[3] && y + 5 > q[1])) continue;
      rotulo(s, x, y, 'rgba(255,209,102,.8)'); break; } }
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'luz') { dibLuz(); dibGrafica(); } else dibDiagrama();
  if (S.pista) ponerPista();
}

/* ---------- interfaz: controles y lectura ---------- */
const rVel = $('#r-vel'), rV = $('#r-v'), rD = $('#r-d'), bPausa = $('#b-pausa'), lecturaEl = $('#lectura');
let CH_VEL = [];
const seg = (sel, v) => { for (const b of $$(sel + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
function montarControles() {
  $('#velocidades').innerHTML = VELS.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.velocidades[o.id])}</button>`).join('');
  CH_VEL = $$('#velocidades .chipb');
  rVel.min = 0; rVel.max = VEL.pasos;
  rV.min = V.min; rV.max = V.max; rV.step = V.paso;
  rD.min = D.min; rD.max = D.max; rD.step = D.paso;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  /* el aviso de errores lleva un enlace y lo escribe la base; el párrafo que enlaza con otra exposición (.lee) lleva el suyo, y no tiene cifras */
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);
  root.classList.toggle('quieto', reduced);
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rVel.value = aMando(S.w); rV.value = S.v; rD.value = S.d; }
/* en las filas de fichas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}

/* Lo que se lee, por partes: t, el titular: lo principal de la escena, con su cifra; t0, el mismo donde no cabe entero;
   z, si esa cifra está calculada o también medida; d, lo que dice la opción elegida; mas, lo que solo sale si hay sitio;
   dibujo, lo que solo dice el dibujo */
let LEC = { t: '', t0: '', z: '', d: [], mas: [], dibujo: [] };
function lectura() {
  if (S.vista === 'luz') {
    const st = Q.st, n = Q.nom ? T.f.mayus(T.velocidades[Q.nom]) : '', lento = st.g1 < LENTO, x = lento ? st.pierde * DIA : st.gamma;
    const corta = F.fmtC(REL.betaLenta(st.g1), 3), mas = lento ? [T.f.lecPierde(F.fmtCount(1 / st.pierde))] : [];
    if (Q.medido !== null) mas.push(prose(T.medido[Q.nom])); if (Q.nom === VEL.inicial) mas.push(T.ui['lec.gemelo']);
    return {
      t: (lento ? T.f.lecLento : T.f.lecRapido)(F.fmtTime(x), n), t0: (lento ? T.f.lecLento0 : T.f.lecRapido0)(F.fmtTimeSym(x), n),
      z: Q.medido ? T.ui['lec.medido'] : T.ui['lec.calculado'],
      d: [lento ? T.f.lecTic(veloz(st), F.fmtTime(st.g1)) : T.f.lecDia(veloz(st), F.fmtTime(DIA / st.gamma))],
      mas, dibujo: corta === F.fmtC(st.beta, 3) ? [] : [T.f.lecCorta(corta)],
    };
  }
  const v = Q.vj, t = T.f.lecViaje(anos(v.T), anos(v.tau)), cuantos = l => F.num(String(l.length));
  const visto = S.desde === 'casa' ? T.f.lecCasa(al(v.dNave)) : (S.desde === 'ida' ? T.f.lecIda : T.f.lecVuelta)(F.fmtC(v.beta, 2), F.fmtC(v.regreso, 3));
  const capa = S.capa === 'ahora' ? T.f.lecAhora(F.auto(v.antes), F.auto(v.despues), anos(v.salto)) : S.capa === 'luz' ? T.f.lecLuz(F.fmtTimes(v.k)) : '';
  return {
    t, t0: t, z: T.ui['lec.calculado'], d: [capa || visto], mas: [T.ui['lec.particulas'], capa && visto, T.f.lecTrayecto(F.fmtC(v.beta, 2), al(v.d))].filter(Boolean),      /* el trayecto, que ya lo dicen los mandos, el último */
    dibujo: [T.f.lecPuntos(Q.paso === 1 ? T.ui['cv.marca1'] : T.f.cvMarca(anos(Q.paso)), cuantos(Q.mk.casa), cuantos(Q.mk.nave))],
  };
}
/* No se corta a media frase. El titular va siempre con su certeza; detrás, lo que dice la opción elegida, si cabe, y lo
   demás, si no añade un renglón, que se lo quitaría al dibujo. Si no cabe ni el titular, el breve. Quien recorre la página
   sin verla encuentra lo que falte, y lo que solo dice el dibujo, en un párrafo escondido detrás (#lec-mas): cada cosa,
   una vez. Si la lectura no se ve o es la breve, se le calla y va todo ahí. */
const lecT = $('#lec-t'), lecZ = $('#lec-z'), lecD = $('#lec-d'), masEl = $('#lec-mas');
const escribir = (t, z, l) => { txt(lecT, t); txt(lecZ, z); txt(lecD, l.join(' ')); };
function ajustarLectura() {
  const { t, t0, z, d, mas, dibujo } = LEC, cabe = (...x) => { escribir(...x); return lecturaEl.scrollHeight <= lecturaEl.clientHeight + 1; };
  const [a, b] = [[t, z], [t0, z], [t0, ''], ['', '']].find(c => cabe(...c, [])), van = [];
  if (b) {
    for (const f of d) if (cabe(a, b, van.concat(f))) van.push(f);
    escribir(a, b, van); const alto = lecturaEl.offsetHeight;
    for (const f of mas) if (cabe(a, b, van.concat(f)) && lecturaEl.offsetHeight <= alto) van.push(f);
  }
  escribir(a, b, van);
  const entera = a === t && b === z && lecturaEl.getClientRects().length > 0;
  if (entera) lecturaEl.removeAttribute('aria-hidden'); else lecturaEl.setAttribute('aria-hidden', 'true');
  const resto = (entera ? [...d, ...mas].filter(f => !van.includes(f)) : [t, z, ...d, ...mas]).concat(dibujo).join(' '); masEl.hidden = !resto; txt(masEl, resto);
}
/* Lo que oye quien no ve la pantalla: la lectura, entera, cuando el cambio se asienta. Lo de antes se borra en el acto y
   lo dicho se vacía a los cinco segundos: la lectura del pie ya está ahí para volver a leerla. */
function decir(s) {
  if (s === S.dicho) return;
  const voz = $('#live'); S.dicho = s; clearTimeout(S.voz); txt(voz, '');
  if (s && S.listo) S.voz = setTimeout(() => { txt(voz, s); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}

function pintar() {
  if (S.vista === 'luz') {
    const s = veloz(Q.st);
    txt($('#o-vel'), s); rVel.setAttribute('aria-valuetext', s);
    for (const c of CH_VEL) { const on = c.dataset.v === Q.nom; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  } else {
    const sv = F.fmtC(S.v, 2), sd = al(S.d);
    txt($('#o-v'), sv); rV.setAttribute('aria-valuetext', sv);
    txt($('#o-d'), sd); rD.setAttribute('aria-valuetext', sd);
    seg('#s-desde', S.desde); seg('#s-capa', S.capa);
  }
  bPausa.classList.toggle('parado', S.pausa); bPausa.title = S.pausa ? T.ui['seguir.tip'] : T.ui['pausa.tip'];
  LEC = lectura(); ajustarLectura();
  decir(arr !== null ? '' : [LEC.t, LEC.z, ...LEC.d, ...LEC.mas].join(' '));      /* mientras se arrastra, nada: al soltar, dónde se ha quedado */
}

/* Abre una sala. Con una pestaña o una tecla, irSala: cierra antes el recorrido, que hablaría de otra escena */
function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.className = v === 'luz' ? 'mano' : '';
  if (v !== 'luz') quitarPista();
  derivar(); pintar(); measure(); recalc();
}
function irSala(v) { cerrarRecorrido(true); setVista(v); }
function aCero() { if (!reduced) { R.T = 0; R.tau = 0; R.pos = 0; } S.dirty = true; }
function pausar(on) { S.pausa = !reduced && on; S.dirty = true; pintar(); medirDeCero(); }
/* cambia de punto de vista; con `suave`, pasando por todos los intermedios */
function ponDesde(d, suave) {
  if (d === S.desde && !A.on) return;
  S.desde = d;
  if (suave && !reduced) { A.de = A.fi; A.a = rapidezDe(d); A.t0 = performance.now(); A.on = true; } else A.on = false;
  recalc();
}

/* ---------- recorrido guiado ---------- */
/* Un paseo por escenas que no son las de quien mira: al empezar se aparta lo que había en las dos salas, con la cuenta de
   sus relojes, y al cerrarlo, como sea, vuelve. Mientras dura, lo guardado para otra visita no cambia. */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], enViaje = S.vista === 'viaje' && p.vista === 'viaje', nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, w: S.w, pausa: S.pausa, v: S.v, d: S.d, desde: S.desde, capa: S.capa, reloj: [R.T, R.tau, R.pos] }; }
  S.paso = i;
  if (p.vel) { if (S.w !== WDE[p.vel] || S.vista !== 'luz') aCero(); S.w = WDE[p.vel]; S.pausa = false; }
  if (p.v != null) {
    const mismo = S.v === p.v && S.d === p.d; S.v = p.v; S.d = p.d; S.capa = p.capa;
    if (enViaje && mismo && p.desde !== S.desde && !reduced) { S.desde = p.desde; A.de = A.fi; A.a = rapidezDe(p.desde); A.t0 = performance.now(); A.on = true; }
    else { S.desde = p.desde; A.on = false; }
  }
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); sincronizar(); setVista(p.vista);
  if (nuevo) $('#c-next').focus({ preventScroll: true });
}
/* `sigue`: lo cierra algo que lleva a otra escena (una pestaña, un enlace), que es quien la pone */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return;
  const { vista, reloj, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 }); [R.T, R.tau, R.pos] = reloj; A.on = false;
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false'); sincronizar();
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. Sala 1: vel, la velocidad con nombre, o w,
   log₁₀(γ − 1), si no lo tiene. Sala 2: v, d, desde y capa. En la dirección va solo lo de la sala que se ve
   (#viaje&v=0.6&desde=ida); lo de las dos, en localStorage, para otra visita, y en history.state, para recargar y para
   volver atrás. De un enlace, lo que se sale de su mando va al extremo; lo que no existe y lo de la otra sala no
   cuentan, y la dirección se corrige: dice siempre lo que se ve. */
const mil = x => String(Math.round(x * 1000) / 1000);
function estado(todo) {
  const p = [S.vista];
  if ((todo === true || S.vista === 'luz') && Q.nom !== VEL.inicial) p.push(Q.nom ? 'vel=' + Q.nom : 'w=' + mil(S.w));
  if (todo === true || S.vista === 'viaje') {
    if (S.v !== V.inicial) p.push('v=' + mil(S.v));
    if (S.d !== D.inicial) p.push('d=' + mil(S.d));
    if (S.desde !== DESDE[0]) p.push('desde=' + S.desde);
    if (S.capa !== CAPAS[0]) p.push('capa=' + S.capa);
  }
  return p.join('&');
}
/* una velocidad se pide por su identificador o por el nombre que se lee: vel=satelite-gps es vel=gps. Y, sola, abre la sala
   1 con ella: #gps es #luz&vel=gps; #satelite-gps llega ya como #gps (base-salas.js) */
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const velDe = s => { let n = ''; try { n = llano(decodeURIComponent(s || '')); } catch (e) {} const o = VELS.find(q => q.id === n || llano(T.velocidades[q.id]) === n); return o ? o.id : null; };
function leer(str) {
  if (!str) return null;
  const [pide, ...resto] = str.split('&'), o = Object.create(null); if (!VISTAS.includes(pide) && !(pide in WDE)) return null;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  if (pide in WDE) { o.vista = 'luz'; o.vel = pide; } else o.vista = pide;
  return o;
}
/* un número del enlace, llevado a su mando: null si no es un número */
const entre = (s, m) => /^-?\d{1,6}(\.\d+)?$/.test(s || '') ? clamp(+s, m.min, m.max) : null;
const redondo = x => Math.round(x * 1e6) / 1e6, alPaso = (x, m) => redondo(Math.round(clamp(x, m.min, m.max) / m.paso) * m.paso);
function aplicar(o, todo) {
  const de = todo || o.vista === 'luz' ? o : {}, dv = todo || o.vista === 'viaje' ? o : {}, vel = velDe(de.vel), w = entre(de.w, VEL), v = entre(dv.v, V), d = entre(dv.d, D);
  S.w = vel ? WDE[vel] : w !== null ? +mil(w) : WDE[VEL.inicial];
  S.v = v !== null ? alPaso(v, V) : V.inicial; S.d = d !== null ? alPaso(d, D) : D.inicial;
  S.desde = DESDE.includes(dv.desde) ? dv.desde : DESDE[0]; S.capa = CAPAS.includes(dv.capa) ? dv.capa : CAPAS[0];
  S.vista = o.vista; A.on = false;
}
function escribirHash(s, todo) { S.hash = s; S.todo = todo; try { history.replaceState(todo, '', '#' + s); } catch (e) {} }
/* tras llegar por un enlace o cerrar el recorrido: la dirección dice lo que se ve, aunque pidiera otra cosa */
function corregirHash(pide) { const s = estado(), todo = estado(true), h = history.state; S.hash = s; S.todo = todo; if (pide !== s || h && h !== todo) escribirHash(s, todo); }
const deAntes = () => leer(typeof history.state === 'string' ? history.state : '');
/* Se escribe en cuanto acaba el gesto: quien copia la dirección o recarga nada más soltar encuentra lo que ve. Mientras
   el gesto dura, cada medio segundo como mucho, que un navegador limita cuántas veces se puede */
function guardarLuego() { if (S.listo) S.guardar = S.guardar || performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), todo = estado(true); if (s === S.hash && todo === S.todo) return;
  escribirHash(s, todo); try { if (!S.mio) localStorage.setItem(CLAVE, todo); } catch (e) {}
}
for (const ev of ['pointerup', 'pointercancel', 'click', 'change', 'keyup', 'pagehide']) addEventListener(ev, () => { if (S.guardar) guardar(); });
document.addEventListener('visibilitychange', () => { if (S.guardar && document.hidden) guardar(); });
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), suyo = deAntes(), o = suyo || leer(s); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); quitarPista(); aplicar(o, !!suyo); sincronizar(); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia; en la sala 1, mientras los relojes corren, y en la sala 2, mientras cambia el punto
   de vista. El reloj quieto avanza con el tiempo de verdad; el que pasa, γ veces más despacio, y se desplaza a su
   fracción de la velocidad del destello (que recorre dos huecos por tic). El punto de vista va de una rapidez a otra
   con suavidad: la rapidez es lo que se suma al encadenar dos cambios, así que todos los intermedios son puntos de
   vista de verdad. Con movimiento reducido no corre nada. */
const suave = s => s * s * (3 - 2 * s);
function frame(t) {
  const paso = Math.min(.1, Math.max(0, (t - R.antes) / 1000)); R.antes = t;
  const vivo = !reduced && !document.hidden && S.vista === 'luz' && !S.pausa;
  if (vivo) { R.T += paso; R.tau += paso / Q.st.gamma; R.pos += Q.st.beta * 2 / RELOJ.tic * paso; }
  if (A.on) { const s = (t - A.t0) / CAMBIO.ms; if (s >= 1) { A.fi = A.a; A.on = false; } else A.fi = A.de + (A.a - A.de) * suave(Math.max(0, s)); S.dirty = true; }
  if (vivo || S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* un valor del mando de la sala 1 se queda en la velocidad con nombre que tenga a menos de `tol` */
const conNombre = (w, tol) => { let m = null; for (const o of VELS) if (Math.abs(o.w - w) < tol && (!m || Math.abs(o.w - w) < Math.abs(m.w - w))) m = o; return m ? m.w : w; };
function ponW(w, tol) { S.w = conNombre(clamp(w, VEL.min, VEL.max), tol || 1e-9); sincronizar(); recalc(); }
function ponV(v) { S.v = alPaso(v, V); A.on = false; sincronizar(); recalc(); }
function ponD(d) { S.d = alPaso(d, D); sincronizar(); recalc(); }
/* la velocidad que señala el puntero sobre la gráfica: la de su eje horizontal, con los decimales que lleva la dirección, para que un
   enlace abra justo lo que se ve. Cerca de una con nombre se queda en ella */
function wEn(e, dentro) {
  const g = L.g, x = e.clientX, y = e.clientY; if (!g) return null;
  if (!dentro && !(x >= L.gx - 12 && x <= L.gx + L.gw + 12 && y >= g.y && y <= g.y + g.h)) return null;
  return { w: +mil(VEL.min + (x - L.gx) / L.gw * (VEL.max - VEL.min)), tol: 5 * (VEL.max - VEL.min) / L.gw };
}
let arr = null;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || S.vista !== 'luz') return;
  const q = wEn(e); if (!q) return;
  stage.setPointerCapture(e.pointerId); arr = e.pointerId; stage.classList.add('tira'); quitarPista(); ponW(q.w, q.tol);
});
stage.addEventListener('pointermove', e => { if (arr !== null && e.pointerId === arr) { const q = wEn(e, true); if (q) ponW(q.w, q.tol); } });
function finArr(e) { if (arr !== null && e.pointerId === arr) { arr = null; stage.classList.remove('tira'); pintar(); } }
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

/* el control principal de cada sala (flechas arriba y abajo) y el secundario (izquierda y derecha): en la sala 1, la
   velocidad con nombre de al lado; en la sala 2, la distancia */
function principal(d, mucho) {
  if (S.vista === 'luz') ponW(deMando(clamp(aMando(S.w) + d * VEL.tecla * (mucho ? 10 : 1), 0, VEL.pasos)));
  else ponV(S.v + d * V.paso * (mucho ? 5 : 1));
}
function secundario(d) {
  if (S.vista !== 'luz') return ponD(S.d + d * D.paso);
  const o = d > 0 ? VELS.find(q => q.w > S.w + 1e-9) : VELS.filter(q => q.w < S.w - 1e-9).pop();
  if (o) ponW(o.w);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'luz', 2: 'viaje' };
const otro = (lista, x) => lista[(lista.indexOf(x) + 1) % lista.length];

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === ' ') { if (S.vista === 'luz') pausar(!S.pausa); else ponDesde(otro(DESDE, S.desde), true); }
  else if (k === 'c' && S.vista === 'viaje') { S.capa = otro(CAPAS, S.capa); recalc(); }
  else if (k === '0') aCero();
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') secundario(k === 'ArrowRight' ? 1 : -1);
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
bPausa.addEventListener('click', () => pausar(!S.pausa));
rVel.addEventListener('input', () => { const u = +rVel.value, n = VELS.find(o => aMando(o.w) === u); S.w = n ? n.w : deMando(u); recalc(); });
rV.addEventListener('input', () => { S.v = alPaso(+rV.value, V); A.on = false; recalc(); });
rD.addEventListener('input', () => { S.d = alPaso(+rD.value, D); recalc(); });
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
alPulsar('#velocidades', id => ponW(WDE[id]));
alPulsar('#s-desde', v => ponDesde(v, true));
alPulsar('#s-capa', v => { S.capa = v; recalc(); });
$('#b-cero').addEventListener('click', aCero);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Solo en la escena de partida: quien llega por un enlace o vuelve a lo que dejó ya sabe manejarla. Va dentro de la gráfica,
   sin tocar la curva ni ningún rótulo: debajo, junto a la línea que hay que arrastrar o en la esquina; si no, en la otra
   esquina, encima. En un renglón o, si no cabe, en dos. Donde no hay hueco no sale: el mando está a la vista, y la ayuda
   lo dice. */
let hint = $('#hint');
function quitarPista(ya) { if (!hint) return; const h = hint; hint = null; S.pista = false; if (ya === true) h.remove(); else { h.classList.add('off'); setTimeout(() => h.remove(), 800); } }
function ponerPista() {
  const g = L.r, texto = document.createRange(); S.pista = false; hint.classList.add('off'); if (!g) return;
  texto.selectNodeContents(hint);
  for (const dos of [false, true]) {
    hint.classList.toggle('dos', dos); hint.style.width = '';
    if (dos) hint.style.width = Math.ceil(Math.max(...[...texto.getClientRects()].map(c => c.width))) + hint.offsetWidth - hint.clientWidth + 2 * parseFloat(getComputedStyle(hint).paddingLeft) + 1 + 'px';      /* la caja, del ancho de su renglón más largo */
    const w = hint.offsetWidth, h = hint.offsetHeight, abajo = g.y1 - h - g.aire;
    for (const [x, y] of [[g.xm - 14 - w, abajo], [g.x1 - w, abajo], [g.x0 + 6, g.yc + g.aire]]) {
      if (x < g.x0 + 6 || g.curva(x) > y - g.aire && g.curva(x + w) < y + h + g.aire || g.cajas.some(c => x < c[2] + 4 && x + w > c[0] - 4 && y < c[3] + 4 && y + h > c[1] - 4)) continue;
      hint.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; hint.classList.remove('off'); return;
    }
  }
}

/* ---------- arranque ---------- */
addEventListener('resize', measure);
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, el aviso de idioma al cerrarlo): cuando
   pasa, se vuelve a medir */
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
/* una letra puede llegar después: un peso que solo usa el dibujo no se pide hasta que se pinta con él */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles(); derivar(); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o;
  if (!o) o = leer(pide);
  if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) { aplicar(o, todo); derivar(); }
  if (pide || estado(true) !== partida) quitarPista(true); else setTimeout(quitarPista, 12000);
  sincronizar(); setVista(S.vista); if (pide) corregirHash(pide);
  S.guardar = 0; S.listo = true;
})();
requestAnimationFrame(frame);
})();
