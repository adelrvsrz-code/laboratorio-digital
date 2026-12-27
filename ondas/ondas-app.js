(function () {
'use strict';
const { TAU } = MAT;
const N = N_PUNTOS, K = N >> 1, AMP = AMPLITUD;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. */
const F = BASEFMT(T.lang), prose = F.prose;
const entero = x => F.num(String(Math.round(x)));
/* porcentaje de energía: sin decimales, salvo cerca del total, donde «100 %» sería falso */
const pctDe = q => q >= 1 ? F.pct(1) : q >= .99 ? F.pct(Math.min(.999, Math.floor(q * 1000) / 1000), 1) : F.pct(q);

/* ---------- datos ---------- */
const TINTE = { curva: '#b794f6', tono: '#ff9a6a', muestras: '#ff9a6a' };     /* acento de cada vista; el de la interfaz es --tint */
const TRAZOS = 'rgba(153,162,204,.95)';                                       /* la línea de trazos: lo que se quiere reproducir */
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const INICIAL = MAT.desdePuntos(TRAZO, N);
const CLAVE = 'on:estado';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

/* ---------- estado ---------- */
/* forma: la curva en pantalla, «trazo» (el del visitante, S.mio) o una de FORMAS. y: sus N puntos; esp: su espectro;
   on: armónicos encendidos; suma: lo que suman. propio: el trazo ya no es el inicial y viaja en el enlace. antes: lo que
   el visitante tenía puesto, mientras dura el recorrido. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'curva', ult2: 'tono',
  forma: 'trazo', mio: Float64Array.from(INICIAL), propio: false, y: null, esp: null, on: new Uint8Array(K + 1), n: N_INICIAL, suma: null,
  fase: 0, play: !reduced, r: TONO.inicial, m: MUESTRAS.inicial, filtro: false, mue: null,
  sonido: null, paso: -1, antes: null, foco: 1, dirty: true, lastT: 0, faseT: 0, guardar: 0, listo: false, hash: null, todo: null, dicho: '', voz: 0,
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
  lleva: false,                             /* un dedo lleva un deslizador */
};
const REC = new Float64Array(512);          /* la curva que sale de las muestras, lista para dibujar */
const G = { top: 0, bot: 1, yB: 0, amp: 1, xL: 0, xR: 1, x0: 0, x1: 1, cx: 0, lado: false, justo: false };   /* geometría del dibujo */
const AU = { ctx: null, gain: null, osc: null, pend: false };
const HIST = [];                            /* deshacer: la curva y los armónicos encendidos antes de cada trazo y de cada barra cambiada */
const foto = () => ({ forma: S.forma, mio: Float64Array.from(S.mio), propio: S.propio, n: S.n, on: Uint8Array.from(S.on) });
function apuntar() { HIST.push(foto()); if (HIST.length > 40) HIST.shift(); }
/* si hay un trazo o una barra a medias, se acaba ahí: lo que quedara por arrastrar ya no cuenta */
function reponer(f) { lapiz = arr = null; S.mio = Float64Array.from(f.mio); S.propio = f.propio; ponerForma(f.forma); S.n = f.n; S.on.set(f.on); }

/* ---------- modelo: la curva, su espectro y lo que se enciende ---------- */
function setN(n) { S.n = n; for (let k = 1; k <= K; k++) S.on[k] = k <= n ? 1 : 0; }
function activos() { let c = 0; for (let k = 1; k <= K; k++) c += S.on[k]; return c; }
function ponerForma(id) {
  S.forma = id; S.y = id === 'trazo' ? S.mio : MAT.forma(id, N, AMP); S.esp = MAT.analizar(S.y);
}
/* al dibujar o editar una barra, la curva en pantalla pasa a ser el trazo del visitante */
function hacerMio() {
  if (S.forma !== 'trazo') { S.mio = Float64Array.from(S.y); S.y = S.mio; S.forma = 'trazo'; }
  S.propio = true;
}
/* tras cualquier cambio de curva, armónicos o muestras */
function recalc() {
  S.suma = MAT.sintetizar(S.esp, S.on);
  if (S.vista === 'muestras') {
    S.mue = MAT.muestrear(S.esp, S.m, S.filtro);
    for (let i = 0; i < REC.length; i++) REC[i] = MAT.valor(S.mue.rec, null, i / REC.length);
  }
  S.dirty = true; AU.pend = true; pintar(); if (S.listo) quitarPista(); guardarLuego();
}
function ponerAmplitud(k, v) {
  hacerMio(); S.esp.A[k] = v; if (v > 0) S.on[k] = 1;
  S.y.set(MAT.sintetizar(S.esp, null)); recalc();
}
function alternar(k) { S.on[k] ^= 1; recalc(); }
/* con bastantes armónicos, en las formas con salto se ve el pico que no baja (fenómeno de Gibbs) */
const conSalto = nAct => (S.forma === 'cuadrada' || S.forma === 'sierra') && nAct >= 9 && nAct < K;

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en ondas-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (ondas-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan (el
   segundo número, en columna); los primeros pasos cuestan poco y saltan antes. Al cambiar de tamaño, de vista o de
   parada se empieza de cero; si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se afloja,
   para que la interfaz no baile mientras se mueve un control. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), barras = $('#barras'), arriba = $('.arriba');
const APRIETO = [['ap1', 170, 200], ['ap2', 150, 150], ['ap3', 125, 125], ['ap4', 125, 125], ['ap5', 120, 125]];
let dpr = 1;
/* «Deshacer» y «Empezar de nuevo» van donde no gastan una fila: en la sala 1, detrás del cursor; en la 2, que no lo
   tiene, detrás de las formas o, en columna, junto al filtro. En un móvil, el segundo cierra la fila de formas. Y la
   lectura, que encabeza el pie, pasa a la fila del cursor en una pantalla baja a la que ya le falta alto, si es ancha */
function colocar() {
  const acc = $('.acciones'), cero = $('#b-cero'), formas = $('#formas'), con2 = S.vista === 'muestras';
  const padre = con2 ? $('.fila') : $('.pie'), ante = con2 && S.mob ? formas : null, suyo = S.mob || S.low ? formas : acc;
  if (acc.parentNode !== padre || acc.nextElementSibling !== ante) padre.insertBefore(acc, ante);
  if (cero.parentNode !== suyo) suyo.append(cero);
  const tras = S.low && S.W >= 540 && !con2 && root.classList.contains('ap1') ? acc : $('.rotulo');
  if (lecturaEl.nextElementSibling !== tras) tras.before(lecturaEl);
}
/* donde la fila de formas se desplaza de lado, la elegida queda a la vista */
function asomar() {
  const f = $('#formas'), c = CHIPS.find(c => c.dataset.f === S.forma); if (!c || f.scrollWidth <= f.clientWidth) return;
  const F = f.getBoundingClientRect(), C = c.getBoundingClientRect();
  if (C.left < F.left) f.scrollLeft += C.left - F.left - 12; else if (C.right > F.right) f.scrollLeft += C.right - F.right + 12;
}
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) root.classList.remove(...APRIETO.map(a => a[0]));
  colocar(); montarBarras(); encajar();
  for (const [c, min, minCol] of APRIETO) {
    if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= (S.mob ? minCol : min)) break;
    root.classList.add(c); colocar();
  }
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  S.cajas = [Math.round(top), Math.round(bot)];
  G.justo = S.low || root.classList.contains('ap1');                                      /* con poco alto, márgenes mínimos */
  G.top = top + (G.justo ? 6 : 12); G.bot = Math.max(G.top + 80, bot - (G.justo ? 22 : 30));   /* debajo queda sitio para «un ciclo» */
  G.yB = (G.top + G.bot) / 2;
  let amp = (G.bot - G.top) / 2 / 1.16;
  const mx = S.mob ? 12 : 28, ruedas = S.vista !== 'muestras', ancho = 2.75 * amp;
  /* con sitio, las ruedas van a la izquierda de la curva; si no, detrás de ella y a la misma escala */
  G.lado = ruedas && S.W >= 900 && S.W - 2 * mx - ancho - 24 >= 460;
  if (G.lado) { G.cx = mx + ancho / 2; G.xL = mx + ancho + 24; G.xR = S.W - mx; }
  else { G.xL = mx; G.xR = S.W - mx; G.cx = (G.xL + G.xR) / 2; if (ruedas) amp = Math.min(amp, (G.xR - G.xL) / 2 / 1.38); }
  G.amp = amp;
  const pad = S.vista === 'tono' ? 0 : (G.xR - G.xL) * (S.mob ? .05 : .07);       /* a los lados asoman las copias vecinas */
  G.x0 = G.xL + pad; G.x1 = G.xR - pad;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (hint) { hint.style.left = (G.xL + G.xR) / 2 + 'px'; hint.style.top = Math.max(G.top + 4, G.yB - G.amp * 1.12) + 'px'; }
  if (apretar !== true) asomar();
  pintarEje(); rotular(); S.dirty = true;
}

