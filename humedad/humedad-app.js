/* Lógica de «Relativa a qué». Sin texto: lo que se lee está en humedad-textos.<idioma>.js; la física, en humedad-fis.js, y lo
   que la exposición elige enseñar, en humedad-data.js. El dibujo va en un único lienzo; los mandos son DOM. */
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
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Los gramos que salen de
   la cuenta van con un decimal, que es un grano; el agua que se pone en la caja, que va de cinco en cinco gramos, sin él. Una
   temperatura de un mando va como la marca su casilla («20 °C», «22,5 °C»); una calculada (el punto de rocío, el momento en que
   se acaba el plato), siempre con un decimal. Los porcentajes, sin decimales, salvo el que sin llegar al 100 % se redondearía a
   él, o a cero: ese lleva uno (HUM.porCiento). */
const F = BASEFMT(T.lang), prose = F.prose;
const gr = x => F.withUnit(F.fixed(x, 1), 'g');
const gr0 = x => F.withUnit(F.fixed(x, 0), 'g');
const tc = x => F.fmtTemp(x, Number.isInteger(x) ? 0 : 1);
const tc1 = x => F.fmtTemp(x, 1);
const pc = x => { const [v, d] = HUM.porCiento(x); return F.pct(v / 100, d); };

/* ---------- datos ---------- */
const TINTE = { caja: '#5ee0ff', aire: '#ffd166' };       /* acento de cada sala */
const VAPOR = '#5ee0ff', AGUA_C = '#5fb3ff', MARCA = '#ffd166', TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)';
/* El fondo de la página, que cambia con el tema del sistema. De ese color van la placa de un rótulo y el cerco de una
   marca: así solo se nota lo que tapan. */
let FONDO = '#05081a';
const leeFondo = () => { FONDO = getComputedStyle(document.documentElement).getPropertyValue('--void').trim() || FONDO; };
leeFondo();
const SITIO = 'rgba(238,240,255,.17)', FALTA = 'rgba(238,240,255,.34)', LINEA = 'rgba(255,255,255,.14)', BORDE = 'rgba(238,240,255,.5)';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'humedad:estado';

/* ---------- estado ---------- */
/* Lo que guarda la página son las casillas de los mandos. Sala 1: t, la temperatura de la caja; agua, los gramos que tiene
   dentro; sin, si se le ha sacado el aire. Sala 2: t1 y h1, la temperatura y la humedad relativa del aire «aquí»; t2, la
   temperatura «allí». mio, lo que había al abrir el recorrido; hash y todo, lo que dice la dirección y lo que se guarda con
   ella; dicho, lo último que se ha dicho en voz alta, o está por decir. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  t: INICIAL.t, agua: INICIAL.agua, sin: INICIAL.sin,
  t1: INICIAL.t1, h1: INICIAL.h1, t2: INICIAL.t2,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* lo que se deduce del estado: c, la escena de la sala 1; r, la de la sala 2 (HUM.escenaCaja y HUM.escenaAire dicen qué
   llevan); caso, el ejemplo que coincide con los tres mandos de la sala 2, si alguno */
const D = { c: null, r: null, caso: null };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { c: null, a: null, gr: null };            /* dónde va cada cosa del dibujo; gr, la gráfica que se está viendo */

