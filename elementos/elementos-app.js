(function () {
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Un tanto por
   ciento lleva las cifras que hacen falta para que no se quede en cero: sin decimales desde el 10 %, con uno hasta
   el 1 % y, por debajo, con una cifra significativa. Lo que no llega a una parte en cien mil se dice al revés:
   «1 de cada 4 millones», con una cifra. */
const F = BASEFMT(T.lang), prose = F.prose, mayus = T.f.mayus;
const pc = x => { const p = x * 100; return F.pct(x, p >= 9.95 ? 0 : p >= .995 ? 1 : Math.min(8, Math.ceil(-Math.log10(p) - 1e-9))); };
const unoDe = x => F.fmtCount(Number((1 / x).toPrecision(1)));
const pcR = p => F.pct(p, 0);                     /* las partes de un reparto son múltiplos de 5: sin decimales */
const POCO = 1e-5, NADA = 5e-4;                 /* desde dónde se dice «1 de cada»; lo que no entra en la lista de la cuenta */

/* ---------- datos ---------- */
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', OSCURO = '#071020', DEBATE = '#ff9a6a';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'elementos:estado';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const FR = Object.assign(Object.create(null), Object.fromEntries(FRAGUAS.map(f => [f.id, f])));
const D0 = { LIGEROS, SRP, REGLA, SOLAR, PESOS };
const aSegs = rep => FRAGUAS.filter(f => rep[f.id]).map(f => ({ f: f.id, p: rep[f.id] / 100 }));
/* cada elemento: s, su símbolo; Z; pos, su sitio en la tabla; rep, su reparto en % (null si no tiene); segs, el mismo
   reparto en el orden de las fraguas; niv, cuánto se sabe; sin, por qué no tiene reparto; r, el rectángulo que ocupa
   ahora en el dibujo y su opacidad; de, a: de dónde viene y adónde va mientras el dibujo se recompone; en: si entra en
   el mosaico de la sala 2 */
const EL = SIMBOLOS.map((s, i) => {
  const Z = i + 1, rep = MAT.reparto(s, Z, D0);
  return { s, Z, pos: MAT.posicion(Z), rep, segs: rep ? aSegs(rep) : [], sin: SIN.cadena.includes(Z) ? 'cadena' : SIN.lab.includes(Z) ? 'lab' : null,
    niv: !rep ? null : NIVEL.ref.includes(s) ? 'ref' : NIVEL.deb.includes(s) ? 'deb' : 'est', r: { x: 0, y: 0, w: 0, h: 0, a: 0 }, de: null, a: null, en: false };
});
const POR = Object.assign(Object.create(null), Object.fromEntries(EL.map(e => [e.s, e])));
const EN_TABLA = {}; for (const e of EL) EN_TABLA[e.pos.col + ',' + e.pos.fila] = e;
const CUANTOS = { total: EL.length, con: EL.filter(e => e.rep).length, sin: EL.filter(e => !e.rep).length };
for (const n of NIVELES) CUANTOS[n] = EL.filter(e => e.niv === n).length;
/* de cada fragua: en cuántos elementos pone algo y en cuántos más de la mitad */
const DE_FRAGUA = Object.fromEntries(FRAGUAS.map(f => { const algo = EL.filter(e => e.rep && e.rep[f.id]); return [f.id, { algo, mayor: algo.filter(e => e.rep[f.id] > 50) }]; }));
/* cada cosa, pesada y contada: p, la fracción de cada elemento; lista, de mayor a menor; cuenta, la parte de cada
   fragua. origen: los elementos que en esa cosa llevan un reparto propio */
const CO = Object.fromEntries(COSAS.map(c => {
  const m = MAT.masas(c, D0), n = MAT.atomos(m, PESOS), propio = c.origen || {}, repDe = s => propio[s] || POR[s].rep;
  const de = p => ({ p, lista: Object.keys(p).map(s => ({ id: s, v: p[s] })).sort((a, b) => b.v - a.v), cuenta: MAT.cuenta(p, repDe) });
  return [c.id, { masa: de(m), atomos: de(n), origen: Object.fromEntries(Object.keys(propio).map(s => [s, aSegs(propio[s])])) }];
}));
const COSA_IDS = COSAS.map(c => c.id);
const MODO_TXT = { masa: T.ui['modo.masa'], atomos: T.ui['modo.atomos'] };
const NIV = T.niveles;

/* ---------- estado ---------- */
/* e: el elemento elegido (su símbolo) o null; f: la fragua elegida o null. Sala 1: capa, lo que enseña la tabla.
   Sala 2: c, la cosa que se pesa; m, si se pesa o se cuenta. anim: el dibujo recomponiéndose. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  e: null, f: null, capa: INICIO.capa, c: INICIO.cosa, m: INICIO.modo,
  paso: -1, dirty: true, guardar: 0, listo: false, hash: null, voz2: 0, anim: null,
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
/* dónde va cada cosa del dibujo. t: la tabla (x, y, y el ancho y el alto de una casilla); p: el panel con la leyenda o
   el elemento elegido; m: el mosaico; b: la barra de la cuenta; cap: el rótulo de lo que se pesa */
const L = { t: null, p: null, m: null, b: null, cap: null };
let VIS = [];                                          /* los elementos del mosaico que se pueden elegir con las flechas */
const segsDe = e => (S.vista === 'balanza' && CO[S.c].origen[e.s]) || e.segs;
const porParte = segs => segs.slice().sort((a, b) => b.p - a.p);        /* de la fragua que más puso a la que menos */

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en elementos-styles.css: baja (apaisada y con poco alto), en columna (estrecha)
   y en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (elementos-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la
   acompañan. Al cambiar de tamaño, de vista o de parada se empieza de cero; si solo ha cambiado el alto del pie, que
   es la lectura (apretar === true), no se afloja, para que la interfaz no baile mientras se elige.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una columna que llega
   hasta el pie (--pie), y el dibujo acaba donde ella empieza. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = [['ap1', 250], ['ap2', 220], ['ap3', 190], ['ap4', 170]];
const SEP = .35, FILAS = 9 + SEP;                      /* el hueco sobre las dos filas de abajo, en casillas, y el alto de la tabla */
let dpr = 1;
function measure(apretar, animar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO.map(a => a[0])); escribir(frases); }
  for (const [c, min] of APRIETO) { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= min) break; root.classList.add(c); }
  ajustarLectura();      /* siempre: el paso que se acaba de añadir puede dejarle menos renglones */
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), mas = S.mob ? 0 : 6, lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)];
  root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  G.top = top + 10; G.bot = Math.max(G.top + 60, bot - 10); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0) - mas;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  disponer(); colocar(animar === true);
  if (hint) hint.style.top = (S.vista === 'tabla' ? L.t.y + L.t.ch / 2 - 19 : Math.max(G.top + 4, (G.top + G.bot) / 2 - 18)) + 'px';
  S.dirty = true;
}
/* Reparte el hueco. Sala 1: la tabla, centrada, con casillas tan grandes como quepan sin deformarse demasiado; el
   panel va encima de ella si sobra alto y, si no, en el hueco que la propia tabla deja sobre los metales de transición.
   Sala 2: el rótulo, el mosaico y, debajo, la barra de la cuenta. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top;
  let cw = Math.min(w / 18, 84), ch = Math.min(h / FILAS, 72);
  cw = Math.min(cw, ch * 1.3); ch = Math.min(ch, cw * 1.55);
  cw = Math.max(4, Math.floor(cw * 2) / 2); ch = Math.max(4, Math.floor(ch * 2) / 2);
  const tw = cw * 18, th = ch * FILAS, sobra = h - th, encima = sobra >= 84, ph = encima ? Math.min(sobra - 12, 132) : 0;
  const x = Math.round(G.xL + (w - tw) / 2), y = Math.round(G.top + (encima ? ph + 12 + (sobra - ph - 12) / 2 : sobra / 2));
  L.t = { x, y, cw, ch };
  L.p = encima ? { x, y: y - ph - 12, w: tw, h: ph } : { x: x + cw * 2 + 8, y: y + 4, w: cw * 10 - 16, h: ch * 3 - 10 };
  const cap = h >= 230 ? 20 : 0, bh = clamp(h * .09, 22, 34), mw = Math.min(w, 1180), mx = G.xL + (w - mw) / 2;
  L.cap = cap ? { x: mx, y: G.top + 12 } : null;
  L.m = { x: mx, y: G.top + cap, w: mw, h: Math.max(20, h - cap - bh - 10) };
  L.b = { x: mx, y: G.bot - bh, w: mw, h: bh };
}
const casillaDe = e => { const t = L.t, g = t.cw >= 30 ? 1.5 : t.cw >= 18 ? 1 : .5; return { x: t.x + e.pos.col * t.cw + g, y: t.y + (e.pos.fila + (e.pos.fila > 6 ? SEP : 0)) * t.ch + g, w: t.cw - 2 * g, h: t.ch - 2 * g, a: 1 }; };
/* Dice a cada elemento dónde le toca estar. En la sala 1, en su casilla; en la sala 2, en su tesela del mosaico, y el
   que no entra se queda donde esté y se apaga. Con `animar`, van hasta allí; si no, aparecen allí (y si ya iban de
   camino, cambian de destino sin volver a empezar). */
