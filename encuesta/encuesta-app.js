(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mezcla = (a, b, f) => a + (b - a) * f, suave = f => f * f * (3 - 2 * f);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement, body = document.body;
const calma = matchMedia('(prefers-reduced-motion: reduce)');
/* txt escribe solo si el texto ha cambiado */
const escrito = new WeakMap();
const txt = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.textContent = s; } };

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. */
const F = BASEFMT(T.lang), prose = F.prose;
const ent = x => F.fixed(x, 0), dec = x => F.fixed(x, 1), pct = (x, d = 1) => F.pct(x / 100, d), muchas = n => F.fmtCount(n);
/* puntos de más o de menos, con su signo; y sin él */
const signo = x => (Math.round(x * 10) > 0 ? '+' : '') + dec(x), puntos = x => T.f.puntos(dec(Math.abs(x)), Math.round(Math.abs(x) * 10) === 10);
/* una de cada cuántas, con dos cifras: 5,9 es una de cada 6; 3 286, una de cada 3 300 */
const deCada = q => ent(Number((1 / q).toPrecision(2)));

/* ---------- datos ---------- */
const COL = { cian: '#5ee0ff', naranja: '#ff9a6a', ambar: '#ffd166', violeta: '#c4a6ff', gris: '#7f8ac0' };
const TINTE = { moneda: COL.ambar, encuesta: COL.cian, dos: COL.naranja };            /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.96)', TENUE = 'rgba(160,169,210,.98)', REJA = 'rgba(255,255,255,.1)', RAYA = 'rgba(238,240,255,.45)', FONDO = '#05081a';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'encuesta:estado';
/* los catálogos, sin prototipo, para validar lo que trae un enlace */
const porId = l => { const o = Object.create(null); for (const x of l) o[x.id] = x; return o; };
const PAIS = porId(PAISES), ANO = porId(CIS), FICHA = porId(FICHAS), MODO = porId(['tortilla', 'urnas'].map(id => ({ id }))), GRANDE = porId(GRANDES);
/* las encuestas de verdad, de menos a más gente, y si cada una cayó dentro de su margen: el que se publica, que es el de una
   opinión a medias */
const URNAS = ENC.urnas(TABLAS.urnas), DENTRO = URNAS.m.map((m, i) => Math.abs(URNAS.e[i]) <= ENC.margen(.5, m) ? 1 : 0);
/* la primera con n personas o más, y cuántas caen dentro desde ahí */
const desdeQue = n => { let a = 0, b = URNAS.n; while (a < b) { const m = (a + b) >> 1; if (URNAS.m[m] < n) a = m + 1; else b = m; } return a; };
const aciertan = i => { let c = 0; for (; i < URNAS.n; i++) c += DENTRO[i]; return c; };
/* lo que se fue cada una de las grandes, en puntos; de la revista se calcula con sus papeletas y con los votos */
const parte = ([a, b]) => 100 * b / (a + b), falloDe = g => g.votos ? parte(g.conto) - parte(g.votos) : g.e;
/* las tiradas inventadas: cuánta gente escribió cada serie, y cien personas que reparten como el total */
const ESCRITAS = ENC.cuentas(TABLAS.tiradas), QUIENES = ESCRITAS.reduce((a, b) => a + b, 0), comoSerie = n => n.toString(2).padStart(MONEDA.n, '0');
const medir = s => ({ s, larga: ENC.larga(s), cruces: ENC.cruces(s), rachas: ENC.rachas(s, MONEDA.racha) });
const GENTE = ENC.cuentas(TABLAS.gente).map(comoSerie).map(medir);
const conRacha = l => l.filter(q => q.larga >= MONEDA.racha).length, aMedias = l => l.filter(q => Math.abs(q.cruces - MONEDA.n / 2) <= 1).length;
/* lo mismo, de una moneda: cuentas exactas, en tanto por ciento */
const TOCA = { racha: 100 * ENC.pLarga(MONEDA.n, MONEDA.racha), medias: [5, 6, 7].reduce((s, k) => s + 100 * ENC.pmf(MONEDA.n, k, .5), 0), igual: QUIENES / 2 ** MONEDA.n };
/* los cortes que valen en cada sala */
const CORTES = ENC.CORTES, DESDES = CORTES.filter(n => n >= DESDE.min && n <= DESDE.max);
const cercano = (l, x) => { let m = 0; for (let i = 1; i < l.length; i++) if (Math.abs(Math.log(l[i] / x)) < Math.abs(Math.log(l[m] / x))) m = i; return m; };
/* el mando de quién contesta más: de -PASOS a PASOS; el signo dice de qué lado */
const PASOS = Math.round((RESPONDE.max - 1) / RESPONDE.paso), deMando = i => (i < 0 ? -1 : 1) * Math.round(100 + 100 * Math.abs(i) * RESPONDE.paso) / 100, aMando = r => Math.round((Math.abs(r) - 1) / RESPONDE.paso) * (r < 0 ? -1 : 1);
/* cuánto se va el embudo si los de un lado contestan r veces más, con la opinión a medias */
const irse = r => r < 0 ? -ENC.sesgo(.5, -r) : ENC.sesgo(.5, r);

/* ---------- estado ---------- */
/* Sala 1. t: las tiradas que ha escrito el visitante; ver: si ya se ven los muros; sm: la semilla de las cien series de la
   moneda; su, la de la que se tira suelta. Sala 2. se: la semilla; n, a cuánta gente se pregunta; p, la verdad, en %; pais; k,
   cuántas encuestas hay; sel, la que se señala. Sala 3. modo: la tortilla o las urnas; a y b, los dos años que se comparan; sd,
   la semilla de los pares; desde, el tamaño desde el que se cuentan las de verdad; r, cuántas veces más contestan los de un lado.
   foco: lo que enseña el recorrido; mio: lo que había antes de empezarlo; falta: la lectura se escribió sin saber aún lo que ha salido.
   voz, dicho, oido y eco: ver decir() */
const S = {
  W: 1, H: 1, mob: false, low: false, ancha: false, vista: 'moneda',
  t: '', ver: false, sm: INICIAL.moneda, su: INICIAL.tira,
  se: INICIAL.encuesta, n: INICIAL.n, p: INICIAL.p, pais: INICIAL.pais, k: INICIAL.k, sel: 0,
  modo: INICIAL.modo, a: INICIAL.a, b: INICIAL.b, sd: INICIAL.dos, desde: INICIAL.desde, r: INICIAL.r,
  ficha: null, foco: null, raton: null, paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, voz: 0, dicho: null, oido: ['', []], eco: '', cajas: [0, 0], remide: 0, falta: false,
};
/* Lo que se dibuja, que va detrás de lo que dice el estado hasta alcanzarlo. muro: cuántas series de la moneda han salido, de 0
   a 100; tira, cuántas caras de la tirada suelta; f: hasta cuánta gente (en logaritmos) han llegado las encuestas que salen de
   golpe, y g, la última; px y py: dónde está cada encuesta del montón; ir: cuánto se ha ido el embudo de las de verdad; pares,
   cuántos pares han salido; ab, las dos barras elegidas */
const V = { muro: MONEDA.muro, tira: MONEDA.n, f: 9, g: 9, px: new Float32Array(MAX), py: new Float32Array(MAX), ir: 0, pares: PARES, ya: true };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = {};                                        /* dónde va cada cosa: lo pone disponer() */
const visto = () => S.ver || S.t.length === MONEDA.n, numeroDe = s => parseInt(s, 2), habitantes = () => PAIS[S.pais].N;
const azarNuevo = no => { let s; do s = 1 + Math.floor(Math.random() * SEMILLAS); while (s === no); return s; };

/* ---------- las series de la moneda ---------- */
let muroDe = { clave: 0, l: [] };
const deMoneda = () => { if (muroDe.clave !== S.sm) muroDe = { clave: S.sm, l: Array.from({ length: MONEDA.muro }, (_, i) => medir(ENC.serie(S.sm, i, MONEDA.n))) }; return muroDe.l; };
const suelta = () => ENC.serie(S.su, MONEDA.muro, MONEDA.n);
/* las de racha más larga, primero; dentro de cada una, las más desiguales */
const ordena = l => l.slice().sort((a, b) => b.larga - a.larga || Math.abs(b.cruces - MONEDA.n / 2) - Math.abs(a.cruces - MONEDA.n / 2));

/* ---------- las encuestas ---------- */
/* Se calculan persona a persona según hacen falta, y lo hecho se guarda mientras no cambien la semilla, la verdad o el país */
let hechas = { clave: '', l: [] };
function encuestas() {
  const clave = [S.se, S.p, S.pais].join(); if (hechas.clave !== clave) hechas = { clave, l: [] };
  while (hechas.l.length < S.k) hechas.l.push(ENC.encuesta(S.se, hechas.l.length, Math.round(S.p / 100 * habitantes()), habitantes()));
  return hechas.l;
}
const fila = n => ENC.PUESTO.get(n), margen = (n = S.n) => ENC.margen(S.p / 100, n, habitantes());
/* cuántos puntos se va la encuesta h cuando lleva REJILLA[j] personas */
const seVa = (h, j) => 100 * h.v[j] / ENC.REJILLA[j] - S.p;
/* la última fila de la rejilla que no pasa de esa cantidad de gente, dada en logaritmos */
const filaHasta = lg => { const n = 10 ** lg + 1e-6; let a = 0, b = ENC.REJILLA.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (ENC.REJILLA[m] <= n) a = m; else b = m - 1; } return a; };
/* Lo que dan todas al parar en S.n: null hasta que se ha terminado de preguntar */
let dan = { clave: '', r: null };
const claveDan = () => [S.se, S.p, S.pais, S.k, S.n].join();
function resultados() {
  if (dan.clave === claveDan()) return dan.r; const l = encuestas(), j = fila(S.n); if (l.some(h => h.hechos <= j)) return null;
  const e = l.map(h => seVa(h, j)), m = margen() + 1e-9; return (dan = { clave: claveDan(), r: { e, dentro: e.filter(x => Math.abs(x) <= m).length, min: Math.min(...e), max: Math.max(...e), otro: S.p > 50 ? e.filter(x => S.p + x < 50 - 1e-9).length : 0 } }).r;
}

/* lo que han dado, si ya se sabe: mientras se pregunta, no */
const sabe = () => V.f < 9 || subiendo() ? null : resultados();

/* ---------- los pares ---------- */
let paresDe = { clave: '', l: [] };
const par = () => [ANO[S.a], ANO[S.b]].map(c => ({ n: c.n, p: c.con / 100 }));
function losPares() {
  const clave = [S.sd, S.a, S.b].join(); if (paresDe.clave !== clave) { const [a, b] = par(), d = 100 * (b.p - a.p); paresDe = { clave, l: ENC.pares(S.sd, a, b, PARES), d, q: ENC.separa(a, b, Math.abs(d) - REDONDEO) }; }
  return paresDe;
}

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en encuesta-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en filas;
   y en filas, si además es ancha, con las cifras a un lado del dibujo. Si aun así el dibujo se queda sin alto, la interfaz se
   aprieta por pasos: cada clase de APRIETO retira algo más (encuesta-styles.css dice qué) y se aplica cuando al dibujo le quedan
   menos píxeles de los que la acompañan en la lista de su sala, o en BAJO si es la baja. Al cambiar de tamaño, de sala o de parada
   se empieza de cero, y también tras cada cambio (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar ===
   true), no se afloja, para que la interfaz no baile. El aprieto se decide con la lectura entera y después se le quitan las frases
   que no quepan. En la disposición baja los controles van en una sola línea, y si no caben se retira algo por pasos (ESTRECHA); la
   cartela del recorrido va al lado del dibujo, en una columna que llega hasta el pie (--pie). */
const cv = $('#scene'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
let ctx = cv.getContext('2d'), dpr = 1;
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { moneda: [420, 380, 330, 280], encuesta: [390, 350, 300, 250], dos: [400, 360, 310, 260] }, BAJO = [300, 270, 240, 205], ANCHA = 980, ESTRECHA = ['es1', 'es2'], FILAS = $$('.dock .fila');
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low; S.ancha = S.W >= ANCHA && !S.low;
  root.classList.toggle('low', S.low); root.classList.toggle('ancha', S.ancha);
  if (apretar !== true) { root.classList.remove(...APRIETO, ...ESTRECHA); txt(lecturaEl, frases.join(' ')); if (S.low) ESTRECHA.some(c => FILAS.every(f => f.scrollWidth <= f.clientWidth + 1) || (root.classList.add(c), false)); }
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= (S.low ? BAJO : MINIMO[S.vista])[i]) return true; root.classList.add(c); });
  ajustarLectura();
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), mas = S.mob ? 0 : 6, lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)]; root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  G.top = top + 8; G.bot = Math.max(G.top + 60, bot - (S.mob ? 6 : 10)); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = (lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0)) - mas;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  /* el montón se coloca de golpe solo si se ha movido de sitio: lo que aún está cayendo, sigue cayendo */
  const sitio = S.vista + Object.values(G); disponer(); colocar(sitio !== L.sitio); L.sitio = sitio; S.dirty = true;
}

/* si ese borde ya no está donde se midió */
const movido = (el, lado, i) => Math.round(el.getBoundingClientRect()[lado]) !== S.cajas[i];