/* ---------- dibujo ---------- */
const X = u => G.x0 + (G.x1 - G.x0) * u, Y = v => G.yB - G.amp * v;
function punto(x, y, r, col, aro) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (aro) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function recorte() { ctx.save(); ctx.beginPath(); ctx.rect(G.xL, G.top - 10, G.xR - G.xL, G.bot - G.top + 20); ctx.clip(); }
/* una curva de n puntos por ciclo; sus copias vecinas asoman atenuadas a los lados */
function curva(arr) {
  const n = arr.length, w = G.x1 - G.x0, e = Math.ceil((G.x0 - G.xL) / w * n);
  const tramo = (a, b) => {
    ctx.beginPath();
    for (let i = a; i <= b; i++) { const x = G.x0 + w * i / n, y = Y(arr[((i % n) + n) % n]); if (i === a) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
  };
  if (e > 0) { const al = ctx.globalAlpha; ctx.globalAlpha = al * .32; tramo(-e, 0); tramo(n, n + e); ctx.globalAlpha = al; }
  tramo(0, n);
}
function trazos(arr) { ctx.strokeStyle = TRAZOS; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.setLineDash([4, 5]); curva(arr); ctx.setLineDash([]); }
function continua(arr, tint) {
  ctx.lineJoin = 'round'; ctx.setLineDash([]);
  ctx.strokeStyle = hexA(tint, .16); ctx.lineWidth = 7; curva(arr);
  ctx.strokeStyle = tint; ctx.lineWidth = 2.4; curva(arr);
}

function marco() {
  const y = G.bot + (G.justo ? 10 : 15), dibuja = S.vista !== 'tono';
  if (dibuja) { ctx.fillStyle = hexA(TINTE[S.vista], .055); ctx.fillRect(G.x0, G.top, G.x1 - G.x0, G.bot - G.top); }      /* dónde se dibuja */
  ctx.setLineDash([]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.1)';
  ctx.beginPath(); ctx.moveTo(G.xL, G.yB + .5); ctx.lineTo(G.xR, G.yB + .5); ctx.stroke();
  ctx.font = `500 11.5px ${FT}`; ctx.fillStyle = TRAZOS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (G.lado) ctx.fillText(dibuja ? T.ui['ruedas'] : T.ui['ruedas.tono'], G.cx, y + .5);
  if (!dibuja) {                                             /* el ritmo de muestreo, como marcas de una regla */
    ctx.strokeStyle = 'rgba(153,162,204,.6)'; ctx.beginPath();
    for (let j = 0; j <= TONO.ventana; j++) { const x = Math.round(G.x0 + (G.x1 - G.x0) * j / TONO.ventana) + .5; ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 3); }
    ctx.stroke(); return;
  }
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.setLineDash([2, 5]);
  for (const x of [G.x0, G.x1]) { ctx.beginPath(); ctx.moveTo(x + .5, G.top); ctx.lineTo(x + .5, G.bot); ctx.stroke(); }
  ctx.setLineDash([]);
  let t = S.propio ? T.ui['ciclo'] : T.ui['ciclo.dibuja'];      /* hasta que el visitante dibuja, si cabe, dice que se puede */
  if (ctx.measureText(t).width > G.x1 - G.x0 - 60) t = T.ui['ciclo'];
  const tw = ctx.measureText(t).width, mid = (G.x0 + G.x1) / 2;
  ctx.strokeStyle = 'rgba(153,162,204,.5)'; ctx.beginPath();
  ctx.moveTo(G.x0 + .5, y - 4); ctx.lineTo(G.x0 + .5, y); ctx.lineTo(mid - tw / 2 - 8, y);
  ctx.moveTo(mid + tw / 2 + 8, y); ctx.lineTo(G.x1 - .5, y); ctx.lineTo(G.x1 - .5, y - 4); ctx.stroke();
  ctx.fillText(t, mid, y + .5);
}

/* Las ruedas: una por armónico encendido, por orden. La rueda k tiene de radio su amplitud y da k vueltas por
   ciclo; puestas una sobre otra, la altura de la punta de la última es el valor de la suma. Devuelve la punta. */