function colocar(animar) {
  let destino;
  if (S.vista === 'tabla') { destino = e => casillaDe(e); VIS = []; for (const e of EL) e.en = false; }
  else {
    const m = L.m, q = CO[S.c][S.m], area = m.w * m.h, rects = MAT.mosaico(q.lista.filter(o => o.v * area >= .6), m.x, m.y, m.w, m.h);
    VIS = q.lista.filter(o => rects[o.id] && Math.min(rects[o.id].w, rects[o.id].h) >= MOSAICO.min).map(o => o.id);
    destino = e => {
      const r = rects[e.s]; e.en = !!r;
      if (!r) { const c = e.r.w > 0 ? e.r : casillaDe(e); return { x: c.x, y: c.y, w: c.w, h: c.h, a: 0 }; }
      const g = Math.min(.75, r.w * .2, r.h * .2);
      return { x: r.x + g, y: r.y + g, w: r.w - 2 * g, h: r.h - 2 * g, a: 1 };
    };
  }
  const mover = animar && !reduced && S.listo;
  for (const e of EL) {
    const d = destino(e);
    if (mover) { e.de = e.r.w > 0 ? Object.assign({}, e.r) : Object.assign(casillaDe(e), { a: 0 }); e.a = d; }
    else if (S.anim) e.a = d;
    else { e.r = d; e.de = e.a = null; }
  }
  if (mover) S.anim = { t0: performance.now(), ms: MOSAICO.ms };
  S.dirty = true;
}