/* ---------- modelo ---------- */
function derivar() {
  D.c = HUM.escenaCaja(S.t, S.agua, S.sin, TEMP.paso, GRANO);
  D.r = HUM.escenaAire(S.t1, S.h1, S.t2, TEMP.paso, GRANO);
  D.caso = (CASOS.find(k => k.t1 === S.t1 && k.h1 === S.h1 && k.t2 === S.t2) || {}).id || null;
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en humedad-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (humedad-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan: los
   primeros, en columna, donde la caja y la gráfica van una encima de otra y piden el sitio antes; los segundos, en las
   otras dos. La lectura tiene el alto fijo en cada paso, así que mover un mando no cambia el tamaño del dibujo.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una columna que
   llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = [['ap1', 290, 200], ['ap2', 286, 175], ['ap3', 240, 150], ['ap4', 150, 150]];
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO.map(a => a[0])); escribir(frases); }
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
  if (hint) { const c = L.c; hint.style.top = Math.max(G.top + 4, G.bot - 42) + 'px'; hint.dataset.evita = [c.bx, c.by, c.bx + c.s, c.by + c.s].map(Math.round).join(); }
  if (apretar !== true) elegidasALaVista();      /* la fila de fichas puede haberse estrechado */
  S.dirty = true;
}
/* Reparte el hueco. Sala 1: la caja (lado s, en bx, by), las cifras (desde nx, ny, con nw de ancho) y la gráfica (gr). Si la
   pantalla es ancha, cifras, caja y gráfica en fila; si es baja, caja, cifras y gráfica; si no, la caja con las cifras al
   lado y la gráfica debajo, si queda alto para ella. Sala 2: las dos cajas (lado s, en ax y bx, a la altura by), con sus
   cabeceras encima (cab) y sus pies debajo, y la gráfica igual que en la sala 1. La segunda caja puede crecer hasta un 5 %:
   se le guarda el sitio. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, baja = h < 250, ancha = !baja && w >= 860;
  {
    let s, bx, by, nx, ny, nw, gr = null, hasta;
    if (ancha) {
      s = Math.max(24, Math.min(h - 46, 400, w * .3)); nw = Math.min(250, w * .22) - 18;
      const gw = Math.min(640, w - nw - 18 - s - 46), x0 = G.xL + (w - nw - 18 - s - 46 - gw) / 2;
      nx = x0; bx = x0 + nw + 18; by = G.top + (h - s - 40) / 2; ny = by + 6; gr = [bx + s + 46, by, gw, s]; hasta = gr[0] - 10;
    } else if (baja) {
      s = clamp(h - 20, 24, 210); bx = G.xL; by = G.top; nx = bx + s + 16; ny = by + 2; nw = Math.min(170, G.xR - nx);
      const gx = nx + nw + 14; if (G.xR - gx >= 180) gr = [gx, G.top, Math.min(560, G.xR - gx), h]; hasta = gr ? gx - 8 : G.xR;
    } else {
      const conGr = h - 44 - 84 >= 100;      /* la gráfica pide 84 px de alto, y no se pone si a la caja le deja menos de 100 */
      s = Math.max(24, Math.min(w * .52, 300, conGr ? h - 44 - 84 : h - 34));
      bx = G.xL; by = G.top; nx = bx + s + 14; ny = by + 2; nw = G.xR - nx; hasta = G.xR;
      if (conGr) gr = [G.xL, by + s + 44, w, Math.min(320, h - 44 - s)];
    }
    L.c = { s, bx, by, nx, ny, nw, gr, hasta, baja, grande: ancha ? 64 : baja ? 40 : 46 };
  }
  {
    let s, ax, bx, by, cab, gr = null;
    if (ancha) {
      cab = 86; s = Math.max(24, Math.min(h - cab - 50, 300, w * .24));
      const gw = Math.min(640, w - 20 - s - 90 - s * 1.1 - 50), x0 = G.xL + (w - 20 - s - 90 - s * 1.1 - 50 - gw) / 2;
      ax = x0 + 20; bx = ax + s + 90; by = G.top + cab + Math.max(0, (h - cab - 50 - s) / 2); gr = [bx + s * 1.1 + 50, by - 30, gw, s + 30];
    } else if (baja) {
      cab = 42; s = clamp(h - cab - 36, 24, 150); ax = G.xL; bx = ax + s + 56; by = G.top + cab;
      const gx = bx + Math.max(s * 1.08, 110) + 22; if (G.xR - gx >= 180) gr = [gx, G.top, Math.min(560, G.xR - gx), h];
    } else {
      cab = 50; const conGr = h - cab - 46 - 80 >= 84;      /* aquí la gráfica pide 80 px, y las cajas, 84 */
      s = Math.max(24, Math.min((w - 40) / 2.08, 300, conGr ? h - cab - 46 - 80 : h - cab - 40));
      ax = G.xL; bx = G.xR - s * 1.08; by = G.top + cab; if (conGr) { const gh = Math.min(300, h - cab - 46 - s); gr = [G.xL, G.bot - gh, w, gh]; }
    }
    L.a = { s, ax, bx, by, gr, baja, grande: ancha ? 46 : baja ? 26 : 32 };
  }
}

/* ---------- los granos ---------- */
/* Cada grano es GRANO gramos de agua. Los sitios del aire salen de una sucesión que reparte por igual cualquier principio
   de la lista: así, con más o menos granos, ninguno cambia de sitio y los que faltan para el 100 % son los sitios
   siguientes. Los del plato se apilan en filas desde el fondo; los del rocío, por las paredes, capa a capa. Todo en
   unidades de caja, de 0 a 1. */
const AL = [.7548776662466927, .5698402909980532], frac = x => x - Math.floor(x);
const PLATO = { x0: .14, x1: .86, base: .955, paso: .0235 };
function sitio(i, conPlato) {
  const u = frac(.5 + (i + 1) * AL[0]), v = frac(.5 + (i + 1) * AL[1]);
  return [.045 + u * .91, .045 + v * (conPlato ? .62 : .91)];
}
function enPlato(k) {                          /* k = 0 es el grano del fondo */
  const cols = Math.floor((PLATO.x1 - PLATO.x0) / PLATO.paso), f = Math.floor(k / cols), c = k % cols;
  return [PLATO.x0 + (c + .5 + (f % 2 ? .5 : 0)) * PLATO.paso - (f % 2 && c === cols - 1 ? cols * PLATO.paso : 0), PLATO.base - (f + .5) * PLATO.paso * .9];
}
function enPared(k) {
  const p = .026, lado = Math.floor(.94 / p), capa = Math.floor(k / (3 * lado)), r = k % (3 * lado), d = .03 + capa * p * .9;
  if (r < lado) return [d, .97 - (r + .5) * p];
  if (r < 2 * lado) return [.03 + (r - lado + .5) * p, 1 - d];
  return [1 - d, .97 - (r - 2 * lado + .5) * p];
}
/* Un grupo de granos: los nAire primeros, en el aire; los demás, en el plato (conPlato) o en las paredes. Cada grano va
   hacia su sitio sin saltos y, en el aire, se mece un poco, con un vaivén que sale de su número y no del azar. ya: sin
   viaje, cada uno a su sitio */