function ruedas(fase) {
  const esp = S.esp, on = S.on, amp = G.amp;
  let x = G.cx, y = Y(esp.media), nc = 0;
  const px = [x], py = [y];
  ctx.setLineDash([]); ctx.lineWidth = 1;
  for (let k = 1; k <= K; k++) {
    const A = esp.A[k]; if (!A || !on[k]) continue;
    const R = A * amp, a = TAU * k * fase + esp.F[k];
    if (R >= 1.5 && nc < 40) { ctx.strokeStyle = `rgba(238,240,255,${nc ? .2 : .3})`; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.stroke(); nc++; }
    x += R * Math.cos(a); y -= R * Math.sin(a); px.push(x); py.push(y);
  }
  ctx.strokeStyle = G.lado ? TINTE.curva : hexA(TINTE.curva, .6); ctx.lineWidth = G.lado ? 1.8 : 1.5; ctx.lineJoin = ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px[0], py[0]); for (let i = 1; i < px.length; i++) ctx.lineTo(px[i], py[i]); ctx.stroke();
  punto(px[0], py[0], 2.5, 'rgba(238,240,255,.9)');
  return [x, y];
}

function dibCurva() {
  const tint = TINTE.curva, xc = X(S.fase), nAct = activos();
  const [tx, ty] = ruedas(S.fase);
  recorte();
  if (conSalto(nAct)) {                                        /* adónde llega el pico junto al salto */
    const lv = AMP * (1 + 2 * GIBBS);
    ctx.strokeStyle = 'rgba(238,240,255,.34)'; ctx.lineWidth = 1; ctx.setLineDash([1.5, 4]);
    for (const v of [lv, -lv]) { ctx.beginPath(); ctx.moveTo(G.x0, Y(v) + .5); ctx.lineTo(G.x1, Y(v) + .5); ctx.stroke(); }
    ctx.setLineDash([]); ctx.font = `500 11.5px ${FT}`; ctx.fillStyle = TRAZOS; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText(T.f.gibbs(F.pct(GIBBS)), G.x1 - 6, Y(lv) - 3);
  }
  trazos(S.y); continua(S.suma, tint);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xc + .5, G.top); ctx.lineTo(xc + .5, G.bot); ctx.stroke();
  ctx.strokeStyle = 'rgba(238,240,255,.5)'; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(xc, ty); ctx.stroke(); ctx.setLineDash([]);
  punto(tx, ty, 3.5, tint); punto(xc, ty, 4.5, tint, true);
}

/* Sala 2, un tono. La pantalla abarca TONO.ventana intervalos entre muestras. La rueda da S.r vueltas por
   intervalo: el radio gris es el giro real; el de color, lo que se ve si solo se mira en cada muestra. */
function dibTono() {
  const tint = TINTE.tono, NV = TONO.ventana, r = S.r, ra = MAT.aparente(r), w = G.x1 - G.x0, R = AMP * G.amp;
  const tt = S.fase * NV, n = Math.min(NV, Math.floor(tt + 1e-6)), Xt = u => G.x0 + w * u / NV;
  const pulso = S.play ? Math.exp(-(tt - n) * 5) : 0, cx = G.cx, cy = G.yB;
  const punta = a => [cx + R * Math.sin(a), cy - R * Math.cos(a)];
  ctx.setLineDash([]); ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(238,240,255,${.26 + .4 * pulso})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
  const [ax, ay] = punta(TAU * r * tt), [sx, sy] = punta(TAU * r * n);
  ctx.strokeStyle = 'rgba(153,162,204,.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ax, ay); ctx.stroke();
  for (let j = 3; j >= 0; j--) {                              /* los tres destellos anteriores, cada vez más tenues, y el último */
    if (n - j < 0) continue; const [bx, by] = punta(TAU * r * (n - j));
    ctx.strokeStyle = hexA(tint, [1, .45, .26, .13][j]); ctx.lineWidth = j ? 1.6 : 2.8; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(bx, by); ctx.stroke();
  }
  punto(cx, cy, 2.5, 'rgba(238,240,255,.9)');
  recorte();
  const pasos = clamp(Math.round(w * 1.5), 240, 1800), denso = w / (NV * r) < 26;
  ctx.strokeStyle = denso ? 'rgba(153,162,204,.7)' : TRAZOS; ctx.lineWidth = denso ? 1.1 : 1.5; ctx.lineJoin = 'round'; ctx.setLineDash(denso ? [] : [4, 4]);
  ctx.beginPath(); for (let i = 0; i <= pasos; i++) { const u = NV * i / pasos, y = Y(AMP * Math.cos(TAU * r * u)); if (i) ctx.lineTo(Xt(u), y); else ctx.moveTo(Xt(u), y); } ctx.stroke();
  ctx.setLineDash([]);
  for (const [lw, col] of [[7, hexA(tint, .16)], [2.4, tint]]) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    for (let i = 0; i <= 320; i++) { const u = NV * i / 320, y = Y(AMP * Math.cos(TAU * ra * u)); if (i) ctx.lineTo(Xt(u), y); else ctx.moveTo(Xt(u), y); }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = hexA(tint, .55); ctx.lineWidth = 1; ctx.beginPath();
  for (let j = 0; j <= NV; j++) { const x = Math.round(Xt(j)) + .5; ctx.moveTo(x, G.yB); ctx.lineTo(x, Y(AMP * Math.cos(TAU * r * j))); }
  ctx.stroke();
  for (let j = 0; j <= NV; j++) punto(Xt(j), Y(AMP * Math.cos(TAU * r * j)), j === n ? 4.5 + 4 * pulso : 4, tint, j === n);
  const xc = Xt(tt);
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xc + .5, G.top); ctx.lineTo(xc + .5, G.bot); ctx.stroke();
  ctx.setLineDash([3, 4]);
  ctx.strokeStyle = 'rgba(153,162,204,.55)'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(xc, ay); ctx.stroke();
  ctx.strokeStyle = hexA(tint, .7); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(Xt(n), sy); ctx.stroke();
  ctx.setLineDash([]);
  punto(xc, ay, 3, 'rgba(153,162,204,1)'); punto(ax, ay, 3, 'rgba(153,162,204,1)'); punto(sx, sy, 4, tint, true);
}

