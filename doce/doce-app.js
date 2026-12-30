(function () {
'use strict';
const { TAU, QUINTA, TERCERA } = MAT;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mcd = (a, b) => b ? mcd(b, a % b) : a;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Los cents llevan
   dos decimales por debajo de 30 y uno por encima: «23,46 cents», «701,96» no: «702,0 cents». */
const F = BASEFMT(T.lang), prose = F.prose;
const entero = x => F.num(String(Math.round(x)));
const ct = c => F.fmtCents(c, MAT.decimales(c));
const cts = c => F.fmtCents(c, MAT.decimales(c), true);                        /* con signo: «+23,46 cents» */
const hz = f => F.fmtHz(f, 1);
const dos = x => F.sig(x, 2);                                                  /* batidos por segundo o segundos por batido */
const nombre = id => T.solfa['CDEFGAB'.indexOf(id[0])] + (id[1] === '#' ? '♯' : id[1] === 'b' ? '♭' : '');

/* ---------- datos ---------- */
const TINTE = { cuerda: '#7ee8a2', quintas: '#5ee0ff', partes: '#5ee0ff', teclado: '#b794f6' };     /* acento de cada vista */
const MAL = '#ff9a6a', CORTA = '#5fb3ff', TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', FONDO = '#05081a';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'doce:estado';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const PURO = Object.fromEntries(INTERVALOS.map(o => [o.id, MAT.cents(o.n / o.d)]));               /* cents de cada intervalo puro */
const DELTA = Object.fromEntries(AFINACIONES.map(o => [o.id, o.parte ? -(o.coma === 'pit' ? MAT.COMA_PIT : MAT.COMA_SIN) / o.parte : 0]));
const REC_Q = MAT.records(QUINTAS.max, MAT.hueco), REC_P = MAT.records(QUINTAS.max, n => MAT.mejor(n, QUINTA).e);
const ORDEN = MAT.CADENA.slice(3).concat(MAT.CADENA.slice(0, 3));                                   /* las teclas por quintas, desde el do */

/* ---------- estado ---------- */
/* Sala 1: c, cents de la cuerda corta sobre la entera; tipo, la versión que ponen los botones de intervalo; P,
   armónicos; voz, qué cuerdas suenan. Sala 2: n, quintas apiladas o partes; oye, el intervalo que suena en «partes».
   Sala 3: d, cents que se aparta de la pura cada una de las once quintas; k, tecla; modo, qué suena con ella. mio: lo que
   el visitante tenía puesto en todas, mientras dura el recorrido. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'cuerda', ult2: 'quintas',
  c: PURO[CUERDA.inicial], tipo: 'pura', P: PARCIALES.inicial, voz: 'ab',
  n: QUINTAS.inicial, oye: 'q',
  d: DELTA[TECLADO.inicial], k: TECLADO.tecla, modo: TECLADO.modo,
  sonido: false, esc: null, paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, dicho: '', anuncio: 0,
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
  salas: null,                              /* con el recorrido abierto, si caben las salas; null, sin mirar aún */
};
/* lo que se deduce del estado: par, las dos notas que se comparan; frecs, las que suenan; pares, las parejas de
   armónicos cercanos de `par`; suenan, las de `frecs` que baten */
const D = { amps: MAT.timbre(PARCIALES.inicial), par: [], frecs: [], pares: [], suenan: [], g: 0, q: null, t: null, af: null, i7: 0, i4: 0 };
const G = { top: 0, bot: 1, xL: 0, xR: 1, xT: 1 };   /* el hueco entre la cabecera y el pie; xT, hasta dónde llega un rótulo */
const L = { tiras: [], k: 1 };                       /* dónde va cada cosa del dibujo; k, cuánto crecen sus letras en una pantalla grande */
const AU = { ctx: null, m: null, lat: 0 };
const VIS = MAT.fases(SON.VOCES);                    /* las fases que lleva el dibujo cuando no hay sonido */

/* ---------- modelo ---------- */
function nombrado(c) {                               /* si c es un intervalo con nombre, cuál y en qué versión */
  for (const o of INTERVALOS) { const p = Math.abs(c - PURO[o.id]) < 2e-3; if (p || Math.abs(c - 100 * o.s) < 2e-3) return { o, pura: p }; }
  return null;
}
const afNombre = () => (AFINACIONES.find(o => Math.abs(S.d - DELTA[o.id]) < 2e-3) || {}).id;
function derivar() {
  const v = S.vista; D.amps = MAT.timbre(v === 'cuerda' ? S.P : PARCIALES.inicial);
  if (v === 'cuerda') {
    const fa = REF.cuerda, fb = fa * MAT.razon(S.c);
    D.par = [fa, fb]; D.frecs = S.voz === 'a' ? [fa] : S.voz === 'b' ? [fb] : [fa, fb];
  } else if (v === 'quintas') {
    const g = MAT.hueco(S.n), f0 = REF.quintas, f1 = f0 * MAT.razon(g);
    D.g = g; D.par = D.frecs = g < 0 ? [f1, f0] : [f0, f1];
  } else if (v === 'partes') {
    D.q = MAT.mejor(S.n, QUINTA); D.t = MAT.mejor(S.n, TERCERA);
    D.par = D.frecs = [REF.quintas, REF.quintas * MAT.razon((S.oye === 'q' ? D.q : D.t).c)];
  } else {
    D.af = MAT.afinacion(QUINTA + S.d); D.i7 = MAT.intervalo(D.af, S.k, 7); D.i4 = MAT.intervalo(D.af, S.k, 4);
    const fr = REF.teclado * MAT.razon(D.af[S.k]), f5 = fr * MAT.razon(D.i7), f3 = fr * MAT.razon(D.i4);
    D.par = D.frecs = S.modo === 'nota' ? [fr] : S.modo === 'quinta' ? [fr, f5] : S.modo === 'tercera' ? [fr, f3] : [fr, f3, f5];
  }
  D.pares = MAT.pares(D.par, D.amps, BATIDO.aspero);
  D.suenan = D.frecs.length > 1 ? MAT.pares(D.frecs, D.amps, BATIDO.corte) : [];
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); afinar(); S.dirty = true; pintar(); if (S.listo) quitarPista(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en doce-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (doce-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan. Al
   cambiar de tamaño, de vista o de parada se empieza de cero, y también tras cada cambio (medirDeCero); si solo ha
   cambiado el alto del pie (apretar === true), no se afloja, para que la interfaz no baile mientras se mueve un
   control. La lectura ocupa siempre los renglones que le da doce-styles.css, así que se ajusta a ellos después de
   medir.
   Con el recorrido abierto, las salas y los modos se retiran si en alguna parada no fueran a caber, y siempre en las
   disposiciones baja y en columna (la cartela ya lleva de una a otra). Se decide una vez para todas las paradas, al
   abrirlo o al cambiar de tamaño: si no, «Siguiente» cambiaría de sitio de una a otra.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una columna que
   llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const barras = $('#barras'), teclas = $('#teclas');
const APRIETO = [['ap1', 345], ['ap2', 241], ['ap3', 200], ['ap4', 175], ['ap5', 146], ['ap6', 140]];
let dpr = 1;
const hueco = () => dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom;
function cabenSalas() {                     /* con los dos primeros pasos dados y sitio para dos renglones más en la cartela */
  root.classList.add(APRIETO[0][0], APRIETO[1][0]);
  const si = VISTAS.every(v => { body.dataset.vista = v; return hueco() >= APRIETO[2][1] + 40; });
  body.dataset.vista = S.vista; root.classList.remove(APRIETO[0][0], APRIETO[1][0]);
  return si;
}
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) root.classList.remove(...APRIETO.map(a => a[0]));
  if (S.paso < 0) S.salas = null; else if (S.salas === null) { root.classList.remove('sin-salas'); S.salas = !S.low && !S.mob && cabenSalas(); }
  root.classList.toggle('sin-salas', S.salas === false);
  for (const [c, min] of APRIETO) { if (hueco() >= min) break; root.classList.add(c); }
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), mas = S.mob ? 0 : 6, lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)];
  root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  G.top = top + 8; G.bot = Math.max(G.top + 60, bot - 8); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0) - mas;
  G.xT = lado ? G.xR + 10 : S.W - 6;
  L.k = clamp(Math.min(S.W / 1100, S.H / 640), 1, 1.3);
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  disponer(); ajustar();
  if (hint) hint.style.top = Math.max(G.top + 4, (G.top + G.bot) / 2 - 18) + 'px';
  S.dirty = true;
}
/* Reparte el hueco. Sala 1: las cuerdas arriba, el peine de armónicos en medio y, si cabe, la tira del batido.
   Las demás: el círculo y hasta dos tiras (lupa y batido; en la sala 3, el batido de la quinta y el de la tercera),
   a la derecha si ahí les queda ancho y debajo si no. */