/* ---------- dibujo ---------- */
const fuente = (px, peso, titulo) => { ctx.font = `${peso || 500} ${px}px ${titulo ? FD : FT}`; };
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
function caja(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else ctx.rect(x, y, w, h); }
/* un texto que no pasa de un ancho: si no cabe, se corta con puntos suspensivos */
function recorta(s, w) {
  if (ctx.measureText(s).width <= w) return s;
  let n = s.length; while (n > 1 && ctx.measureText(s.slice(0, n).trimEnd() + '…').width > w) n--;
  return s.slice(0, n).trimEnd() + '…';
}
/* un párrafo en líneas de un ancho: devuelve las que salen, como mucho `max` (la última, cortada si hacía falta) */
function lineas(s, w, max) {
  const out = []; let l = '';
  for (const p of s.split(' ')) {
    const t = l ? l + ' ' + p : p;
    if (l && ctx.measureText(t).width > w) { out.push(l); l = p; if (out.length === max) break; } else l = t;
  }
  if (out.length < max && l) out.push(l); else if (l && out.length === max) out[max - 1] = recorta(out[max - 1] + ' ' + l, w);
  return out;
}

/* Las franjas de un elemento, de izquierda a derecha: [{ x0, x1, col, claro, raya }], en fracciones de su ancho.
   claro: si el texto de encima va en oscuro. Con la capa de certeza hay una sola: en claro lo establecido, en gris
   las estimaciones y rayado lo que está en debate. Con la de origen, una por fragua, y las que no son de la fragua
   elegida, apagadas. Sin reparto no hay ninguna: la casilla es solo su borde. */
function franjas(e, cert, segs) {
  if (!e.rep) return [];
  if (cert) return [e.niv === 'ref' ? { x0: 0, x1: 1, col: '#eef0ff', claro: true } : e.niv === 'est' ? { x0: 0, x1: 1, col: 'rgba(238,240,255,.25)' } : { x0: 0, x1: 1, col: hexA(DEBATE, .16), raya: true }];
  let x = 0;
  return segs.map(s => { const on = !S.f || s.f === S.f, o = { x0: x, x1: x + s.p, col: on ? FR[s.f].color : hexA(FR[s.f].color, .14), claro: on }; x += s.p; return o; });
}
/* Pinta un elemento en un rectángulo: sus franjas, su símbolo y, si se pide y cabe, su número atómico (z) o una
   segunda línea (bajo). El texto va en oscuro sobre las franjas vivas y en claro sobre las apagadas: se escribe una
   vez por franja, recortado a ella. */
function casilla(e, x, y, w, h, o) {
  if (w < .6 || h < .6 || o.a <= .01) return;
  const fr = franjas(e, o.cert, o.segs || e.segs), apagado = !o.leyenda && S.f && !(e.rep && (o.segs || e.segs).some(s => s.f === S.f));
  const rad = Math.min(o.grande ? 10 : 5, w * .16, h * .16), sep = w >= 22 && fr.length > 1 ? 1 : 0;
  ctx.save(); ctx.globalAlpha = o.a * (apagado && o.cert ? .28 : 1);
  if (fr.length) {
    ctx.save(); caja(x, y, w, h, rad); ctx.clip();
    fr.forEach((f, i) => {
      const a = x + f.x0 * w, b = x + f.x1 * w - (i < fr.length - 1 ? sep : 0);
      ctx.fillStyle = f.col; ctx.fillRect(a, y, Math.max(0, b - a), h);
      if (f.raya) { ctx.strokeStyle = hexA(DEBATE, .85); ctx.lineWidth = 1; ctx.beginPath(); const paso = w >= 60 ? 7 : 5; for (let d = -h; d < w; d += paso) { ctx.moveTo(x + d, y + h); ctx.lineTo(x + d + h, y); } ctx.stroke(); }
    });
    ctx.restore();
  } else { ctx.strokeStyle = `rgba(255,255,255,${apagado ? .09 : .17})`; ctx.lineWidth = 1; caja(x + .5, y + .5, w - 1, h - 1, rad); ctx.stroke(); }
  /* el texto */
  const fs = o.fs || clamp(Math.min(w * .44, h * .4), 0, o.grande ? 46 : 26);
  if (fs >= 6.5 && ctx.measureText) {
    const conZ = o.z && w >= 40 && h >= 38, fb = o.bajo ? Math.max(9, fs * .46) : 0, cx = x + w / 2;
    let conBajo = false;
    if (o.bajo) { fuente(fb, 600); conBajo = ctx.measureText(o.bajo).width <= w - 6 && h >= fs + fb + 8; }
    fuente(fs, 700, o.grande);
    if (ctx.measureText(e.s).width <= w - 2) {
      const cy = y + h / 2 + (conZ ? fs * .12 : 0) - (conBajo ? fb * .55 : 0);
      const escribe = col => {
        fuente(fs, 700, o.grande); rotulo(e.s, cx, cy, col, 'center', 'middle');
        if (conZ) { fuente(Math.min(10.5, fs * .5), 500); rotulo(String(e.Z), x + 5, y + 4, col, 'left', 'top'); }
        if (conBajo) { fuente(fb, 600); rotulo(o.bajo, cx, cy + fs * .5 + fb * .7, col, 'center', 'middle'); }
      };
      const tenue = e.rep ? TINTA : `rgba(153,162,204,${apagado ? .4 : .9})`;
      if (fr.length < 2) escribe(fr.length && fr[0].claro ? OSCURO : tenue);
      else fr.forEach(f => { ctx.save(); ctx.beginPath(); ctx.rect(x + f.x0 * w, y, (f.x1 - f.x0) * w, h); ctx.clip(); escribe(f.claro ? OSCURO : TINTA); ctx.restore(); });
    }
  }
  ctx.restore();
}
/* el borde del elemento elegido */
function marco(r) {
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,8,26,.9)'; caja(r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3, 6); ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = '#eef0ff'; caja(r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3, 6); ctx.stroke();
}