/* ---------- letra y trazos ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; }, titulo = px => { ctx.font = `700 ${px}px ${FD}`; };
const ancho = s => ctx.measureText(s).width;
function rotulo(s, x, y, col, al) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
/* lo mismo, encima de algo: con un borde oscuro que lo separa */
function rotuloSobre(s, x, y, col, al) { ctx.textAlign = al || 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,8,26,.88)'; ctx.strokeText(s, x, y); rotulo(s, x, y, col, al); }
/* de varias maneras de decir lo mismo, de la más larga a la más corta, la primera que cabe en w; si ninguna, nada */
const cabe = (lista, w) => [].concat(lista).map(prose).find(s => ancho(s) <= w) || '';
/* un texto en varios renglones de w como mucho; mide con la letra que esté puesta */
const renglones = (s, w) => { const l = ['']; for (const p of prose(s).split(' ')) { const u = l.length - 1, q = l[u] ? l[u] + ' ' + p : p; if (l[u] && ancho(q) > w) l.push(p); else l[u] = q; } return l; };
const linea = (x1, y1, x2, y2, col, g = 1, guion) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = g; ctx.setLineDash(guion || []); ctx.stroke(); ctx.setLineDash([]); };
const disco = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };
const aro = (x, y, r, col, g = 1.4) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = col; ctx.lineWidth = g; ctx.stroke(); };
const capsula = (x, y, w, h, relleno, borde, g = 1.2) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); if (relleno) { ctx.fillStyle = relleno; ctx.fill(); } if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = g; ctx.stroke(); } };
/* Una cifra grande y, debajo, lo que es: el rótulo de más peso de cada sala. Devuelve lo que ocupa de alto. s: la cifra, o varias maneras de
   decirla, de la más larga a la más corta; si no cabe ninguna, la última, más pequeña. lineas: [texto, color]. El texto es una lista de
   renglones, cada uno con una o varias maneras de decirlo, o un párrafo, que se parte en los que haga falta. Los párrafos se parten aquí, con
   su letra ya puesta: partidos antes, con la que hubiera, un renglón podía salir más ancho que su sitio, y entonces no se escribía. wc: el
   sitio de la cifra, si no es el de sus renglones */
function cifra(s, x, y, w, col, px, lineas, al, wc = w) {
  titulo(px); s = cabe(s, wc) || prose([].concat(s).pop()); const a = ancho(s); if (a > wc) titulo(px * wc / a); rotulo(s, x, y, col, al); let b = y; fuente(S.mob ? 12.5 : 13.5);
  for (const [t, c] of lineas) for (const r of Array.isArray(t) ? t.map(q => cabe(q, w)) : renglones(t, w)) if (r) { b += 18; rotulo(r, x, b, c || TENUE, al); }
  return b - y;
}
/* las marcas de un eje: [x, texto, color], por orden de preferencia. Cada una se escribe si no pisa a las ya puestas */
function marcas(lista, y, xL, xR) {
  const puestas = []; for (const [x, s, col, peso] of lista) {
    fuente(12, peso || 500); const w = ancho(s) / 2, c = clamp(x, xL + w, xR - w); if (Math.abs(c - x) > w + 2 || puestas.some(q => Math.abs(q[0] - c) < q[1] + w + 8)) continue;
    rotulo(s, c, y, col || TENUE, 'center'); puestas.push([c, w]);
  }
}

/* ---------- sala 1: la moneda ---------- */
/* Una cara es un disco lleno con una cabeza; una cruz, un aro con una cruz dentro. De lejos, lleno y hueco. giro: 1, de frente;
   0, de canto */
const CABEZA = new Path2D('M12.4 5.2c-3 0-5 2-5 4.6 0 .8-.9 1.9-1.2 2.6-.2.4.1.7.5.8l.8.2v1.5c0 .9.6 1.5 1.5 1.5h1.2l.2 2.4h5.4l-.2-3.4c1.2-1.1 1.9-2.6 1.9-4.4 0-3.4-2.2-5.8-5.1-5.8z');
function moneda(x, y, r, c, col, giro = 1) {
  const g = Math.max(1, r * .16); ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(.08, giro), 1);
  if (c === '0') { disco(0, 0, r, col); if (r >= 7) { ctx.scale(r / 10.5, r / 10.5); ctx.translate(-12, -12); ctx.fillStyle = FONDO; ctx.fill(CABEZA); } }
  else { aro(0, 0, r - g / 2, col, g); if (r >= 7) { const q = r * .42; ctx.lineCap = 'round'; linea(-q, 0, q, 0, col, g); linea(0, -q, 0, q, col, g); ctx.lineCap = 'butt'; } }
  ctx.restore();
}
/* Doce monedas en fila, con su racha más larga metida en una cápsula: amarilla si llega a las que se marcan en los muros. van:
   cuántas han caído; la que está en el aire gira */
function doce(s, x, y, p, r, van = MONEDA.n) {
  const m = medir(s), todas = van >= MONEDA.n, marca = todas ? ENC.rachas(s, Math.min(m.larga, MONEDA.racha)).filter(([a, b]) => b - a + 1 === m.larga || b - a + 1 >= MONEDA.racha) : [];
  for (const [a, b] of marca) { const si = b - a + 1 >= MONEDA.racha; capsula(x + a * p + (p / 2 - r) - 3, y - r - 3, (b - a) * p + 2 * r + 6, 2 * r + 6, si ? 'rgba(255,209,102,.2)' : null, si ? null : 'rgba(238,240,255,.5)'); }
  for (let i = 0; i < Math.min(MONEDA.n, Math.ceil(van)); i++) {
    const si = marca.some(([a, b]) => i >= a && i <= b && b - a + 1 >= MONEDA.racha), f = clamp(van - i, 0, 1);
    moneda(x + (i + .5) * p, y, r, s[i], si ? COL.ambar : '#cfd6f7', f < 1 ? Math.abs(Math.cos(f * Math.PI * 3)) : 1);
  }
}
/* El muro: cuántas columnas dejan el grano más gordo en ese hueco */
function reparteMuro(w, h) {
  let m = null; for (const c of [1, 2, 3, 4, 5, 6, 8, 10]) {
    const f = Math.ceil(MONEDA.muro / c), sep = clamp(w * .025, 7, 16), px = (w - sep * (c - 1)) / c / MONEDA.n, py = h / f, d = Math.min(px, py * .95, 10.5); if (!m || d > m.d) m = { c, f, d, px: Math.min(px, d * 1.22), py: Math.min(py, d * 1.8), sep };
  }
  m.cw = Math.min((w - m.sep * (m.c - 1)) / m.c + m.sep, m.px * MONEDA.n + m.sep * 2.4); return m;
}
/* las monedas del montón: cuántas en cada piso y de qué tamaño, para que la columna más alta quepa */
function reparteMonton(w, h, alta = 40) { let m = { d: 0 }; for (let n = 1; n <= 7; n++) { const d = Math.min((w / (MONEDA.n + 1) - 2) / n, h / Math.ceil(alta / n), 9); if (d > m.d) m = { n, d }; } return m; }
function disponerMoneda(x, y, w, h) {
  const W = Math.min(w, 1180), x0 = x + (w - W) / 2, o = L.mon = { x: x0, w: W, cx: x0 + W / 2 };
  if (!visto()) {
    const cols = W >= 560 ? 12 : 6, filas = MONEDA.n / cols, cab = S.low ? 50 : 92, p = Math.min(W / cols, 78, (h - cab - 6) / filas), yt = y + Math.max(0, (h - cab - filas * p) * .42);
    o.esc = { cols, p, r: p * .38, x: o.cx - cols * p / 2, y: yt + cab, yt }; return;
  }
  /* las filas de una serie: la tuya, si la hay, y la de la moneda. Con muy poco alto se renuncia, por este orden, al montón, a tu
     fila y a la de la moneda: lo que no puede faltar son los dos muros y sus cuentas. Vale lo primero que deja granos que se ven */
  const suyas = S.t.length === MONEDA.n ? 2 : 1, ph = S.low ? 21 : clamp(h * .072, 25, 36);
  fuente(13, 600); const izq = Math.max(...['cv.tu', 'cv.moneda'].map(k => ancho(T.ui[k]))) + 14, der = Math.max(ancho(T.f.cvRacha('8')), 40) + 12, p = Math.min(ph * .98, (W - izq - der) / MONEDA.n), xf = o.cx - (izq + der + p * MONEDA.n) / 2 + izq;
  /* los dos paneles: el de la gente y el de la moneda. Si no hay alto y sí ancho, el montón va al lado del muro */
  const sep = S.mob ? 18 : clamp(W * .05, 26, 60), pw = (W - sep) / 2, tit = S.mob ? 20 : 24, eje = 17;
  const con = (filas, pila) => {
    const y1 = y + ph * filas + (filas ? S.low ? 6 : 14 : 0), hp = y + h - y1, lado = pila && hp < 250 && pw > 290;
    const wm = lado ? pw * .56 : pw, xl = lado ? wm + 16 : 0, wl = pw - xl, alto = !pila ? 0 : lado ? hp - tit - 62 - eje : clamp(hp * .23, 44, 120), hm = Math.max(12, lado ? hp - tit : hp - tit - 64 - alto - (pila ? eje : 0));
    return { y1, pw, sep, tit, lado, muro: reparteMuro(wm, hm), mon: Object.assign(pila ? reparteMonton(wl, alto - 14) : { d: 0 }, { x: xl, w: wl, base: y + h - eje, alto }), yc: lado ? y1 + tit + 14 : y1 + tit + hm + 26, filas };
  };
  let m = null; for (const [filas, pila] of [[suyas, true], [suyas, false], [1, false], [0, false]]) { const q = con(filas, pila); if (!m || q.muro.d > m.muro.d) m = q; if (m.muro.d >= 1.7) break; }
  Object.assign(o, m, { filas: { x: xf, p, r: p * .4, y: Array.from({ length: m.filas }, (_, i) => y + ph * (i + .5)), izq } });
}
function dibEscribe() {
  const o = L.mon.esc, cx = L.mon.cx, w = L.mon.w, van = S.t.length; let y = o.yt + (S.low ? 18 : 26);
  titulo(S.mob ? 17 : S.low ? 18 : 24); rotulo(cabe([T.ui['cv.haz'], T.ui['cv.haz.c']], w), cx, y, TINTA, 'center'); fuente(S.mob ? 13.5 : 15);
  for (const r of (S.low ? [cabe([T.ui['cv.haz.d'], T.ui['cv.haz.dc']], w)] : renglones(T.ui['cv.haz.d'], Math.min(w - 8, 520)))) { y += S.low ? 20 : 21; rotulo(r, cx, y, TENUE, 'center'); }
  for (let i = 0; i < MONEDA.n; i++) {
    const X = o.x + (i % o.cols + .5) * o.p, Y = o.y + (Math.floor(i / o.cols) + .5) * o.p;
    if (i < van) moneda(X, Y, o.r, S.t[i], '#e4e8ff'); else { ctx.setLineDash([3, 4]); aro(X, Y, o.r - 1, i === van ? COL.ambar : 'rgba(160,169,210,.45)', i === van ? 2 : 1.2); ctx.setLineDash([]); }
  }
}
function dibMuro(l, x, y) {
  const m = L.mon.muro, r = m.d * .43, hueca = Math.max(.8, m.d * .13);
  l.forEach((q, i) => {
    const X = x + Math.floor(i / m.f) * m.cw, Y = y + (i % m.f + .5) * m.py;
    for (const [a, b] of q.rachas) capsula(X + a * m.px + m.px / 2 - r - 1, Y - r - 1, (b - a) * m.px + 2 * r + 2, 2 * r + 2, 'rgba(255,209,102,.22)');
    for (let k = 0; k < MONEDA.n; k++) { const col = q.rachas.some(([a, b]) => k >= a && k <= b) ? COL.ambar : 'rgba(150,160,206,.72)', xk = X + (k + .5) * m.px; if (q.s[k] === '0') disco(xk, Y, r, col); else aro(xk, Y, Math.max(.3, r - hueca / 2), col, hueca); }
  });
}
/* cuántas series tienen 0, 1, 2… cruces; en color, las que van casi a medias; el triángulo es la del visitante */
function dibMonton(l, x, col, mia) {
  const m = L.mon.mon; if (!m.d) return; const x0 = x + m.x, pc = m.w / (MONEDA.n + 1), c = Array(MONEDA.n + 1).fill(0); for (const q of l) c[q.cruces]++;
  linea(x0, m.base + .5, x0 + m.w, m.base + .5, RAYA);
  c.forEach((n, k) => { const medias = Math.abs(k - MONEDA.n / 2) <= 1, X = x0 + (k + .5) * pc; for (let i = 0; i < n; i++) { const u = Math.floor(i / m.n), en = Math.min(m.n, n - u * m.n); disco(X + (i % m.n - (en - 1) / 2) * m.d, m.base - (u + .5) * m.d - 1, m.d * .45, medias ? col : 'rgba(150,160,206,.6)'); } });
  const mitad = MONEDA.n / 2, aire = S.mob ? 0 : 6; marcas([[x0 + (mitad + .5) * pc, T.f.cvReparto(mitad, mitad), TINTA, 600], [x0 + .5 * pc, T.f.cvReparto(MONEDA.n, 0)], [x0 + (MONEDA.n + .5) * pc, T.f.cvReparto(0, MONEDA.n)], [x0 + 3.5 * pc, T.f.cvReparto(9, 3)], [x0 + 9.5 * pc, T.f.cvReparto(3, 9)]], m.base + 16, x0 - aire, x0 + m.w + aire);          /* en columna, los dos ejes van casi pegados */
  if (mia !== null) { const X = x0 + (mia + .5) * pc, y = m.base - Math.ceil(c[mia] / m.n) * m.d - 5; ctx.beginPath(); ctx.moveTo(X, y); ctx.lineTo(X - 5, y - 8); ctx.lineTo(X + 5, y - 8); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); }
}
function dibMoneda() {
  const o = L.mon; if (o.esc) { dibEscribe(); return; }
  const f = o.filas, mia = S.t.length === MONEDA.n ? medir(S.t) : null, filas = (mia ? [[T.ui['cv.tu'], S.t, MONEDA.n]] : []).concat([[T.ui['cv.moneda'], suelta(), V.tira]]).slice(-f.y.length || 9);
  filas.forEach(([s, t, van], i) => { fuente(13, 600); rotulo(s, f.x - 10, f.y[i] + 4.5, i === filas.length - 1 ? COL.cian : '#fff', 'right'); doce(t, f.x, f.y[i], f.p, f.r, van); if (van >= MONEDA.n) { const l = ENC.larga(t); fuente(13, 600); rotulo(T.f.cvRacha(ent(l)), f.x + f.p * MONEDA.n + 10, f.y[i] + 4.5, l >= MONEDA.racha ? COL.ambar : TENUE); } });
  const van = Math.round(V.muro), foco = S.foco, wc = o.lado ? o.mon.w : o.pw, letra = S.mob ? 13.5 : 15, grande = S.mob ? 17 : o.lado ? 18 : 22, chica = S.mob ? 12.5 : 13.5;
  const muros = [['cv.gente', GENTE, COL.violeta], ['cv.cien', deMoneda().slice(0, van), COL.cian]].map(([s, l, col]) => ({ s, l: ordena(l), col, n: ent(l.length), racha: ent(conRacha(l)), medias: ent(aMedias(l)) }));
  /* de cada rótulo, la manera más larga que cabe en los dos muros: si uno se acorta, el otro también */
  const enLosDos = (w, ...l) => l.find(f => muros.every(m => ancho(prose(f(m))) <= w)) || l[l.length - 1];
  fuente(letra, 600); const corto = muros.some(m => ancho(prose(T.ui[m.s])) > o.pw) ? '.c' : ''; titulo(grande); const estas = enLosDos(wc, m => T.f.cvEstas(m.racha, m.n), m => T.f.cvDe(m.racha, m.n));
  fuente(chica, 600); const medias = enLosDos(wc, m => T.f.cvMedias(m.medias, m.n), m => T.f.cvMediasC(m.medias, m.n), m => T.f.cvMediasCC(m.medias));
  muros.forEach((m, i) => {
    const x = o.x + i * (o.pw + o.sep), xc = x + (o.lado ? o.mon.x : 0); fuente(letra, 600); rotulo(cabe(T.ui[m.s + corto], o.pw), x, o.y1 + 13, m.col);
    ctx.save(); ctx.globalAlpha = foco === 'reparto' ? .35 : 1; dibMuro(m.l, x, o.y1 + o.tit); const h = cifra(estas(m), xc, o.yc, wc, COL.ambar, grande, [[[[T.ui['cv.conracha'], T.ui['cv.conracha.c'], T.ui['cv.conracha.cc']]], TINTA]]); ctx.restore();
    ctx.save(); ctx.globalAlpha = foco === 'rachas' ? .35 : 1; fuente(chica, 600); rotulo(medias(m), xc, o.yc + h + (S.mob ? 17 : 20), m.col); dibMonton(m.l, x, m.col, mia && mia.cruces); ctx.restore();
  });
}