function dibMuestras() {
  const tint = TINTE.muestras, m = S.m, q = S.mue;
  recorte(); trazos(S.y); continua(REC, tint); ctx.restore();
  ctx.strokeStyle = hexA(tint, .55); ctx.lineWidth = 1; ctx.beginPath();
  for (let j = 0; j <= m; j++) { const x = Math.round(X(j / m)) + .5; ctx.moveTo(x, G.yB); ctx.lineTo(x, Y(q.y[j % m])); }
  ctx.stroke();
  for (let j = 0; j <= m; j++) punto(X(j / m), Y(q.y[j % m]), m > 40 ? 3 : 4, tint);
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H); marco();
  if (S.vista === 'curva') dibCurva(); else if (S.vista === 'tono') dibTono(); else dibMuestras();
}

/* ---------- barras de los armónicos (DOM) ---------- */
let BAR = [], limite = null;
function montarBarras() {
  const nb = S.W < 480 ? BARRAS.estrecha : S.W < 700 ? BARRAS.media : BARRAS.ancha;
  if (nb !== BAR.length) {
    barras.textContent = ''; BAR = [];
    for (let k = 1; k <= nb; k++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'barra'; b.dataset.k = k; b.innerHTML = '<u></u><i></i>';
      b.setAttribute('role', 'slider'); b.setAttribute('aria-label', T.f.armonico(k)); b.setAttribute('aria-orientation', 'vertical'); b.setAttribute('aria-valuemin', '0'); b.setAttribute('aria-valuemax', String(BARRAS.tope));
      barras.appendChild(b); BAR.push(b);
    }
    limite = document.createElement('div'); limite.className = 'limite'; limite.dataset.t = T.ui['limite']; barras.appendChild(limite);
    S.foco = Math.min(S.foco, nb); enfocar(S.foco, true);
    if (S.esp) pintarBarras();
  }
  const justo = barras.clientWidth / nb < 17;                 /* si no caben todos los números, solo algunos */
  for (const b of BAR) b.classList.toggle('mudo', justo && ![1, 2, 4, 8, 16, 32].includes(+b.dataset.k));
}
function enfocar(k, sinFoco) {
  S.foco = k; for (const b of BAR) b.tabIndex = +b.dataset.k === k ? 0 : -1;
  if (!sinFoco) BAR[k - 1].focus();
}
function pintarBarras() {
  const mu = S.vista === 'muestras' && S.mue, hm = mu ? S.mue.rec.A.length - 1 : 0, lim = mu ? MAT.tope(S.m) : 0;
  const alto = a => clamp(a / BARRAS.tope * 100, a >= .01 ? 3 : 0, 100).toFixed(1) + '%';      /* lo que se oiría, al menos se ve */
  for (const b of BAR) {
    const k = +b.dataset.k, A = S.esp.A[k];
    if (mu) {                                                 /* hueca: el trazo; llena: lo que cuentan las muestras */
      const B = k <= hm ? S.mue.rec.A[k] : 0;
      b.style.setProperty('--g', alto(A)); b.style.setProperty('--h', alto(B)); b.dataset.on = '1'; b.classList.toggle('fuera', k > lim);
      b.setAttribute('aria-valuenow', B.toFixed(3)); b.setAttribute('aria-readonly', 'true');
      b.setAttribute('aria-valuetext', k <= hm ? T.f.barraMedida(F.fixed(A, 2), F.fixed(B, 2)) : T.f.barraFuera(F.fixed(A, 2)));
    } else {
      b.style.setProperty('--h', alto(A)); b.dataset.on = S.on[k] ? '1' : '0';
      b.setAttribute('aria-valuenow', A.toFixed(3)); b.removeAttribute('aria-readonly'); b.setAttribute('aria-valuetext', T.f.barra(F.fixed(A, 2), !!S.on[k]));
    }
  }
  rotular();
}
/* encima de las barras: la marca del límite, tras la última que las muestras distinguen, y el rótulo que dice qué miden.
   Del rótulo se pone la frase más larga que no pisa la marca ni las primeras barras, que son las altas */
function rotular() {
  if (!limite) return;
  const mu = S.vista === 'muestras', lim = mu ? MAT.tope(S.m) : BAR.length, ancho = barras.clientWidth, rot = $('#rotulo'); let libre = ancho;
  limite.style.display = lim < BAR.length ? '' : 'none';
  if (lim < BAR.length) { const x = BAR[lim].offsetLeft - 2; limite.style.setProperty('--x', x + 'px'); libre -= x + 60; }
  const nb = entero(BAR.length), [larga, corta] = mu ? T.f.rotuloMedido(nb) : T.f.rotulo(nb);
  for (const [t, cabe] of [[larga, Math.min(libre, ancho * .66)], [corta, libre], ['', 0]]) { txt(rot, t); if (rot.offsetWidth <= cabe) break; }
}

let arr = null;                             /* arrastre sobre las barras */
barras.addEventListener('pointerdown', e => {
  const b = e.target.closest('.barra'); if (!b || e.button > 0) return;
  enfocar(+b.dataset.k, true); if (S.vista !== 'curva') return;
  barras.setPointerCapture(e.pointerId); arr = { id: e.pointerId, k: +b.dataset.k, x: e.clientX, y: e.clientY, mov: false };
});
barras.addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.id) return;
  if (!arr.mov && Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 5) return;
  if (!arr.mov) { arr.mov = true; apuntar(); }
  const r = barras.getBoundingClientRect(), alto = BAR[0].clientHeight;
  const k = clamp(Math.floor((e.clientX - r.left) / r.width * BAR.length), 0, BAR.length - 1) + 1;
  const v = clamp((r.top + alto - e.clientY) / alto, 0, 1) * BARRAS.tope;
  ponerAmplitud(k, v < .012 ? 0 : v);
});
function finArr(e) { if (!arr || e.pointerId !== arr.id) return; if (!arr.mov && e.type === 'pointerup') { apuntar(); alternar(arr.k); } arr = null; }
barras.addEventListener('pointerup', finArr); barras.addEventListener('pointercancel', finArr);
barras.addEventListener('keydown', e => {
  const b = e.target.closest('.barra'); if (!b) return;
  const k = +b.dataset.k, ed = S.vista === 'curva', key = e.key;
  if (key === 'ArrowRight') enfocar(Math.min(BAR.length, k + 1));
  else if (key === 'ArrowLeft') enfocar(Math.max(1, k - 1));
  else if (key === 'Home') enfocar(1);
  else if (key === 'End') enfocar(BAR.length);
  else if (ed && (key === 'ArrowUp' || key === 'ArrowDown')) { apuntar(); ponerAmplitud(k, clamp(Math.round((S.esp.A[k] + (e.shiftKey ? .1 : .02) * (key === 'ArrowUp' ? 1 : -1)) * 100) / 100, 0, BARRAS.tope)); }
  else if (ed && (key === ' ' || key === 'Enter')) { apuntar(); alternar(k); }
  else return;
  e.preventDefault(); e.stopPropagation();
});