function Grupo(conPlato) { this.conPlato = conPlato; this.g = []; this.n = -1; this.nAire = -1; }
Grupo.prototype.poner = function (n, nAire, ya) {
  const g = this.g;
  while (g.length < n) { const i = g.length, d = this.conPlato ? enPlato(0) : sitio(i, false); g.push({ x: d[0], y: d[1], f: frac(i * .6180339887) * TAU, w: .6 + frac(i * .4142135624) * .9 }); }
  g.length = n;
  for (let i = 0; i < n; i++) {
    const d = i < nAire ? sitio(i, this.conPlato) : this.conPlato ? enPlato(n - 1 - i) : enPared(i - nAire);
    g[i].tx = d[0]; g[i].ty = d[1]; g[i].aire = i < nAire;
    if (ya) { g[i].x = d[0]; g[i].y = d[1]; }
  }
  this.n = n; this.nAire = nAire;
};
Grupo.prototype.mover = function (dt) {
  const k = 1 - Math.exp(-dt / 140); let m = false;
  for (const p of this.g) { const dx = p.tx - p.x, dy = p.ty - p.y; if (Math.abs(dx) + Math.abs(dy) > 4e-4) { p.x += dx * k; p.y += dy * k; m = true; } else { p.x = p.tx; p.y = p.ty; } }
  return m;
};
const G1 = new Grupo(true), GA = new Grupo(false), GB = new Grupo(false);
/* pone en cada grupo los granos de la escena; al abrir, y sin movimiento, cada uno aparece en su sitio */
function granos() {
  const ya = reduced || !S.listo, c = D.c, r = D.r;
  if (G1.n !== c.n || G1.nAire !== c.nAire) G1.poner(c.n, c.nAire, ya);
  if (GA.n !== r.n) GA.poner(r.n, r.n, ya);
  if (GB.n !== r.n || GB.nAire !== r.nAire2) GB.poner(r.n, r.nAire2, ya);
}

/* ---------- dibujo ---------- */
let reloj = 0, puestos = [];                     /* el instante del fotograma y los rótulos que ya lleva escritos */
const fuente = (px, peso, display) => { ctx.font = `${peso || 500} ${px}px ${display ? FD : FT}`; };
const ancho = s => ctx.measureText(s).width;
function punto(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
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
/* de una lista que va de más larga a más corta, la primera que se deja escribir */
const escribeUna = (l, x, y, o) => l.some(s => escribe(s, x, y, o));
/* dos renglones, o ninguno: medio aviso no dice nada */
function escribeDos(a, b, x, y, alto, o) {
  if (!escribe(a, x, y, { ...o, prueba: true }) || !escribe(b, x, y + alto, { ...o, prueba: true })) return false;
  escribe(a, x, y, o); return escribe(b, x, y + alto, o);
}
/* la cifra grande de la escena: siempre se escribe, con el cuerpo más grande, hasta px, con el que cabe en w */
function cifra(s, x, y, px, w, col) {
  fuente(px, 800, true); const a = ancho(s); if (a > w) px = Math.max(18, Math.floor(px * w / a));
  fuente(px, 800, true); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y + px * .8);
  puestos.push([x - 2, y, x + ancho(s) + 2, y + px * .9]); return px;
}
/* el color del fondo de una caja dice su temperatura: del azul de los 0 °C al granate de los 40 */
const mezcla = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const fondoCaja = t => 'rgb(' + mezcla([10, 22, 58], [58, 24, 34], clamp((t - TEMP.min) / (TEMP.max - TEMP.min), 0, 1)).join(',') + ')';

/* Una caja de lado s con sus granos: apagados, los sitios del aire que no tienen grano (de nAire a nSitios); encendidos, los
   que están en el aire; de otro azul, los del plato o los del rocío. Sin aire, lleva un filete de puntos por dentro. */
function caja(x, y, s, t, grupo, nSitios, sinAire) {
  const r = Math.max(1.6, s / 92);
  ctx.fillStyle = fondoCaja(t); ctx.strokeStyle = BORDE; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, s, s, Math.max(0, Math.min(14, s / 12))); ctx.fill(); ctx.stroke();
  if (sinAire) { ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(238,240,255,.3)'; ctx.beginPath(); ctx.roundRect(x + 5, y + 5, Math.max(2, s - 10), Math.max(2, s - 10), Math.max(0, Math.min(10, s / 14))); ctx.stroke(); ctx.setLineDash([]); }
  if (grupo.conPlato) {
    const p0 = x + (PLATO.x0 - .035) * s, p1 = x + (PLATO.x1 + .035) * s, pb = y + (PLATO.base + .012) * s;
    ctx.strokeStyle = 'rgba(238,240,255,.55)'; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(p0 - .02 * s, pb - .06 * s); ctx.lineTo(p0, pb); ctx.lineTo(p1, pb); ctx.lineTo(p1 + .02 * s, pb - .06 * s); ctx.stroke();
  }
  ctx.fillStyle = SITIO; ctx.beginPath();
  for (let i = grupo.nAire; i < nSitios; i++) { const d = sitio(i, grupo.conPlato); ctx.moveTo(x + d[0] * s + r * .86, y + d[1] * s); ctx.arc(x + d[0] * s, y + d[1] * s, r * .86, 0, TAU); }
  ctx.fill();
  const amp = reduced ? 0 : .011;
  for (const enAire of [false, true]) {
    ctx.fillStyle = enAire ? VAPOR : AGUA_C; ctx.beginPath();
    for (const p of grupo.g) {
      if (p.aire !== enAire) continue;
      let gx = p.x, gy = p.y;
      if (enAire) { gx += amp * Math.sin(p.f + reloj * p.w * .0016); gy += amp * Math.cos(p.f * 1.7 + reloj * p.w * .0013); }
      gx = clamp(gx, .03, .97); gy = clamp(gy, .03, .97);
      ctx.moveTo(x + gx * s + r, y + gy * s); ctx.arc(x + gx * s, y + gy * s, r, 0, TAU);
    }
    ctx.fill();
  }
}

/* Los ejes de la gráfica: gramos de vapor por metro cúbico frente a la temperatura. Devuelve dónde cae cada valor y deja en
   L.gr por dónde va el eje de las temperaturas, que es lo que mide el arrastre que empieza sobre ella. Las cifras de los
   ejes, primero las de los extremos. */