/* ---------- el embudo, que comparten las salas 2 y 3 ---------- */
/* o: su hueco, { x, y, w, h }; de lado a lado, los puntos de más o de menos; del borde de arranque al otro, cuánta gente, en
   logaritmos. enX y enY pasan de puntos y de personas a la pantalla; deY, al revés */
const enX = (o, e) => o.cx + e * o.sx, enY = (o, n) => o.y + (Math.log10(n) - o.l0) / (o.l1 - o.l0) * o.h, deY = (o, y) => 10 ** (o.l0 + clamp((y - o.y) / o.h, 0, 1) * (o.l1 - o.l0));
const CAJA = .5;                                     /* puntos que ocupa cada columna del montón */
function disponerEmbudo(x, y, w, h, [de, a]) {
  const lado = S.ancha || S.low && w > 520, izq = S.ancha ? 94 : 0, W = lado ? Math.min((w - izq) * .66, S.low ? 520 : 780) : w, cw = lado ? Math.min(w - izq - W - 40, 340) : 0, x0 = x + izq + Math.max(0, w - izq - W - (cw ? cw + 40 : 0)) / 2;
  const cab = 20, eje = 22, alto = clamp(h * .27, 40, 160), o = { x: x0, y: y + cab, w: W, h: h - cab - eje - alto - 12, l0: Math.log10(de), l1: Math.log10(a), cx: x0 + W / 2, sx: W / (2 * EMBUDO.puntos) };
  L.emb = o; L.pila = { base: y + h - eje, alto, d: Math.min(o.sx * CAJA, 9), ycif: y + h - eje - (alto > 60 ? 46 : 26), tres: alto > 60 }; L.col = lado ? { x: x0 + W + 40, w: cw } : null; L.izq = izq;
}
/* la forma del embudo, desde `de` personas hasta `a`; m(n), el margen con n; dx, cuántos puntos se ha ido */
function pintarEmbudo(o, m, de, a, dx, relleno, borde, guion) {
  const l0 = Math.log10(de), l1 = Math.log10(a), P = Array.from({ length: 121 }, (_, i) => 10 ** mezcla(l0, l1, i / 120)); for (let k = 1; k < 4; k += .25) P.push(a * (1 - 10 ** -k)); P.sort((p, q) => p - q);
  const lado = s => P.map(n => [enX(o, dx + s * m(Math.min(n, a))), enY(o, n)]), izq = lado(-1), der = lado(1);
  ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h + 1); ctx.clip();
  if (relleno) { ctx.beginPath(); izq.concat(der.slice().reverse()).forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = relleno; ctx.fill(); }
  ctx.strokeStyle = borde; ctx.lineWidth = 1.3; ctx.setLineDash(guion || []); for (const q of [izq, der]) { ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); } ctx.restore();
}
/* a cuánta gente corresponde cada altura. En una ventana ancha los rótulos van fuera del embudo; salvo: el del corte; aros: [x, y]
   de lo que no se puede pisar. Devuelve las cajas [x0, y0, x1, y1] de los que van dentro */
function escala(o, lista, salvo, aros = []) {
  const cajas = [];
  for (const n of lista) { const Y = enY(o, n), d = salvo ? Y - enY(o, salvo) : 99; if ((L.izq ? Math.abs(d) < 15 : d > -30 && d < 15) || !L.izq && aros.some(([x, y]) => x < o.x + 90 && Math.abs(y - Y) < 24)) continue; const s = n === lista[0] ? T.f.personas(muchas(n)) : muchas(n); fuente(12.5); if (L.izq) { rotulo(n === lista[0] && ancho(s) > L.izq - 14 ? muchas(n) : s, o.x - 14, Y + 4.5, TENUE, 'right'); linea(o.x - 8, Y, o.x, Y, REJA); } else { const y = n === lista[0] ? Y - 6 : Y + 4.5; rotuloSobre(s, o.x + 3, y, TENUE); cajas.push([o.x, y - 10, o.x + 3 + ancho(s), y + 3]); } }
  return cajas;
}
/* la línea que se arrastra, con su asa y lo que marca */
function corte(o, n, s) {
  const y = enY(o, n), xa = o.x - (S.mob ? 5 : 6), xb = o.x + o.w + (S.mob ? 5 : 6); linea(xa, y, xb, y, '#eef0ff', 2); capsula(xb - 38, y - 12, 38, 24, '#eef0ff');
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(xb - 24.5, y + q * 2.5); ctx.lineTo(xb - 13.5, y + q * 2.5); ctx.lineTo(xb - 19, y + q * 8); ctx.fillStyle = FONDO; ctx.fill(); }
  fuente(S.mob ? 13.5 : 14.5, 700); rotuloSobre(prose(s), o.x + 3, y - 7, TINTA);
}

/* ---------- sala 2: la encuesta ---------- */
/* Los hilos se dibujan en un lienzo aparte (capa), a trozos, según se va preguntando; la escena solo copia de él lo que queda
   por encima del corte. j: hasta qué fila de la rejilla llegan; k: cuántas encuestas hay en él */
const capa = { c: document.createElement('canvas'), g: null, clave: '', j: 0, k: 0 }, HILO = 'rgba(94,224,255,.34)';
function hilo(g, h, a, z, ox, oy) {
  const o = L.emb, R = ENC.REJILLA; let ya = false, xp = 0, yp = 0; g.beginPath();
  for (let j = a; j <= z; j++) { const X = enX(o, seVa(h, j)) - ox, Y = enY(o, R[j]) - oy; if (ya && j < z && Y - yp < .3 && Math.abs(X - xp) < .7) continue; if (ya) g.lineTo(X, Y); else g.moveTo(X, Y); ya = true; xp = X; yp = Y; }
  g.stroke();
}
const LG9 = Math.log10(9), subiendo = () => V.g < Math.log10(S.n) - 1e-9;              /* la última encuesta aún está preguntando */
/* de qué encuestas y para qué tamaño son los hilos */
const claveCapa = () => [S.se, S.p, S.pais, L.emb.w, L.emb.h, dpr].join();
/* lleva todos los hilos hasta la fila `tope`, sin pasar de `ms` en cada fotograma; dice si ha terminado */
function tejer(tope, ms) {
  const o = L.emb, clave = claveCapa(), l = encuestas(), k = S.k - (subiendo() ? 1 : 0), t0 = performance.now();
  if (capa.clave !== clave || capa.k > k) { capa.c.width = Math.ceil(o.w * dpr); capa.c.height = Math.ceil(o.h * dpr); capa.g = capa.c.getContext('2d'); Object.assign(capa, { clave, j: 0, k: 0 }); capa.g.scale(dpr, dpr); capa.g.strokeStyle = HILO; capa.g.lineWidth = .9; capa.g.lineJoin = 'round'; }
  for (; capa.k < k; capa.k++) { l[capa.k].sigue(ENC.REJILLA[capa.j]); hilo(capa.g, l[capa.k], 0, capa.j, o.x, o.y); }
  while (capa.j < tope) { const z = Math.min(tope, capa.j + (capa.j < 700 ? 40 : 6)); for (let i = 0; i < capa.k; i++) { l[i].sigue(ENC.REJILLA[z]); hilo(capa.g, l[i], capa.j, z, o.x, o.y); } capa.j = z; if (performance.now() - t0 > ms) break; }
  return capa.j >= tope;
}
/* hasta qué fila han llegado las que salieron de golpe, y si ya están todas: las de ahora, no las de antes de cambiar algo */
const llegan = () => Math.min(capa.j, fila(S.n), V.f === Infinity ? 1e9 : filaHasta(V.f)), listas = () => capa.clave === claveCapa() && capa.k === S.k && llegan() === fila(S.n);
/* El montón: el sitio de cada encuesta. Van en columnas de medio punto; si la más alta no cabe, se montan unas sobre otras. Las
   que caen fuera del dibujo se quedan en su borde */