/* Los elementos, cada uno donde esté ahora: en su casilla, en su tesela o de camino. En el mosaico, bajo el símbolo
   va la parte que le toca. */
function dibElementos() {
  const tabla = S.vista === 'tabla', cert = tabla && S.capa === 'certeza', q = tabla ? null : CO[S.c][S.m];
  for (const e of EL) {
    const r = e.r; if (r.a <= .01) continue;
    casilla(e, r.x, r.y, r.w, r.h, { a: r.a, cert, z: tabla && !S.anim, segs: tabla ? null : segsDe(e), bajo: !tabla && e.en && !S.anim ? pc(q.p[e.s]) : '' });
  }
  const e = S.e && POR[S.e];
  if (e && e.r.a > .5 && (tabla || e.en)) marco(e.r);
}

/* Sala 1, el panel. Con un elemento elegido: su casilla en grande, su nombre y su reparto. Con una fragua: su nombre
   y, si cabe, qué es. Sin nada: la leyenda de las fraguas o, con la capa de certeza, la de los niveles. */
function dibPanel() {
  const P = L.p; if (!P || P.w < 130 || P.h < 40) return;
  const e = S.e && POR[S.e], cert = S.capa === 'certeza';
  if (e) {
    const lado = Math.round(Math.min(P.h, P.w * .3, 112)), y0 = P.y + (P.h - lado) / 2;
    casilla(e, P.x, y0, lado, lado, { a: 1, cert, grande: true, z: lado >= 56 });
    const tx = P.x + lado + clamp(lado * .2, 9, 20), tw = P.x + P.w - tx, fs = clamp(lado * .25, 13, 25), fl = clamp(lado * .15, 10.5, 13.5);
    const filas = [];                                       /* [texto, color de su muestra o null] */
    if (!e.rep) filas.push([T.ui['cv.sin'], null], [T.sin[e.sin].n, null]);
    else if (cert) filas.push([NIV[e.niv][0], null]);
    else for (const s of porParte(e.segs)) filas.push([T.f.cvParte(pcR(s.p), T.fraguas[s.f].corto), FR[s.f].color]);
    const caben = Math.max(0, Math.min(filas.length, Math.floor((lado - fs - 4) / (fl * 1.42))));
    let y = y0 + (lado - fs - 4 - caben * fl * 1.42) / 2 + fs * .82;
    fuente(fs, 700, true); rotulo(recorta(mayus(T.elementos[e.s]), tw), tx, y, TINTA);
    y += 4;
    for (const [s, col] of filas.slice(0, caben)) {
      y += fl * 1.42;
      if (col) { ctx.fillStyle = col; caja(tx, y - fl * .78, fl * .8, fl * .8, 2.5); ctx.fill(); }
      fuente(fl, 500); rotulo(recorta(s, tw - (col ? fl * 1.25 : 0)), tx + (col ? fl * 1.25 : 0), y, col ? TINTA : TENUE);
    }
    return;
  }
  if (S.f && !cert) {
    const f = T.fraguas[S.f], q = DE_FRAGUA[S.f], fs = clamp(P.h * .2, 13, 22), fl = clamp(P.h * .105, 11, 13.5);
    fuente(fl, 500);
    const ls = lineas(prose(f.d), P.w - 4, Math.max(0, Math.floor((P.h - fs - 10) / (fl * 1.45))));
    let y = P.y + Math.max(0, (P.h - fs - 8 - ls.length * fl * 1.45) / 2) + fs * .8;
    ctx.fillStyle = FR[S.f].color; caja(P.x, y - fs * .72, fs * .72, fs * .72, 3); ctx.fill();
    fuente(fs, 700, true); rotulo(recorta(ctx.measureText(f.n).width <= P.w - fs ? f.n : mayus(f.corto), P.w - fs), P.x + fs, y, TINTA);   /* si el nombre entero no cabe, el corto */
    y += 6; fuente(fl, 500);
    for (const l of ls) { y += fl * 1.45; rotulo(l, P.x, y, TENUE); }
    if (!ls.length && P.h >= fs + fl + 12) { fuente(fl, 500); rotulo(recorta(T.f.fichaFragua(String(q.algo.length), String(q.mayor.length)), P.w), P.x, y + fl * 1.45, TENUE); }
    return;
  }
  /* Leyendas. Se prueban varias disposiciones, de la más cómoda a la más apretada, y se dibuja la primera en la que el
     rótulo más largo cabe sin bajar de 9,5 px: en dos o tres columnas, con el recuento o sin él, con cada rótulo en
     una línea o partido en dos, y al final en una sola columna. Si no cabe ninguna, no se dibuja: en una pantalla
     tan estrecha los botones de abajo ya nombran las fraguas. */
  const items = cert ? NIVELES.map(n => ({ s: T.f.cvCuantos(NIV[n][0], String(CUANTOS[n])), c: NIV[n][0], niv: n })).concat([{ s: T.f.cvCuantos(mayus(T.ui['cv.sin']), String(CUANTOS.sin)), c: mayus(T.ui['cv.sin']), niv: null }])
    : FRAGUAS.map(f => ({ s: T.fraguas[f.id].corto, c: T.fraguas[f.id].corto, col: f.color, on: !S.f || f.id === S.f }));
  const kM = cert ? 1.42 : 1.05;                           /* ancho de la muestra, en tamaños de letra */
  const partir = s => { let k = -1; for (let i = s.indexOf(' '); i >= 0; i = s.indexOf(' ', i + 1)) if (k < 0 || Math.abs(i - s.length / 2) < Math.abs(k - s.length / 2)) k = i; return k < 0 ? [s] : [s.slice(0, k), s.slice(k + 1)]; };
  const c0 = P.w >= 520 ? 3 : 2;
  let D = null;
  for (const [cols, corto, dos] of [[c0, false, false], [c0, true, false], [c0, true, true], [3, true, true], [1, true, false]]) {
    const n = Math.ceil(items.length / cols), alto = Math.min(P.h / n, dos ? 40 : 30), cwi = P.w / cols;
    if (alto < (dos ? 22 : 12.5)) continue;
    let fl = clamp(alto * (dos ? .36 : .5), 10, 14);
    fuente(fl, 500);
    const cabe = cwi - fl * kM - 7 - 8, mide = t => ctx.measureText(t).width;
    const ls = items.map(it => dos && mide(it.c) > cabe ? partir(it.c) : [corto ? it.c : it.s]);   /* solo se parte el que no cabe entero */
    const ancho = Math.max(...ls.map(l => Math.max(...l.map(mide))));
    if (ancho > cabe) fl *= cabe / ancho;
    if (fl < 9.5) continue;
    D = { n, alto, cwi, fl, ls }; break;
  }
  if (!D) return;
  const y0 = P.y + (P.h - D.alto * D.n) / 2, m = D.fl * 1.05;
  items.forEach((it, i) => {
    const x = P.x + Math.floor(i / D.n) * D.cwi, y = y0 + (i % D.n) * D.alto + D.alto / 2, l = D.ls[i];
    if (cert) casilla(it.niv ? { rep: {}, niv: it.niv, s: '', segs: [] } : { rep: null, s: '', segs: [] }, x, y - m / 2, m * 1.35, m, { a: 1, cert: true, fs: 1, leyenda: true });
    else { ctx.fillStyle = it.on ? it.col : hexA(it.col, .2); caja(x, y - m / 2, m, m, 3); ctx.fill(); }
    fuente(D.fl, 500);
    l.forEach((t, k) => rotulo(t, x + D.fl * kM + 7, y + .5 + (k - (l.length - 1) / 2) * D.fl * 1.16, cert || it.on ? TINTA : TENUE, 'left', 'middle'));
  });
}