function ejes([x, y, w, h]) {
  const ml = 30, mb = 20, mt = 6, mr = 10, T0 = TEMP.min, T1 = TEMP.max, X = t => x + ml + (w - ml - mr) * (t - T0) / (T1 - T0), Y = g => y + h - mb - (h - mb - mt) * g / GRAFICA.gMax;
  const z = [x - 2, y - 2, x + w + 2, y + h + 2];
  L.gr = { x0: X(T0), x1: X(T1), y, h };
  ctx.lineWidth = 1; ctx.strokeStyle = LINEA;
  for (const g of GRAFICA.marcasG) { linea(X(T0), Y(g) + .5, X(T1), Y(g) + .5); escribe(F.fixed(g, 0), X(T0) - 6, Y(g) + 4, { px: 11, col: TENUE, al: 'right', zona: z }); }
  const m = GRAFICA.marcasT, pon = (t, o) => escribe(tc(t), X(t), y + h - 5, { px: 11, col: TENUE, al: t === T0 ? 'left' : t === T1 ? 'right' : 'center', zona: z, ...o });
  /* las de la temperatura: todas si caben; si no, una sí y otra no; si no, los extremos. Se mira antes de escribir ninguna */
  const caben = l => { const antes = puestos.length, si = l.every(t => pon(t, { prueba: true, reserva: true })); puestos.length = antes; return si; };
  for (const t of [m, m.filter((t, i) => i % 2 === 0), [m[0], m[m.length - 1]]].find(caben) || []) pon(t);
  return { X, Y, z, x: x + ml, y, w: w - ml - mr, h };
}
function curva(E, f, a, b, col, grueso, trazo) {
  if (!(b > a)) return;
  ctx.strokeStyle = col; ctx.lineWidth = grueso; ctx.setLineDash(trazo || []); ctx.beginPath();
  const n = 80; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; if (i) ctx.lineTo(E.X(t), E.Y(f(t))); else ctx.moveTo(E.X(t), E.Y(f(t))); }
  ctx.stroke(); ctx.setLineDash([]);
}
const marca = (x, y, col) => { punto(x, y, 6, FONDO); punto(x, y, 4.5, col); };

/* Sala 1: la caja, sus cifras y la gráfica. La cifra grande es la humedad relativa, y debajo va su nivel: es calculada. */
function dibCaja() {
  const c = D.c, o = L.c, { s, bx, by, nx, ny, nw } = o, zn = [nx - 2, G.top, nx + nw, G.bot];
  caja(bx, by, s, c.t, G1, c.nSitios, S.sin);
  const zb = [bx, by, o.hasta, G.bot], bajo = S.sin ? [T.ui['cv.caja.sin'], T.ui['cv.caja.sin.c']] : [T.ui['cv.caja'], T.ui['cv.caja.c']];
  if (escribeUna(bajo, bx + 2, by + s + 16, { px: 11.5, col: TENUE, zona: zb }) && !o.baja) escribe(prose(T.f.cvGrano(gr(GRANO))), bx + 2, by + s + 31, { px: 11.5, col: TENUE, zona: zb });
  /* las cifras */
  const px = cifra(pc(c.hr), nx, ny, o.grande, nw, TINTA), t = c.justo ? tc1(c.t) : tc(S.t);
  let y = ny + px * .8 + 18;
  escribe(T.ui['cv.hr'], nx, y, { px: 12.5, col: TENUE, zona: zn }); y += 16;
  escribeUna([prose(T.f.cvCalc(t)), T.ui['cv.calculada']], nx, y, { px: 12.5, col: TENUE, zona: zn }); y += 25;
  const fila = (col, val, l) => {
    if (!escribe(val, nx + 16, y, { px: 14, peso: 600, zona: zn })) return;
    fuente(14, 600); const w = ancho(val); punto(nx + 5, y - 4.5, 4, col);
    escribeUna(l, nx + 16 + w + 6, y, { px: 12.5, col: TENUE, zona: zn }); y += 22;
  };
  const entera = c.justo || c.seca;
  fila(VAPOR, entera ? gr0(S.agua) : gr(c.dice.aire), [S.sin ? T.ui['cv.vapor'] : T.ui['cv.enaire']]);
  fila(AGUA_C, entera ? gr0(0) : gr(c.dice.plato), [T.ui['cv.enplato']]);
  if (c.seca) fila(FALTA, gr(c.dice.falta), [prose(T.ui['cv.faltan']), T.ui['cv.faltan.c']]);
  else if (!o.baja) { y += 6; if (c.justo) escribeDos(T.ui['cv.acaba'], T.ui['cv.acaba2'], nx, y, 16, { px: 12, col: MARCA, zona: zn }); else escribeDos(T.ui['cv.mientras'], prose(T.ui['cv.mientras2']), nx, y, 16, { px: 12, col: TENUE, zona: zn }); }
  /* la gráfica: de trazos, lo que habría con agua de sobra; de color, lo que hay en el aire de esta caja; rellena, el agua
     que queda en el plato */
  L.gr = null; if (!o.gr) return;
  const E = ejes(o.gr), f = u => HUM.tope(u, S.sin), fa = u => Math.min(S.agua, f(u)), fin = isFinite(c.fin) ? c.fin : TEMP.min, G_MAX = GRAFICA.gMax;
  if (fin > TEMP.min) {
    const tf = Math.min(fin, TEMP.max); ctx.fillStyle = 'rgba(95,179,255,.2)'; ctx.beginPath(); ctx.moveTo(E.X(TEMP.min), E.Y(S.agua));
    for (let i = 0; i <= 40; i++) { const u = TEMP.min + (tf - TEMP.min) * i / 40; ctx.lineTo(E.X(u), E.Y(fa(u))); }
    ctx.lineTo(E.X(tf), E.Y(S.agua)); ctx.closePath(); ctx.fill();
  }
  curva(E, f, TEMP.min, TEMP.max, 'rgba(238,240,255,.55)', 1.2, [4, 4]);
  ctx.strokeStyle = TENUE; ctx.lineWidth = 1; ctx.setLineDash([2, 4]); linea(E.X(TEMP.min), E.Y(S.agua), E.X(TEMP.max), E.Y(S.agua)); ctx.setLineDash([]);
  curva(E, fa, TEMP.min, TEMP.max, VAPOR, 2.5);
  const x = E.X(c.t);
  ctx.strokeStyle = 'rgba(238,240,255,.35)'; ctx.lineWidth = 1; linea(x + .5, E.y + 4, x + .5, E.Y(0));
  if (c.seca) { ctx.strokeStyle = TINTA; ctx.setLineDash([1, 3]); linea(x + .5, E.Y(c.aire), x + .5, E.Y(Math.min(c.tope, G_MAX))); ctx.setLineDash([]); if (c.tope < G_MAX) { punto(x, E.Y(c.tope), 3.6, TINTA); punto(x, E.Y(c.tope), 2.3, FONDO); } }
  if (fin > TEMP.min && fin < TEMP.max) punto(E.X(fin), E.Y(S.agua), 3, MARCA);
  marca(x, E.Y(c.aire), VAPOR); puestos.push([x - 7, E.Y(c.aire) - 7, x + 7, E.Y(c.aire) + 7]);
  /* los rótulos, solo los que caben y por orden: la curva, el final del plato, el agua de la caja y el eje */
  const tr = GRAFICA.enCurva, o2 = { px: 11.5, fondo: true, zona: E.z };
  escribe(T.ui['cv.sobra'], E.X(tr) - 10, E.Y(f(tr)) - 2, { ...o2, al: 'right' });
  if (fin > TEMP.min && fin < TEMP.max && !c.justo) { const izq = fin > (TEMP.min + TEMP.max) * .7; escribe(T.ui['cv.fin'], E.X(fin) + (izq ? -6 : 6), E.Y(S.agua) + 16, { ...o2, col: MARCA, al: izq ? 'right' : 'left' }); }
  escribe(prose(T.f.cvEnCaja(gr0(S.agua))), E.X(TEMP.max), E.Y(S.agua) - 6, { ...o2, col: TENUE, al: 'right' });
  escribe(T.ui['cv.eje'], E.x + 4, E.y + 14, { px: 11, col: TENUE, fondo: true, zona: E.z });
}