const M = { x: new Float32Array(MAX), y: new Float32Array(MAX), si: new Uint8Array(MAX), paso: 1 };
function colocar(ya) {
  if (S.vista !== 'encuesta' || !L.emb) return; const l = encuestas(), j = llegan(), o = L.emb, t = L.pila, m = margen(ENC.REJILLA[j]) + 1e-9, cajas = new Map(), tope = Math.floor(EMBUDO.puntos / CAJA) - 1, fin = listas();
  for (let i = 0; i < capa.k; i++) { const e = seVa(l[i], j), c = clamp(Math.round(e / CAJA), -tope, tope); M.si[i] = Math.abs(e) <= m ? 1 : 0; M.x[i] = fin ? enX(o, c * CAJA) : enX(o, clamp(e, -EMBUDO.puntos, EMBUDO.puntos)); if (fin) { if (!cajas.has(c)) cajas.set(c, []); cajas.get(c).push(i); } else M.y[i] = enY(o, ENC.REJILLA[j]); }
  const alta = Math.max(1, ...[...cajas.values()].map(c => c.length)), paso = Math.min(t.d, (t.alto - t.d) / Math.max(1, alta - 1)); for (const c of cajas.values()) c.forEach((i, u) => { M.y[i] = t.base - t.d / 2 - 1 - u * paso; }); M.paso = paso;
  if (ya || !fin) for (let i = 0; i < capa.k; i++) { V.px[i] = M.x[i]; V.py[i] = M.y[i]; }
}
function dibEncuesta() {
  const o = L.emb, t = L.pila, l = encuestas(), N = habitantes(), n = ENC.REJILLA[llegan()], yc = enY(o, S.n), fin = listas(), sel = S.sel !== null && S.sel < S.k ? S.sel : null, sube = subiendo();
  pintarEmbudo(o, q => margen(q), 10, Math.min(N, EMBUDO.sala[1]), 0, 'rgba(94,224,255,.08)', 'rgba(94,224,255,.45)');
  if (100 - S.p < EMBUDO.puntos) {                                                    /* más del 100 % no puede salir */
    const X = enX(o, 100 - S.p); ctx.save(); ctx.beginPath(); ctx.rect(X, o.y, o.x + o.w - X, o.h); ctx.clip(); ctx.beginPath(); for (let q = X - o.h; q < o.x + o.w; q += 7) { ctx.moveTo(q, o.y + o.h); ctx.lineTo(q + o.h, o.y); } ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore(); linea(X, o.y, X, t.base, 'rgba(255,255,255,.22)');
  }
  /* los hilos, hasta donde han llegado o hasta el corte */
  const yh = Math.min(yc, enY(o, n)), alto = Math.max(0, yh - o.y); ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, o.w, alto); ctx.clip();
  if (capa.k && alto > 0) { ctx.globalAlpha = S.foco === 'monton' ? .3 : sel !== null && S.k > 1 && !sube ? .5 : 1; ctx.drawImage(capa.c, o.x, o.y, capa.c.width / dpr, capa.c.height / dpr); ctx.globalAlpha = 1; }
  ctx.lineJoin = 'round'; if (fin) { ctx.strokeStyle = 'rgba(255,154,106,.95)'; ctx.lineWidth = 1.3; for (let i = 0; i < capa.k; i++) if (!M.si[i] && i !== sel) hilo(ctx, l[i], 0, fila(S.n), 0, 0); }
  ctx.restore();
  if (sel !== null) {
    const j = sube && sel === S.k - 1 ? Math.min(fila(S.n), filaHasta(V.g)) : sel < capa.k ? llegan() : -1; if (j >= 0) { l[sel].sigue(ENC.REJILLA[j]); ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h); ctx.clip(); ctx.strokeStyle = COL.ambar; ctx.lineWidth = 2; ctx.lineJoin = 'round'; hilo(ctx, l[sel], 0, j, 0, 0); ctx.restore(); if (sube) disco(enX(o, clamp(seVa(l[sel], j), -EMBUDO.puntos, EMBUDO.puntos)), enY(o, ENC.REJILLA[j]), 4.5, COL.ambar); }
  }
  /* la verdad, la mitad y el montón */
  linea(o.cx, o.y, o.cx, t.base + 4, 'rgba(238,240,255,.55)', 1, [2, 4]); if (S.p < 50 + EMBUDO.puntos && S.p > 50) linea(enX(o, 50 - S.p), o.y, enX(o, 50 - S.p), t.base + 4, 'rgba(255,154,106,.5)', 1, [2, 4]);
  linea(o.x, t.base + .5, o.x + o.w, t.base + .5, RAYA); for (let i = 0; i < capa.k; i++) if (i !== sel) disco(V.px[i], V.py[i], t.d * .46, !fin || M.si[i] ? COL.cian : COL.naranja);
  if (sel !== null && sel < capa.k) { disco(V.px[sel], V.py[sel], Math.max(4.5, t.d * .6), COL.ambar); aro(V.px[sel], V.py[sel], Math.max(4.5, t.d * .6) + 1, FONDO, 1.5); }
  if (S.foco === 'monton' && fin) {                                                    /* lo que reparte el azar, para la parada que lo enseña */
    const s = margen() / ENC.Z, tope = Math.ceil(3.4 * s / CAJA), alto = c => S.k * M.paso * (ENC.normal((c + .5) * CAJA / s) - ENC.normal((c - .5) * CAJA / s)); ctx.beginPath(); ctx.moveTo(enX(o, -(tope + .5) * CAJA), t.base);
    for (let c = -tope; c <= tope; c++) { const y = t.base - 1 - alto(c); ctx.lineTo(enX(o, (c - .5) * CAJA), y); ctx.lineTo(enX(o, (c + .5) * CAJA), y); } ctx.lineTo(enX(o, (tope + .5) * CAJA), t.base); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.stroke();
    fuente(12.5, 600); const X = enX(o, 1.7 * s) + 8, r = cabe(T.ui['cv.toca'], (L.col ? o.x + o.w : o.x + o.w * .67) - X); rotuloSobre(r, X, t.base - 1 - alto(Math.round(1.7 * s / CAJA)) - 6, '#fff');
  }
  fuente(12.5, 600); rotuloSobre(T.ui['cv.verdad'], o.cx, o.y - 6, TINTA, 'center');
  const dentro = escala(o, [10, 100, 1000, 10000, 100000].filter(q => q <= N), S.n); corte(o, S.n, T.f.personas(muchas(S.n)));
  const en = e => [enX(o, e), F.pct((S.p + e) / 100), TENUE]; marcas([[o.cx, F.pct(S.p / 100), TINTA, 700], ...(S.p > 50 && S.p < 50 + EMBUDO.puntos ? [[enX(o, 50 - S.p), F.pct(.5), COL.naranja, 600]] : []), en(-20), en(20), en(-10), en(10), [enX(o, 100 - S.p), F.pct(1), TENUE]].filter(q => q[0] <= Math.min(o.x + o.w + 1, enX(o, 100 - S.p) + .5) && q[0] >= o.x - 1), t.base + 17, o.x - 6, o.x + o.w + 6);
  pintarMargen(yc + 13, dentro); cifrasEncuesta(fin, sel);
}
/* El margen, a lo ancho del embudo, justo pasado el corte; si se sale del dibujo, de lado a lado y acabado en puntas de flecha. Con su cifra
   va a cuántas encuestas abarca, salvo donde eso lo dice la columna de las cifras. Se escriben en el primer sitio en que no tapan nada, detrás,
   delante o debajo, y mejor cortas que lejos; si no hay sitio para las dos, la cifra sola. Si se pregunta a todos no hay raya, y el cero
   va con letras: «± 0,0» parece un redondeo, y el 0 de la letra de los titulares, una «o». estorban: las cajas de lo que ya está escrito */
const delMargen = m => m ? T.f.mas(puntos(m)) : T.ui['cv.cero'];
function pintarMargen(Y, estorban) {
  const m = margen(), o = L.emb, t = L.pila, sale = enX(o, m) > o.x + o.w - 4, xb = sale ? o.x + o.w - 2 : enX(o, m), xa = 2 * o.cx - xb, col = 'rgba(238,240,255,.8)';
  if (m) { linea(xa, Y, xb, Y, col, 1.4); for (const [x, d] of [[xa, 6], [xb, -6]]) for (const h of [-4, 4]) linea(x, Y, x + (sale ? d : 0), Y + h, col, 1.4); }
  /* el asa; el montón, hasta donde puede llegar su columna del centro; y sus cifras */
  const q = m ? S.k * Math.max(CAJA, 100 / S.n) * .4 * ENC.Z / m : S.k, no = [...estorban, [o.x + o.w - 32, Y - 25, o.x + o.w, Y - 1], [enX(o, -m), t.base - Math.min(t.alto, t.d * (q + 3 * Math.sqrt(q))), enX(o, m), t.base], ...(L.col ? [] : [[o.x + o.w * .67, t.ycif - 13, o.x + o.w, t.base]])];
  const s = delMargen(m), abarca = L.col ? [] : (m ? [T.ui['cv.noventa.c'], T.ui['cv.noventa.cc']] : [T.ui['cv.todos'], T.ui['cv.todos.c']]).map(prose), sitios = [[xb + 8, Y + 4.5, 0, 'left'], [xa - 8, Y + 4.5, 1, 'right'], [o.cx, Y + 19, .5, 'center']]; fuente(13, 600); const a = ancho(s); fuente(12.5);
  for (const [[x, y, f, al], r] of [...sitios.flatMap(z => abarca.map(r => [z, r])), ...sitios.map(z => [z, ''])]) {
    const w = Math.max(a, ancho(r)), x0 = x - f * w; if (x0 < o.x || x0 + w > o.x + o.w || no.some(c => c[0] < x0 + w && c[2] > x0 && c[1] < y + (r ? 19 : 3) && c[3] > y - 10)) continue;
    fuente(13, 600); rotuloSobre(s, x, y, TINTA, al); fuente(12.5); rotuloSobre(r, x, y + 16, TINTA, al); return;
  }
}
/* las cifras: en una ventana ancha, a un lado; si no, junto al montón */
function cifrasEncuesta(fin, sel) {
  const o = L.emb, t = L.pila, c = L.col, r = fin ? sabe() : null, e = r && sel !== null ? r.e[sel] : null, unas = S.k < TANDA / 5;
  const una = e === null ? null : [pct(S.p + e), COL.ambar, [[[T.f.cvEsta(puntos(e), Math.round(e * 10))]]]], todas = r && !unas ? [T.f.cvDe(ent(r.dentro), ent(S.k)), COL.cian, [[[[T.ui['cv.dentro'], T.ui['cv.dentro.c']]]], ...(S.k - r.dentro ? [[[T.f.cvFuera(ent(S.k - r.dentro))], COL.naranja]] : [])]] : null;
  if (c) {
    const px = S.low ? 19 : 28, sep = S.low ? 28 : 54, n = muchas(S.n), m = margen(), al = m ? [T.f.cvAl(n), T.f.cvAlC(n)] : [T.ui['cv.todos'], T.ui['cv.todos.c']], abarca = m ? S.low ? [[T.ui['cv.noventa.c'], T.ui['cv.noventa.cc']]] : T.ui['cv.noventa'] : S.low ? '' : T.ui['cv.todos.d']; let y = o.y + (S.low ? 14 : 34);
    y += cifra(delMargen(m), c.x, y, c.w, TINTA, px, [[[al]], [abarca]]) + sep;
    if (todas) y += cifra(todas[0], c.x, y, c.w, todas[1], px, todas[2]) + sep;
    if (una && y < t.base - 24) cifra(una[0], c.x, y, c.w, una[1], px, una[2]);
    return;
  }
  const q = una || todas; if (!q) return; const w = o.w * .33, d = Math.max(0, ...Array.from({ length: capa.k }, (_, i) => V.px[i] - o.cx)); if (o.cx + d + 12 > o.x + o.w - w) return;
  cifra(q[0], o.x + o.w, t.ycif, w, q[1], 17, t.tres ? q[2] : q[2].slice(0, 1), 'right');
}

/* ---------- sala 3: la tortilla ---------- */
/* Los cuatro veranos, cada uno con el margen que publica su ficha técnica, y, debajo o al lado, lo que se separarían mil pares
   de encuestas como las dos elegidas si en el país nadie cambiara de idea: un punto por pareja */
const EJE_CIS = [68, 78], CAJA_PAR = .125, TOPE_PAR = 5.5, DE_A = COL.cian, DE_B = COL.naranja;
function disponerTortilla(x, y, w, h) {
  const lado = S.ancha || S.low && w > 480, solo = !lado && h < 230, W = Math.min(w, 1140), x0 = x + (w - W) / 2, sep = lado ? clamp(W * .05, 22, 64) : 0, wa = lado ? (W - sep) * .43 : W, ha = lado || solo ? h : clamp(h * .43, 118, 300), pie = 19, cab = S.low ? 20 : 26;
  const alto = lado ? Math.min(h, 520) : h, y0 = y + (h - alto) / 2, a = { x: x0, y: y0, w: wa, y0: y0 + cab + 14, y1: (lado ? y0 + alto : y0 + ha) - pie, xp: x0 + 40 }; a.pc = (a.x + a.w - a.xp) / CIS.length;
  const bx = lado ? x0 + wa + sep : x0, by = lado ? y0 : y0 + ha + 10, bw = lado ? W - wa - sep : W, bh = y0 + alto - by, b = { x: bx, y: by, w: bw, base: by + bh - pie, d: bw / (2 * TOPE_PAR / CAJA_PAR + 2), cx: bx + bw / 2 }; b.alto = b.base - by - cab - 6;
  L.tor = { a, b: solo ? null : b };                                                     /* sin alto para los dos dibujos, uno encima de otro, se queda el de los veranos */
}
const cajaPar = d => clamp(Math.round(d / CAJA_PAR), -TOPE_PAR / CAJA_PAR, TOPE_PAR / CAJA_PAR);
function dibTortilla() {
  const { a, b } = L.tor, u = ANO[S.a], v = ANO[S.b], Y = q => a.y1 - (q - EJE_CIS[0]) / (EJE_CIS[1] - EJE_CIS[0]) * (a.y1 - a.y0), X = c => a.xp + (CIS.indexOf(c) + .5) * a.pc;
  fuente(S.mob || S.low ? 13 : 14, 600); rotulo(cabe([T.ui['cv.cis'], T.ui['cv.cis.c']], a.w), a.x, a.y + 12, TINTA);
  for (let q = EJE_CIS[0]; q <= EJE_CIS[1]; q += a.y1 - a.y0 < 90 ? 4 : 2) { linea(a.xp, Y(q), a.x + a.w, Y(q), REJA); fuente(12); rotulo(F.pct(q / 100), a.xp - 7, Y(q) + 4, TENUE, 'right'); }
  linea(X(u), Y(u.con), X(v) + 13, Y(u.con), DE_A, 1.2, [3, 4]);
  for (const c of CIS) {
    const on = c === u || c === v, col = c === u ? DE_A : c === v ? DE_B : COL.gris, g = on ? 13 : 9, x = X(c), arriba = Y(c.con + c.margen); ctx.save(); ctx.globalAlpha = on ? .34 : .3; capsulaV(x, arriba, Y(c.con - c.margen), g, col); ctx.restore();
    disco(x, Y(c.con), on ? 5.5 : 4.5, col); fuente(on ? 13.5 : 12.5, on ? 700 : 500); rotuloSobre(F.pct(c.con / 100, 1), x, c === v && v.con < u.con ? Math.min(Y(c.con - c.margen) + 16, a.y1 + 3) : arriba - 6, on ? TINTA : TENUE, 'center');          /* si la flecha baja hasta él, la cifra va al otro lado */ fuente(12.5, on ? 700 : 500); rotulo(c.id, x, a.y1 + 16, on ? col : TENUE, 'center');
  }
  /* de una a otra */
  const p = losPares(), d = Math.abs(p.d), xs = X(v) + 13, y1 = Y(u.con), y2 = Y(v.con), hacia = y2 < y1 ? -1 : 1; linea(xs, y1, xs, y2, DE_B, 1.6); if (Math.abs(y2 - y1) > 7) { ctx.beginPath(); ctx.moveTo(xs, y2); ctx.lineTo(xs - 4, y2 - hacia * 6); ctx.lineTo(xs + 4, y2 - hacia * 6); ctx.fillStyle = DE_B; ctx.fill(); }
  fuente(12.5, 700); if (a.pc > 74) rotuloSobre(signo(p.d), xs + 7, (y1 + y2) / 2 + 4, DE_B);
  /* los pares */
  if (!b) return; const van = Math.round(V.pares), tope = TOPE_PAR / CAJA_PAR, todas = new Map(), ya = new Map(), enP = e => b.cx + e / CAJA_PAR * b.d, corteP = d - REDONDEO; for (const q of p.l) { const c = cajaPar(q); todas.set(c, (todas.get(c) || 0) + 1); }
  const alta = Math.max(...todas.values()), paso = Math.min(b.d, (b.alto - b.d) / Math.max(1, alta - 1)); let fuera = 0;
  fuente(S.mob || S.low ? 13 : 14, 600); rotulo(cabe([T.ui['cv.pares'], T.ui['cv.pares.c'], T.ui['cv.pares.cc']], b.w), b.x, b.y + 12, TINTA); linea(b.x, b.base + .5, b.x + b.w, b.base + .5, RAYA);
  for (let i = 0; i < van; i++) { const c = cajaPar(p.l[i]), k = ya.get(c) || 0, no = Math.abs(p.l[i]) >= corteP; ya.set(c, k + 1); if (no) fuera++; disco(b.cx + c * b.d, b.base - b.d / 2 - 1 - k * paso, b.d * .46, no ? DE_B : 'rgba(150,160,206,.75)'); }
  marcas([[enP(p.d), signo(p.d), DE_B, 700], [b.cx, dec(0), TINTA, 600], [enP(-p.d), signo(-p.d), DE_B, 500], ...[-5, 5, -4, 4, -3, 3, -2, 2].map(q => [enP(q), (q > 0 ? '+' : '') + ent(q), TENUE])], b.base + 16, b.x - 4, b.x + b.w + 4);
  /* la cuenta, en la esquina que el montón deja libre; si lo que dice no cabe entero, la dice solo la lectura */
  const ancha = Math.max(...[...todas].filter(([, n]) => n * paso > b.alto * .3).map(([c]) => Math.abs(c))) * b.d + 12, w = b.w / 2 - ancha; fuente(S.mob ? 12.5 : 13.5); const que = cabe([T.f.cvSeparan(dec(d)), T.f.cvSeparanC(dec(d))], w); if (van && que) {
    const px = S.mob || S.low ? 17 : 24, m = b.y + (S.low ? 40 : 46); cifra(T.f.cvDe(ent(fuera), ent(van)), b.x + b.w, m, w, DE_B, px, [[[que]], ...(van === PARES ? [[[[T.f.cvUna(deCada(p.q)), T.f.cvUnaC(deCada(p.q))]], TINTA]] : [])], 'right');
  }
  /* las dos rayas de lo que se separan las elegidas; la de la derecha se queda por debajo de esa cuenta */
  const punta = b.base - Math.min(b.alto, 74), bajo = van && que && enP(d) > b.cx + ancha ? b.y + (S.low ? 40 : 46) + (van === PARES ? 48 : 30) : 0; for (const s of [-1, 1]) linea(enP(s * d), b.base + 3, enP(s * d), s > 0 ? Math.max(punta, bajo) : punta, DE_B, 1.3, [4, 4]);
}
/* una barra vertical de puntas redondas */
const capsulaV = (x, y1, y2, g, col) => { ctx.beginPath(); ctx.roundRect(x - g / 2, y1, g, y2 - y1, Math.min(g, y2 - y1) / 2); ctx.fillStyle = col; ctx.fill(); };