/* ---------- interfaz: leyenda, controles y lectura ---------- */
const rN = $('#r-n'), rM = $('#r-m'), rTono = $('#r-tono'), rFase = $('#r-fase'), kFiltro = $('#k-filtro'), lecturaEl = $('#lectura');
let CHIPS = [];
function icono(id) {
  const P = 96, y = id === 'trazo' ? MAT.desdePuntos(TRAZO, P) : MAT.forma(id, P, 1); let d = '';
  for (let i = 0; i <= P; i++) d += (i ? 'L' : 'M') + (1 + 24 * i / P).toFixed(1) + ' ' + (7 - 5.2 * y[i % P]).toFixed(1);
  return `<svg viewBox="0 0 26 14" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
function montarControles() {
  $('#formas').innerHTML = ['trazo', ...FORMAS].map(id => `<button type="button" class="chipb" data-f="${id}" aria-pressed="false">${icono(id)}${esc(T.formas[id])}</button>`).join('');
  CHIPS = $$('.chipb[data-f]');
  for (const c of CHIPS) c.addEventListener('click', () => { ponerForma(c.dataset.f); recalc(); asomar(); });
  rN.max = PASOS_N.length - 1; rM.min = MUESTRAS.min; rM.max = MUESTRAS.max;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee):not(.tuto), #d-help dd')) el.textContent = prose(el.textContent);   /* esos tres párrafos llevan un enlace, que se perdería */
}
/* pone en los controles lo que dice el estado */
function sincronizar() {
  let i = PASOS_N.indexOf(S.n); if (i < 0) i = PASOS_N.findIndex(n => n >= S.n);
  rN.value = i; rM.value = S.m; rTono.value = S.r; kFiltro.checked = S.filtro; pintarPlay();
}
function pintarPlay() {
  const b = $('#b-play'); b.classList.toggle('va', S.play); b.setAttribute('aria-label', S.play ? T.ui['pausa.que'] : T.ui['play.que']); txt($('#t-play'), S.play ? T.ui['pausa'] : T.ui['play']);
  $('#i-play').style.display = S.play ? 'none' : ''; $('#i-pause').style.display = S.play ? '' : 'none';
}

/* la lectura: [conclusión, detalle] */
function lectura(nAct) {
  if (S.vista === 'curva') {
    if (!nAct) return T.ui['lec.nada'];
    if (nAct === K) return T.f.exacta(entero(K), entero(N));
    return [T.f.suma(entero(nAct), pctDe(MAT.energia(S.esp, S.on)), nAct === 1), conSalto(nAct) ? T.f.salto(F.pct(GIBBS)) : ''];
  }
  if (S.vista === 'tono') {
    const r = S.r, ra = MAT.aparente(r);
    const s = Math.abs(r - .5) < 1e-9 ? T.ui['lec.limite'] : r < .5 ? T.f.tonoBien(F.auto(r), F.auto(1 / r))
      : ra < 1e-9 ? T.f.tonoQuieto(r > 1.5) : T.f.tonoAlias(F.auto(r), F.auto(1 / r), F.auto(ra), MAT.sentido(r) < 0);
    if (S.sonido) { const fr = r * SONIDO.ritmo, fa = ra * SONIDO.ritmo; return [s[0], s[1] + ' ' + (fa < 20 ? T.f.tonoOidoGrave(entero(SONIDO.ritmo), F.fmtFreq(fr)) : T.f.tonoOido(entero(SONIDO.ritmo), F.fmtFreq(fr), F.fmtFreq(fa)))]; }
    return s;
  }
  const m = S.m, lim = MAT.tope(m);
  const s = T.f.muestras(entero(m), entero(lim));
  if (S.filtro) return T.f.filtrado(entero(lim + 1), s);
  let kk = 0;                                 /* el armónico más fuerte de los que no caben */
  for (let k = lim + 1; k <= K; k++) if (2 * k !== m && S.esp.A[k] > (kk ? S.esp.A[kk] : .02)) kk = k;
  if (!kk) return T.f.cabe(s);
  const a = MAT.plegar(kk, m);
  return a ? T.f.plegado(entero(kk), entero(a), s) : T.f.plegadoMedia(entero(kk), s);
}

/* en la disposición baja, el detalle que no cabe entero no se corta: se retira y queda la conclusión. Mientras un dedo
   lleva un deslizador, la lectura puede crecer pero no encoge, para que el dibujo no suba y baje con cada frase */
function encajar() {
  lecturaEl.classList.remove('sola');
  if (S.low && lecturaEl.scrollHeight > lecturaEl.clientHeight + 1) lecturaEl.classList.add('sola');
  if (S.lleva) lecturaEl.style.minHeight = lecturaEl.offsetHeight + 'px';
}
/* La lectura entera se le dice a quien usa un lector de pantalla cuando el cambio se asienta. La de antes se borra en el
   acto: en la región no puede quedar una cifra que ya no es la de la pantalla. Y a los cinco segundos se vacía, para que
   no quede en la página una segunda lectura escondida. Al abrir la página no se dice nada, que la lectura ya está ahí. */
function decir(frase) {
  if (frase === S.dicho) return;
  const voz = $('#live'); S.dicho = frase; clearTimeout(S.voz); txt(voz, '');
  if (S.listo) S.voz = setTimeout(() => { txt(voz, frase); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}
function pintar() {
  const v = S.vista, nAct = activos();
  const nomA = v === 'tono' ? T.ui['ley.tono'] : S.forma === 'trazo' ? T.ui['ley.trazo'] : T.formas[S.forma];
  const nomB = v === 'curva' ? T.f.leySuma(entero(nAct), nAct) : T.ui['ley.muestras'];
  txt($('#l-a'), nomA); txt($('#l-b'), nomB);
  for (const [q, nom] of [['a', nomA], ['b', nomB]]) { const b = $('#o-' + q); b.setAttribute('aria-pressed', S.sonido === q); b.setAttribute('aria-label', T.f.oir(nom)); }
  txt($('#o-n'), T.f.cuenta(entero(nAct), entero(K))); txt($('#o-m'), entero(S.m));
  rN.setAttribute('aria-valuetext', T.f.cuenta(entero(nAct), entero(K))); rTono.setAttribute('aria-valuetext', F.auto(S.r));
  for (const c of CHIPS) c.setAttribute('aria-pressed', c.dataset.f === S.forma);
  const [tit, det] = lectura(nAct); txt($('#lec-t'), tit); txt($('#lec-d'), det); encajar(); decir((tit + ' ' + det).trim());
  $('#b-des').disabled = !HIST.length; $('#b-cero').disabled = !HIST.length && !S.propio && S.forma === 'trazo' && S.n === N_INICIAL;
  pintarBarras(); pintarEje();
}

/* Sala 2, un tono: el deslizador es el eje de frecuencias, de 0 a 2 veces el ritmo de muestreo. El aro es la
   frecuencia real; el punto, la aparente, que nunca pasa de la mitad; el arco dice adónde va a parar. */
function pintarEje() {
  if (S.vista !== 'tono') return;
  const svg = $('#eje-svg'), W = svg.getBoundingClientRect().width; if (!W) return;      /* clientWidth de un svg no es fiable en todos los navegadores */
  const TH = 20, y = 36, tint = TINTE.tono, xs = r => TH / 2 + r / TONO.max * (W - TH);
  const ra = MAT.aparente(S.r), xr = xs(S.r), xa = xs(ra), f = x => x.toFixed(1);
  let h = `<rect x="${f(xs(0))}" y="${y - 8}" width="${f(xs(.5) - xs(0))}" height="16" rx="4" fill="${hexA(tint, .16)}"/>`
    + `<line x1="${f(xs(0))}" y1="${y}" x2="${f(xs(TONO.max))}" y2="${y}" stroke="rgba(238,240,255,.45)" stroke-width="1.2"/>`;
  for (const [r, lab, anc] of [[0, '0', 'start'], [.5, T.ui['eje.mitad'], 'middle'], [1, W < 430 ? T.ui['eje.ritmo.c'] : T.ui['eje.ritmo'], 'middle'], [1.5, '', ''], [2, T.ui['eje.doble'], 'end']]) {
    h += `<line x1="${f(xs(r))}" y1="${y - 5}" x2="${f(xs(r))}" y2="${y + 5}" stroke="rgba(238,240,255,.6)" stroke-width="1.2"/>`;
    if (lab) h += `<text x="${f(xs(r))}" y="${y + 23}" text-anchor="${anc}">${esc(lab)}</text>`;
  }
  if (xr - xa > 2) {
    const alto = Math.min(20, 8 + (xr - xa) * .1);
    h += `<path d="M${f(xr)} ${y - 13}C${f(xr)} ${y - 13 - alto} ${f(xa)} ${y - 13 - alto} ${f(xa)} ${y - 11}" fill="none" stroke="${tint}" stroke-width="1.4" stroke-dasharray="3 3"/>`
      + `<path d="M${f(xa - 4)} ${y - 13}L${f(xa)} ${y - 7}L${f(xa + 4)} ${y - 13}" fill="none" stroke="${tint}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  svg.innerHTML = h + `<circle cx="${f(xa)}" cy="${y}" r="5" fill="${tint}"/>`;
}