/* Sala 2: el aire «aquí» y el mismo aire «allí», cada caja con su cifra encima y sus gramos debajo. La segunda caja cambia
   de tamaño con lo que ese aire se dilata o se encoge; su cifra es la calculada, y lo dice. */
function dibAire() {
  const r = D.r, o = L.a, { s, ax, bx, by } = o, lado = s * Math.cbrt(r.V), sube = Math.max(0, lado - s), k = CASOS.find(q => q.id === D.caso);
  const aqui = k ? T.lugares[k.id][0] : T.ui['cv.aqui'], alli = k ? T.lugares[k.id][1] : T.ui['cv.alli'], t2 = r.justo ? tc1(r.t2) : tc(S.t2);
  caja(ax, by, s, S.t1, GA, r.nSitios1, false);
  caja(bx, by + s - lado, lado, r.t2, GB, r.nSitios2, false);
  /* la flecha */
  const f0 = ax + s + 10, f1 = bx - 10, fy = by + s / 2;
  if (f1 - f0 > 14) { ctx.strokeStyle = TENUE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(f0, fy); ctx.lineTo(f1, fy); ctx.moveTo(f1 - 6, fy - 5); ctx.lineTo(f1, fy); ctx.lineTo(f1 - 6, fy + 5); ctx.stroke(); }
  /* las cabeceras: la cifra, y debajo de dónde es; la de «allí» lleva su nivel, que no se quita aunque no quepa lo demás */
  const za = [ax - 2, G.top, bx - 8, G.bot], zb = [bx - 2, G.top, G.xR, G.bot], sub = o.baja ? 0 : 16, pq = o.baja ? 11 : 12;
  const yb = by - sube - 12 - sub;
  cifra(pc(S.h1), ax, by - 12 - sub - o.grande * .8, o.grande, bx - 12 - ax, TENUE);
  cifra(pc(r.hr), bx, yb - o.grande * .8, o.grande, G.xR - bx, TINTA);
  if (!o.baja) {
    escribeUna([prose(T.f.cvAqui(aqui, tc(S.t1))), tc(S.t1)], ax, by - 8, { px: pq, col: TENUE, zona: za });
    escribeUna([prose(T.f.cvAlli(alli, t2)), prose(T.f.cvAlliC(t2)), T.ui['cv.calculada']], bx, by - sube - 8, { px: pq, col: TENUE, zona: zb });
  }
  /* los pies: los gramos son los de los granos dibujados (`dice`), y lo que falta se dice donde hay algún grano apagado */
  const py = by + s + 16, d = r.dice, g = gr(d.agua), pie = { px: 12, col: TENUE, zona: zb };
  escribe(prose(T.f.cvEnAire(g)), ax, py, { px: 12, col: TENUE, zona: za });
  if (r.nSitios1 > r.n) escribeUna([prose(T.f.cvFaltan(gr(d.falta1))), prose(T.f.cvFaltanC(gr(d.falta1)))], ax, py + 16, { px: 12, col: TENUE, zona: za });
  if (o.baja) {      /* dos renglones nada más: el nivel de la cifra y, si lo hay, el rocío; si no, el agua, que es la misma */
    escribeUna([prose(T.f.cvAlliC(t2)), T.ui['cv.calculada']], bx, py, pie);
    if (r.moja) escribe(prose(T.f.cvRocioG(gr(d.rocio))), bx, py + 16, { ...pie, px: 12.5, peso: 600, col: AGUA_C }); else escribe(prose(T.f.cvMismos(g)), bx, py + 16, pie);
  } else if (r.moja) { escribe(prose(T.f.cvEnAire(gr(d.aire2))), bx, py, pie); escribe(prose(T.f.cvRocioG(gr(d.rocio))), bx, py + 16, { ...pie, px: 12.5, peso: 600, col: AGUA_C }); }
  else { escribe(prose(T.f.cvMismos(g)), bx, py, pie); if (r.nSitios2 > r.n) escribeUna([prose(T.f.cvFaltan(gr(d.falta2))), prose(T.f.cvFaltanC(gr(d.falta2)))], bx, py + 16, pie); }
  /* la gráfica: de trazos, lo que habría con agua de sobra; de color, el camino de este aire, que sigue con la misma agua
     hasta su punto de rocío y, más frío, baja por la curva dejando lo que le sobra */
  L.gr = null; if (!o.gr) return;
  const E = ejes(o.gr), f = u => HUM.tope(u, false), cte = u => HUM.gramos(r.e, u), a = Math.min(S.t1, r.t2), b = Math.max(S.t1, r.t2);
  curva(E, f, TEMP.min, TEMP.max, 'rgba(238,240,255,.55)', 1.2, [4, 4]);
  const corte = r.moja ? clamp(r.td, a, b) : a;
  curva(E, cte, corte, b, VAPOR, 2.5); if (r.moja) curva(E, f, a, corte, AGUA_C, 2.5);
  const g2 = r.moja || r.justo ? f(r.t2) : cte(r.t2), hayRocio = isFinite(r.td) && r.td >= TEMP.min && r.td <= TEMP.max && S.h1 < 100;
  if (hayRocio) {
    const dx = E.X(r.td); ctx.strokeStyle = MARCA; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); linea(dx + .5, E.Y(f(r.td)), dx + .5, E.Y(0)); ctx.setLineDash([]);
    punto(dx, E.Y(f(r.td)), 3, MARCA);
  }
  marca(E.X(S.t1), E.Y(cte(S.t1)), TENUE); marca(E.X(r.t2), E.Y(g2), VAPOR);
  puestos.push([E.X(S.t1) - 7, E.Y(cte(S.t1)) - 7, E.X(S.t1) + 7, E.Y(cte(S.t1)) + 7], [E.X(r.t2) - 7, E.Y(g2) - 7, E.X(r.t2) + 7, E.Y(g2) + 7]);
  const tr = GRAFICA.enCurva, o2 = { px: 11.5, fondo: true, zona: E.z };
  escribe(T.ui['cv.sobra'], E.X(tr) - 10, E.Y(f(tr)) - 2, { ...o2, al: 'right' });
  if (hayRocio) { const s = prose(T.f.cvRocio(tc1(r.td))), dx = E.X(r.td), dy = E.Y(f(r.td)) - 9; if (!escribe(s, dx - 4, dy, { ...o2, col: MARCA, al: 'right' })) escribe(s, dx - 4, dy - 4, { ...o2, col: MARCA }); }
  escribe(T.ui['cv.eje'], E.x + 4, E.y + 14, { px: 11, col: TENUE, fondo: true, zona: E.z });
}
function draw() {
  ctx.clearRect(0, 0, S.W, S.H); puestos = [];
  if (S.vista === 'caja') dibCaja(); else dibAire();
}