/* ---------- sala 3: las urnas ---------- */
/* Las 6 789 van en dos lienzos aparte, uno vivo y otro tenue, y la escena copia de cada uno lo que queda a un lado del corte: al
   moverlo no se vuelve a dibujar ningún punto */
const nube = { viva: document.createElement('canvas'), tenue: document.createElement('canvas'), clave: '' }, REBORDE = 6;
function pintarNube() {
  const o = L.emb, clave = [o.w, o.h, dpr].join(); if (nube.clave === clave) return; nube.clave = clave; const r = clamp(o.w / 420, 1, 1.7);
  for (const k of ['viva', 'tenue']) {
    const c = nube[k]; c.width = Math.ceil((o.w + 2 * REBORDE) * dpr); c.height = Math.ceil((o.h + 2 * REBORDE) * dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); g.translate(REBORDE, REBORDE);
    for (const si of [1, 0]) { g.fillStyle = k === 'tenue' ? 'rgba(127,138,192,.2)' : si ? 'rgba(94,224,255,.5)' : 'rgba(255,154,106,.72)'; for (let i = 0; i < URNAS.n; i++) if (DENTRO[i] === si) { g.beginPath(); g.arc((clamp(URNAS.e[i], -EMBUDO.puntos, EMBUDO.puntos) + EMBUDO.puntos) * o.sx, Math.max(0, (Math.log10(URNAS.m[i]) - o.l0) / (o.l1 - o.l0) * o.h), r, 0, TAU); g.fill(); } }
  }
}
/* El montón de las que quedan desde el corte, en columnas de medio punto: las de dentro, las de fuera y las que habría en cada
   columna si solo contara el azar. Esas se cuentan por grupos de tamaño parecido */
let cajasDe = { i: -1 };
function cajas(i0) {
  if (cajasDe.i === i0) return cajasDe; const t = Math.floor(EMBUDO.puntos / CAJA) - 1, n = 2 * t + 1, si = new Float64Array(n), no = new Float64Array(n), azar = new Float64Array(n);
  for (let i = i0; i < URNAS.n; i++) (DENTRO[i] ? si : no)[clamp(Math.round(URNAS.e[i] / CAJA), -t, t) + t]++;
  for (let i = i0, j; i < URNAS.n; i = j) { for (j = i; j < URNAS.n && URNAS.m[j] <= URNAS.m[i] * 1.04; j++); const s = ENC.margen(.5, URNAS.m[(i + j - 1) >> 1]) / ENC.Z; let antes = 0; for (let c = 0; c < n; c++) { const q = c === n - 1 ? 1 : ENC.normal((c - t + .5) * CAJA / s); azar[c] += (j - i) * (q - antes); antes = q; } }
  return (cajasDe = { i: i0, t, si, no, azar, alta: Math.max(...azar, ...si.map((x, c) => x + no[c])) });
}
function dibUrnas() {
  const o = L.emb, t = L.pila, i0 = desdeQue(S.desde), N = URNAS.n - i0, si = aciertan(i0), yc = enY(o, S.desde), m = n => ENC.margen(.5, n), foco = S.foco === 'grandes'; pintarNube();
  for (const [k, y1, y2] of [['tenue', o.y - REBORDE, yc], ['viva', yc, o.y + o.h + REBORDE]]) if (y2 > y1) { ctx.save(); ctx.beginPath(); ctx.rect(o.x - REBORDE, y1, o.w + 2 * REBORDE, y2 - y1); ctx.clip(); ctx.globalAlpha = foco ? .4 : 1; ctx.drawImage(nube[k], o.x - REBORDE, o.y - REBORDE, nube[k].width / dpr, nube[k].height / dpr); ctx.restore(); }
  pintarEmbudo(o, m, ...EMBUDO.urnas, 0, null, 'rgba(238,240,255,.62)'); linea(o.cx, o.y, o.cx, t.base + 4, 'rgba(238,240,255,.45)', 1, [2, 4]);
  if (Math.abs(V.ir) > .04) pintarEmbudo(o, m, ...EMBUDO.urnas, V.ir, 'rgba(255,209,102,.13)', COL.ambar, [5, 4]);
  /* el montón */
  const c = cajas(i0), k = (t.alto - 4) / c.alta, g = o.sx * CAJA; for (let i = 0; i < c.si.length; i++) { const X = enX(o, (i - c.t - .5) * CAJA), a = c.si[i] * k, b = c.no[i] * k; ctx.fillStyle = 'rgba(94,224,255,.8)'; ctx.fillRect(X, t.base - a, g - .6, a); ctx.fillStyle = COL.naranja; ctx.fillRect(X, t.base - a - b, g - .6, b); }
  ctx.beginPath(); c.azar.forEach((q, i) => { const X = enX(o, (i - c.t - .5) * CAJA), y = t.base - q * k; if (i) ctx.lineTo(X, y); else ctx.moveTo(X, y); ctx.lineTo(X + g, y); }); ctx.strokeStyle = 'rgba(238,240,255,.85)'; ctx.lineWidth = 1.2; ctx.stroke(); linea(o.x, t.base + .5, o.x + o.w, t.base + .5, RAYA);
  if (Math.abs(V.ir) > .04) linea(enX(o, V.ir), o.y, enX(o, V.ir), t.base + 4, 'rgba(255,209,102,.6)', 1, [2, 4]);
  fuente(12.5, 600); { const X = o.cx + g * 1.5 + 8, s = cabe(T.ui['cv.solo'], o.x + o.w - (L.col ? 0 : o.w * .3 + 10) - X); if (t.tres) rotuloSobre(s, X, t.base - c.azar[c.t] * k + 11, TINTA); }
  /* las que preguntaron a muchísima gente */
  corte(o, S.desde, T.f.cvDesde(muchas(S.desde)));
  escala(o, [100, 1000, 10000, 100000, 1000000], S.desde, GRANDES.map(q => [enX(o, falloDe(q)), enY(o, q.n)]));
  const puestos = []; for (const q of GRANDES) {
    const e = falloDe(q), X = enX(o, clamp(e, -EMBUDO.puntos, EMBUDO.puntos)), y = enY(o, q.n), on = S.raton && S.raton.id === q.id || S.ficha === q.id; disco(X, y, 5, '#fff'); aro(X, y, on ? 11 : 9, '#fff', on ? 2.4 : 1.6); fuente(S.mob ? 12.5 : 13.5, 600);
    /* su nombre, si no pisa a otro */
    const s = T.grandes[q.id], a = ancho(s), der = e < 0 || X + 14 + a < o.x + o.w, x0 = der ? X + 15 : X - 15 - a; if (puestos.some(([p, w, v]) => Math.abs(v - y) < 14 && x0 < p + w + 4 && p < x0 + a + 4)) continue; puestos.push([x0, a, y]); rotuloSobre(s, x0, y + 4.5, '#fff');
  }
  marcas([[o.cx, dec(0), TINTA, 700], ...[-20, 20].map(q => [enX(o, q), (q < 0 ? T.f.cvMenos : T.f.cvMas)(ent(Math.abs(q)))]), ...[-10, 10].map(q => [enX(o, q), (q > 0 ? '+' : '') + ent(q)])], t.base + 17, o.x - 6, o.x + o.w + 6);
  /* cuántas acertaron */
  const [a, de] = deCien(si, N), s = [...(N >= BASTANTES ? [T.f.cvCada(a, de)] : []), T.f.cvDe(a, de)];
  if (L.col) {
    const q = L.col, sep = S.low ? 26 : 50, px = S.low ? 17 : 22; let y = o.y + (S.low ? 14 : 34); y += cifra(s, q.x, y, q.w, COL.cian, S.low ? 19 : 28, [[T.ui['cv.acertaron']], [T.ui['cv.serian'], TINTA]]) + sep;
    if (y < t.base - 20) y += cifra(T.f.cvEncuestas(ent(N)), q.x, y, q.w, TINTA, px, [[S.low ? T.ui['cv.urnas.c'] : T.f.cvUrnas(TABLAS.desde, TABLAS.hasta)]]) + sep;
    if (S.r !== 1 && y < t.base - 20) cifra(puntos(irse(S.r)), q.x, y, q.w, COL.ambar, px, [[S.low ? T.ui['cv.tuerce.c'] : T.f.cvTuerce(F.num(Math.abs(S.r)), S.r > 0)]]);
  } else {
    /* a la altura de la cifra el montón es más estrecho que a la de sus renglones: ella puede llegar hasta la última columna que sube tanto */
    const w = o.w * .3, tope = c.azar.reduce((x, q, i) => Math.max(q, c.si[i] + c.no[i]) * k > t.base - t.ycif - 5 ? enX(o, (i - c.t + .5) * CAJA) : x, o.cx);
    cifra(s, o.x + o.w, t.ycif, w, COL.cian, 17, [[[[T.ui['cv.dentro'], T.ui['cv.dentro.c']]]], ...(t.tres ? [[[[T.ui['cv.serian'], T.ui['cv.serian.c']]], TINTA]] : [])], 'right', Math.max(w, o.x + o.w - tope - 6));
  }
}
/* de cada cien, si son bastantes; si no, cuántas y de cuántas */
const BASTANTES = 50, deCien = (c, n) => n >= BASTANTES ? [ent(100 * c / n), ent(100)] : [ent(c), ent(n)];

/* ---------- la escena ---------- */
function disponer() {
  const x = G.xL, y = G.top, w = G.xR - G.xL, h = G.bot - G.top; L.col = null;
  if (S.vista === 'moneda') disponerMoneda(x, y, w, h); else if (S.vista === 'encuesta') { disponerEmbudo(x, y, w, h, EMBUDO.sala); tejer(Math.min(fila(S.n), filaHasta(V.f)), 1e9); } else if (S.modo === 'urnas') disponerEmbudo(x, y, w, h, EMBUDO.urnas); else disponerTortilla(x, y, w, h);
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'moneda') dibMoneda(); else if (S.vista === 'encuesta') dibEncuesta(); else if (S.modo === 'urnas') dibUrnas(); else dibTortilla();
}