/* Sala 2, el rótulo de lo que se pesa y la barra de la cuenta: la parte de cada fragua, con su cifra y su nombre
   donde quepan. */
function dibCuenta() {
  const b = L.b, q = CO[S.c][S.m];
  if (L.cap) { fuente(12.5, 500); rotulo(T.f.cvCosa(mayus(T.cosas[S.c].n), MODO_TXT[S.m]), L.cap.x, L.cap.y, TENUE); }
  ctx.save(); caja(b.x, b.y, b.w, b.h, 7); ctx.clip();
  let x = b.x; b.partes = [];
  for (const f of FRAGUAS) {
    const v = q.cuenta[f.id] || 0; if (!(v > 0)) continue;
    const w = v * b.w, on = !S.f || f.id === S.f;
    ctx.fillStyle = on ? f.color : hexA(f.color, .14); ctx.fillRect(x, b.y, Math.max(0, w - (w > 3 ? 1 : 0)), b.h);
    b.partes.push({ f: f.id, x0: x, x1: x + w });
    const fs = clamp(b.h * .42, 10.5, 13.5), largo = T.f.cvParte(pc(v), T.fraguas[f.id].corto), corto = pc(v);
    fuente(fs, 600);
    const s = ctx.measureText(largo).width <= w - 14 ? largo : ctx.measureText(corto).width <= w - 8 ? corto : '';
    if (s) rotulo(s, x + w / 2, b.y + b.h / 2 + .5, on ? OSCURO : TINTA, 'center', 'middle');
    x += w;
  }
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  dibElementos();
  if (S.anim) return;                                   /* mientras se recompone, solo los elementos */
  if (S.vista === 'tabla') dibPanel(); else dibCuenta();
}