function disponer() {
  const v = S.vista, w = G.xR - G.xL, h = G.bot - G.top, K = L.k;
  L.tiras = [];
  if (v === 'cuerda') {
    const hT = h >= 205 ? clamp(h * .19, 40, 76) : 0, h2 = h - (hT ? hT + 26 * K : 0), hS = clamp(h2 * .5, 62, 170 * K);
    L.x0 = G.xL + 2; L.x1 = G.xR - 2; L.amp = clamp(hS * .085, 4, 11);
    L.yA = G.top + hS * .27; L.yB = G.top + hS * .7;
    const hC = h2 - hS; L.yE = G.top + hS + hC * .5; L.pua = clamp(hC * .36, 9, 46);
    if (hT) L.tiras.push({ x: G.xL, y: G.bot - hT, w, h: hT, tipo: 'batido', i: 0 });
    return;
  }
  const tipos = v === 'teclado' ? ['batido', 'batido'] : ['lupa', 'batido'];
  const cual = i => tipos.slice(0, i).filter(t => t === 'batido').length;        /* qué pareja dibuja cada tira de batido */
  if (w >= 640 && w >= h * 1.45) {
    /* a los lados del círculo se guarda el sitio de sus rótulos más largos: en «partes», las dos metas con su error; en
       la sala 3, la quinta del lobo; en «quintas», lo que falta o sobra */
    const pie = v === 'teclado' ? 26 * K : 0, R = Math.max(26, Math.min((h - 50 * K - pie) / 2, w * .25));
    const izda = v === 'partes' ? 116 * K + .51 * (R + 19 * K) : v === 'teclado' ? 80 * K + .966 * (R + 33 * K) : 0;
    const cx = Math.max(G.xL + R + clamp(w * .07, 40, 110), izda);
    const x = cx + R + clamp(w * .08, (v === 'quintas' ? 96 : 60) * K, 130 * K) + (v === 'partes' ? 70 * K : 0), ancho = Math.min(G.xR - x, 620 * K);
    if (ancho >= 250 * K) {
      const n = h >= 170 ? 2 : 1, hT = clamp((h - 20) / n - 34 * K, 30, 84 * K), y0 = G.top + (h - n * hT - (n - 1) * 34 * K) / 2 + 9 * K;
      L.R = R; L.cx = cx; L.cy = G.top + (h - pie) / 2 + 2;
      for (let i = 0; i < n; i++) L.tiras.push({ x, y: y0 + i * (hT + 34 * K), w: ancho, h: hT, tipo: tipos[i], i: cual(i) });
      return;
    }
  }
  const n = h >= 350 ? 2 : h >= 225 ? 1 : 0, hT = n ? clamp(h * .12, 32, 58 * K) : 0, fT = hT + 28 * K, ocupa = n * fT, orla = 46 * K;
  const R = Math.max(26, Math.min((h - ocupa - orla) / 2, (w - 84 * K) / 2));
  L.R = R; L.cx = G.xL + w / 2; L.cy = G.top + 24 * K + R + Math.max(0, (h - ocupa - orla - 2 * R) / 2);
  for (let i = 0; i < n; i++) L.tiras.push({ x: G.xL, y: G.bot - ocupa + i * fT + 26 * K, w, h: hT, tipo: tipos[i], i: cual(i) });
}