function setVista(v) {
  if (v !== 'curva') S.ult2 = v;
  if (v !== S.vista && S.sonido) { S.sonido = null; callar(); }
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  const uno = v === 'curva', t1 = $('#t-curva'), t2 = $('#t-muestras');
  t1.setAttribute('aria-selected', uno); t1.tabIndex = uno ? 0 : -1; t2.setAttribute('aria-selected', !uno); t2.tabIndex = uno ? -1 : 0;
  dock.setAttribute('aria-labelledby', uno ? 't-curva' : 't-muestras');
  $('#p-tono').setAttribute('aria-pressed', v === 'tono'); $('#p-muestras').setAttribute('aria-pressed', v === 'muestras');
  stage.className = v === 'tono' ? 'mano' : 'lapiz';
  stage.setAttribute('aria-label', v === 'curva' ? T.ui['escena'] : v === 'tono' ? T.ui['escena.tono'] : T.ui['escena.muestras']);
  if (v !== 'curva') quitarPista();
  measure(); recalc();
}
/* cambiar de sala o de paso a mano cierra el recorrido: su cartela contaría una escena que ya no se ve. La pestaña de la
   sala 2 la abre en el paso en que la dejó el visitante, no en el que haya puesto el recorrido */
function irAVista(v) { if (v !== S.vista) cerrarRecorrido(true); setVista(v); }
const irASala2 = () => irAVista(S.vista !== 'curva' ? S.vista : (S.antes || S).ult2);

/* ---------- sonido ---------- */
/* Un oscilador y una ganancia. En la sala 1 y en «tu trazo» suena el ciclo repetido SONIDO.nota veces por segundo,
   con los mismos armónicos que se ven (los SONIDO.parciales primeros); en «un tono», un seno a la frecuencia real o
   a la aparente, con un ritmo de SONIDO.ritmo muestras por segundo. La onda aparente de un tono muestreado es
   exactamente otro tono, así que no hace falta muestrear de verdad para oírla. */
function sonar(q) {
  if (q === S.sonido) q = null;
  if (q) {
    try {
      if (!AU.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; AU.ctx = new AC();
        AU.gain = AU.ctx.createGain(); AU.gain.gain.value = 0; AU.gain.connect(AU.ctx.destination);
        AU.osc = AU.ctx.createOscillator(); AU.osc.connect(AU.gain); AU.osc.start();
      }
      if (AU.ctx.state === 'suspended') AU.ctx.resume();
    } catch (e) { q = null; }
  }
  S.sonido = q; if (q) afinar(); else callar();
  quitarPista(); pintar();
}
function afinar() {
  if (!S.sonido || !AU.osc) return;
  const c = AU.ctx, now = c.currentTime; let vol = SONIDO.volumen;
  if (S.vista === 'tono') {
    const f = (S.sonido === 'a' ? S.r : MAT.aparente(S.r)) * SONIDO.ritmo;
    AU.osc.type = 'sine'; AU.osc.frequency.setTargetAtTime(Math.max(f, 1), now, .02);
    vol *= AMP * (f < 20 ? 0 : f > 1000 ? Math.sqrt(1000 / f) : 1);               /* los agudos, más bajos: molestan antes */
  } else {
    const medido = S.vista === 'muestras' && S.sonido === 'b', esp = medido ? S.mue.rec : S.esp, on = S.vista === 'curva' && S.sonido === 'b' ? S.on : null;
    const P = Math.min(SONIDO.parciales, esp.A.length - 1), re = new Float32Array(P + 1), im = new Float32Array(P + 1);
    for (let k = 1; k <= P; k++) { const A = esp.A[k]; if (!A || (on && !on[k])) continue; re[k] = A * Math.sin(esp.F[k]); im[k] = A * Math.cos(esp.F[k]); }
    AU.osc.setPeriodicWave(c.createPeriodicWave(re, im, { disableNormalization: true }));
    AU.osc.frequency.setTargetAtTime(SONIDO.nota, now, .01);
  }
  AU.gain.gain.setTargetAtTime(vol, now, .03);
}
function callar() { if (AU.gain) AU.gain.gain.setTargetAtTime(0, AU.ctx.currentTime, .03); }
document.addEventListener('visibilitychange', () => { if (document.hidden && S.sonido) sonar(S.sonido); });

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su escena. Lo que el visitante tenía en las dos salas, con lo que podía deshacer, se guarda aparte
   mientras dura (S.antes), y vuelve al cerrarlo, a mitad o al final */