/* ---------- interfaz: controles y lectura ---------- */
const rT = $('#r-t'), rAgua = $('#r-agua'), bSin = $('#b-sin'), rT1 = $('#r-t1'), rH1 = $('#r-h1'), rT2 = $('#r-t2'), lecturaEl = $('#lectura');
let CH = [];
function montarControles() {
  $('#casos').innerHTML = CASOS.map(k => `<button type="button" class="chipb" data-v="${k.id}" aria-pressed="false">${esc(T.casos[k.id])}</button>`).join('');
  CH = $$('#casos .chipb');
  for (const [r, m] of [[rT, TEMP], [rAgua, AGUA], [rT1, TEMP], [rH1, HUMEDAD], [rT2, TEMP]]) { r.min = m.min; r.max = m.max; r.step = m.paso; }
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rT.value = S.t; rAgua.value = S.agua; rT1.value = S.t1; rH1.value = S.h1; rT2.value = S.t2; }
/* en la fila de ejemplos, que en el móvil se desplaza de lado, deja a la vista el elegido */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
const elegidasALaVista = () => { for (const c of CH) if (c.getAttribute('aria-pressed') === 'true') aLaVista(c); };

/* La lectura, frase a frase y de más a menos necesaria. La primera es el titular, con la cifra de la escena y su nivel: toda
   humedad es calculada. En `breve` queda lo que se dice donde no cabe ni el titular, con la misma cifra y el mismo nivel. */