/* ---------- dibujo ---------- */
/* la letra del dibujo no baja de 12 px y en una pantalla grande crece con ella (L.k) */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px * L.k}px ${FT}`; };
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function circulo(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
function punto(x, y, r, col, aro) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (aro) { ctx.strokeStyle = aro; ctx.lineWidth = 1.8; ctx.stroke(); }
}
/* en los círculos, una octava es una vuelta: los cents se cuentan desde arriba y en el sentido de las agujas */
const polar = (cx, cy, r, c) => [cx + r * Math.sin(c / 1200 * TAU), cy - r * Math.cos(c / 1200 * TAU)];
function arco(cx, cy, r, c0, c1) { ctx.beginPath(); ctx.arc(cx, cy, r, c0 / 1200 * TAU - Math.PI / 2, c1 / 1200 * TAU - Math.PI / 2, c1 < c0); ctx.stroke(); }
/* un rótulo junto a un punto del círculo, hacia fuera, sin salirse de la pantalla ni meterse bajo la cartela */
function rotuloPolar(s, cx, cy, r, c, col) {
  const [x, y] = polar(cx, cy, r, c), sx = Math.sin(c / 1200 * TAU), w = ctx.measureText(s).width;
  const al = sx > .25 ? 'left' : sx < -.25 ? 'right' : 'center';
  let xx = x; if (al === 'left') xx = Math.min(x, G.xT - w); else if (al === 'right') xx = Math.max(x, 6 + w); else xx = clamp(x, 6 + w / 2, G.xT - w / 2);
  rotulo(s, xx, Math.abs(xx - x) > 2 ? y + (y > cy ? 16 : -16) : y, col, al, 'middle');     /* si hubo que meterlo, un renglón más allá, para no pisar la marca */
}

/* el reloj del dibujo: la fase de cada nota, en ciclos, ahora mismo. Con sonido es la de los osciladores, descontado
   lo que tarda en salir por el altavoz; sin él, la de un reloj propio. Con movimiento reducido no corre */
function reloj() {
  if (reduced) return { fase: () => 0 };
  if (S.sonido && AU.m) { const t = AU.ctx.currentTime - AU.lat; return { fase: i => AU.m.fase(i, t) }; }
  const t = performance.now() / 1000; return { fase: i => VIS.fase(i, t) };
}
const desfase = (p, rel) => p.m * rel.fase(p.j) - p.k * rel.fase(p.i);

/* Sala 1. Arriba, la cuerda entera y la del puente, que vibra desde el puente hasta el extremo derecho. Debajo, el
   peine: los armónicos de la entera hacia arriba y los de la corta hacia abajo, sobre la misma regla de frecuencias;
   la altura de cada púa es la amplitud del armónico. Un punto une las parejas que coinciden o baten. */
function dibCuerda(rel) {
  const tint = TINTE.cuerda, { x0, x1, yA, yB, amp, yE, pua, k: K } = L, w = x1 - x0, [fa, fb] = D.par;
  const p = 1 / MAT.razon(S.c), xb = x1 - w * p, t = reduced ? 0 : performance.now() / 1000, N = 36;
  const cuerda = (y, xa, col, viva, vel) => {
    const A = viva ? amp : 0, s = reduced ? 0 : Math.sin(TAU * vel * t), X = u => xa + (x1 - xa) * u;
    if (A) {
      ctx.fillStyle = hexA(col, .14); ctx.beginPath();
      for (let i = 0; i <= N; i++) ctx.lineTo(X(i / N), y - A * Math.sin(Math.PI * i / N));
      for (let i = N; i >= 0; i--) ctx.lineTo(X(i / N), y + A * Math.sin(Math.PI * i / N));
      ctx.fill();
    }
    ctx.strokeStyle = viva ? col : hexA(col, .5); ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const yy = y - A * s * Math.sin(Math.PI * i / N); if (i) ctx.lineTo(X(i / N), yy); else ctx.moveTo(X(0), yy); }
    ctx.stroke();
  };
  ctx.setLineDash([]); ctx.lineCap = 'round';
  /* apoyos y la parte de la cuerda corta que no vibra */
  ctx.strokeStyle = 'rgba(238,240,255,.5)'; ctx.lineWidth = 2;
  for (const [x, y] of [[x0, yA], [x1, yA], [x0, yB], [x1, yB]]) linea(x, y - amp - 3, x, y + amp + 3);
  ctx.strokeStyle = 'rgba(153,162,204,.45)'; ctx.lineWidth = 1; linea(x0, yB, xb, yB);
  cuerda(yA, x0, '#eef0ff', S.voz !== 'b', 1.1); cuerda(yB, xb, tint, S.voz !== 'a', 1.1 / p);
  /* dónde caen los intervalos puros: los rótulos van debajo, en una fila o en dos, y el que no cabe se calla */
  fuente(12);
  const filas = yE - pua - 18 * K - (yB + amp) >= 34 * K ? 2 : 1, ult = [Infinity, Infinity];
  for (const o of INTERVALOS) {
    const x = x1 - w * o.d / o.n, cerca = Math.abs(x - xb) < 3, f = ult[0] - x >= 22 * K ? 0 : filas > 1 && ult[1] - x >= 22 * K ? 1 : -1;
    ctx.strokeStyle = cerca ? tint : 'rgba(153,162,204,.7)'; ctx.lineWidth = 1; linea(x + .5, yB - amp - 1, x + .5, yB + amp + 1);
    if (f >= 0) { ult[f] = x; rotulo(o.n + ':' + o.d, x, yB + amp + 2 + (12 + 13 * f) * K, cerca ? tint : TENUE, 'center'); }
  }
  /* el puente, con el tirador por encima de la cuerda */
  ctx.strokeStyle = '#eef0ff'; ctx.lineWidth = 2.5; linea(xb, yB - amp - 5, xb, yB + amp + 2);
  ctx.fillStyle = '#eef0ff'; ctx.beginPath(); ctx.moveTo(xb, yB - amp - 4); ctx.lineTo(xb - 6.5, yB - amp - 15); ctx.lineTo(xb + 6.5, yB - amp - 15); ctx.closePath(); ctx.fill();
  rotulo(T.f.cvLarga(hz(fa)), x0 + 4, yA - amp - 8, TENUE);
  rotulo(T.f.cvCorta(hz(fb)), x1 - 4, yB - amp - 8, hexA(tint, .95), 'right');

  /* el peine */
  const P = S.P, fmax = Math.max(P + .6, 2.15) * fa, X = f => x0 + w * f / fmax, vivo = S.voz === 'ab';
  ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; linea(x0, yE + .5, x1, yE + .5);
  ctx.lineCap = 'butt';
  const numA = w * fa / fmax >= 15 * K, numB = w * fb / fmax >= 15 * K;
  for (let k = 1; k <= P; k++) {
    const x = X(k * fa), a = Math.max(3, pua * D.amps[k - 1]);
    ctx.strokeStyle = 'rgba(238,240,255,.85)'; ctx.lineWidth = 2; linea(x, yE, x, yE - a);
    if (numA) rotulo(String(k), x, yE - a - 4, TENUE, 'center');
  }
  for (let m = 1; m <= P && m * fb <= fmax; m++) {
    const x = X(m * fb), a = Math.max(3, pua * D.amps[m - 1]);
    ctx.strokeStyle = tint; ctx.lineWidth = 2; linea(x, yE, x, yE + a);
    if (numB) rotulo(String(m), x, yE + a + 2 + 10 * K, hexA(tint, .85), 'center');
  }
  for (const pr of D.pares) {
    if (pr.f1 > fmax || pr.f2 > fmax) continue;
    const r = Math.abs(pr.df), xm = X((pr.f1 + pr.f2) / 2);
    if (r < BATIDO.quieto) punto(xm, yE, 4.5, tint, FONDO);
    else if (r < BATIDO.corte) { const lv = vivo ? MAT.nivel(pr, desfase(pr, rel)) : 1; punto(xm, yE, 3 + 3.5 * lv, hexA(MAL, .3 + .7 * lv), FONDO); }
    else { ctx.strokeStyle = hexA(MAL, .8); ctx.lineWidth = 1.5; circulo(xm, yE, 3.5); }
  }
}

/* Sala 2, quintas puras. El círculo es una octava. Cada quinta es un trazo; las doce primeras notas van en el anillo
   de fuera y cada doce más, en uno más pequeño. El arco naranja es lo que falta, o sobra, para volver al principio. */
function dibQuintas() {
  const tint = TINTE.quintas, { cx, cy, R, k: K } = L, n = S.n, g = D.g;
  const vuelta = k => k < 1 ? 0 : Math.floor((k - 1) / 12), rad = k => R * (1 - QUINTAS.anillo * vuelta(k));
  const P = k => polar(cx, cy, rad(k), MAT.punto(k));
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.18)'; circulo(cx, cy, R);
  ctx.strokeStyle = 'rgba(255,255,255,.07)'; for (let v = 1; v <= vuelta(n); v++) circulo(cx, cy, R * (1 - QUINTAS.anillo * v));
  ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(238,240,255,.4)'; linea(cx + .5, cy, cx + .5, cy - R - 5); ctx.setLineDash([]);
  for (let k = 0; k < n; k++) {                              /* los doce últimos trazos, nítidos; los anteriores, tenues */
    const viejo = n - 1 - k, [xa, ya] = P(k), [xz, yz] = P(k + 1);
    ctx.strokeStyle = hexA(tint, viejo < 12 ? .92 - .055 * viejo : .1); ctx.lineWidth = viejo < 12 ? 1.4 : .8; linea(xa, ya, xz, yz);
  }
  ctx.strokeStyle = MAL; ctx.lineWidth = 3.5; arco(cx, cy, rad(n), 0, g);
  for (let k = 1; k < n; k++) punto(...P(k), n > 24 ? 2.2 : 3, tint);
  punto(cx, cy - R, 4.5, '#eef0ff');
  punto(...P(n), 4.5, FONDO, MAL);
  marcaEscala(cx, cy, R);
  /* rótulos: el principio, las notas de la primera vuelta si caben y, en lugar del nombre de la última, lo que falta, que
     es la cifra de esta sala y va más grande */
  const junto = Math.abs(g) < 70, ini = nombre(CADENA[0]);
  fuente(12); rotulo(ini, junto ? cx - (g > 0 ? 9 : -9) : cx, cy - R - 12, TINTA, !junto ? 'center' : g > 0 ? 'right' : 'left');
  if (n <= 12 && R >= 48 * K) for (let k = 1; k < n; k++) rotuloPolar(nombre(CADENA[k]), cx, cy, R + 13 * K, MAT.punto(k), TENUE);
  fuente(14, 600);
  if (junto) rotulo(cts(g), cx + (g > 0 ? 9 : -9), cy - R - 12, MAL, g > 0 ? 'left' : 'right');
  else rotuloPolar(cts(g), cx, cy, R + 13 * K, MAT.punto(n), MAL);
}

/* Sala 2, partes iguales. Las marcas son las n partes; los triángulos, la quinta y la tercera mayor puras; el punto
   naranja, el paso que más se les acerca. La estrella es la cadena de quintas de n partes, que sí cierra. */
function dibPartes() {
  const tint = TINTE.partes, { cx, cy, R, k: K } = L, n = S.n, paso = 1200 / n, m = D.q.m, visita = n / mcd(m, n);
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.18)'; circulo(cx, cy, R);
  ctx.strokeStyle = hexA(tint, n > 24 ? .2 : .42); ctx.lineWidth = 1.1; ctx.beginPath();
  for (let i = 0; i <= visita; i++) { const [x, y] = polar(cx, cy, R, (i * m % n) * paso); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(238,240,255,.6)'; ctx.lineWidth = 1.2;
  for (let j = 0; j < n; j++) { const [xa, ya] = polar(cx, cy, R - (n > 31 ? 4 : 6), j * paso), [xz, yz] = polar(cx, cy, R + 1.5, j * paso); linea(xa, ya, xz, yz); }
  punto(cx, cy - R, 4.5, '#eef0ff');
  marcaEscala(cx, cy, R);
  fuente(12); rotulo(nombre(CADENA[0]), cx, cy - R - 10, TINTA, 'center');
  for (const [id, c, o, lab] of [['q', QUINTA, D.q, '3:2'], ['t', TERCERA, D.t, '5:4']]) {
    const sel = S.oye === id, a = c / 1200 * TAU, [xt, yt] = polar(cx, cy, R + 4, c), ux = Math.sin(a), uy = -Math.cos(a);
    ctx.strokeStyle = hexA(MAL, sel ? 1 : .55); ctx.lineWidth = 3.5; arco(cx, cy, R, c, o.c);
    punto(...polar(cx, cy, R, o.c), sel ? 4.5 : 3.5, FONDO, hexA(MAL, sel ? 1 : .6));
    ctx.fillStyle = sel ? '#eef0ff' : TENUE; ctx.beginPath(); ctx.moveTo(xt, yt);                     /* triángulo que señala el intervalo puro */
    ctx.lineTo(xt + ux * 9 - uy * 4.5, yt + uy * 9 + ux * 4.5); ctx.lineTo(xt + ux * 9 + uy * 4.5, yt + uy * 9 - ux * 4.5); ctx.closePath(); ctx.fill();
    fuente(sel ? 13 : 12, sel ? 600 : 500);
    rotuloPolar(lab + '  ' + cts(o.e), cx, cy, R + 15 + 4 * K, c, sel ? TINTA : TENUE);
  }
}
/* mientras se oye la escala, un aro marca la nota que suena */
function marcaEscala(cx, cy, R) {
  const e = S.esc; if (!e) return;
  const i = Math.floor((AU.ctx.currentTime - AU.lat - e.t0) / e.paso);
  if (i >= e.cs.length) { S.esc = null; return; }
  if (i >= 0) { ctx.strokeStyle = '#eef0ff'; ctx.lineWidth = 2; circulo(...polar(cx, cy, R, e.cs[i]), 8); }
}

/* Sala 3. Las doce notas por quintas, con el do arriba. Fuera, un arco por cada quinta; dentro, uno por la tercera
   mayor de cada nota: azul si es corta, naranja si es larga, más grueso cuanto más se desvía. El triángulo une las
   notas que suenan. */
function dibTeclado() {
  const tint = TINTE.teclado, { cx, cy, R, k: K } = L, af = D.af, r2 = R * .76, r3 = R * .52;
  const col = d => Math.abs(d) < .05 ? TINTA : d < 0 ? CORTA : MAL, gro = d => 2.2 + 7 * Math.min(1, Math.abs(d) / 42);
  const ir = ORDEN.indexOf(S.k), lobo = MAT.lobo(QUINTA + S.d) - QUINTA;
  ctx.setLineDash([]); ctx.lineJoin = 'round';
  for (let i = 0; i < 12; i++) {
    const k = ORDEN[i], d5 = MAT.intervalo(af, k, 7) - QUINTA, d3 = MAT.intervalo(af, k, 4) - TERCERA;
    ctx.lineCap = 'round';
    ctx.strokeStyle = col(d5); ctx.lineWidth = gro(d5); arco(cx, cy, R, i * 100 + 18, i * 100 + 82);
    ctx.strokeStyle = col(d3); ctx.lineWidth = gro(d3); arco(cx, cy, r2, i * 100 - 30, i * 100 + 30);
    punto(...polar(cx, cy, R, i * 100), i === ir ? 4.5 : 2.2, i === ir ? tint : TENUE);
    fuente(12, i === ir ? 700 : 500);
    rotuloPolar(nombre(TECLAS[k]), cx, cy, R + 15 * K, i * 100, i === ir ? '#eef0ff' : TENUE);
  }
  /* cuánto se desvía la quinta del lobo: junto a su arco, a media altura entre los nombres de sus notas; si taparía el
     arco, se calla, que ya lo dice la lectura */
  if (Math.abs(lobo - S.d) > .5 && R >= 40 * K) {
    fuente(12.5, 600); const s = cts(lobo), x = Math.max(cx - .966 * (R + 33 * K), 6 + ctx.measureText(s).width);
    if (x < cx - .966 * R - 12) rotulo(s, x, cy + (R + 15 * K) / 4, lobo > 0 ? MAL : CORTA, 'right', 'middle');
  }
  /* las notas que suenan */
  const V = i => polar(cx, cy, r3, ((ir + i) % 12) * 100), raiz = V(0), tercera = V(4), quinta = V(1);
  const lado = (a, b, d) => { ctx.strokeStyle = col(d); ctx.lineWidth = 2.2; linea(a[0], a[1], b[0], b[1]); };
  const d5 = D.i7 - QUINTA, d3 = D.i4 - TERCERA;
  if (S.modo === 'acorde') { lado(tercera, quinta, d5 - d3); lado(raiz, tercera, d3); lado(raiz, quinta, d5); }
  else if (S.modo === 'quinta') lado(raiz, quinta, d5);
  else if (S.modo === 'tercera') lado(raiz, tercera, d3);
  if (S.modo === 'acorde' || S.modo === 'tercera') punto(tercera[0], tercera[1], 3.5, '#eef0ff');
  if (S.modo === 'acorde' || S.modo === 'quinta') punto(quinta[0], quinta[1], 3.5, '#eef0ff');
  punto(raiz[0], raiz[1], 5, tint, FONDO);
  /* qué es cada anillo, si queda sitio debajo */
  const s = T.ui['cv.fuera'] + ' · ' + T.ui['cv.dentro'], y = cy + R + 42 * K, tope = L.tiras.length && L.tiras[0].x < cx + R ? L.tiras[0].y - 24 : G.bot + 4;
  fuente(12); const ancho = ctx.measureText(s).width;
  if (y < tope && ancho < 2 * R + 190 * K) rotulo(s, clamp(cx, G.xL + ancho / 2, G.xR - ancho / 2), y, TENUE, 'center');
}

/* La pareja de armónicos que dibuja cada tira: en la sala 3 con un acorde, la quinta en la primera y la tercera en
   la segunda; en lo demás, la pareja más fuerte de las que baten. Devuelve además si los armónicos coinciden, baten,
   van demasiado rápido para contarlos o no hay ninguno cerca. */
function parejaDe(i) {
  const tri = S.vista === 'teclado' && S.modo === 'acorde', sonando = S.vista !== 'cuerda' || S.voz === 'ab';
  if (!sonando || D.frecs.length < 2 || (i > 0 && !tri)) return i > 0 ? null : { p: null, e: 'nada' };
  const de = tri ? (p => p.i === 0 && p.j === (i ? 1 : 2)) : (() => true);
  const p = D.suenan.find(de);
  if (p) return { p, e: Math.abs(p.df) < BATIDO.quieto ? 'quieto' : 'bate' };
  return { p: null, e: D.pares.some(de) ? 'aspero' : 'nada' };
}
/* la tira del batido: la amplitud de la pareja durante los próximos segundos; lo que suena ahora está a la izquierda */
function dibTira(o, rel) {
  const q = parejaDe(o.i); if (!q) return;
  const { x, y, w, h } = o, p = q.p;
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 1; linea(x, y + h + .5, x + w, y + h + .5);
  fuente(12);
  if (q.e !== 'bate') {
    const col = q.e === 'aspero' ? MAL : TINTE[S.vista];
    if (q.e === 'aspero') { ctx.fillStyle = hexA(MAL, .2); ctx.fillRect(x, y + 2, w, h - 2); ctx.strokeStyle = hexA(MAL, .5); ctx.setLineDash([1, 3]); for (const f of [.25, .5, .75]) linea(x, y + h * f, x + w, y + h * f); ctx.setLineDash([]); }
    else { ctx.fillStyle = hexA(col, .1); ctx.fillRect(x, y + 2, w, h - 2); ctx.strokeStyle = hexA(col, .9); ctx.lineWidth = 1.8; linea(x, y + 2, x + w, y + 2); }
    rotulo(q.e === 'aspero' ? T.ui['cv.aspero'] : p ? hz(p.f1) + ' · ' + T.ui['cv.sinbatido'] : T.ui['cv.sinbatido'], x, y - 7, q.e === 'aspero' ? MAL : TENUE);
    return;
  }
  const r = Math.abs(p.df), Tw = clamp(TIRA.ciclos / r, TIRA.min, TIRA.max), d0 = desfase(p, rel), n = Math.round(clamp(w, 120, 900) / 2);
  const Y = u => y + h - (h - 2) * MAT.nivel(p, d0 + p.df * Tw * u);
  ctx.beginPath(); ctx.moveTo(x, y + h); for (let i = 0; i <= n; i++) ctx.lineTo(x + w * i / n, Y(i / n)); ctx.lineTo(x + w, y + h); ctx.closePath();
  ctx.fillStyle = hexA(MAL, .22); ctx.fill();
  ctx.strokeStyle = MAL; ctx.lineWidth = 1.8; ctx.beginPath(); for (let i = 0; i <= n; i++) { if (i) ctx.lineTo(x + w * i / n, Y(i / n)); else ctx.moveTo(x, Y(0)); } ctx.stroke();
  punto(x, Y(0), 4, '#eef0ff', FONDO);
  /* encima, qué dos frecuencias son, a qué ritmo suben y bajan juntas y, al otro lado, cuánto tiempo abarca la tira. Si
     no cabe todo, el ritmo se dice más corto y, si tampoco, solo las frecuencias */
  const seg = F.withUnit(dos(Tw), 's'), hueco = w - ctx.measureText(seg).width - 14, a = [hz(p.f1), hz(p.f2), r < 1, dos(r < 1 ? 1 / r : r)];
  rotulo([T.f.cvBate(...a), T.f.cvBateCorto(...a)].find(s => ctx.measureText(s).width <= hueco) || a[0] + ' + ' + a[1], x, y - 7, TENUE); rotulo(seg, x + w, y - 7, TENUE, 'right');
}
/* la lupa: unos pocos cents a cada lado de lo que importa. En «quintas», alrededor del principio, con el número de
   cada quinta que cae cerca; en «partes», alrededor del intervalo puro, con los pasos de la división */
function dibLupa(o) {
  const { x, y, w, h } = o, K = L.k, M = QUINTAS.lupa, X = c => x + w * (c + M) / (2 * M), yb = y + h - 14 * K, tint = TINTE[S.vista], q = S.vista === 'quintas';
  ctx.setLineDash([]); ctx.lineCap = 'butt';
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; linea(x, yb + .5, x + w, yb + .5);
  ctx.strokeStyle = 'rgba(153,162,204,.6)'; for (let c = -M; c <= M; c += 10) { const xx = Math.round(X(c)) + .5; linea(xx, yb, xx, yb + (c % 50 ? 3 : 6)); }
  fuente(12);
  for (const c of [-50, 0, 50]) rotulo(c ? F.fixed(c, 0) : '0', X(c), yb + 4 + 13 * K, TENUE, 'center');
  rotulo(T.ui[q ? 'cv.lupa' : S.oye === 'q' ? 'cv.lupa.q' : 'cv.lupa.t'], x, y - 7, TENUE);
  rotulo(F.fmtCents(2 * M, 0), x + w, y - 7, TENUE, 'right');
  const alto = h - 22 * K;
  ctx.strokeStyle = '#eef0ff'; ctx.lineWidth = 2; linea(X(0), yb, X(0), yb - alto);            /* el principio o el intervalo puro */
  if (q) {
    for (let k = 1; k <= S.n; k++) {
      const g = MAT.hueco(k); if (Math.abs(g) > M) continue;
      const ult = k === S.n, xx = X(g);
      ctx.strokeStyle = ult ? MAL : hexA(tint, .8); ctx.lineWidth = ult ? 2.5 : 1.5; linea(xx, yb, xx, yb - alto * .72);
      fuente(12, ult ? 700 : 500); rotulo(String(k), xx, yb - alto * .72 - 4, ult ? MAL : TENUE, 'center');
    }
  } else {
    const obj = S.oye === 'q' ? D.q : D.t, puro = obj.c - obj.e, paso = 1200 / S.n;
    for (let j = Math.ceil((puro - M) / paso); j * paso <= puro + M; j++) {
      const e = j * paso - puro, sel = j === obj.m, xx = X(e);
      ctx.strokeStyle = sel ? MAL : hexA(tint, .8); ctx.lineWidth = sel ? 2.5 : 1.5; linea(xx, yb, xx, yb - alto * .72);
      if (sel) { fuente(12, 700); rotulo(cts(e), xx + (e < 0 ? -6 : 6), yb - Math.max(alto * .5, 9 * K), MAL, e < 0 ? 'right' : 'left', 'middle'); }
    }
  }
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  const rel = reloj(), v = S.vista;
  if (v === 'cuerda') dibCuerda(rel); else if (v === 'quintas') dibQuintas(); else if (v === 'partes') dibPartes(); else dibTeclado();
  for (const o of L.tiras) { if (o.tipo === 'lupa') dibLupa(o); else dibTira(o, rel); }
}

/* ---------- barras (sala 2) y teclado (sala 3), en DOM ---------- */
let BAR = [], TEC = [];
function montarBarras() {
  for (let n = QUINTAS.min; n <= QUINTAS.max; n++) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'barra' + (QUINTAS.rotulos.includes(n) ? ' rot' : ''); b.dataset.k = n; b.innerHTML = '<u></u><i></i>';
    barras.appendChild(b); BAR.push(b);
  }
}
function pintarBarras() {
  const q = S.vista === 'quintas', tope = QUINTAS.tope[S.vista], rec = q ? REC_Q : REC_P;
  const alto = x => clamp(Math.abs(x) / tope * 100, 2.5, 100).toFixed(1) + '%';
  for (const b of BAR) {
    const n = +b.dataset.k;
    if (q) { const g = MAT.hueco(n); b.style.setProperty('--h', alto(g)); b.setAttribute('aria-label', T.f.barraQ(entero(n), ct(Math.abs(g)))); }
    else {
      const a = MAT.mejor(n, QUINTA), t = MAT.mejor(n, TERCERA);
      b.style.setProperty('--h', alto(a.e)); b.style.setProperty('--g', alto(t.e)); b.setAttribute('aria-label', T.f.barraP(entero(n), ct(Math.abs(a.e)), ct(Math.abs(t.e))));
    }
    b.classList.toggle('rec', rec.includes(n)); b.setAttribute('aria-pressed', n === S.n); b.tabIndex = n === S.n ? 0 : -1;
  }
}
function ponerN(n, foco) { S.n = clamp(Math.round(n), QUINTAS.min, QUINTAS.max); S.esc = null; sincronizar(); recalc(); if (foco) BAR[S.n - QUINTAS.min].focus(); }
let arr = null;                             /* arrastre sobre las barras, sobre el puente o sobre el círculo de la sala 3 */
const barraEn = e => { const r = barras.getBoundingClientRect(); return clamp(Math.floor((e.clientX - r.left) / r.width * BAR.length), 0, BAR.length - 1) + QUINTAS.min; };
barras.addEventListener('pointerdown', e => { if (e.button > 0 || !e.target.closest('.barra')) return; barras.setPointerCapture(e.pointerId); arr = { id: e.pointerId, que: 'barras' }; ponerN(barraEn(e)); });
barras.addEventListener('pointermove', e => { if (arr && arr.que === 'barras' && e.pointerId === arr.id && barraEn(e) !== S.n) ponerN(barraEn(e)); });
barras.addEventListener('keydown', e => {
  const b = e.target.closest('.barra'); if (!b) return; const n = +b.dataset.k, key = e.key;
  if (key === 'ArrowRight' || key === 'ArrowUp') ponerN(n + 1, true);
  else if (key === 'ArrowLeft' || key === 'ArrowDown') ponerN(n - 1, true);
  else if (key === 'Home') ponerN(QUINTAS.min, true);
  else if (key === 'End') ponerN(QUINTAS.max, true);
  else if (key === ' ' || key === 'Enter') ponerN(n, true);
  else return;
  e.preventDefault(); e.stopPropagation();
});

function montarTeclas() {
  let blancas = 0;
  TECLAS.forEach((id, k) => {
    const b = document.createElement('button'), negra = NEGRAS.includes(k);
    b.type = 'button'; b.className = 'tecla' + (negra ? ' negra' : ''); b.dataset.k = k; b.textContent = nombre(id); b.setAttribute('aria-label', T.f.tecla(nombre(id)));
    if (negra) b.style.setProperty('--b', blancas); else blancas++;
    teclas.appendChild(b); TEC.push(b);
  });
}
function pintarTeclas() {
  const m = S.modo, socias = [m === 'tercera' || m === 'acorde' ? (S.k + 4) % 12 : -1, m === 'quinta' || m === 'acorde' ? (S.k + 7) % 12 : -1];
  TEC.forEach((b, k) => { b.setAttribute('aria-pressed', k === S.k); b.classList.toggle('miembro', socias.includes(k)); b.tabIndex = k === S.k ? 0 : -1; });
}
function ponerTecla(k, foco) { S.k = ((k % 12) + 12) % 12; recalc(); if (foco) TEC[S.k].focus(); }
teclas.addEventListener('click', e => { const b = e.target.closest('.tecla'); if (b) ponerTecla(+b.dataset.k); });
teclas.addEventListener('keydown', e => {
  const b = e.target.closest('.tecla'); if (!b) return; const k = +b.dataset.k;
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') ponerTecla(k + 1, true);
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') ponerTecla(k - 1, true);
  else return;
  e.preventDefault(); e.stopPropagation();
});

/* ---------- interfaz: controles y lectura ---------- */
const rPuente = $('#r-puente'), rParciales = $('#r-parciales'), rN = $('#r-n'), rQ = $('#r-q'), bSon = $('#b-son'), bCero = $('#b-cero');
let CH_IV = [], CH_AF = [];
const seg = (sel, v) => { for (const b of $$(sel + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
function montarControles() {
  $('#intervalos').innerHTML = INTERVALOS.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.intervalos[o.id])}<small>${o.n}:${o.d}</small></button>`).join('');
  $('#afinaciones').innerHTML = AFINACIONES.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.afinaciones[o.id])}</button>`).join('');
  CH_IV = $$('#intervalos .chipb'); CH_AF = $$('#afinaciones .chipb');
  rPuente.min = CUERDA.min; rPuente.max = CUERDA.max; rPuente.step = CUERDA.paso;
  rParciales.min = PARCIALES.min; rParciales.max = PARCIALES.max;
  rN.min = QUINTAS.min; rN.max = QUINTAS.max;
  rQ.min = TECLADO.min; rQ.max = TECLADO.max; rQ.step = TECLADO.paso;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
  montarBarras(); montarTeclas();
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rPuente.value = S.c; rParciales.value = S.P; rN.value = S.n; rQ.value = S.d; }

/* lo que hace la pareja de armónicos más fuerte entre las notas i y j: [quieto, lento, bate o aspero, su cifra] */
function ritmoDe(i, j) {
  const p = D.pares.find(p => p.i === i && p.j === j && Math.abs(p.df) < BATIDO.corte);
  if (!p) return ['aspero'];
  const r = Math.abs(p.df);
  return r < BATIDO.quieto ? ['quieto'] : r < 1 ? ['lento', dos(1 / r)] : ['bate', dos(r)];
}
/* y con todas sus cifras: de las parejas cercanas, la más fuerte de las que se pueden contar; si no hay, la más fuerte */
function lecBatido() {
  const p = D.pares.find(p => Math.abs(p.df) < BATIDO.corte) || D.pares[0];
  if (!p) return T.ui[S.vista === 'cuerda' && S.P === 1 ? 'lec.seno' : 'lec.nada'];
  const r = Math.abs(p.df), una = p.k === 1 && p.m === 1;
  if (r < BATIDO.quieto) return T.f.coincide(p.k, p.m, hz(p.f1));
  if (r >= BATIDO.corte) return una ? T.f.notasAspero(hz(p.f1), hz(p.f2)) : T.f.aspero(p.k, p.m, F.fmtHz(r, 0));
  if (una) return r < 1 ? T.f.notasLento(hz(p.f1), hz(p.f2), dos(1 / r)) : T.f.notasBaten(hz(p.f1), hz(p.f2), dos(r));
  return r < 1 ? T.f.bateLento(p.k, p.m, hz(p.f1), hz(p.f2), dos(1 / r)) : T.f.bate(p.k, p.m, hz(p.f1), hz(p.f2), dos(r));
}
/* Lo mismo, dicho llano, para quien lo está oyendo: lo que hace la pareja más fuerte de las que suenan. Si es de las que
   van demasiado rápido y otra más débil se puede contar, se dice que es débil. De más largo a más corto. */
function seOye() {
  const di = (tipo, x) => [T.f.seOye(tipo, x), T.f.seOyeCorto(tipo, x)];
  if (D.frecs.length < 2) return di('una');
  if (S.vista === 'teclado' && S.modo === 'acorde') {
    const q = ritmoDe(0, 2), t = ritmoDe(0, 1);
    return [T.f.seOyeAcorde(T.f.late(...q), T.f.late(...t)), T.f.seOyeAcordeCorto(T.f.lateCorto(...q), T.f.lateCorto(...t)), T.f.seOyeAcordeCorto(T.f.lateMinimo(...q), T.f.lateMinimo(...t))];
  }
  const p = D.suenan[0]; if (!p) return di(D.pares.length ? 'aspero' : 'nada');
  const r = Math.abs(p.df), seg = r < 1, x = dos(seg ? 1 / r : r);
  if (r < BATIDO.quieto) return di('quieto');
  if (Math.abs(D.pares[0].df) >= BATIDO.corte) return [T.f.seOyeDebil(seg, x), T.f.seOyeCorto('aspero')];
  return di(seg ? 'muylento' : r < BATIDO.lento ? 'lento' : 'rapido', x);
}

/* La lectura tiene dos partes. t, el titular: lo principal de la escena en una frase y, detrás, las mismas más cortas si
   hacen falta. d, el detalle: frases sueltas en el orden en que se leen, cada una con un número; si no caben todas se
   quitan enteras, empezando por la del número más alto, y la del 1, la última, puede llevar detrás otra más corta. */
const cuentaDe = (k, n) => [F.fixed(k.h, k.dh), entero(n), F.fmtCents(k.q, k.dq), k.menos];      /* «23,46», «12», «1,96 cents» */
function lectura() {
  const v = S.vista, e = entero;
  if (v === 'cuerda') {
    const c = S.c; if (c < .005) return { t: [T.ui['lec.unisono']], d: [] };
    const nm = nombrado(c); let t;
    if (nm && nm.pura) { const a = [T.intervalos[nm.o.id], nm.o.n + ':' + nm.o.d, nm.o.d + '/' + nm.o.n]; t = [T.f.cuerdaPura(...a), T.f.cuerdaPuraCorta(...a)]; }
    else if (nm) { const n = T.intervalos[nm.o.id], a = [ct(Math.abs(c - PURO[nm.o.id])), c > PURO[nm.o.id]]; t = [T.f.cuerdaTemp(n, ct(c), ...a), T.f.cuerdaTempCorta(n, ...a)]; }
    else {
      let o = null; for (const x of INTERVALOS) if (Math.abs(c - PURO[x.id]) < CUERDA.cerca && (!o || Math.abs(c - PURO[x.id]) < Math.abs(c - PURO[o.id]))) o = x;
      const a = o && [ct(c), ct(Math.abs(c - PURO[o.id])), c > PURO[o.id], T.intervalos[o.id]];
      t = o ? [T.f.cuerdaCerca(...a), T.f.cuerdaCercaCorta(...a)] : [T.f.cuerdaLibre(ct(c))];
    }
    return { t, d: [[lecBatido(), 1]] };
  }
  if (v === 'quintas') {
    const n = S.n, k = MAT.cuenta(n), oct = MAT.octavas(n), ps = MAT.pasos(n), d = [];
    if (n > 1) { const a = cuentaDe(k, n); d.push([T.f.repartidos(...a), 1, T.f.repartoCorto(...a)]); }
    if (n > 2 && REC_Q.includes(n)) d.push([T.ui['lec.record'], 2]);
    if (ps.length === 2) d.push([T.f.pasos2(e(n), e(ps[0].veces), ct(ps[0].c), e(ps[1].veces), ct(ps[1].c)), 3]);
    else if (ps.length === 3) d.push([T.f.pasos3(e(n), e(ps[0].veces), ct(ps[0].c), e(ps[1].veces), ct(ps[1].c), e(ps[2].veces), ct(ps[2].c)), 3]);
    if (S.sonido) d.push([lecBatido(), 4]);
    return { t: [T.f.caben(e(n), e(oct), ct(k.h), k.menos, n === 1, oct === 1)], d };
  }
  if (v === 'partes') {
    const n = S.n, q = D.q, t = D.t, oct = MAT.octavas(n), [h, m, parte, menos] = cuentaDe(MAT.cuenta(n), n), d = [];
    if (n > 1) d.push([T.f.partes(m, ct(1200 / n)), 1]);
    d.push([T.f.parteQ(e(q.m), ct(Math.abs(q.e)), q.e > 0, q.m === 1), 3], [T.f.parteT(e(t.m), ct(Math.abs(t.e)), t.e > 0, t.m === 1), 2]);
    if (n > 3 && REC_P.includes(n)) d.push([T.ui['lec.recordp'], 4]);
    if (S.sonido) d.push([lecBatido(), 5]);
    return { t: n > 1 ? [T.f.iguales(m, e(oct), h, parte, menos, oct === 1), T.f.repartoCorto(h, m, parte, menos)] : [T.ui['lec.entera']], d };
  }
  const lobo = MAT.lobo(QUINTA + S.d) - QUINTA, a = nombre(TECLAS[8]), b = nombre(TECLAS[3]), k = S.k, d = [];
  const once = [ct(Math.abs(S.d)), S.d > 0], cierra = [ct(Math.abs(lobo)), lobo > 0];
  const t = Math.abs(S.d) < 2e-3 ? [T.f.afPura(a, b, cierra[0]), T.f.afPuraCorta(a, b, cierra[0]), T.f.afPuraMinima(cierra[0])]
    : Math.abs(lobo - S.d) < 2e-3 ? [T.f.afIgual(once[0]), T.f.afIgualCorta(once[0])]
    : [T.f.afGeneral(...once, a, b, ...cierra), T.f.afGeneralCorta(...once, a, b, ...cierra), T.f.afGeneralMinima(...once, ...cierra)];
  const d5 = D.i7 - QUINTA, d3 = D.i4 - TERCERA, des = d => Math.abs(d) < 5e-3 ? T.f.desv(null) : T.f.desv(ct(Math.abs(d)), d > 0);
  const nk = nombre(TECLAS[k]), n5 = nombre(TECLAS[(k + 7) % 12]), n3 = nombre(TECLAS[(k + 4) % 12]);
  if (S.modo === 'nota') return { t, d: [[T.f.selNota(nk, hz(D.frecs[0])), 1]] };
  if (S.modo === 'quinta') { d.push([T.f.selQuinta(nk, n5, des(d5)), 1]); if (k === 8 && Math.abs(lobo - S.d) > .5) d.push([T.ui['lec.lobo'], 2]); }
  else if (S.modo === 'tercera') d.push([T.f.selTercera(nk, n3, des(d3)), 1]);
  else d.push([T.f.selAcorde(nk, des(d5), des(d3)), 1]);
  if (S.sonido) d.push([S.modo === 'acorde' ? T.f.acordeBate(T.f.ritmo(...ritmoDe(0, 2)), T.f.ritmo(...ritmoDe(0, 1))) : lecBatido(), 3]);
  return { t, d };
}
/* De cada texto se pone la versión más larga que cabe entera en el sitio que le da doce-styles.css. Del titular y del
   renglón del sonido siempre queda uno, el más corto; el detalle, si no cabe ni una frase, se calla. A quien recorre la
   página sin verla no le falta nada: las frases que no caben siguen detrás de la lectura, en un párrafo que no se ve
   (#lec-mas), sin repetir ninguna. Lo que solo cabe abreviado se le calla y va ahí entero; y con el recorrido, donde la
   lectura puede no verse, va ahí todo. frases: las del detalle, enteras y con su número; tope: el más alto. */
let LEC = { t: [''], d: [''], s: [''], frases: [], tope: 0 };
const lecturaEl = $('#lectura'), lecT = $('#lec-t'), lecD = $('#lec-d'), sonTxt = $('#son-txt'), masEl = $('#lec-mas');
const cabe = el => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 2;
/* pone la más larga que cabe y dice cuál es */
function poner(el, vs) { let i = 0; txt(el, vs[0]); while (i < vs.length - 1 && !cabe(el)) txt(el, vs[++i]); return i; }
const ocultar = (el, si) => { if (si) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden'); };
function ajustar() {
  const { t, d, s, frases, tope } = LEC, i = poner(lecT, t), j = poner(lecD, d); poner(sonTxt, s);
  const titular = !i && lecturaEl.getClientRects().length > 0, detalle = titular && j < tope, faltan = frases.filter(x => !detalle || x[1] > tope - j).map(x => x[0]);
  ocultar(lecT, !titular); ocultar(lecD, !detalle);
  const mas = (titular ? faltan : [t[0], ...faltan]).join(' '); masEl.hidden = !mas; txt(masEl, mas);
}
/* lo que se anuncia a quien no mira la pantalla: todo, también lo que no ha cabido, cuando el cambio se asienta. Se
   borra a los cinco segundos, para que quien recorra la página no lo encuentre repetido. Al abrirla no se dice nada, que
   la lectura ya está ahí */
function decir(frase) {
  if (frase === S.dicho) return;
  const voz = $('#live'); S.dicho = frase; clearTimeout(S.anuncio); txt(voz, '');
  if (S.listo) S.anuncio = setTimeout(() => { txt(voz, frase); S.anuncio = setTimeout(() => txt(voz, ''), 5000); }, 700);
}

function pintar() {
  const v = S.vista;
  if (v === 'cuerda') {
    const nm = nombrado(S.c);
    txt($('#o-puente'), ct(S.c)); rPuente.setAttribute('aria-valuetext', ct(S.c)); txt($('#o-parciales'), entero(S.P));
    for (const c of CH_IV) c.setAttribute('aria-pressed', !!nm && nm.o.id === c.dataset.v);
    seg('#s-tipo', S.tipo); seg('#s-voz', S.voz);
  } else if (v === 'teclado') {
    const a = afNombre();
    txt($('#o-q'), cts(S.d)); rQ.setAttribute('aria-valuetext', cts(S.d));
    for (const c of CH_AF) c.setAttribute('aria-pressed', c.dataset.v === a);
    seg('#s-modo', S.modo); pintarTeclas();
  } else { txt($('#l-n'), T.ui[v === 'quintas' ? 'n.quintas' : 'n.partes']); txt($('#o-n'), entero(S.n)); seg('#s-oye', S.oye); pintarBarras(); }
  bSon.setAttribute('aria-pressed', S.sonido); bCero.setAttribute('aria-disabled', enCero());
  const { t, d } = lectura(), oye = S.sonido ? seOye() : [T.ui['son.apagado'], T.ui['son.apagado.corto']], tope = Math.max(0, ...d.map(x => x[1]));
  const ds = Array.from({ length: tope }, (_, i) => d.filter(x => x[1] <= tope - i).map(x => x[0]).join(' '));
  LEC = { t, d: [...ds, ...d.filter(x => x[2]).map(x => x[2]), ''], s: oye, frases: d, tope };
  ajustar();
  decir([t[0], ...d.map(x => x[0]), ...(S.sonido ? [oye[0]] : [])].join(' '));
}

function setVista(v) {
  if (v === 'quintas' || v === 'partes') S.ult2 = v;
  S.vista = v; S.esc = null; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  const sala = v === 'cuerda' ? 'cuerda' : v === 'teclado' ? 'teclado' : 'quintas';
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + sala; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + sala);
  $('#p-quintas').setAttribute('aria-pressed', v === 'quintas'); $('#p-partes').setAttribute('aria-pressed', v === 'partes');
  stage.className = v === 'cuerda' ? 'mano' : v === 'teclado' ? 'dedo' : '';
  if (v !== 'cuerda') quitarPista();
  derivar(); pintar(); measure(); recalc();
}
/* cambiar de sala o de paso a mano cierra el recorrido: su cartela contaría una escena que ya no se ve */
function irAVista(v) { if (v !== S.vista) cerrarRecorrido(true); setVista(v); }

/* ---------- sonido ---------- */
/* El grafo está en doce-son.js. Aquí solo se decide qué notas suenan (D.frecs) y cuándo. El contexto de audio se crea
   con el primer gesto que pide sonido; al encenderlo, los osciladores arrancan de cero para que el dibujo del batido
   vaya a la par. */
function motor() {
  try {
    if (!AU.ctx) { const AC = window.AudioContext || window.webkitAudioContext; AU.ctx = new AC(); AU.m = SON.motor(AU.ctx, SONIDO.volumen); }
    if (AU.ctx.state === 'suspended') AU.ctx.resume();
    AU.lat = (AU.ctx.outputLatency || 0) + (AU.ctx.baseLatency || 0);
    return AU.m;
  } catch (e) { return null; }
}
function afinar() {
  const t = performance.now() / 1000;
  D.frecs.forEach((f, i) => VIS.poner(i, Math.fround(f), t));
  if (S.sonido && AU.m) AU.m.sostener(D.frecs, D.amps);
}
function sonar(on) {
  if (on && !motor()) on = false;
  S.sonido = on;
  if (on) { AU.m.arrancar(); afinar(); } else if (AU.m) AU.m.callar();
  S.dirty = true; quitarPista(); pintar(); medirDeCero();
}
function oirEscala() {
  if (S.vista !== 'quintas' && S.vista !== 'partes') return;
  const m = motor(); if (!m) return;
  const cs = S.vista === 'quintas' ? MAT.escala(S.n).concat(1200) : Array.from({ length: S.n + 1 }, (_, i) => i * 1200 / S.n);
  const paso = clamp(SONIDO.escala / cs.length, SONIDO.pasoMin, SONIDO.pasoMax);
  S.esc = { t0: m.secuencia(cs.map(c => REF.quintas * MAT.razon(c)), paso, D.amps), paso, cs }; S.dirty = true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && S.sonido) sonar(false); });

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su escena. Lo que el visitante tenía en todas las salas se guarda aparte mientras dura (S.mio), y vuelve
   al cerrarlo, a mitad o al final. Al abrirse, el foco va a «Siguiente»; al cerrarse, vuelve al botón que lo abre */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, ult2: S.ult2, c: S.c, tipo: S.tipo, P: S.P, voz: S.voz, n: S.n, oye: S.oye, d: S.d, k: S.k, modo: S.modo }; }
  S.paso = i;
  if (p.tipo) S.tipo = p.tipo;
  if (p.iv) { const o = INTERVALOS.find(x => x.id === p.iv); S.c = S.tipo === 'pura' ? PURO[o.id] : 100 * o.s; }
  if (p.P != null) S.P = p.P;
  if (p.voz) S.voz = p.voz;
  if (p.n != null) S.n = p.n;
  if (p.oye) S.oye = p.oye;
  if (p.af) S.d = DELTA[p.af];
  if (p.k != null) S.k = p.k;
  if (p.modo) S.modo = p.modo;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); sincronizar(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 }); sincronizar();
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre (#teclado&d=-5.377&k=8). Un enlace puede
   llamar a una vista por otro nombre (ALIAS: #reparto es #teclado). c: cents del puente; tp: versión de los intervalos; p:
   armónicos; v: cuerdas que suenan; n: quintas o partes; o: intervalo que suena en «partes»; d: cents de cada quinta
   respecto a la pura; k: tecla; m: qué suena con ella; u: el paso de la sala 2 en que se dejó.
   En la dirección, que es lo que se copia, va solo lo de la vista abierta (PROPIO). Con todo (estado(true)) se guarda en
   localStorage y en la entrada del historial, que no se comparte: así, al volver o al recargar no se pierde nada. Un enlace
   con lo de todas, como los de antes, se lee entero; lo que le falta o no vale lo pone la escena de partida, y la dirección
   pasa a decir lo que se ve. */
const PROPIO = { cuerda: ['c', 'tp', 'p', 'v'], quintas: ['n'], partes: ['n', 'o'], teclado: ['d', 'k', 'm'] };
const mil = x => String(Math.round(x * 1000) / 1000);
function estado(todo) {
  const p = [S.vista], pon = (k, v) => { if (todo === true || PROPIO[S.vista].includes(k)) p.push(k + '=' + v); };
  if (Math.abs(S.c - PURO[CUERDA.inicial]) > 1e-9) pon('c', mil(S.c));
  if (S.tipo !== 'pura') pon('tp', 't');
  if (S.P !== PARCIALES.inicial) pon('p', S.P);
  if (S.voz !== 'ab') pon('v', S.voz);
  if (S.n !== QUINTAS.inicial) pon('n', S.n);
  if (S.oye !== 'q') pon('o', S.oye);
  if (Math.abs(S.d - DELTA[TECLADO.inicial]) > 1e-9) pon('d', mil(S.d));
  if (S.k !== TECLADO.tecla) pon('k', S.k);
  if (S.modo !== TECLADO.modo) pon('m', S.modo);
  if (todo === true && S.ult2 === 'partes' && S.vista !== 'partes') p.push('u=partes');
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'), vista = ALIAS[v] || v; if (!VISTAS.includes(vista)) return null;
  const o = Object.create(null); o.vista = vista;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* un valor que viene redondeado en el enlace vuelve a ser el exacto si era uno con nombre */
const exacto = (x, lista) => { for (const v of lista) if (Math.abs(x - v) < 1e-3) return v; return x; };
function aplicar(o) {
  const c = +o.c, P = +o.p, n = +o.n, d = +o.d, k = +o.k;
  S.c = o.c != null && c >= CUERDA.min && c <= CUERDA.max ? exacto(c, Object.values(PURO)) : PURO[CUERDA.inicial];
  S.tipo = o.tp === 't' ? 'temperada' : 'pura';
  S.P = Number.isInteger(P) && P >= PARCIALES.min && P <= PARCIALES.max ? P : PARCIALES.inicial;
  S.voz = VOCES.includes(o.v) ? o.v : 'ab';
  S.n = Number.isInteger(n) && n >= QUINTAS.min && n <= QUINTAS.max ? n : QUINTAS.inicial;
  S.oye = o.o === 't' ? 't' : 'q';
  S.d = o.d != null && d >= TECLADO.min && d <= TECLADO.max ? exacto(d, Object.values(DELTA)) : DELTA[TECLADO.inicial];
  S.k = Number.isInteger(k) && k >= 0 && k < 12 ? k : TECLADO.tecla;
  S.modo = TECLADO.modos.includes(o.m) ? o.m : TECLADO.modo;
  S.vista = o.vista; S.ult2 = o.vista === 'quintas' || o.vista === 'partes' ? o.vista : o.u === 'partes' ? 'partes' : 'quintas';
}
/* «Empezar de nuevo» deja la sala como la abre su enlace a secas: a lo que guarda el estado se le quita lo que es de esa
   vista (PROPIO), y lo que falta lo pone aplicar(). No toca las otras salas ni el sonido */
const enCero = () => estado() === S.vista;
function empezar() {
  if (enCero()) return;
  const o = leer(estado(true)); for (const k of PROPIO[S.vista]) delete o[k];
  S.esc = null; aplicar(o); sincronizar(); recalc();
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), todo = estado(true); if (s === S.hash && todo === S.todo) return; escribirHash(s, todo);
  try { if (!S.mio) localStorage.setItem(CLAVE, todo); } catch (e) {}      /* por donde pasa el recorrido no es donde se dejó */
}
function escribirHash(s, todo) { S.hash = s; S.todo = todo; try { history.replaceState(todo, '', '#' + s); } catch (e) {} }
/* la dirección pasa a decir lo que se ve: lo que pedía (pide) podía traer algo que no vale, o de otra sala */
function corregirHash(pide) { const s = estado(), todo = estado(true), h = history.state; S.hash = s; S.todo = todo; if (pide !== s || h && h !== todo) escribirHash(s, todo); }
const deLaDireccion = () => leer(typeof history.state === 'string' ? history.state : '') || leer(location.hash.slice(1));
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = deLaDireccion(); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); aplicar(o); sincronizar(); setVista(S.vista); }      /* un enlace que llega cierra lo que tape lo que trae */
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia y, si no hay movimiento reducido, mientras algo se mueve: las cuerdas de la sala 1,
   un batido o la escala que suena. */
function frame(t) {
  const vivo = !reduced && !document.hidden && (S.vista === 'cuerda' || S.esc || D.suenan.some(p => Math.abs(p.df) >= BATIDO.quieto));
  if (vivo || S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
function ponerC(c) { S.c = clamp(c, CUERDA.min, CUERDA.max); sincronizar(); recalc(); }
function puenteA(e) { const p = clamp((L.x1 - e.clientX) / (L.x1 - L.x0), .5, 1); ponerC(Math.round(-12000 * Math.log2(p)) / 10); }
function notaEn(e) {                        /* sala 3: la nota del círculo más cercana al puntero */
  const dx = e.clientX - L.cx, dy = e.clientY - L.cy, r = Math.hypot(dx, dy); if (r < L.R * .3 || r > L.R + 34) return -1;
  return ORDEN[Math.round((Math.atan2(dx, -dy) / TAU * 12 + 12)) % 12];
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  if (S.vista === 'cuerda') {
    if (e.clientY < L.yA - L.amp - 26 || e.clientY > L.yB + L.amp + 30) return;
    stage.setPointerCapture(e.pointerId); arr = { id: e.pointerId, que: 'puente' }; quitarPista(); puenteA(e);
  } else if (S.vista === 'teclado') { const k = notaEn(e); if (k >= 0) ponerTecla(k); }
});
stage.addEventListener('pointermove', e => { if (arr && arr.que === 'puente' && e.pointerId === arr.id) puenteA(e); });
function finArr(e) { if (arr && e.pointerId === arr.id) arr = null; }
for (const el of [stage, barras]) { el.addEventListener('pointerup', finArr); el.addEventListener('pointercancel', finArr); }

/* el control principal de cada vista (flechas arriba y abajo) y el secundario (izquierda y derecha) */
function principal(d, mucho) {
  if (S.vista === 'cuerda') ponerC(Math.round(S.c) + d * (mucho ? 10 : 1));
  else if (S.vista === 'teclado') { S.d = clamp(Math.round((S.d + d * TECLADO.paso) / TECLADO.paso) * TECLADO.paso, TECLADO.min, TECLADO.max); sincronizar(); recalc(); }
  else ponerN(S.n + d);
}
function secundario(d) {
  if (S.vista === 'cuerda') { S.P = clamp(S.P + d, PARCIALES.min, PARCIALES.max); sincronizar(); recalc(); }
  else if (S.vista === 'teclado') ponerTecla(S.k + d);
  else ponerN(S.n + d);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'cuerda', 2: 'quintas', 3: 'partes', 4: 'teclado' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irAVista(VISTA_TECLA[k]);
  else if (k === ' ' || k === 's') sonar(!S.sonido);
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') secundario(k === 'ArrowRight' ? 1 : -1);
  else if (k === 'e') oirEscala();
  else if (k === 'r') { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); }
  else if (k === 'i') abrir('#d-notas');
  else if (k === '?' || k === 'h') abrir('#d-help');
  else if (k === 'PageDown' && S.paso >= 0) siguiente();
  else if (k === 'PageUp' && S.paso > 0) irPaso(S.paso - 1);
  else return;
  e.preventDefault(); quitarPista();
});

/* la pestaña de la sala 2 la abre en el paso en que la dejó el visitante, no en el que haya puesto el recorrido */
const TABS = ['cuerda', 'quintas', 'teclado'], aVista = sala => sala !== 'quintas' ? sala : /quintas|partes/.test(S.vista) ? S.vista : (S.mio || S).ult2;
$('.salas').addEventListener('keydown', e => {              /* pestañas: las flechas cambian de sala */
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const i = TABS.indexOf(S.vista === 'partes' ? 'quintas' : S.vista), sala = TABS[(i + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
  irAVista(aVista(sala)); $('#t-' + sala).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const sala of TABS) $('#t-' + sala).addEventListener('click', () => irAVista(aVista(sala)));
$('#p-quintas').addEventListener('click', () => irAVista('quintas'));
$('#p-partes').addEventListener('click', () => irAVista('partes'));
bSon.addEventListener('click', () => sonar(!S.sonido));
rPuente.addEventListener('input', () => ponerC(+rPuente.value));
rParciales.addEventListener('input', () => { S.P = clamp(+rParciales.value, PARCIALES.min, PARCIALES.max); recalc(); });
rN.addEventListener('input', () => ponerN(+rN.value));
rQ.addEventListener('input', () => { S.d = clamp(+rQ.value, TECLADO.min, TECLADO.max); recalc(); });
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
/* un intervalo: el puente va a su versión pura o a la temperada, según el otro control */
const aIntervalo = id => { const o = INTERVALOS.find(x => x.id === id); ponerC(S.tipo === 'pura' ? PURO[o.id] : 100 * o.s); };
alPulsar('#intervalos', aIntervalo);
alPulsar('#s-tipo', v => { S.tipo = v; const nm = nombrado(S.c); if (nm) aIntervalo(nm.o.id); else recalc(); });
alPulsar('#s-voz', v => { S.voz = v; recalc(); });
alPulsar('#s-oye', v => { S.oye = v; recalc(); });
alPulsar('#afinaciones', v => { S.d = DELTA[v]; sincronizar(); recalc(); });
alPulsar('#s-modo', v => { S.modo = v; recalc(); });
$('#b-escala').addEventListener('click', oirEscala);
bCero.addEventListener('click', empezar);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', () => cerrarRecorrido());
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* sale solo en la escena de partida y se va con el primer cambio; ya: al momento, sin desvanecerse */
let hint = $('#hint');
function quitarPista(ya) { if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; } h.classList.add('off'); setTimeout(() => h.remove(), 800); }

/* ---------- arranque ---------- */
addEventListener('resize', () => { S.salas = null; measure(); });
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
/* cuando llegan las tipografías se vuelve a medir y a dibujar. fonts.ready se cumple con las que pide la página al
   abrirse; un peso que solo usa el canvas puede llegar después, y de eso avisa loadingdone */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles();
  const partida = estado(true), pide = location.hash.slice(1); let o = deLaDireccion();
  if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o); if (pide || estado(true) !== partida) quitarPista(true);
  sincronizar(); setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