const cartela = $('#cartela');
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.antes = { vista: S.vista, ult2: S.ult2, r: S.r, m: S.m, filtro: S.filtro, fase: S.fase, play: S.play, trazo: foto(), hist: HIST.slice() }; }
  S.paso = i;
  if (p.forma) ponerForma(p.forma);
  if (p.n != null) setN(p.n);
  if (p.r != null) S.r = p.r;
  if (p.m != null) S.m = p.m;
  if (p.filtro != null) S.filtro = p.filtro;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d) + (i === 0 && S.propio ? ' ' + T.ui['recorrido.guarda'] : ''));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); sincronizar(); setVista(p.vista);
  if (nuevo) $('#c-next').focus({ preventScroll: true });    /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, trazo, hist, ...mio } = S.antes, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { antes: null, paso: -1 }); reponer(trazo); HIST.splice(0, HIST.length, ...hist); sincronizar();
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre (#muestras&m=12). f: forma en pantalla; t:
   el trazo del visitante; n: armónicos; q: barras que no siguen al deslizador; r: frecuencia del tono; m: muestras por
   ciclo; filtro; u: el paso de la sala 2 en que se dejó. En la dirección, que es lo que se copia, va solo lo que se ve:
   lo de esa vista (SUYO) y, del trazo, si es la forma en pantalla. Con todo (estado(true)) se guarda en localStorage y en
   la entrada del historial, que no se comparte: así, al volver o al recargar no se pierde nada. Un enlace con lo de todas,
   como los de antes, se lee entero; lo que le falta o no vale lo pone la escena de partida, y la dirección pasa a decir lo
   que se ve. */
const SUYO = { curva: ['f', 't', 'n', 'q'], tono: ['r'], muestras: ['f', 't', 'm', 'filtro'] };
function estado(todo) {
  const p = [S.vista], q = [], pon = (k, v) => { if (todo === true || SUYO[S.vista].includes(k)) p.push(k + '=' + v); };
  if (S.forma !== 'trazo') pon('f', S.forma);
  if (S.propio && (todo === true || S.forma === 'trazo')) pon('t', MAT.codificar(S.mio));
  if (S.n !== N_INICIAL) pon('n', S.n);
  for (let k = 1; k <= BARRAS.ancha; k++) if (!!S.on[k] !== (k <= S.n)) q.push(k);
  if (q.length) pon('q', q.join('.'));
  if (S.r !== TONO.inicial) pon('r', S.r);
  if (S.m !== MUESTRAS.inicial) pon('m', S.m);
  if (S.filtro) pon('filtro', 1);
  if (todo === true && S.ult2 === 'muestras' && S.vista !== 'muestras') p.push('u=muestras');
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
function aplicar(o) {
  const y = o.t ? MAT.decodificar(o.t, N) : null; lapiz = arr = null; S.mio = y || Float64Array.from(INICIAL); S.propio = !!y;
  ponerForma(FORMAS.includes(o.f) ? o.f : 'trazo');
  setN(PASOS_N.includes(+o.n) ? +o.n : N_INICIAL);
  if (o.q) for (const s of o.q.split('.')) { const k = +s; if (Number.isInteger(k) && k >= 1 && k <= BARRAS.ancha) S.on[k] ^= 1; }
  const r = +o.r, m = +o.m;
  S.r = o.r != null && r >= TONO.min && r <= TONO.max ? +(Math.round(r / TONO.paso) * TONO.paso).toFixed(3) : TONO.inicial;
  S.m = Number.isInteger(m) && m >= MUESTRAS.min && m <= MUESTRAS.max ? m : MUESTRAS.inicial;
  S.filtro = o.filtro === '1'; S.vista = o.vista; S.ult2 = o.vista !== 'curva' ? o.vista : o.u === 'muestras' ? 'muestras' : 'tono';
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), todo = estado(true); if (s === S.hash && todo === S.todo) return; escribirHash(s, todo);
  try { if (!S.antes) localStorage.setItem(CLAVE, todo); } catch (e) {}      /* por donde pasa el recorrido no es donde se dejó */
}
function escribirHash(s, todo) { S.hash = s; S.todo = todo; try { history.replaceState(todo, '', '#' + s); } catch (e) {} }
/* la dirección pasa a decir lo que se ve: lo que pedía (pide) podía traer algo que no vale, o de otra sala */
function corregirHash(pide) { const s = estado(), todo = estado(true), h = history.state; S.hash = s; S.todo = todo; if (pide !== s || h && h !== todo) escribirHash(s, todo); }
const deLaDireccion = () => leer(typeof history.state === 'string' ? history.state : '') || leer(location.hash.slice(1));
/* un enlace que llega cierra lo que tape lo que trae; y el trazo que hubiera, que el enlace quita, vuelve con «Deshacer» */
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = deLaDireccion(); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); if (S.propio) apuntar(); aplicar(o); sincronizar(); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
const decirFase = () => rFase.setAttribute('aria-valuetext', F.pct(S.fase));      /* a quien no ve el dibujo, qué parte del ciclo lleva el cursor; de 0 a 1000 no dice nada */
function frame(t) {
  const dt = Math.min(.05, (t - S.lastT) / 1000 || 0); S.lastT = t;
  if (S.play && S.vista !== 'muestras' && !lapiz) { S.fase = (S.fase + dt / CICLO) % 1; S.dirty = true; }
  if (AU.pend) { AU.pend = false; afinar(); }
  if (S.dirty) {
    draw(); S.dirty = false;
    if ((!S.play || t - S.faseT > 90) && document.activeElement !== rFase) { rFase.value = Math.round(S.fase * 1000); decirFase(); S.faseT = t; }
  }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
let lapiz = null;                           /* dibujo o arrastre del cursor en curso */
function pinta(e) {                         /* lleva el trazo hasta el puntero, rellenando los puntos intermedios */
  const u = (e.clientX - G.x0) / (G.x1 - G.x0), v = clamp((G.yB - e.clientY) / G.amp, -MAT.TOPE, MAT.TOPE);
  const i1 = Math.round(u * N), i0 = lapiz.u == null ? i1 : Math.round(lapiz.u * N), d = Math.abs(i1 - i0), s = i1 >= i0 ? 1 : -1;
  for (let j = 0; j <= d; j++) S.y[(((i0 + j * s) % N) + N) % N] = d ? lapiz.v + (v - lapiz.v) * j / d : v;
  lapiz.u = u; lapiz.v = v;
}
const dentro = e => e.clientY >= G.top - 14 && e.clientY <= G.bot + 14 && e.clientX >= G.xL - 6 && e.clientX <= G.xR + 6;
function cursorA(e) { S.fase = clamp((e.clientX - G.x0) / (G.x1 - G.x0), 0, .9999); S.dirty = true; }
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || !dentro(e)) return;
  stage.setPointerCapture(e.pointerId); quitarPista();
  if (S.vista === 'tono') { lapiz = { id: e.pointerId, cursor: true }; S.play = false; pintarPlay(); cursorA(e); return; }
  apuntar(); hacerMio(); lapiz = { id: e.pointerId, u: null, v: 0 }; pinta(e);
  S.esp = MAT.analizar(S.y); recalc();
});
stage.addEventListener('pointermove', e => {
  if (!lapiz) stage.classList.toggle('fuera', !dentro(e));
  if (!lapiz || e.pointerId !== lapiz.id) return;
  if (lapiz.cursor) { cursorA(e); return; }
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const c of evs.length ? evs : [e]) pinta(c);
  S.esp = MAT.analizar(S.y); recalc();
});
function finLapiz(e) { if (lapiz && e.pointerId === lapiz.id) lapiz = null; }
stage.addEventListener('pointerup', finLapiz); stage.addEventListener('pointercancel', finLapiz);