let breve = [];
function lectura() {
  if (S.vista === 'caja') {
    const c = D.c, h = pc(c.hr), s = [];
    if (c.justo) { breve = [T.f.cajaJustoB(h, tc1(c.t))]; s.push(T.f.cajaJusto(h, tc1(c.t)), T.f.cajaToda(gr0(S.agua), S.sin), T.ui['lec.desde']); }
    else if (c.seca) { breve = [T.f.cajaSecaB(h, gr0(S.agua), gr(c.dice.tope))]; s.push(T.f.cajaSeca(h, gr0(S.agua), gr(c.dice.tope), S.sin), T.f.cajaFaltan(tc(S.t), gr(c.dice.falta)), T.ui['lec.nigota']); }
    else { breve = [T.f.cajaAguaB(h, gr(c.dice.aire), gr(c.dice.plato), S.sin)]; s.push(T.f.cajaAgua(h, gr(c.dice.aire), gr(c.dice.plato), S.sin), T.ui['lec.mientras'], T.ui['lec.calentar']); }
    if (S.sin) s.splice(1, 0, T.ui['lec.sinaire']);
    breve = breve.map(prose); return s.map(prose);
  }
  const r = D.r, h1 = pc(S.h1), h2 = pc(r.hr), g = gr(r.dice.agua), s = [];
  const suRocio = S.h1 >= 100 ? T.ui['lec.yaesta'] : isFinite(r.td) ? T.f.aireRocio(tc1(r.td)) : T.ui['lec.bajocero'];
  if (r.igual) { breve = [T.f.aireIgualB(h1)]; s.push(T.f.aireIgual(h1), T.ui['lec.mueve'], suRocio); }
  else if (r.justo) { breve = [T.f.aireJustoB(h2, tc1(r.t2))]; s.push(T.f.aireJusto(h1, h2, tc1(r.t2)), T.f.aireLleva(g), T.ui['lec.empana']); }
  else if (r.moja) {
    const sobra = gr(r.dice.rocio), quedan = T.f.aireQuedan(tc(S.t2), gr(r.dice.aire2), g);
    if (h1 === h2) { breve = [T.f.aireMojaYaB(h2, sobra)]; s.push(T.f.aireMojaYa(h2, sobra), T.ui['lec.yaestaba'], quedan); }
    else { breve = [T.f.aireMojaB(h1, h2, sobra)]; s.push(T.f.aireMoja(h1, h2, sobra), T.f.aireLlega(tc1(r.td)), quedan); }
  } else {
    const cambia = (S.t2 > S.t1 ? T.f.aireSube : T.f.aireBaja)(tc(S.t2), gr(r.dice.tope2));
    if (h1 === h2) { breve = [T.f.aireCasiB(h2, g)]; s.push(T.f.aireCasi(h2, g), cambia, suRocio); }
    else { breve = [T.f.aireCambiaB(h1, h2, g)]; s.push(T.f.aireCambia(h1, h2, g), cambia, suRocio); }
  }
  breve = breve.map(prose); return s.map(prose);
}
/* Lo que está en el dibujo y no en la lectura ni en los controles, para quien no lo ve: cuánto es cada grano, lo que dice la
   curva de otras temperaturas y, en la sala 1, a cuál se acaba el plato de esta caja, si la lectura no lo está diciendo; en la
   2, cuánto más o cuánto menos ocupa el aire «allí». Es lo mismo en todas las pantallas, aunque en alguna no quepa su rótulo. */