/* ---------- interfaz: controles, lectura y ficha ---------- */
const lecturaEl = $('#lectura'), bFicha = $('#b-ficha');
let CH_F = [], CH_C = [];
const seg = (sel, v) => { for (const b of $$(sel + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
function montarControles() {
  $('#fraguas').innerHTML = FRAGUAS.map(f => `<button type="button" class="chipb" data-v="${f.id}" aria-pressed="false" style="--c:${f.color}"><i></i>${esc(T.fraguas[f.id].corto)}</button>`).join('');
  $('#cosas').innerHTML = COSAS.map(c => `<button type="button" class="chipb" data-v="${c.id}" aria-pressed="false">${esc(T.cosas[c.id].n)}</button>`).join('');
  CH_F = $$('#fraguas .chipb'); CH_C = $$('#cosas .chipb');
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* esos dos párrafos llevan un enlace, que se perdería */
}
/* en las filas de fichas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}

const quienEs = e => T.f.quien(mayus(T.elementos[e.s]), e.s, String(e.Z));
const partesDe = segs => porParte(segs).map(s => T.f.parteDe(pcR(s.p), T.fraguas[s.f].de));
/* de una lista de partes, de la que más puso a la que menos: la primera va en el titular y las demás, en el detalle */
const resto = partes => partes.length > 1 ? [T.f.lecResto(T.f.lista(partes.slice(1)))] : [];
/* la parte de algo en la cosa que se pesa, dicha como tanto por ciento o, si es muy poco, como «1 de cada» */
function parteEn(quien, x) {
  const cosa = T.cosas[S.c], masa = S.m === 'masa';
  if (x >= POCO) return T.f.lecParte(quien, pc(x), (masa ? T.f.deMasa : T.f.deAtomos)(cosa.de));
  return (masa ? T.f.lecRazonMasa : T.f.lecRazonAtomos)(quien, unoDe(x), cosa.de);
}
function lectura() {
  const e = S.e && POR[S.e]; breve = '';
  if (S.vista === 'tabla') {
    if (e) {
      if (!e.rep) return [T.f.lecSin(quienEs(e)), T.sin[e.sin].d];
      if (S.capa === 'certeza') return [T.f.lecNivel(quienEs(e), NIV[e.niv][0]), NIV[e.niv][1]];
      const ps = partesDe(e.segs); return [T.f.lecElemento(quienEs(e), ps[0]), ...resto(ps), NIV[e.niv][0] + '.'];
    }
    if (S.capa === 'certeza') { const n = [CUANTOS.ref, CUANTOS.est, CUANTOS.deb].map(String); breve = T.f.lecCertezaBreve(...n); return [T.f.lecCerteza(...n), T.f.lecOtros(String(CUANTOS.sin))]; }
    if (S.f) return [T.f.lecFragua(T.fraguas[S.f].n, String(DE_FRAGUA[S.f].algo.length), String(DE_FRAGUA[S.f].mayor.length))];
    return [T.f.lecTabla(String(CUANTOS.total), String(CUANTOS.con)), T.f.lecDuran(String(CUANTOS.sin)), T.ui['lec.casilla']];
  }
  const q = CO[S.c][S.m], cosa = T.cosas[S.c];
  if (e) {
    const x = q.p[e.s];
    return x > 0 ? [parteEn(quienEs(e), x), T.f.lecOrigen(T.f.lista(partesDe(segsDe(e))))] : [T.f.lecAusente(quienEs(e), cosa.de)];
  }
  if (S.f) { const x = q.cuenta[S.f] || 0; return [x > 0 ? parteEn(T.fraguas[S.f].n, x) : T.f.lecNada(T.fraguas[S.f].n, (S.m === 'masa' ? T.f.deMasa : T.f.deAtomos)(cosa.de))]; }
  const ps = FRAGUAS.map(f => ({ f: f.id, v: q.cuenta[f.id] || 0 })).filter(o => o.v >= NADA).sort((a, b) => b.v - a.v).map(o => T.f.parteDe(pc(o.v), T.fraguas[o.f].de));
  return [T.f.lecCuenta(mayus(cosa.n), MODO_TXT[S.m], ps[0]), ...resto(ps), cosa.d];
}
/* La primera frase es el titular: lo principal de la escena, con su cifra. Donde la lectura tiene tope de alto (las
   pantallas bajas y los pasos de aprieto), no se corta a media frase: con el titular van las que caben enteras, y antes
   que ninguna la que dice cuánto se sabe de ese reparto. Donde no cabe ni el titular, se pone su versión breve, si la tiene.
   Entera se le dice siempre a quien usa un lector de pantalla. */
let frases = [''], breve = '';
const AVISOS = Object.values(NIV).map(n => prose(n[0] + '.'));
const escribir = l => { txt($('#lec-t'), l[0]); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  escribir(frases); if (!sobra()) return;
  let l = frases.filter((f, i) => !i || AVISOS.includes(f));
  for (const f of frases) if (!l.includes(f)) { const m = frases.filter(x => x === f || l.includes(x)); escribir(m); if (!sobra()) l = m; }
  escribir(l); if (breve && sobra()) escribir([prose(breve)]);
}

function pintar() {
  for (const c of CH_F) { const on = c.dataset.v === S.f; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  for (const c of CH_C) { const on = c.dataset.v === S.c; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  seg('#s-capa', S.capa); seg('#s-modo', S.m);
  root.style.setProperty('--tint', S.f ? FR[S.f].color : ACENTO);
  bFicha.hidden = !(S.e || S.f);
  frases = lectura().map(prose); ajustarLectura();
  const s = frases.join(' ');
  clearTimeout(S.voz2); S.voz2 = setTimeout(() => txt($('#live'), s), 700);        /* se anuncia cuando el cambio se asienta */
}
function recalc() { S.dirty = true; pintar(); guardarLuego(); }

/* La ficha: lo que se sabe del elemento elegido o, si no hay ninguno, de la fragua elegida. */
function abrirFicha() {
  const e = S.e && POR[S.e], sim = $('#fi-sim'), f = !e && S.f && T.fraguas[S.f];
  if (!e && !f) return;
  let h = '';
  if (e) {
    const segs = segsDe(e);
    txt($('#fi-tit'), mayus(T.elementos[e.s])); txt($('#fi-sub'), T.f.fichaSub(e.s, String(e.Z))); txt(sim, e.s);
    let x = 0; const tramos = segs.map(s => { const t = `${FR[s.f].color} ${x * 100}% ${(x + s.p) * 100}%`; x += s.p; return t; });
    sim.style.background = e.rep ? `linear-gradient(90deg,${tramos.join(',')})` : 'transparent'; sim.style.color = e.rep ? OSCURO : '';
    if (e.rep) {
      h += `<span class="cz"><b>${esc(NIV[e.niv][0])}</b>${esc(NIV[e.niv][1])}</span>`;
      h += '<ul>' + porParte(segs).map(s => `<li style="--c:${FR[s.f].color}"><i></i><b>${esc(pcR(s.p))}</b><span>${esc(T.fraguas[s.f].n)}</span></li>`).join('') + '</ul>';
    } else h += `<span class="cz"><b>${esc(mayus(T.ui['cv.sin']))}</b>${esc(mayus(T.sin[e.sin].n))}</span><p class="ap">${esc(T.sin[e.sin].d)}</p>`;
    if (APUNTES[e.s]) h += `<p class="ap">${esc(prose(T.apuntes[APUNTES[e.s]]))}</p>`;
    if (segs.some(s => FR[s.f].lugar === false)) h += `<p>${esc(T.ui['ficha.rap'])}</p>`;
    if (S.vista === 'balanza') {
      const x = CO[S.c][S.m].p[e.s];
      if (CO[S.c].origen[e.s]) h += `<p>${esc(T.ui['ficha.propio'])}</p>`;
      h += `<p class="en">${esc(prose(x > 0 ? parteEn(quienEs(e), x) : T.f.lecAusente(quienEs(e), T.cosas[S.c].de)))}</p>`;
    }
  } else {
    const q = DE_FRAGUA[S.f], menor = q.algo.filter(o => !q.mayor.includes(o));
    txt($('#fi-tit'), f.n); txt($('#fi-sub'), T.f.fichaFragua(String(q.algo.length), String(q.mayor.length))); txt(sim, '');
    sim.style.background = FR[S.f].color; sim.style.color = '';
    h += `<p class="ap">${esc(prose(f.d))}</p>`;
    if (q.mayor.length) h += `<p>${esc(T.f.fichaMayor(q.mayor.map(o => o.s).join(', ')))}</p>`;
    if (menor.length) h += `<p>${esc(T.f.fichaAlgo(menor.map(o => o.s).join(', ')))}</p>`;
    if (FR[S.f].lugar === false) h += `<p>${esc(T.ui['ficha.rap'])}</p>`;
  }
  $('#fi-cuerpo').innerHTML = h; abrir('#d-ficha');
}

function setVista(v, animar) {
  S.vista = v; body.dataset.vista = v;
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  pintar(); measure(false, animar !== false); recalc();
}
/* elegir: un elemento (o ninguno), una fragua (o ninguna), la capa, la cosa y el modo */
function elegir(s) { S.e = s && POR[s] ? s : null; recalc(); }
function fragua(id) { S.f = id && FR[id] ? id : null; recalc(); }
function capa(v) { S.capa = v; recalc(); }
function cosa(id) { if (id === S.c) return; S.c = id; pintar(); measure(true, true); recalc(); }
function modo(v) { if (v === S.m) return; S.m = v; pintar(); measure(true, true); recalc(); }

/* ---------- recorrido guiado ---------- */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id]; S.paso = i;
  S.e = p.e || null; S.f = p.f || null; S.capa = p.capa || INICIO.capa;
  if (p.c) S.c = p.c; if (p.m) S.m = p.m;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); setVista(p.vista);
}
function cerrarRecorrido() { if (S.paso < 0) return; S.paso = -1; cartela.classList.remove('open'); root.classList.remove('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'false'); measure(); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash (#balanza&c=anillo&e=Au)
   y, igual, en localStorage. e: el elemento; f: la fragua; capa: lo que enseña la tabla; c: la cosa; m: el modo. */
function estado() {
  const p = [S.vista];
  if (S.e) p.push('e=' + S.e);
  if (S.f) p.push('f=' + S.f);
  if (S.capa !== INICIO.capa) p.push('capa=' + S.capa);
  if (S.c !== INICIO.cosa) p.push('c=' + S.c);
  if (S.m !== INICIO.modo) p.push('m=' + S.m);
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = { vista: v };
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
function aplicar(o) {
  S.e = POR[o.e] ? o.e : null; S.f = FR[o.f] ? o.f : null;
  S.capa = CAPAS.includes(o.capa) ? o.capa : INICIO.capa;
  S.c = COSA_IDS.includes(o.c) ? o.c : INICIO.cosa; S.m = MODOS.includes(o.m) ? o.m : INICIO.modo;
  S.vista = o.vista;
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(); if (s === S.hash) return; S.hash = s;
  try { history.replaceState(null, '', '#' + s); } catch (e) {}
  try { localStorage.setItem(CLAVE, s); } catch (e) {}
}
addEventListener('hashchange', () => { const s = location.hash.slice(1), o = leer(s); if (!o || s === S.hash) return; S.hash = s; aplicar(o); setVista(S.vista); });
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia y mientras el dibujo se recompone: cada elemento va de donde estaba a donde le toca,
   despacio al salir y al llegar. Con movimiento reducido no hay viaje: aparece en su sitio. */
const suave = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
function frame(t) {
  if (S.anim) {
    const k = clamp((t - S.anim.t0) / S.anim.ms, 0, 1), u = suave(k);
    for (const e of EL) {
      if (!e.a) continue;
      if (k >= 1 || !e.de) { e.r = e.a; continue; }
      e.r = { x: e.de.x + (e.a.x - e.de.x) * u, y: e.de.y + (e.a.y - e.de.y) * u, w: e.de.w + (e.a.w - e.de.w) * u, h: e.de.h + (e.a.h - e.de.h) * u, a: e.de.a + (e.a.a - e.de.a) * u };
    }
    if (k >= 1) { S.anim = null; for (const e of EL) e.de = e.a = null; }
    S.dirty = true;
  }
  if (S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* qué hay bajo el puntero: un elemento, una parte de la barra de la cuenta o el panel */
function bajo(x, y) {
  for (const e of EL) { const r = e.r; if (r.a > .5 && (S.vista === 'tabla' || e.en) && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { e: e.s }; }
  if (S.vista === 'balanza') { const b = L.b; if (b.partes && y >= b.y && y <= b.y + b.h) for (const p of b.partes) if (x >= p.x0 && x < p.x1) return { f: p.f }; }
  else { const P = L.p; if (P && x >= P.x && x <= P.x + P.w && y >= P.y && y <= P.y + P.h) return { panel: true }; }
  return null;
}
stage.addEventListener('click', e => {
  if (S.anim) return;
  const q = bajo(e.clientX, e.clientY); quitarPista();
  if (q && q.e) { if (q.e === S.e) abrirFicha(); else elegir(q.e); }
  else if (q && q.f) fragua(q.f === S.f ? null : q.f);
  else if (q && q.panel && (S.e || S.f)) abrirFicha();
  else if (S.e) elegir(null);
});
stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const q = bajo(e.clientX, e.clientY); stage.classList.toggle('dedo', !!q && (!q.panel || !!(S.e || S.f))); } });

/* las flechas: en la tabla, a la casilla de al lado en esa dirección, saltando los huecos; en el mosaico, izquierda y
   derecha pasan al elemento siguiente por tamaño, y arriba y abajo cambian de cosa */
function mover(dx, dy) {
  if (S.vista === 'balanza') {
    if (dy) { cosa(COSA_IDS[(COSA_IDS.indexOf(S.c) + dy + COSA_IDS.length) % COSA_IDS.length]); return; }
    if (!VIS.length) return;
    const i = VIS.indexOf(S.e); elegir(VIS[i < 0 ? 0 : (i + dx + VIS.length) % VIS.length]); return;
  }
  const e = S.e && POR[S.e]; if (!e) { elegir(SIMBOLOS[0]); return; }
  let c = e.pos.col + dx, f = e.pos.fila + dy;
  while (c >= 0 && c < 18 && f >= 0 && f < 9) { const o = EN_TABLA[c + ',' + f]; if (o) { elegir(o.s); return; } c += dx; f += dy; }
}
function otraFragua(d) {
  const ids = [null].concat(FRAGUAS.map(f => f.id));
  fragua(ids[(ids.indexOf(S.f) + d + ids.length) % ids.length]);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: VISTAS[0], 2: VISTAS[1] };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) setVista(VISTA_TECLA[k]);
  else if (k === ' ') { if (S.vista === 'tabla') capa(CAPAS[(CAPAS.indexOf(S.capa) + 1) % CAPAS.length]); else modo(MODOS[(MODOS.indexOf(S.m) + 1) % MODOS.length]); }
  else if (k === 'Enter') { if (!(S.e || S.f)) return; abrirFicha(); }
  else if (k === '0') { S.e = null; S.f = null; recalc(); }
  else if (k === 'ArrowUp' || k === 'ArrowDown') mover(0, k === 'ArrowDown' ? 1 : -1);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') mover(k === 'ArrowRight' ? 1 : -1, 0);
  else if (k === 'f' || k === 'F') otraFragua(k === 'f' ? 1 : -1);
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
  setVista(v); $('#t-' + v).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => setVista(v));
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { quitarPista(); f(b.dataset.v); } }); }
alPulsar('#fraguas', id => fragua(id === S.f ? null : id));
alPulsar('#cosas', cosa);
alPulsar('#s-capa', capa);
alPulsar('#s-modo', modo);
bFicha.addEventListener('click', abrirFicha);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
let hint = $('#hint');
function quitarPista() { if (!hint) return; const h = hint; hint = null; h.classList.add('off'); setTimeout(() => h.remove(), 800); }
setTimeout(quitarPista, 12000);

/* ---------- arranque ---------- */
addEventListener('resize', () => measure());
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
/* Las tipografías. El lienzo se dibuja solo cuando algo cambia, y un peso que solo usa el lienzo (el 700 de los símbolos)
   no se pide hasta el primer dibujo: si para entonces las del DOM ya estaban cargadas (una pestaña abierta en segundo
   plano, que no dibuja hasta que se mira), ese dibujo sale con la tipografía de reserva y `fonts.ready` ya ha pasado.
   Por eso se vuelve a medir y a dibujar cada vez que termina de cargarse alguna, no solo la primera vez. */
if (document.fonts) {
  const alCargar = () => { measure(true); };
  if (document.fonts.ready) document.fonts.ready.then(alCargar);
  if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', alCargar);
}
(function start() {
  montarControles();
  let o = leer(location.hash.slice(1));
  if (o) quitarPista(); else { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o);
  setVista(S.vista, false);
  S.hash = location.hash.slice(1) || null; S.listo = true;
})();
requestAnimationFrame(frame);
})();