/* el control principal de cada vista, para las flechas arriba y abajo */
function principal(d) {
  if (S.vista === 'curva') { const i = clamp((PASOS_N.indexOf(S.n) < 0 ? PASOS_N.findIndex(n => n >= S.n) : PASOS_N.indexOf(S.n)) + d, 0, PASOS_N.length - 1); setN(PASOS_N[i]); }
  else if (S.vista === 'tono') S.r = +clamp(Math.round((S.r + d * .05) * 20) / 20, TONO.min, TONO.max).toFixed(3);
  else S.m = clamp(S.m + d, MUESTRAS.min, MUESTRAS.max);
  sincronizar(); recalc();
}
function alternarPlay() { S.play = !S.play; pintarPlay(); quitarPista(); S.dirty = true; }
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]')) return;
  if (e.ctrlKey || e.metaKey || e.altKey) {
    /* los atajos son del navegador, salvo Ctrl + Z con «Deshacer» a la vista y algo que deshacer: pulsa ese botón. Si la
       tecla se queda pulsada no deshace más, que no hay manera de rehacer */
    const des = $('#b-des');
    if (/^z$/i.test(k) && !e.altKey && !e.shiftKey && (e.repeat || !des.disabled && des.offsetParent)) { if (!e.repeat) des.click(); e.preventDefault(); }
    return;
  }
  if (tag === 'input' && (e.target.type === 'range' ? /^(Arrow|Home|End|Page)/.test(k) : k === ' ')) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (k === '1') irAVista('curva');
  else if (k === '2') irAVista('tono');
  else if (k === '3') irAVista('muestras');
  else if (k === ' ') alternarPlay();
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { S.play = false; pintarPlay(); S.fase = ((S.fase + (e.shiftKey ? 1 / 8 : 1 / 64) * (k === 'ArrowRight' ? 1 : -1)) % 1 + 1) % 1; S.dirty = true; }
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1);
  else if (k === 's') sonar('b');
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
  const uno = S.vista !== 'curva'; if (uno) irAVista('curva'); else irASala2(); $(uno ? '#t-curva' : '#t-muestras').focus();
  e.preventDefault(); e.stopPropagation();
});
$('#t-curva').addEventListener('click', () => irAVista('curva'));
$('#t-muestras').addEventListener('click', irASala2);
$('#p-tono').addEventListener('click', () => irAVista('tono'));
$('#p-muestras').addEventListener('click', () => irAVista('muestras'));
$('#o-a').addEventListener('click', () => sonar('a'));
$('#o-b').addEventListener('click', () => sonar('b'));
rN.addEventListener('input', () => { setN(PASOS_N[+rN.value]); recalc(); });
rM.addEventListener('input', () => { S.m = +rM.value; recalc(); });
kFiltro.addEventListener('change', () => { S.filtro = kFiltro.checked; recalc(); });
rTono.addEventListener('input', () => { S.r = +clamp(+rTono.value, TONO.min, TONO.max).toFixed(3); if (+rTono.value !== S.r) rTono.value = S.r; recalc(); });
rFase.addEventListener('input', () => { quitarPista(); S.play = false; pintarPlay(); S.fase = Math.min(.9999, +rFase.value / 1000); decirFase(); S.dirty = true; });
dock.addEventListener('pointerdown', e => { if (S.mob && e.target.type === 'range') { S.lleva = true; encajar(); } });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { if (S.lleva) { S.lleva = false; lecturaEl.style.minHeight = ''; } });
$('#b-play').addEventListener('click', alternarPlay);
$('#b-des').addEventListener('click', () => { const f = HIST.pop(); if (f) { reponer(f); sincronizar(); recalc(); } });
$('#b-cero').addEventListener('click', () => { apuntar(); reponer({ forma: 'trazo', mio: INICIAL, propio: false, n: N_INICIAL, on: S.on }); setN(N_INICIAL); sincronizar(); recalc(); });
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
addEventListener('resize', measure);
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, la leyenda, el aviso de idioma al
   cerrarlo): cuando pasa, se vuelve a medir */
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
  montarControles(); setN(N_INICIAL); ponerForma('trazo');
  const partida = estado(true), pide = location.hash.slice(1); let o = deLaDireccion();
  if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o); if (pide || estado(true) !== partida) quitarPista(true);
  sincronizar(); setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