/* ---------- interfaz: controles y lectura ---------- */
const rN = $('#r-n'), rP = $('#r-p'), rD = $('#r-d'), rR = $('#r-r'), lecturaEl = $('#lectura'), masEl = $('#lec-mas');
const CH = { paises: [], modos: [], anos: [] };
function montarControles() {
  const boton = (v, s, clase) => `<button type="button"${clase ? ` class="${clase}"` : ''} data-v="${v}" aria-pressed="false">${esc(prose(s))}</button>`;
  $('#paises').innerHTML = PAISES.map(p => boton(p.id, T.paises[p.id]).replace('</button>', ` <small>${esc(muchas(p.N))}</small></button>`)).join(''); $('#modos').innerHTML = Object.keys(MODO).map(m => boton(m, T.modos[m])).join(''); $('#anos').innerHTML = CIS.map(c => boton(c.id, c.id, 'chipb')).join('');
  for (const k of Object.keys(CH)) CH[k] = $$('#' + k + ' button');
  rN.min = 0; rP.min = VERDAD.min; rP.max = VERDAD.max; rD.min = 0; rD.max = DESDES.length - 1; rR.min = -PASOS; rR.max = PASOS;
  /* de dónde a dónde va cada mando, para quien no lo ve: lo que dice el navegador son sus puestos, de 0 a 360 */
  txt($('#q-p'), prose(T.f.alcance(F.pct(VERDAD.min / 100), F.pct(VERDAD.max / 100)))); txt($('#q-d'), prose(T.f.alcance(muchas(DESDE.min), T.f.personas(muchas(DESDE.max))))); txt($('#q-r'), prose(T.f.alcanceR(F.num(RESPONDE.max))));
  $('#notas').innerHTML = NOTAS.map(o => {
    const t = T.notas[o.id], z = T.cert[o.z];
    return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`;
  }).join('');
  /* los textos que ya venían en la plantilla: las cifras que no se parten. Se mira texto a texto, sin tocar las etiquetas */
  const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, n => n.parentNode.closest('script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  while (w.nextNode()) { const n = w.currentNode, s = prose(n.nodeValue); if (s !== n.nodeValue) n.nodeValue = s; }
}
const marcar = (lista, ...v) => { for (const c of lista) c.setAttribute('aria-pressed', v.includes(c.dataset.v)); };

/* La lectura, frase a frase y de más a menos necesaria, y en `breve`, lo que se dice donde no cabe ni la primera. Mientras se
   pregunta, el resultado aún no se dice */
function lectura() {
  breve = '';
  if (S.vista === 'moneda') {
    if (!visto()) return [T.f.lecEscribe(ent(QUIENES)), T.ui['lec.cuando']];
    const s = [], toca = ent(TOCA.racha), hay = ent(ESCRITAS.reduce((c, n, i) => c + (ENC.larga(comoSerie(i)) >= MONEDA.racha ? n : 0), 0) / QUIENES * 100);
    if (S.t.length === MONEDA.n) { const l = ENC.larga(S.t), corta = l < MONEDA.racha, q = corta ? 1 - ENC.pLarga(MONEDA.n, l + 1) : ENC.pLarga(MONEDA.n, l), n = ESCRITAS[numeroDe(S.t)]; s.push(T.f.lecTuya(l), T.f.lecMoneda(corta, q < .01 ? deCada(q) : ent(100 * q), q < .01), T.f.lecIguales(n, ent(n), ent(QUIENES), ent(TOCA.igual))); }
    s.push(T.f.lecRachas(hay, toca)); breve = T.ui['lec.evita']; return s;
  }
  if (S.vista === 'encuesta') {
    const r = sabe(), m = puntos(margen()), N = habitantes(), s = [], e = r && S.sel !== null && S.sel < S.k ? r.e[S.sel] : null;
    if (!r) s.push(T.f.lecPreguntando(muchas(S.n), S.k > 1 && !subiendo() ? ent(S.k) : ''));
    else if (S.k >= TANDA / 5) { s.push(T.f.lecCien(ent(r.dentro), ent(S.k), S.k - r.dentro ? puntos(Math.max(r.max, -r.min)) : '')); breve = T.f.lecCien(ent(r.dentro), ent(S.k), ''); }
    else if (e !== null) s.push(T.f.lecUna(pct(S.p + e), puntos(e), Math.round(10 * e)));
    if (margen()) { s.push(T.f.lecMargen(muchas(S.n), m)); breve = breve || T.f.lecMargenC(muchas(S.n), m); } else { s.push(T.ui['lec.todos']); breve = breve || T.ui['lec.todos']; } if (r && r.otro) s.push(T.f.lecOtro(r.otro, ent(r.otro))); if (S.n < N && S.n > N / 20) s.push(T.f.lecPueblo(muchas(N), F.pct(S.n / N))); else if (N > 1e6) s.push(T.ui['lec.pais']); return s;
  }
  if (S.modo === 'tortilla') { const p = losPares(); return [T.f.lecTortilla(S.a, S.b, puntos(p.d), Math.round(10 * p.d)), T.f.lecAzar(deCada(p.q)), T.ui[p.q > .05 ? 'lec.puede' : 'lec.no'], T.ui['lec.cis']]; }
  const i = desdeQue(S.desde), n = URNAS.n - i, [c, de] = deCien(aciertan(i), n), son = [ent(n), i ? muchas(S.desde) : '', c, de], s = [];
  if (S.r !== 1) s.push(T.f.lecResponde(F.num(Math.abs(S.r)), S.r > 0, puntos(irse(S.r))), T.ui['lec.mas']); s.push(T.f.lecUrnas(...son), T.ui['lec.solo']);
  breve = S.r !== 1 ? T.f.lecRespondeC(S.r > 0, puntos(irse(S.r))) : T.f.lecUrnasC(...son); return s;
}
/* Lo que el dibujo dice con letras y la lectura no, frase a frase, con las palabras del dibujo: las tiradas y las cuentas de los dos muros, los
   cuatro veranos y sus parejas, las encuestas enormes y la que se ha señalado del montón */
function soloDibujo() {
  const l = [], tiradas = s => [...s].map(c => T.ui[c === '0' ? 'cara' : 'cruz'].toLowerCase()).join(', '), di = (que, ...s) => l.push(que + ': ' + s.join('; ') + '.');
  if (S.vista === 'moneda') {
    if (S.t) di(T.ui['cv.tu'], tiradas(S.t)); if (!visto()) return l; const s = suelta(); di(T.ui['cv.moneda'], tiradas(s), T.f.cvRacha(ent(ENC.larga(s))));
    for (const [k, q] of [['cv.gente', GENTE], ['cv.cien', deMoneda()]]) di(T.ui[k], T.f.cvEstas(ent(conRacha(q)), ent(q.length)) + ' ' + T.ui['cv.conracha'], T.f.cvMedias(ent(aMedias(q)), ent(q.length)));
  } else if (S.vista === 'encuesta') { const r = sabe(); if (r && S.sel !== null && S.sel < S.k && S.k >= TANDA / 5) { const e = r.e[S.sel]; l.push(T.f.lecUna(pct(S.p + e), puntos(e), Math.round(10 * e))); } }
  else if (S.modo === 'tortilla') {
    const p = losPares(), d = Math.abs(p.d); di(T.ui['cv.cis'], ...CIS.map(c => c.id + ', ' + F.pct(c.con / 100, 1) + ' ' + T.f.mas(dec(c.margen))));
    di(T.ui['cv.pares'], T.f.cvDe(ent(p.l.filter(q => Math.abs(q) >= d - REDONDEO).length), ent(PARES)) + ' ' + T.f.cvSeparan(dec(d)));
  } else for (const g of GRANDES) { const e = falloDe(g); di(T.grandes[g.id], T.f.cvEsta(puntos(e), Math.round(10 * e))); }
  return l;
}
/* Donde la lectura tiene tope de alto (las pantallas bajas y los pasos de aprieto), no se corta a media frase: se le quitan
   frases enteras, las últimas, hasta que cabe; si no cabe ni la primera, se pone la breve; y si tampoco, nada: lo que diría está
   en el dibujo. A quien no ve la pantalla no le falta ninguna: las que se quitan siguen detrás, escondidas (#lec-mas), con lo que solo dice el
   dibujo. Si se ha quedado la breve, van todas, y la breve no se le dice, para que no lo oiga dos veces; y también si no hay lectura a la vista,
   que es lo que pasa con el recorrido en una pantalla pequeña */
let frases = [], breve = '', dibujadas = [];
function ajustarLectura() {
  const sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
  let n = frases.length; txt(lecturaEl, frases.join(' '));
  while (n > 1 && sobra()) txt(lecturaEl, frases.slice(0, --n).join(' '));
  if (sobra()) { n = 0; if (breve) txt(lecturaEl, prose(breve)); if (sobra()) txt(lecturaEl, ''); } else if (!lecturaEl.getClientRects().length) n = 0;
  if (n) lecturaEl.removeAttribute('aria-hidden'); else lecturaEl.setAttribute('aria-hidden', 'true');
  const mas = frases.slice(n).concat(dibujadas).join(' '); masEl.hidden = !mas; txt(masEl, mas);
}
/* Lo que se oye tras un cambio, cuando la escena se asienta: la lectura entera si ha cambiado, y si no, lo que haya cambiado de lo que solo
   dice el dibujo, que es lo único que cambian «Tirar otra vez» u «Otras mil». Con muchas encuestas, delante de la lectura va lo que ha dado la
   elegida, que entonces solo está en el dibujo y es justo lo que se pide al hacer una más. Lo de antes se borra en el acto, para que no quede la
   frase de una sala que ya no se ve, y lo dicho se vacía a los pocos segundos: si no, quien recorre la página lo encuentra otra vez al final. Al
   abrir la página no se dice nada, que nadie ha pedido nada. ya: si ya se sabe lo que ha salido; oido: lo último que se ha dicho, o lo que había
   al abrir; eco: lo que contesta un botón, si hay algo más corto que decir */
function decir(ya) {
  const l = frases.join(' '), d = dibujadas, clave = [ya, l, ...d].join('\n'), eco = S.eco; S.eco = ''; if (clave === S.dicho) return;
  const voz = $('#live'); S.dicho = clave; clearTimeout(S.voz); txt(voz, ''); if (!S.listo) { S.oido = [l, d]; return; }
  const mas = d.filter(s => !S.oido[1].includes(s)), di = eco || (l === S.oido[0] ? mas : [...S.vista === 'encuesta' ? mas : [], l]).join(' '); if (!ya || !di) return;
  S.voz = setTimeout(() => { S.oido = [l, d]; txt(voz, di); S.voz = setTimeout(() => txt(voz, ''), 5000); }, eco ? 250 : 700);
}
/* un mando y su valor */
const poner = (r, sal, v, s, mas) => { if (+r.value !== v) r.value = v; txt(sal, s); r.setAttribute('aria-valuetext', mas || s); };
function pintar() {
  const paso = visto() ? 'visto' : 'escribe'; body.dataset.modo = S.modo; body.dataset.paso = paso;
  if (S.vista === 'moneda') { $('#b-des').disabled = !S.t.length; txt($('#b-otra'), T.ui[S.t.length === MONEDA.n ? 'inventar' : 'inventar.mia']); }
  else if (S.vista === 'encuesta') {
    const l = CORTES.filter(n => n <= habitantes()); rN.max = l.length - 1; txt($('#q-n'), prose(T.f.alcance(muchas(l[0]), T.f.personas(muchas(l[l.length - 1]))))); poner(rN, $('#o-n'), CORTES.indexOf(S.n), T.f.personas(muchas(S.n))); poner(rP, $('#o-p'), S.p, F.pct(S.p / 100)); marcar(CH.paises, S.pais);
  } else { marcar(CH.modos, S.modo); marcar(CH.anos, S.a, S.b); for (const c of CH.anos) c.dataset.de = c.dataset.v === S.a ? 'a' : c.dataset.v === S.b ? 'b' : ''; poner(rD, $('#o-d'), DESDES.indexOf(S.desde), T.f.personas(muchas(S.desde))); poner(rR, $('#o-r'), aMando(S.r), T.f.veces(F.num(Math.abs(S.r)), Math.sign(aMando(S.r)))); }
  if (!(arr && arr.lleva)) { frases = lectura().map(prose); dibujadas = soloDibujo().map(prose); ajustarLectura(); } if (S.ficha) pintarFicha();
  S.falta = S.vista === 'encuesta' && !sabe(); decir(!S.falta);
}
/* al cambiar algo: se pone al día la interfaz y se guarda; el dibujo va hacia lo que dice el estado (seguir) */
/* lo último es volver a medir de cero; con un mando cogido o las encuestas a medio hacer, al soltarlo o al acabar (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); }, () => S.vista === 'encuesta' && !listas());
function recalc() { V.ya = false; S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }
/* lo mismo cuando además cambia qué controles hay */
function rehacer() { pintar(); measure(); recalc(); }
/* deja todo en su sitio, sin animación; las encuestas del montón, en cuanto se mida */
function asentar() { V.muro = MONEDA.muro; V.tira = MONEDA.n; V.f = V.g = 9; V.pares = PARES; V.ir = irse(S.r); L.sitio = ''; }

/* a otra sala, por su pestaña o con una tecla: el recorrido, si lo hay, se cierra, y en ella está lo que se hubiera dejado */
const irSala = v => { cerrarRecorrido(true); setVista(v); };
function setVista(v, salto) {
  if (v !== S.vista) asentar(); S.vista = v; S.raton = null; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]); if (S.paso < 0) S.foco = null;
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v); rotularEscena(); stage.className = ''; if (salto) asentar(); rehacer();
}
const rotularEscena = () => stage.setAttribute('aria-label', T.ui['escena.' + (S.vista === 'dos' && S.modo === 'urnas' ? 'urnas' : S.vista)]);

/* ---------- lo que se puede hacer ---------- */
/* sala 1 */
function escribe(c) {
  if (S.vista !== 'moneda' || visto()) return; S.t += c; if (S.t.length === MONEDA.n) { descubrir(); return; }
  S.eco = T.f.vaz(c, S.t.length, MONEDA.n); recalc();
}
function borra() { if (S.vista !== 'moneda' || visto() || !S.t) return; S.t = S.t.slice(0, -1); S.eco = T.f.vaz('', S.t.length, MONEDA.n); recalc(); }
/* se enseñan los muros: cae la tirada suelta y se llena el de la moneda. Si el recorrido estaba pidiendo la serie, sigue */
function descubrir() {
  const f = document.activeElement, dentro = f && $('#f-escribe').contains(f); S.ver = true; if (!calma.matches) V.tira = V.muro = 0;
  if (S.paso >= 0 && RECORRIDO[S.paso].id === 'inventa') irPaso(S.paso + 1); else rehacer(); if (dentro) $('#b-tira').focus({ preventScroll: true });
}
function tira() { S.su = azarNuevo(S.su); if (!calma.matches) V.tira = 0; recalc(); }
function otroMuro() { S.sm = azarNuevo(S.sm); if (!calma.matches) V.muro = 0; recalc(); }
function inventa() { S.t = ''; S.ver = false; rehacer(); $('#b-cara').focus({ preventScroll: true }); }
/* sala 2. Las que salen de golpe empiezan otra vez desde la primera persona; la suelta se añade a las que hay. Lo que salga se dice siempre,
   aunque sea justo lo mismo que antes */
function otraEncuesta() {
  terminar(); S.oido = ['', []]; if (S.k >= MAX) { S.se = azarNuevo(S.se); S.k = 1; } else S.k++; S.sel = S.k - 1; if (!calma.matches) V.g = LG9; recalc();
}
function cienEncuestas() { terminar(); S.oido = ['', []]; S.se = azarNuevo(S.se); S.k = TANDA; S.sel = null; if (!calma.matches) V.f = LG9; recalc(); }
function terminar() { if (subiendo()) V.g = 9; if (V.f < 9) V.f = 9; }
function ponN(n) { n = Math.min(n, habitantes()); if (n === S.n) return; terminar(); S.n = n; recalc(); }
function ponP(p) { terminar(); S.p = clamp(Math.round(p), VERDAD.min, VERDAD.max); recalc(); }
function ponPais(id) { terminar(); S.pais = id; S.n = Math.min(S.n, habitantes()); recalc(); }
/* sala 3. Siempre hay dos veranos elegidos: el que se añade quita al que lleva más tiempo */
let turno = [S.a, S.b];
function ponAno(id) { turno = turno.filter(x => x !== id).concat(id).slice(-2); [S.a, S.b] = turno.slice().sort(); if (!calma.matches) V.pares = 0; recalc(); }
function otrosMil() { S.sd = azarNuevo(S.sd); if (!calma.matches) V.pares = 0; recalc(); }
function ponModo(m) { if (m === S.modo) return; S.modo = m; S.raton = null; asentar(); rotularEscena(); rehacer(); }
function ponDesde(n) { if (n === S.desde) return; S.desde = n; recalc(); }
function ponR(i) { S.r = deMando(clamp(i, -PASOS, PASOS)); recalc(); }

/* ---------- fichas ---------- */
const dFicha = $('#d-ficha');
/* una casilla puede llevar debajo algo más pequeño: [lo grande, lo pequeño] */
const tablaHTML = (cab, filas) => '<tr>' + cab.map(s => `<th scope="col">${esc(prose(s))}</th>`).join('') + '</tr>' + filas.map(f => '<tr>' + f.map(s => { const [a, b] = [].concat(s); return `<td>${esc(prose(a))}${b ? ` <small>${esc(prose(b))}</small>` : ''}</td>`; }).join('') + '</tr>').join('');
/* lo que escribió la gente y lo que hace una moneda, en tanto por ciento */
function tablaGente() {
  const de = f => 100 * ESCRITAS.reduce((c, n, i) => c + (f(comoSerie(i)) ? n : 0), 0) / QUIENES, k = MONEDA.n / 2;
  return tablaHTML(['', T.ui['ta.gente'], T.ui['ta.moneda']], [
    ...[4, 5, 6].map(m => [T.f.taRacha(ent(m)), de(s => ENC.larga(s) >= m), 100 * ENC.pLarga(MONEDA.n, m)]),
    [T.f.taReparto(ent(k), ent(k)), de(s => ENC.cruces(s) === k), 100 * ENC.pmf(MONEDA.n, k, .5)], [T.ui['ta.cara'], de(s => s[0] === '0'), 50],
  ].map(([s, a, b]) => [s, pct(a, 0), pct(b, 0)]));
}
const tablaCis = () => tablaHTML(['ano', 'entrevistas', 'con', 'sin', 'igual', 'margen'].map(k => T.ui['ta.' + k]), CIS.map(c => [[c.id, T.f.dias(c.de, c.a)], ent(c.n), dec(c.con), dec(c.sin), dec(c.igual), T.f.mas(dec(c.margen))]));
/* lo que se dice de cada encuesta enorme: cuánta gente, qué margen le tocaba, cuánto se fue y por cuánta gente bien sorteada vale */
function datosGrande(g) {
  const q = g.votos ? parte(g.votos) / 100 : .5, e = falloDe(g), m = ENC.margen(q, g.n), l = [['gente', T.f.personas(ent(g.n))], ['suyo', T.f.mas(T.f.puntos(F.fixed(m, m < 1 ? 2 : 1), false))], ['fallo', puntos(e)]];
  if (g.votos) l.splice(1, 0, ['dijo', pct(parte(g.conto))], ['salio', pct(parte(g.votos))]); if (g.votos) l.push(['vale', T.f.personas(ent(ENC.vale(q, e)))], ['veces', T.f.vecesMas(dec(ENC.veces(parte(g.conto) / 100, q)))]); return l;
}
function datosFicha(id) {
  if (GRANDE[id]) return datosGrande(GRANDE[id]);
  if (id === 'urnas') { const e2 = URNAS.e.reduce((a, e) => a + e * e, 0) / URNAS.n, v = URNAS.m.reduce((a, m) => a + 2500 / m, 0) / URNAS.n; return [['encuestas', ent(URNAS.n)], ['elecciones', ent(TABLAS.elecciones)], ['anos', TABLAS.desde + '–' + TABLAS.hasta], ['dentro', T.f.cvCada(...deCien(aciertan(0), URNAS.n))], ['tipico', T.f.puntos(dec(Math.sqrt(e2)), false)], ['azar', T.f.puntos(dec(Math.sqrt(v)), false)]]; }
  if (id === 'sorteo') return [['semilla', String(S.vista === 'moneda' ? S.sm : S.vista === 'encuesta' ? S.se : S.sd)]];
  return [];
}
function pintarFicha() {
  const id = S.ficha, t = T.fichas[id], z = T.cert[FICHA[id].z], tabla = $('#fi-tabla'), dl = $('#fi-dl'), filas = datosFicha(id);
  txt($('#fi-tit'), prose(t.n)); $('#fi-cz').innerHTML = `<b>${esc(z[0])}</b>${esc(z[1])}`; $('#fi-d').innerHTML = [].concat(t.d).map(s => esc(prose(s))).join('<br><br>'); txt($('#fi-fuente'), prose(t.f));
  dl.hidden = !filas.length; dl.innerHTML = filas.map(([k, v]) => `<dt>${esc(T.ui['fi.' + k])}</dt><dd>${esc(prose(v))}</dd>`).join('');
  tabla.hidden = id !== 'gente' && id !== 'cis'; if (id === 'gente') tabla.innerHTML = tablaGente(); if (id === 'cis') tabla.innerHTML = tablaCis();
}
function abrirFicha(id) { if (!(id in FICHA)) return; S.ficha = id; abrir('#d-ficha'); pintarFicha(); dFicha.scrollTop = 0; S.dirty = true; }
const vecina = d => abrirFicha(FICHAS[(FICHAS.indexOf(FICHA[S.ficha]) + d + FICHAS.length) % FICHAS.length].id);
/* la ficha de lo que se está viendo */
const suya = () => S.vista === 'moneda' ? 'gente' : S.vista === 'encuesta' ? 'sorteo' : S.modo === 'urnas' ? 'urnas' : 'cis';

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y lo que se ve en ella, y lo que no dice vuelve a lo de siempre, para que cada texto hable de lo
   que hay delante. Lo que se estaba viendo, en las tres salas, se apunta al empezar (S.mio) y vuelve al cerrarlo. Mientras dura, la dirección es la de cada
   parada, que se puede compartir, y lo guardado para otra visita no cambia */
const MIO = ['vista', 't', 'ver', 'sm', 'su', 'se', 'n', 'p', 'pais', 'k', 'sel', 'modo', 'a', 'b', 'sd', 'desde', 'r'];
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0, antes = [S.vista, S.se, S.k, S.pais, S.p, S.modo, S.a, S.b, S.n].join();
  if (nuevo) { if (S.guardar) guardar(); S.mio = { turno }; for (const k of MIO) S.mio[k] = S[k]; } S.paso = i; S.foco = p.foco || null; asentar();
  if (p.vista === 'moneda') { if (p.ver) S.ver = true; else { S.t = ''; S.ver = false; } S.sm = INICIAL.moneda; }
  else if (p.vista === 'encuesta') { S.se = INICIAL.encuesta; S.n = p.n || INICIAL.n; S.p = INICIAL.p; S.pais = p.pais || INICIAL.pais; S.k = p.k; S.sel = p.k < TANDA / 5 ? p.k - 1 : null; }
  else { S.modo = p.modo; S.a = p.a || INICIAL.a; S.b = p.b || INICIAL.b; turno = [S.a, S.b]; S.sd = INICIAL.dos; S.desde = INICIAL.desde; S.r = p.r || 1; }
  const cambia = antes !== [p.vista, S.se, S.k, S.pais, S.p, S.modo, S.a, S.b, S.n].join(), misma = S.vista === p.vista;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), prose(t.n)); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  const ir = V.ir; setVista(p.vista); V.ir = misma ? ir : 0;
  if (cambia && !calma.matches) { if (p.vista === 'encuesta' && !(misma && p.n)) V[p.k > 1 ? 'f' : 'g'] = LG9; if (p.vista === 'dos' && p.modo === 'tortilla') V.pares = 0; } recalc();
  if (nuevo) $('#c-next').focus({ preventScroll: true });                               /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: lo que lo cierra lleva ya a otro sitio (una pestaña, un enlace). Vuelve lo que hubiera en cada sala, y cuál se ve lo pone quien llama.
   Las tiradas que se hayan escrito en la parada que las pide se quedan si antes no había ninguna: también son del visitante, y entonces lo que
   se ve sí se guarda */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { turno: suyo, vista, ...mio } = S.mio, b = $('#b-tour'), nuevas = !mio.t && !!S.t && (!mio.ver || S.t.length === MONEDA.n); if (nuevas) mio.t = S.t;
  Object.assign(S, mio, { mio: null, paso: -1, foco: null }); turno = suyo; asentar(); cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false'); if (sigue === true) return;
  setVista(vista, true); if (nuevas) S.hash = null; else corregirHash(location.hash.slice(1)); b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. Va en el hash (#encuesta&n=4000&k=100) y, igual,
   en localStorage. En la sala 1: t, lo escrito (0, cara; 1, cruz); ver=1, los muros sin haber escrito nada; s, la semilla de las
   cien de la moneda, y u, la de la tirada suelta. En la 2: n, a cuántos se pregunta; p, la verdad; pais; s, la semilla; k,
   cuántas encuestas. En la 3: modo; a y b, los dos veranos; s, la semilla de los pares; desde, el tamaño desde el que se
   cuentan; r, cuántas veces más contestan los de un lado, con signo menos si son los del no. En vez de la sala 3 se puede pedir lo que se
   compara en ella: #urnas es #dos&modo=urnas */
function estado() {
  const p = [S.vista], pon = (k, v, siempre) => { if (v !== siempre) p.push(k + '=' + v); };
  if (S.vista === 'moneda') { pon('t', S.t, ''); if (S.ver && S.t.length < MONEDA.n) p.push('ver=1'); pon('s', S.sm, INICIAL.moneda); pon('u', S.su, INICIAL.tira); }
  else if (S.vista === 'encuesta') { pon('n', S.n, INICIAL.n); pon('p', S.p, INICIAL.p); pon('pais', S.pais, INICIAL.pais); pon('s', S.se, INICIAL.encuesta); pon('k', S.k, INICIAL.k); }
  else if (S.modo === 'tortilla') { pon('a', S.a, INICIAL.a); pon('b', S.b, INICIAL.b); pon('s', S.sd, INICIAL.dos); }
  else { p.push('modo=urnas'); pon('desde', S.desde, INICIAL.desde); pon('r', +S.r.toFixed(2), INICIAL.r); }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [pide, ...resto] = str.split('&'), v = pide in MODO ? 'dos' : pide; if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  if (pide in MODO) o.modo = pide; return o;
}
/* Una cantidad que se sale de sus límites, o que cae entre dos paradas de su mando, va a la más cercana que vale. Lo que no es una cantidad (una
   semilla, un año, una serie de tiradas) no tiene nada más cercano: o vale, o es lo de siempre */
function aplicar(o) {
  const num = s => /^-?\d+(\.\d+)?$/.test(s || '') ? +s : null, entre = (s, a, b, no) => num(s) === null ? no : clamp(Math.round(num(s)), a, b), corteDe = (s, l, no) => num(s) === null ? no : l[cercano(l, clamp(num(s), l[0], l[l.length - 1]))];
  const semilla = (s, no) => { const x = num(s); return Number.isInteger(x) && x >= 1 && x <= SEMILLAS ? x : no; }, en = v => o.vista === v;
  S.t = en('moneda') && /^[01]{1,12}$/.test(o.t || '') ? o.t : ''; S.ver = en('moneda') && o.ver === '1'; S.sm = en('moneda') ? semilla(o.s, INICIAL.moneda) : INICIAL.moneda; S.su = semilla(o.u, INICIAL.tira);
  S.pais = o.pais in PAIS ? o.pais : INICIAL.pais; S.p = entre(o.p, VERDAD.min, VERDAD.max, INICIAL.p); S.n = Math.min(corteDe(o.n, CORTES, INICIAL.n), habitantes());
  S.se = en('encuesta') ? semilla(o.s, INICIAL.encuesta) : INICIAL.encuesta; S.k = entre(o.k, 1, MAX, INICIAL.k); S.sel = S.k < TANDA / 5 ? S.k - 1 : null;
  S.modo = o.modo in MODO ? o.modo : INICIAL.modo; const a = o.a in ANO ? o.a : INICIAL.a, b = o.b in ANO ? o.b : INICIAL.b; [S.a, S.b] = a === b ? [INICIAL.a, INICIAL.b] : [a, b].sort(); turno = [S.a, S.b];
  S.sd = en('dos') ? semilla(o.s, INICIAL.dos) : INICIAL.dos; S.desde = corteDe(o.desde, DESDES, INICIAL.desde);
  const r = num(o.r) || 1; S.r = deMando(aMando(clamp(Math.abs(r), 1, RESPONDE.max) * (r < 0 ? -1 : 1))); S.vista = o.vista;
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
const escribirHash = s => { try { history.replaceState(null, '', '#' + s); } catch (e) {} };
function guardar() {
  S.guardar = 0; const s = estado(); if (s === S.hash) return; S.hash = s; escribirHash(s);
  try { if (!S.mio) localStorage.setItem(CLAVE, s); } catch (e) {}                       /* lo de una parada del recorrido no es de quien lo mira */
}
/* Una dirección a medias, fuera de sus límites o que no es de aquí pasa a decir lo que se ve; y lo guardado para otra visita no cambia, que nadie ha
   tocado nada */
function corregirHash(pide) { S.hash = estado(); if (pide !== S.hash) escribirHash(S.hash); }
/* Una dirección nueva cambia la escena por debajo de lo que hubiera abierto: el recorrido y las ventanas hablarían de otra, y se cierran */
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = leer(s); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); aplicar(o); asentar(); setVista(S.vista, true); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Lo que se dibuja sigue a lo que dice el estado. Unas cosas duran lo que duran (las monedas que caen, las encuestas que se van
   preguntando); otras recorren en cada fotograma una parte del camino que les falta, desde donde estén, así que varias
   pulsaciones seguidas suman. Con movimiento reducido todo llega de una vez. */
const DURA = { muro: 1500, tira: 1300, pares: 1300, una: 1500, cien: 2300 }, RESORTE = { x: 60, y: 120, ir: 170 }, TEJE = 9;      /* ms; TEJE, los que se gastan en hilos en cada fotograma */
function seguir(dt) {
  const ya = calma.matches || dt > 1e6, f = q => ya ? 1 : 1 - Math.exp(-dt / q); let vivo = false;
  for (const [k, tope] of [['muro', MONEDA.muro], ['tira', MONEDA.n], ['pares', PARES]]) if (V[k] < tope) { V[k] = ya ? tope : Math.min(tope, V[k] + tope * dt / DURA[k]); vivo = true; }
  const ir = irse(S.r); if (V.ir !== ir) { const d = ir - V.ir; V.ir = Math.abs(d) < .02 || ya ? ir : V.ir + d * f(RESORTE.ir); vivo = true; }
  if (S.vista !== 'encuesta') return vivo;
  /* las encuestas: primero se pregunta, y al llegar al corte cada una cae al montón */
  const fin = Math.log10(S.n), o = L.emb; if (V.f < 9) { V.f += (fin - LG9) * dt / DURA.cien; if (V.f >= fin || ya) V.f = 9; vivo = true; }
  if (V.g < 9) { V.g += (fin - LG9) * dt / DURA.una; vivo = true; if (V.g >= fin || ya) { V.g = 9; const i = S.k - 1, h = encuestas()[i], j = fila(S.n); h.sigue(S.n); V.px[i] = enX(o, clamp(seVa(h, j), -EMBUDO.puntos, EMBUDO.puntos)); V.py[i] = enY(o, S.n); } }
  if (!tejer(Math.min(fila(S.n), filaHasta(V.f)), ya ? 1e9 : TEJE)) vivo = true; colocar(false);
  if (listas()) for (let i = 0; i < capa.k; i++) for (const [p, m, q] of [[V.px, M.x, RESORTE.x], [V.py, M.y, RESORTE.y]]) { const d = m[i] - p[i]; if (d) { p[i] = Math.abs(d) < .3 || ya ? m[i] : p[i] + d * f(q); vivo = true; } }
  if (S.falta && sabe()) { pintar(); vivo = true; }                                                    /* ya se puede decir lo que ha salido */
  return vivo;
}
let previo = 0;
function frame(t) {
  const dt = Math.min(60, t - previo); previo = t;
  if (!V.ya) { V.ya = !seguir(dt); S.dirty = true; }
  if (S.dirty) { if (movido(dock, 'top', 1)) measure(true); S.dirty = false; draw(); }                   /* al decir lo que ha salido, la lectura puede haber crecido una línea */
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* Qué hay en un punto del dibujo: una encuesta del montón, el embudo (que mueve el corte), una de las grandes o un verano. r: a
   cuántos píxeles se busca; gana lo más cercano */
function zona(x, y, r) {
  if (S.vista === 'moneda') return null;
  const cerca = l => { let m = r * r, z = null; for (const [X, Y, q] of l) { const d = (X - x) ** 2 + (Y - y) ** 2; if (d < m) { m = d; z = q; } } return z; };
  if (S.vista === 'dos' && S.modo === 'tortilla') { const { a } = L.tor, i = Math.floor((x - a.xp) / a.pc); return y > a.y && y < a.y1 + 22 && i >= 0 && i < CIS.length ? { q: 'ano', id: CIS[i].id } : null; }
  const o = L.emb, urna = S.vista === 'dos', z = urna ? cerca(GRANDES.map(g => [enX(o, clamp(falloDe(g), -EMBUDO.puntos, EMBUDO.puntos)), enY(o, g.n), { q: 'grande', id: g.id }])) : listas() && y > enY(o, S.n) + 16 ? cerca(Array.from({ length: capa.k }, (_, i) => [M.x[i], M.y[i], { q: 'punto', id: i }])) : null;
  return z || (x > o.x - 14 && x < o.x + o.w + 16 && y > o.y - 16 && y < o.y + o.h + 14 ? { q: 'corte' } : null);
}
/* lleva el corte a donde señala el puntero */
function llevar(y) { const n = deY(L.emb, y); if (S.vista === 'encuesta') ponN(CORTES[cercano(CORTES, n)]); else ponDesde(DESDES[cercano(DESDES, n)]); }
/* El corte se mueve desde que se apoya el puntero; lo demás es un toque, y se atiende al levantar el dedo, si no se ha movido. */
let arr = null, atendido = 0;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || arr) return; const z = zona(e.clientX, e.clientY, e.pointerType === 'mouse' ? 10 : 20); if (!z) return;
  arr = { id: e.pointerId, x: e.clientX, y: e.clientY, z, lleva: z.q === 'corte' }; stage.setPointerCapture(e.pointerId); S.raton = null; if (arr.lleva) llevar(e.clientY);
});
stage.addEventListener('pointermove', e => {
  if (arr) { if (e.pointerId === arr.id && arr.lleva) llevar(e.clientY); return; }
  if (e.pointerType !== 'mouse') return;
  const z = zona(e.clientX, e.clientY, 10), id = z && z.q !== 'corte' ? z.id : null, ya = S.raton ? S.raton.id : null; stage.className = !z ? '' : z.q === 'corte' ? 'mueve' : 'pulsa';
  if (id !== ya) { S.raton = id === null ? null : { id }; S.dirty = true; }
});
stage.addEventListener('pointerleave', () => { if (S.raton) { S.raton = null; S.dirty = true; } });
function tocar(z) {
  if (z.q === 'grande') abrirFicha(z.id); else if (z.q === 'ano') ponAno(z.id); else if (z.q === 'punto') { S.sel = S.sel === z.id && S.k > 1 ? null : z.id; recalc(); }
}
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null;
  if (a.lleva) recalc(); else if (e.type === 'pointerup' && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 12) tocar(a.z);
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body && !dFicha.open) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí ya no está el dibujo, sino
   la ficha que se acaba de abrir: la cerrarían o pulsarían lo que quedara bajo el dedo. El visor ya ha atendido el toque, así que
   anula lo que el navegador iba a mandar detrás («preventDefault» en el «touchend»). Por si un navegador no hace caso, el click
   que llegue sin otro toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);

const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); }, VISTA_TECLA = { 1: 'moneda', 2: 'encuesta', 3: 'dos' };
/* el corte, hacia más o menos gente; y lo que se mueve de lado a lado: la verdad, o quién contesta más */
const masGente = d => { if (S.vista === 'encuesta') ponN(CORTES[clamp(CORTES.indexOf(S.n) + d, 0, CORTES.length - 1)]); else if (S.vista === 'dos' && S.modo === 'urnas') ponDesde(DESDES[clamp(DESDES.indexOf(S.desde) + d, 0, DESDES.length - 1)]); };
const deLado = d => { if (S.vista === 'encuesta') ponP(S.p + d); else if (S.vista === 'dos' && S.modo === 'urnas') ponR(aMando(S.r) + d); };
/* la acción principal de lo que se ve */
const principal = () => { if (S.vista === 'moneda') { if (visto()) tira(); else descubrir(); } else if (S.vista === 'encuesta') otraEncuesta(); else if (S.modo === 'tortilla') otrosMil(); };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) {
    /* los atajos son del navegador, salvo Ctrl + Z con «Deshacer» a la vista y algo que deshacer: pulsa ese botón. Si la
       tecla se queda pulsada no deshace más, que no hay manera de rehacer */
    const des = $('#b-des');
    if (/^z$/i.test(k) && !e.altKey && !e.shiftKey && !$('dialog[open]') && (e.repeat || !des.disabled && des.offsetParent)) { if (!e.repeat) des.click(); e.preventDefault(); }
    return;
  }
  if (dFicha.open && (k === 'ArrowLeft' || k === 'ArrowRight')) { vecina(k === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
  if ($('dialog[open]')) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  const lado = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0, alto = k === 'ArrowDown' ? 1 : k === 'ArrowUp' ? -1 : 0, mucho = e.shiftKey ? 10 : 1;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (S.vista === 'moneda' && !visto() && lado) { if (!e.repeat) escribe(lado > 0 ? '1' : '0'); }
  else if (S.vista === 'moneda' && !visto() && k === 'Backspace') borra();
  else if (S.vista !== 'moneda' && lado) deLado(lado * mucho);
  else if (S.vista !== 'moneda' && alto) masGente(alto * mucho);
  else if (k === ' ') principal();
  else if (k === 'c' && S.vista === 'moneda' && visto()) otroMuro();
  else if (k === 'c' && S.vista === 'encuesta') cienEncuestas();
  else if (k === 't' && S.vista === 'encuesta') ponPais(PAISES[(PAISES.indexOf(PAIS[S.pais]) + 1) % PAISES.length].id);
  else if (k === 't' && S.vista === 'dos') ponModo(S.modo === 'urnas' ? 'tortilla' : 'urnas');
  else if (k === 'r') { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); }
  else if (k === 'i') abrir('#d-notas');
  else if (k === '?' || k === 'h') abrir('#d-help');
  else if (k === 'PageDown' && S.paso >= 0) siguiente();
  else if (k === 'PageUp' && S.paso > 0) irPaso(S.paso - 1);
  else return;
  e.preventDefault();
});

$('.salas').addEventListener('keydown', e => {              /* pestañas: las flechas cambian de sala */
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const v = VISTAS[(VISTAS.indexOf(S.vista) + (e.key === 'ArrowRight' ? 1 : VISTAS.length - 1)) % VISTAS.length];
  irSala(v); $('#t-' + v).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => irSala(v));
for (const [sel, f] of [['#b-cara', () => escribe('0')], ['#b-cruz', () => escribe('1')], ['#b-des', borra], ['#b-ella', descubrir], ['#b-tira', tira], ['#b-series', otroMuro], ['#b-otra', inventa], ['#b-una', otraEncuesta], ['#b-cien', cienEncuestas], ['#b-mil', otrosMil], ['#b-datos', () => abrirFicha(suya())]]) $(sel).addEventListener('click', f);
rN.addEventListener('input', () => ponN(CORTES[+rN.value])); rP.addEventListener('input', () => ponP(+rP.value));
rD.addEventListener('input', () => ponDesde(DESDES[+rD.value])); rR.addEventListener('input', () => ponR(+rR.value));
/* con el teclado puesto en un mando, mayúsculas y Re Pág y Av Pág van de diez en diez, como fuera de él */
for (const [r, mueve] of [[rN, masGente], [rD, masGente], [rP, deLado], [rR, deLado]]) r.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
  if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
  mueve(d * (e.shiftKey || e.key.startsWith('Page') ? 10 : 1)); e.preventDefault();
});
function alPulsar(sel, vale, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v in vale) f(b.dataset.v); }); }
alPulsar('#paises', PAIS, ponPais); alPulsar('#modos', MODO, ponModo); alPulsar('#anos', ANO, ponAno);
$('#fi-prev').addEventListener('click', () => vecina(-1)); $('#fi-next').addEventListener('click', () => vecina(1));
dFicha.addEventListener('close', () => { S.ficha = null; S.dirty = true; });
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- arranque ---------- */
addEventListener('resize', () => { measure(); if (S.ficha) pintarFicha(); });
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, el aviso de idioma al cerrarlo): cuando pasa,
   se vuelve a medir. No basta con esto: si entre dos fotogramas el pie encoge y vuelve a crecer, aquí no llega nada, y por eso
   se mira también antes de dibujar */
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => {
    if (S.remide) return;
    S.remide = requestAnimationFrame(() => {
      S.remide = 0;
      if (movido(arriba, 'bottom', 0)) measure(); else if (movido(dock, 'top', 1)) measure(true);
    });
  });
  ro.observe(arriba); ro.observe(dock);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a pintar */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles(); const pide = location.hash.slice(1);
  let o = leer(pide); if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o); setVista(S.vista, true); if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