function soloDibujo() {
  const sin = S.vista === 'caja' && S.sin, s = [T.f.masGrano(gr(GRANO)), T.f.masCurva(...MUESTRAS.flatMap(t => [gr(HUM.tope(t, sin)), tc(t)]))];
  if (S.vista === 'caja') { if (!D.c.justo && isFinite(D.c.fin)) s.push(T.f.masFin(gr0(S.agua), tc1(D.c.fin))); }
  else { const p = F.pct(Math.abs(D.r.V - 1)); if (p !== F.pct(0)) s.push((D.r.V > 1 ? T.f.masCrece : T.f.masMengua)(p)); }
  return s.map(prose);
}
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
  if (S.vista === 'caja') {
    const t = D.c.justo ? tc1(D.c.t) : tc(S.t), a = gr0(S.agua);
    txt($('#o-t'), t); rT.setAttribute('aria-valuetext', t);
    txt($('#o-agua'), a); rAgua.setAttribute('aria-valuetext', a);
    bSin.setAttribute('aria-pressed', S.sin);
  } else {
    const t1 = tc(S.t1), h1 = pc(S.h1), t2 = D.r.justo ? tc1(D.r.t2) : tc(S.t2);
    txt($('#o-t1'), t1); rT1.setAttribute('aria-valuetext', t1);
    txt($('#o-h1'), h1); rH1.setAttribute('aria-valuetext', h1);
    txt($('#o-t2'), t2); rT2.setAttribute('aria-valuetext', t2);
    for (const c of CH) { const on = c.dataset.v === D.caso; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  }
  granos();
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.setAttribute('aria-label', v === 'caja' ? T.ui['escena.caja'] : T.ui['escena.aire']);
  if (v !== VISTAS[0]) quitarPista();
  sincronizar(); derivar(); pintar(); measure(); recalc();
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y todo lo de ella. Es un paseo: al abrirlo se aparta lo que había en las dos salas (S.mio), que
   vuelve al cerrarlo o al terminarlo; mientras dura no se guarda nada. */
const SUYO = ['t', 'agua', 'sin', 't1', 'h1', 't2'];
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista }; for (const k of SUYO) S.mio[k] = S[k]; }
  S.paso = i;
  for (const k of SUYO) if (k in p) S[k] = p[k];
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
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash (#aire&t1=20&h1=50&t2=5), con lo
   de la sala que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las dos
   (todo): así, al volver o al recargar no se pierde nada. En la sala 1: t, la casilla de la temperatura; agua, los gramos, y
   sin=1, sin aire. En la 2: t1, h1 y t2. Lo que va en el enlace es la casilla del mando, no la temperatura justa que da la
   casilla del final del plato o la del punto de rocío: quien abre el enlace cae en la misma casilla y ve lo mismo.
   Este bloque no toca el documento: humedad-check.js lo ejecuta tal cual para comprobar que un enlace va y vuelve. */
/* <enlace> */
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v, si = (k, v) => { if (S[k] !== INICIAL[k]) p.push(k + '=' + v); };
  if (en('caja')) { si('t', S.t); si('agua', S.agua); si('sin', 1); }
  if (en('aire')) { si('t1', S.t1); si('h1', S.h1); si('t2', S.t2); }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Un número de un enlace va a la casilla más cercana de su mando; lo que se sale, al extremo, y lo que no es un número, y lo
   de la otra sala, no cuenta. todo: viene de la memoria o del historial, con lo de las dos salas */
const num = s => /^-?\d+(\.\d+)?$/.test(s || '') ? +s : null;
const aCasilla = (x, m) => clamp(HUM.casilla(clamp(x, m.min, m.max), m.paso), m.min, m.max);
function aplicar(o, todo) {
  const de = v => todo === true || o.vista === v, pon = (k, m, sala) => { const x = de(sala) ? num(o[k]) : null; S[k] = x === null ? INICIAL[k] : aCasilla(x, m); };
  S.vista = o.vista;
  pon('t', TEMP, 'caja'); pon('agua', AGUA, 'caja'); S.sin = de('caja') && o.sin === '1' ? true : INICIAL.sin;
  pon('t1', TEMP, 'aire'); pon('h1', HUMEDAD, 'aire'); pon('t2', TEMP, 'aire');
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
/* Los granos del aire se mecen: con movimiento, se dibuja cada fotograma; sin él, solo cuando algo cambia, y cada grano
   está ya en su sitio. */
let antes = 0;
function frame(t) {
  const dt = Math.min(60, Math.max(0, t - antes)); antes = t; reloj = t;
  const vivo = !reduced && !document.hidden;
  if (vivo) { if (S.vista === 'caja') G1.mover(dt); else { GA.mover(dt); GB.mover(dt); } }
  if (vivo || S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* un mando a su casilla: k, lo que mueve; m, sus límites y su paso */
function poner(k, x, m) { const v = aCasilla(x, m); if (v === S[k]) return; S[k] = v; quitarPista(); sincronizar(); recalc(); }
const ponerCaso = id => { const q = CASOS.find(c => c.id === id); if (!q) return; S.t1 = q.t1; S.h1 = q.h1; S.t2 = q.t2; sincronizar(); recalc(); };
const cambiarAire = () => { S.sin = !S.sin; quitarPista(); recalc(); };
/* El dibujo entero es un mando de temperatura: arrastrar de lado la sube o la baja (en la sala 2, la de «allí»). Sobre la
   gráfica, al paso de su eje, para que el punto vaya con el dedo; fuera de ella, el ancho del dibujo es el mando entero.
   Pulsar sin arrastrar no cambia nada. */
let arr = null;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const g = L.gr, sobre = g && e.clientX >= g.x0 - 30 && e.clientX <= g.x1 + 10 && e.clientY >= g.y && e.clientY <= g.y + g.h, k = S.vista === 'caja' ? 't' : 't2';
  arr = { id: e.pointerId, x: e.clientX, k, v: S[k], porPx: (TEMP.max - TEMP.min) / (sobre ? g.x1 - g.x0 : Math.max(160, G.xR - G.xL)) };
  try { stage.setPointerCapture(e.pointerId); } catch (err) {} stage.classList.add('tira');
});
stage.addEventListener('pointermove', e => { if (arr && e.pointerId === arr.id) poner(arr.k, arr.v + (e.clientX - arr.x) * arr.porPx, TEMP); });
function finArr(e) { if (arr && e.pointerId === arr.id) { arr = null; stage.classList.remove('tira'); } }
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

/* el control principal de cada sala (flechas arriba y abajo: la temperatura, con mayúsculas a saltos) y el secundario
   (izquierda y derecha: el agua de la caja o, en la sala 2, el ejemplo de al lado) */
function principal(d, mucho) { const k = S.vista === 'caja' ? 't' : 't2'; poner(k, S[k] + d * (mucho ? TEMP.salto : TEMP.paso), TEMP); }
function secundario(d) {
  if (S.vista === 'caja') { poner('agua', S.agua + d * AGUA.paso, AGUA); return; }
  const i = CASOS.findIndex(c => c.id === D.caso), j = i < 0 ? (d > 0 ? 0 : CASOS.length - 1) : i + d;
  if (j >= 0 && j < CASOS.length) ponerCaso(CASOS[j].id);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'caja', 2: 'aire' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') secundario(k === 'ArrowRight' ? 1 : -1);
  else if ((k === 'a' || k === 'A') && S.vista === 'caja') cambiarAire();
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
for (const [r, k, m] of [[rT, 't', TEMP], [rAgua, 'agua', AGUA], [rT1, 't1', TEMP], [rH1, 'h1', HUMEDAD], [rT2, 't2', TEMP]]) r.addEventListener('input', () => poner(k, +r.value, m));
bSin.addEventListener('click', cambiarAire);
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
/* Lo primero que se puede hacer. Solo en la escena de partida de la sala 1, que es donde hay un plato que agotar: quien llega
   por un enlace, o vuelve a donde lo dejó, ya sabe a qué viene. Se va con el primer cambio, o al rato, y no queda en la página */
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
