(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), suave = f => f * f * (3 - 2 * f);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement, body = document.body;
const calma = matchMedia('(prefers-reduced-motion: reduce)');
/* txt y htm escriben solo si el contenido ha cambiado */
const escrito = new WeakMap();
const txt = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.textContent = s; } };
const htm = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.innerHTML = s; } };

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. */
const F = BASEFMT(T.lang), prose = F.prose, ent = n => F.fixed(n, 0);
/* un año de la cuenta seguida, como se escribe; de un extremo en duda, sus dos años: «1897 o 1910» si las fuentes dan uno u otro
   (MTT.unoUOtro) y «1212–1248» si es un tramo */
const fAno = n => T.f.ano(MTT.ano(Math.floor(n))), fEx = x => x.a === x.b ? T.f.ano(x.a) : MTT.unoUOtro(x) ? T.f.uOtro(x.a, x.b) : T.f.tramo(T.f.ano(x.a), T.f.ano(x.b), x.a < 0 && x.b < 0);
const fDura = o => { const [m, x] = MTT.dura(o); return T.f.dura(ent(m), ent(x), x - m, x); };
/* De cuándo a cuándo, en corto, para la lista: «1474–1504» si cada extremo es un año y nadie lo da por aproximado; si no, cada
   uno con su duda, «h. 1200 a 1521», «1392 a 1897 o 1910» o «1147 a 1212–1248» */
const fHacia = x => x.ca ? T.f.hacia(fEx(x)) : fEx(x);
const fechas = o => o.i.a === o.i.b && !o.i.ca && (!o.z || o.z.a === o.z.b && !o.z.ca) ? T.f.tramo(fEx(o.i), o.z ? fEx(o.z) : T.ui.hoy, !!o.z && o.z.a < 0) : T.f.entre(fHacia(o.i), o.z ? fHacia(o.z) : T.ui.hoy);
/* de los textos: *así*, en negrita; y {así}, lo que abre la lista de lugares: un botón o, si no tiene sitio para responder en 44 px
   (ponerMas), solo texto */
const negrita = (s, llana) => esc(prose(s)).replace(/\*([^*]+)\*/g, '<b>$1</b>').replace(/\{([^{}]+)\}/g, llana ? '<span class="mas-l">$1</span>' : '<button type="button" class="mas-l">$1</button>'), llano = s => prose(s).replace(/[*{}]/g, '');

/* ---------- datos ---------- */
const COL = { cian: '#5ee0ff', ambar: '#ffd166', gris: '#8b95bd' };
const TINTA = 'rgba(238,240,255,.96)', TENUE = '#99a2cc', APAGADO = '#737ca6', FONDO = '#05081a';      /* APAGADO: lo que no es firme en el año del corte; sobre el fondo, 4,9 a 1 */
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'mientras:estado';
const hoy = Math.max(HOY, new Date().getFullYear());
const { LS: TODOS, H } = MTT.monta({ LUGARES, HITOS: MTT.conTiempo(HITOS, DE_TIEMPO, EN_TIEMPO), ESTADOS, REINADOS }, hoy);
const DE = Object.create(null), IX = Object.create(null); for (const l of TODOS) DE[l.id] = l;
const NT = Object.create(null); for (const s of DE_TIEMPO) NT[s.id] = s.n;           /* los nombres que da «Hace cuánto» */
/* Los sucesos que se dibujan: los que tienen preferencia (p), y los que abren o cierran algo, solo si la tienen. SUC, por fecha */
const SUC = Object.values(H).filter(h => h.p).sort((a, b) => a.y - b.y || a.p - b.p);
/* Los lugares que se ven. TODOS son los que hay, de oeste a este (ORDEN); QUIERE, los de esta vista, que son los que ha pedido
   el visitante o los que trae su enlace: primero los de partida que conserva y detrás los que ha puesto, por el orden en que los
   puso. MIOS, los del visitante: los que se guardan, que solo cambian cuando él quita o pone. LS son los que caben de QUIERE,
   de oeste a este: lo que se dibuja y de lo que habla la frase; IX, la fila de cada uno, y de cada suceso, las filas en que cae
   (el de un lugar que no se ve va con los de otros lugares). Con el recorrido abierto se ven los de partida, que es de los que
   habla. tope: cuántas filas caben (disponer) */
const ORDEN = TODOS.map(l => l.id); let LS = [], QUIERE = DEFECTO.slice(), MIOS = QUIERE;
function ponerLugares(tope) {
  const ids = S.paso >= 0 ? DEFECTO : MTT.visibles(QUIERE, ORDEN, tope);
  LS = TODOS.filter(l => ids.includes(l.id)); for (const k in IX) delete IX[k]; LS.forEach((l, i) => { IX[l.id] = i; });
  for (const h of SUC) h.filas = h.en.filter(k => k in IX).map(k => IX[k]).sort((a, b) => a - b);
}
/* cómo se llama cada estado y cada reinado (MTT.nombre), con los espacios de cada idioma ya puestos */
const nombres = Object.create(null);
function nombre(o) { const k = o.tipo + o.id; if (!nombres[k]) { const v = MTT.nombre(T, o); nombres[k] = { n: prose(v.n), f: prose(v.f), c: prose(v.c) }; } return nombres[k]; }
const nomS = h => prose(h.t ? NT[h.id] : T.hitos[h.id].n), fraS = h => prose((T.hitos[h.id] || {}).c || '');
/* de qué casa es una fuente, y su página */
const casa = c => FUENTES[c] ? FUENTES[c][0] : 'met';
const pagina = (c, lugar, l) => FUENTES[c] ? FUENTES[c][1] : MTT.pagina(LUGARES, c, lugar, l.p || l.a);

/* ---------- estado ---------- */
/* c: el año que hay bajo el corte, en la cuenta seguida y con decimales; z: cuántos años se ven de lado a lado; corte: lo que
   dura, un año o una vida; sel: lo elegido, un estado o un reinado (y entonces el corte dura lo que él) o un suceso. mio: lo que
   el visitante tenía a la vista, mientras dura el recorrido; suyo: lo último que se ha guardado; dicho y espera: decir() */
const S = { W: 1, H: 1, mob: false, low: false, ancha: false, c: 1492.5, z: EJE.ini, corte: 'ano', sel: null, raton: null, paso: -1, dirty: true, lee: true, guardar: 0, listo: false, hash: null, mio: null, suyo: null, cajas: [0, 0], remide: 0, voz: 0, dicho: null, espera: null, todo: false, esperan: 0, nsub: DEFECTO.length };
const G = { top: 0, bot: 1 };                    /* el hueco entre la cabecera y el pie */
const L = {};                                    /* dónde va cada cosa: lo pone disponer() */
const V = { ir: null, v: 0 };                    /* adónde se va, y el impulso que deja el dedo */
const anoDe = () => clamp(Math.floor(S.c), MTT.num(EJE.min), hoy), ahora = () => anoDe() + .5;
/* el tramo que corta: un instante, una vida desde ese año o lo que dura lo elegido */
const dura = () => S.sel && S.sel.tipo !== 'h', corte = () => dura() ? MTT.tramo(S.sel) : S.corte === 'vida' && !S.sel ? [anoDe(), anoDe() + VIDA] : [ahora(), ahora()];

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en mientras-styles.css: estrecha y baja, con el nombre de cada lugar encima de su banda, y
   ancha, con los nombres en una columna a la izquierda. Si al dibujo le falta alto, la interfaz se aprieta por pasos: cada clase
   de APRIETO retira algo más (mientras-styles.css dice qué) y se aplica cuando quedan menos píxeles de los que la acompañan en
   MINIMO o, en la baja, en BAJO. Al cambiar de tamaño o de parada se empieza de cero, y también tras cada cambio (medirDeCero);
   si solo ha cambiado el alto del pie (apretar === true), no se afloja, para que no baile. En la baja, la cartela del recorrido
   va al lado del dibujo (LADO) y llega hasta el pie (--pie). */
const cv = $('#scene'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela'), lecturaEl = $('#lectura'), filaEl = $('.fila', dock), pasosEl = $('.pasos'), subEl = $('.sub');
let ctx = cv.getContext('2d'), dpr = 1;
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = [432, 404, 376, 344], BAJO = [262, 250, 240, 232], ANCHA = 980, LADO = 560;
const AIRE = 19;                                /* el sitio que el rótulo del corte tiene que conservar a un lado de la línea cuando esta se mueve, en veces el cuerpo de su letra: con menos se quedaría corto uno de cada veinte */
function measure(apretar, otra) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low; S.ancha = S.W >= ANCHA && !S.low;
  root.classList.toggle('low', S.low); root.classList.toggle('ancha', S.ancha);
  if (apretar !== true) root.classList.remove(...APRIETO);
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= (S.low ? BAJO : MINIMO)[i]) return true; root.classList.add(c); });
  const a = arriba.getBoundingClientRect(), d = dock.getBoundingClientRect(), lado = S.low && S.W >= LADO && S.paso >= 0;
  S.cajas = [Math.round(a.bottom), Math.round(d.top)]; root.style.setProperty('--cab', Math.round(a.bottom) + 'px'); root.style.setProperty('--pie', Math.round(S.H - d.top + 8) + 'px');
  G.top = a.bottom + (S.mob ? 6 : S.low ? 2 : 8); G.bot = Math.max(G.top + 60, d.top - (S.low ? 3 : 5));
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  disponer(lado ? cartela.getBoundingClientRect().left - 12 : S.W); ANCHOS = new Map(); leido = listaDe = null; S.lee = true; S.dirty = true; ponerPista(); ponerAviso();
  /* si de los lugares pedidos hay más que antes sin sitio (la pantalla ha encogido, o los trae un enlace hecho en una mayor), se dice */
  if (S.paso < 0) { const e = MTT.esperan(QUIERE, L.tope).length; if (e > S.esperan) avisar(prose(T.f.noCaben(e))); S.esperan = e; }
  /* El subtítulo dice cuántos lugares se ven: con los de partida es el que trae la página, y no se toca. Al cambiarlo se mide otra
     vez, una sola: una palabra más larga ensancha la marca, le quita hueco al aviso de entrada y puede partir el renglón */
  if (LS.length !== S.nsub) { S.nsub = LS.length; txt(subEl, prose(T.f.subtitulo(LS.length))); if (!otra) measure(apretar, true); }
}
/* El aviso de entrada: cómo se lee el dibujo, en dos frases, hasta que se cierra con su botón; también para quien llega por un
   enlace a un año. No le quita sitio al dibujo ni lo tapa. Si cabe en el hueco de la cabecera, entre el título y las herramientas,
   va ahí; si no, ocupa el sitio del pie, cuya lectura y cuyos mandos esperan debajo, sin verse ni responder, a que se cierre
   (mientras-styles.css). De sus versiones va la más larga que cabe entera. Con el recorrido abierto no sale: la cartela ya explica
   lo suyo y se lleva el sitio */
const avisoEl = $('#aviso'), avisoTxt = $('#av-txt'), topEl = $('.top'), brandEl = $('.brand'), toolsEl = $('.tools'), bandaEl = $('.banda'), AVISO = 'mientras:aviso', AIRE_AVISO = 20, HUECO = 240;
let avisado = false; try { avisado = !!localStorage.getItem(AVISO); } catch (e) {}
function ponerAviso() {
  const ve = !avisado && S.paso < 0; avisoEl.hidden = !ve; root.classList.remove('aviso-pie'); if (!ve) return;
  const V = [T.ui['aviso.1'], T.ui['aviso.2'], T.ui['aviso.3']].map(s => negrita(s));
  const b = brandEl.getBoundingClientRect(), t = toolsEl.getBoundingClientRect(), c = topEl.getBoundingClientRect(), hueco = b.width && c.width ? t.left - b.right - 2 * AIRE_AVISO : 0;
  if (hueco >= HUECO) {
    if (avisoEl.parentNode !== topEl) topEl.insertBefore(avisoEl, toolsEl);
    const alto = (bandaEl.offsetParent ? bandaEl.getBoundingClientRect().top : c.bottom) - c.top - 2;
    avisoEl.style.setProperty('--aw', Math.floor(hueco) + 'px'); avisoEl.style.setProperty('--ar', Math.round(S.W - t.left + AIRE_AVISO) + 'px'); avisoEl.style.setProperty('--ay', Math.round(c.top) + 'px');
    for (const s of V) { htm(avisoTxt, s); if (avisoEl.offsetHeight <= alto) return; }
  }
  if (avisoEl.parentNode !== dock) dock.prepend(avisoEl);
  root.classList.add('aviso-pie'); for (const s of V) { htm(avisoTxt, s); if (avisoEl.offsetHeight <= dock.clientHeight + 1) return; }
}
/* cerrado, no vuelve a salir en ese navegador; lo que dice sigue en la ayuda. El foco pasa a lo que tiene al lado */
$('#av-x').addEventListener('click', () => {
  const enPie = avisoEl.parentNode === dock; avisado = true; try { localStorage.setItem(AVISO, '1'); } catch (e) {}
  ponerAviso(); const b = enPie ? $$('button', filaEl).find(x => !x.hidden && x.offsetParent) : $('#b-tour'); if (b) b.focus({ preventScroll: true });
});
/* si ese borde ya no está donde se midió */
const movido = (el, lado, i) => Math.round(el.getBoundingClientRect()[lado]) !== S.cajas[i];
/* Reparte el alto: el año del corte (cab), la regla (reg), la fila de los sucesos de otros lugares y los lugares que se ven, que
   son los que caben de los pedidos (tope: MTT.caben, guardándole a cada fila el alto con que aún asoman sus reinados). De cada
   uno, ht es lo que se lleva el rótulo y hb, la banda (MTT.fila). xr: hasta dónde llega; xh, hasta dónde llega el año del corte, que en la
   estrecha comparte su renglón con los botones de suceso anterior y siguiente. xc: el sitio de la línea del corte.
   Junto a los extremos de la historia la línea se va de su sitio (MTT.corteX): hasta lo, hacia el primer año, y hasta hi, hacia
   hoy; gira dice si su rótulo puede pasarse a su izquierda, desde xn (MTT.linea). En un móvil de pie no hay sitio y no se mueve */
function disponer(xr) {
  const junto = S.mob || S.low, hc = junto ? 29 : 38, ho = junto ? 0 : 25;
  L.junto = junto; L.cab = G.top; L.reg = G.top + hc; L.otros = L.reg + 20; L.ho = ho; L.y0 = L.otros + ho + 3;
  L.tope = MTT.caben(G.bot - L.y0, DEFECTO.length); ponerLugares(L.tope); const n = LS.length;
  L.lh = clamp((G.bot - L.y0) / n, 11, 62); L.y1 = L.y0 + L.lh * n; Object.assign(L, MTT.fila(L.lh));      /* 11 px: lo que les queda a las catorce de partida en el móvil tumbado más bajo (640 × 300) */
  L.xl = junto ? 0 : 158; L.xr = xr; L.xh = S.mob && pasosEl.offsetParent ? pasosEl.getBoundingClientRect().left - 2 : xr;
  const sitio = xn => MTT.linea(L.xl, L.xr, xn, AIRE * L.zt, junto, hoy + 1 - MTT.num(EJE.min), EJE.zMax);
  L.xc = sitio(0).xc; L.xn = junto ? 22 + Math.max(...LS.map((_, i) => ancho(lugarDe(i), L.zt - .5, 500))) : L.xl + 6; Object.assign(L, sitio(L.xn)); L.x = cx(S.c, S.z);
}
/* el nombre de un lugar en la estrecha y en la baja, donde va sobre su fila: el corto, si el largo no cabe a la izquierda del corte */
const lugarDe = i => { const t = T.lugares[LS[i].id]; return ancho(t.n, L.zt - .5, 500) > L.xc - 18 && t.c || t.n; };
/* C0 y C1: el primer año y el último, por su mitad, que es donde se para el corte. cx: dónde cae la línea con el corte en un año
   y a una escala; L.x: dónde está ahora (lo ponen draw y, al volver a medir, disponer) */
const C0 = MTT.num(EJE.min) + .5, C1 = hoy + .5;
const ppa = () => (L.xr - L.xl) / S.z, cx = (c, z) => MTT.corteX(c, (L.xr - L.xl) / z, L.xc, L.lo, L.hi, C0, C1), X = y => L.x + (y - S.c) * ppa(), ANO = x => S.c + (x - L.x) / ppa();
/* los reinados asoman debajo de los estados cuando la escala deja verlos */
function fila(i) {
  const y = L.y0 + i * L.lh, hay = LS[i].R.length && L.hb >= MTT.REINOS, k = clamp((ppa() - .5) / .5, 0, 1), hr = hay ? k * Math.min(L.hb * .45, L.hb >= 26 ? 14 : 7) : 0;
  return { y, yb: y + L.ht, hs: L.hb - hr - (hr > 0 ? 1.5 : 0), yr: y + L.ht + L.hb - hr, hr };
}

/* ---------- dibujo ---------- */
let ANCHOS = new Map();
const letra = (z, w = 400, f = FT) => { ctx.font = `${w} ${z}px ${f}`; };
const ancho = (s, z, w = 400, f = FT) => { const k = z + '|' + w + '|' + s; let v = ANCHOS.get(k); if (v === undefined) { letra(z, w, f); v = ctx.measureText(s).width; if (ANCHOS.size > 6000) ANCHOS = new Map(); ANCHOS.set(k, v); } return v; };
const alfa = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* un texto con el fondo por borde, para que se lea sobre las rayas de la regla */
function escribe(s, x, y, color) { ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = FONDO; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y); }

/* Una banda: entre x0 y x1 y entre x2 y x3 sus fuentes no coinciden, y ahí se desvanece */
function banda(x0, x1, x2, x3, y, h, hex, a) {
  const c = alfa(hex, a), n = alfa(hex, 0), trozo = (p, q) => { p = Math.max(p, L.xl); q = Math.min(q, L.xr); if (q > p) ctx.fillRect(p, y, q - p, h); };
  const rampa = (p, q, de, hasta) => { const g = ctx.createLinearGradient(p, 0, q, 0); g.addColorStop(0, de); g.addColorStop(1, hasta); ctx.fillStyle = g; trozo(p, q); };
  if (x1 - x0 > 1) rampa(x0, x1, n, c);
  ctx.fillStyle = c; trozo(x1, x2);
  if (x3 - x2 > 1) rampa(x2, x3, c, n);
}

/* Lo que se puede tocar, en el orden en que se ha pintado: lo último, encima. CAJAS: dónde ha quedado cada cosa escrita sobre
   las filas, [x0, x1, y0, y1]: el aviso de arrastre se pone donde no tape ninguna (ponerPista) */
let ZONAS = [], CAJAS = [];
function draw() {
  const [a, b] = corte(), A = ppa(), instante = a === b; L.x = cx(S.c, S.z); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S.W, S.H); ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left'; ZONAS = []; CAJAS = [];
  /* el corte, cuando es más ancho que un año */
  if (!instante) {
    const p = Math.max(X(a), L.xl), q = Math.min(X(b), L.xr);
    if (q > p) { ctx.fillStyle = 'rgba(94,224,255,.1)'; ctx.fillRect(p, L.reg, q - p, L.y1 - L.reg); }
  }
  regla(A);
  LS.forEach((l, i) => lugar(l, i, a, b));
  sucesos(a, b);
  /* el corte */
  ctx.fillStyle = instante ? TINTA : 'rgba(94,224,255,.8)';
  if (instante) ctx.fillRect(L.x - 1, L.reg - 2, 2, L.y1 - L.reg + 2); else for (const x of [X(a), X(b)]) if (x >= L.xl - 1 && x <= L.xr) ctx.fillRect(x - 1, L.reg, 2, L.y1 - L.reg);
  rotulos(a, b);
  cabecera(a, b);
  ponerPista();
}
function regla(A) {
  let P = MTT.paso(A, L.junto ? 78 : 96); if (ancho(prose(fAno(-1000)), 12.5, 500) + 8 > A * P) P *= 2;      /* en lo más estrecho, con la historia entera, los rótulos se tocarían */
  const k0 = Math.floor(ANO(L.xl) / P) - 1, k1 = Math.ceil(ANO(L.xr) / P) + 1, z = 12.5, fin = Math.min(L.xr, X(hoy + 1));
  for (let k = k0; k <= k1; k++) {
    const y = MTT.num(k * P || 1), x = X(y + .5); if (x < L.xl || x > fin || y < MTT.num(EJE.min)) continue;
    ctx.fillStyle = 'rgba(153,162,204,.16)'; ctx.fillRect(x - .5, L.reg + 15, 1, L.y1 - L.reg - 15);
    const t = prose(fAno(y)), w = ancho(t, z, 500);
    if (x + 4 + w < fin && (x + 4 + w < L.x - 8 || x > L.x + 4)) { letra(z, 500); ctx.fillStyle = TENUE; ctx.fillText(t, x + 4, L.reg + 12.5); }
  }
  if (X(hoy + 1) < L.xr) { ctx.fillStyle = 'rgba(153,162,204,.4)'; ctx.fillRect(X(hoy + 1), L.reg + 4, 1, L.y1 - L.reg - 4); letra(z, 500); if (X(hoy + 1) + 60 < L.xr) { ctx.fillStyle = TENUE; ctx.fillText(T.ui.hoy, X(hoy + 1) + 6, L.reg + 12.5); } }
}
/* Las bandas que se reparten una fila: cuánto mide cada una (MTT.alto) y, con el dedo, que no acierta en una raya, en qué franja
   responde (MTT.raya): MIN_DEDO píxeles por lo menos, que es medio dedo. Con el ratón responde lo dibujado */
const DEDO = 14, MIN_DEDO = DEDO / 2;
function lugar(l, i, a, b) {
  const f = fila(i), elegido = dura() ? S.sel : null, fin = Math.min(L.xr, X(hoy + 1)), ini = Math.max(L.xl, X(MTT.num(EJE.min)));
  const raya = (k, n) => MTT.raya(k, n, f.yb, f.hs, L.ht, MIN_DEDO);
  if (fin > ini) { ctx.fillStyle = 'rgba(255,255,255,.035)'; ctx.fillRect(ini, f.yb, fin - ini, L.hb); }
  for (const e of l.E) {
    if (X(e.z1) < L.xl || X(e.i0) > L.xr) continue;
    const luz = MTT.toca(e, a, b), hex = e.c ? IMPERIOS[e.c] : COL.gris, al = e.c ? (luz ? .92 : .36) : e.d ? (luz ? .34 : .13) : (luz ? .64 : .22); let mejor = null;      /* d: sin confirmar, más tenue */
    e.tramos.forEach((t, k) => {
      const pri = k === 0, ult = k === e.tramos.length - 1, h = MTT.alto(f.hs, t.n), y = f.yb + t.k * f.hs / t.n;
      const x0 = X(pri ? e.i0 : t.a), x1 = X(pri ? Math.min(e.i1, t.b) : t.a), x2 = X(ult ? Math.max(e.z0, t.a) : t.b), x3 = X(ult ? e.z1 : t.b), hueco = ult && x3 - x0 > 5 ? 1.5 : 0;
      banda(x0, x1, x2 - (x3 - x2 > 1 ? 0 : hueco), x3 - hueco, y, h, hex, al);
      if (e === elegido) { ctx.strokeStyle = COL.cian; ctx.lineWidth = 1.5; const p = Math.max(X(Math.max(e.ic, t.a)), L.xl - 4), q = Math.min(X(Math.min(e.zc, t.b)), L.xr + 4); if (q > p) ctx.strokeRect(p + .75, y + .75, q - p - hueco - 1.5, h - 1.5); }
      /* responde en su tramo, no en todo lo dibujado: en un relevo de fechas dudosas las dos bandas se funden una en otra, y hasta
         la mitad responde quien se va y desde la mitad quien llega, que es lo que dice el corte */
      const p = Math.max(X(t.a), L.xl), q = Math.min(X(t.b), L.xr); if (q > p) ZONAS.push(t.n > 1 ? { x0: p, x1: q, y0: y, y1: y + h, o: e, t0: raya(t.k, t.n), t1: raya(t.k + 1, t.n) } : { x0: p, x1: q, y0: y, y1: y + h, o: e });
      const p2 = Math.max(pri ? x1 : x0, L.xl), q2 = Math.min(ult ? x2 : x3, L.xr); if (h >= 11.5 && (!mejor || q2 - p2 > mejor.w)) mejor = { w: q2 - p2, x: p2, y, h };
    });
    if (mejor) {
      const z = Math.min(12.5, mejor.h - 1.2), w = luz ? 600 : 500, n = nombre(e), s = [n.n, n.c].find(q => ancho(q, z, w) + 14 < mejor.w);
      if (s) { letra(z, w); ctx.fillStyle = luz ? '#fff' : 'rgba(196,204,240,.8)'; ctx.fillText(s, mejor.x + 7, mejor.y + mejor.h / 2 + z * .35); CAJAS.push([mejor.x + 7, mejor.x + 7 + ancho(s, z, w), mejor.y, mejor.y + mejor.h]); }
    }
  }
  const esSuyo = r => elegido && r.id === elegido.id && elegido.tipo === 'r' && r.lugar === elegido.lugar;
  if (f.hr > 1) for (const [r, k] of l.R.map((r, k) => [r, k]).sort((p, q) => esSuyo(p[0]) - esSuyo(q[0]))) {      /* el elegido, encima */
    if (X(r.zm) < L.xl || X(r.im) > L.xr) continue;
    const luz = MTT.toca(r, a, b), color = esSuyo(r) ? COL.cian : luz ? 'rgba(238,240,255,.92)' : `rgba(196,204,240,${k % 2 ? .24 : .34})`; let mejor = null;
    /* si dos reinan a la vez, se reparten el alto; quien reinó y murió el mismo año también se ve */
    for (const t of r.tramos.length ? r.tramos : [{ a: r.im, b: r.zm, k: 0, n: 1 }]) {
      const h = f.hr / t.n - (t.n > 1 ? .75 : 0), y = f.yr + t.k * f.hr / t.n, fino = X(t.b) - X(t.a) < 2, x0 = fino ? X((t.a + t.b) / 2) - 1 : X(t.a), x1 = fino ? x0 + 2 : X(t.b), p = Math.max(x0, L.xl), q = Math.min(t.b === r.zm && !fino ? x1 - Math.min(1.5, (x1 - x0) * .3) : x1, L.xr);
      if (q <= p) continue;
      if (fino) { ctx.fillStyle = FONDO; ctx.fillRect(p - 1, y, q - p + 2, h); }      /* dentro del reinado de otro (Felipe I en el de Juana I), se le hace sitio para que se vea */
      ctx.fillStyle = color; ctx.fillRect(p, y, q - p, h); ZONAS.push({ x0: p, x1: q, y0: y - (t.k ? 0 : 1), y1: y + h + (t.k + 1 < t.n ? 0 : 2), o: r });
      if (h >= 12 && (!mejor || q - p > mejor.w)) mejor = { w: q - p, x: p, y, h };
    }
    if (mejor) { const s = nombre(r).n; if (ancho(s, 11.5, 600) + 9 < mejor.w) { letra(11.5, 600); ctx.fillStyle = luz ? '#0b1130' : 'rgba(226,231,255,.92)'; ctx.fillText(s, mejor.x + 5, mejor.y + mejor.h / 2 + 4); CAJAS.push([mejor.x + 5, mejor.x + 5 + ancho(s, 11.5, 600), mejor.y, mejor.y + mejor.h]); } }
  }
}
/* Un suceso es un punto en su lugar; si toca a dos, una puntada los une. Los de otros lugares van en su propia fila, o en la regla
   si no hay sitio para ella */
const enCorte = (h, a, b) => S.sel === h || (a === b ? Math.abs(h.y - a) < .51 || h.y0 <= a && a <= h.y1 : h.y >= a && h.y < b);
/* El dibujo enciende un suceso en todos los años de su duda; una frase, solo si todas sus fuentes lo ponen en ese año. El que se ha
   elegido se dice siempre y, si es dudoso, con un «hacia». Y el de un lugar que no está en pantalla se dibuja, con los de otros
   lugares, pero ni la frase ni la pregunta lo sacan por su cuenta (seDice): solo si se elige */
const justo = h => h.y0 === h.y1 && !h.x.ca, seDice = h => MTT.seDice(h, IX), delAno = a => SUC.filter(h => S.sel === h || seDice(h) && justo(h) && enCorte(h, a, a)).sort((p, q) => (q === S.sel) - (p === S.sel) || p.p - q.p);
function sucesos(a, b) {
  for (const h of SUC) {
    const x = X(h.y); if (x < L.xl - 6 || x > L.xr + 6) continue;
    const luz = enCorte(h, a, b), pone = (y, r) => ZONAS.push({ x0: x - r, x1: x + r, y0: y - r, y1: y + r, o: h, punto: true });
    if (!h.filas.length) {
      /* en su fila, debajo de los nombres (rotulos) */
      const y = L.ho ? L.otros + L.ho - 6 : L.reg + 17, r = luz ? 6 : 4.6; ctx.fillStyle = FONDO; rombo(x, y, r + 1.6); ctx.fillStyle = luz ? COL.cian : 'rgba(94,224,255,.6)'; rombo(x, y, r); pone(y, 9); continue;
    }
    const ys = h.filas.map(i => L.y0 + i * L.lh + L.ht + .5);
    if (ys.length > 1) { ctx.strokeStyle = alfa(COL.ambar, luz ? .95 : .34); ctx.lineWidth = luz ? 2 : 1.2; ctx.beginPath(); ctx.moveTo(x, ys[0]); ctx.lineTo(x, ys[ys.length - 1]); ctx.stroke(); }
    for (const y of ys) { ctx.fillStyle = FONDO; ctx.beginPath(); ctx.arc(x, y, luz ? 6 : 4.4, 0, TAU); ctx.fill(); ctx.fillStyle = alfa(COL.ambar, luz ? 1 : .62); ctx.beginPath(); ctx.arc(x, y, luz ? 4.3 : 3, 0, TAU); ctx.fill(); pone(y, 9); }
  }
}
function rombo(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.fill(); }

/* Dentro de un rótulo, dos marcas que no se ven: entre \u0001 y \u0002, lo que no es firme en ese instante, que va apagado; entre
   \u0003 y \u0004, el estado de un gobernante, que va en fino detrás de él. trozos() las convierte en [texto, peso, color] */
const DUDOSO = s => '\u0001' + s + '\u0002', FINO = s => '\u0003' + s + '\u0004';
function trozos(s, w, col) {
  const t = []; let fino = false, dudoso = false, k = 0;
  const pon = i => { if (i > k) t.push([s.slice(k, i), fino ? 400 : w, dudoso ? APAGADO : fino ? TENUE : col]); k = i + 1; };
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c < 1 || c > 4) continue; pon(i); if (c < 3) dudoso = c === 1; else fino = c === 3; }
  pon(s.length); return t;
}
/* El rótulo de un lugar en el corte: quién reina y en qué estado, de la versión más larga a la más corta; null, si no hay nada.
   En un instante, cada gobernante lleva detrás, entre paréntesis, su estado y solo el suyo: «Alejandro VI (Estados Pontificios)»;
   los demás estados de la fila van después. Y lo que no es firme ese año (la duda de un relevo, o un estado que su fuente no da
   por confirmado) se escribe apagado: es lo que la frase calla.
   Devuelve la versión más larga que cabe en su sitio (max), con el cuerpo de letra de la fila: [trozos, cuerpo]. Si no cabe
   ninguna, la más corta, que puede pasar del final de la franja del corte pero no del borde (tope); si con la letra de la fila
   pasa también de él, con el mayor de los cuerpos más pequeños con que no pase (MTT.menores); y si no hay ninguno, sin trozos:
   no se escribe, porque se saldría de la pantalla o pisaría el nombre del lugar, y lo dicen la lectura y la lista de lugares */
function dicho(l, a, b, max, tope) {
  /* quien reinó dos veces se nombra una; y si no caben todos, el elegido no es de los que se quedan fuera */
  const uno = v => v.filter((s, i) => v.findIndex(t => t.n === s.n) === i), suyo = dura() ? nombre(S.sel).n : '', los = (v, i) => { const p = v.slice(0, i), s = v.find(t => t.n === suyo); return !s || p.includes(s) ? p : [s, ...p.slice(0, -1)]; };
  const inst = a === b, q = MTT.quien(l, a, b), nom = x => Object.assign({ o: x }, nombre(x)), z = L.zt;
  const sR = uno(q.R.map(nom)), sE = uno(q.E.slice().sort((x, y) => inst ? x.o - y.o || x.im - y.im : x.im - y.im).map(nom));
  if (!sR.length && !sE.length) return null;
  const dice = (s, k) => inst && !MTT.firme(s.o, a) ? DUDOSO(s[k]) : s[k], de = new Map();
  if (inst) for (const r of sR) { const e = MTT.deQuien(r.o, l, a); if (e) de.set(r, sE.find(t => t.o === e) || sE.find(t => t.n === nombre(e).n) || nom(e)); }      /* su estado puede no haber llegado aún al corte, o haberlo dejado atrás, en la duda de un relevo: se dice igual, apagado */
  const sueltos = sE.filter(s => ![...de.values()].includes(s));
  const mide = (t, c = z) => t.reduce((s, [u, w]) => s + ancho(u, c, w), 0);
  const pon = op => { const t = op.find(t => mide(t) <= max), u = t || op[op.length - 1], c = t ? z : [z, ...MTT.menores(z)].find(c => mide(u, c) <= tope); return c ? [u, c] : [[], z]; };
  /* una lista, entera o con «y 2 más», con los nombres largos (n) o los cortos (c); con: cómo se dice el estado de cada gobernante */
  const corta = (v, w, col, con) => { const o = []; for (const k of ['n', 'c']) for (let i = v.length; i > 0; i--) { const p = los(v, i); o.push(trozos(prose(T.f.yMas(p.map((s, j) => dice(s, k) + (con && de.get(s) && de.get(p[j + 1]) !== de.get(s) ? FINO(' (' + dice(de.get(s), con) + ')') : '')), v.length - i)), w, col)); } return o; };
  if (!sR.length) return pon(corta(sE, 600, TINTA));
  /* con gobernantes: primero, las versiones que dicen de quién es cada uno, con los demás estados detrás; al final, ellos solos.
     Quien no es de ningún estado de la fila va detrás de los que sí: en «Cuauhtémoc, Carlos I (Nueva España)» parecerían los dos */
  const orden = sR.filter(s => de.get(s)).concat(sR.filter(s => !de.get(s)));
  const solos = corta(sR, 600, TINTA), suyos = de.size ? [...corta(orden, 600, TINTA, 'n'), ...corta(orden, 600, TINTA, 'c')] : solos, E = de.size ? sueltos : sE, op = [];
  if (E.length) { for (const r of suyos) for (const e of corta(E, 400, TENUE)) op.push([...r, [' · ', 400, TENUE], ...e]); op.sort((p, q) => mide(q) - mide(p)); }
  if (de.size) op.push(...suyos); op.push(...solos);
  return pon(op);
}
function rotulos(a, b) {
  /* el rótulo de cada lugar va a la derecha de la línea; cuando esta se ha ido hacia hoy y ya le deja más sitio al otro lado, a
     la izquierda, acabado en ella. Con un corte ancho (una vida, lo que duró lo elegido) el rótulo es una lista, y no pasa del
     final de la franja del corte: es de ella de quien habla, y así deja ver lo que viene después. Si la franja es estrecha, tiene
     al menos el sitio que se le guarda al rótulo de un año (AIRE); quien quiera más nombres se acerca, o abre la lista de lugares */
  const ocupa = LS.map(() => []), z = L.zt, izq = MTT.aIzquierda(L.x, L.xr, L.xn, L.gira), der = Math.min(L.xr - L.x - 20, a === b ? Infinity : Math.max(X(b) - L.x - 14, AIRE * z)), vacias = [];
  const libre = (v, p, q) => v.every(([s, t]) => q <= s || p >= t);
  /* Una fila sin nada bajo el corte lo dice, apagado, donde iría su rótulo: no es un fallo ni un lugar vacío, es que no hay un
     estado con fechas que poner. Es lo último en la preferencia: solo si cabe y no pisa el nombre de un suceso. La línea del
     corte se guarda desde el principio, como en «En otros lugares», para que ningún nombre la cruce (es lo primero de `ocupa`) */
  const nada = () => { for (const [i, xn] of vacias) {
    const s = T.ui.nada, w = ancho(s, z, 400), y = L.y0 + i * L.lh + L.ht - 4.5, x = izq ? L.x - 9 - w : L.x + 9, c = izq ? [x - 12, L.x + 4] : [L.x - 4, x + w + 12];
    if (izq ? x < xn : x + w > L.xr - 6) continue; if (!libre(ocupa[i].slice(1), c[0], c[1])) continue;
    letra(z, 400); escribe(s, x, y, APAGADO); ocupa[i].push(c); CAJAS.push([x, x + w, y - z, y + 4]);
  } };
  LS.forEach((l, i) => {
    const y = L.y0 + i * L.lh + L.ht - 4.5; let xn = L.xn;
    if (L.junto) { const s = lugarDe(i), w = ancho(s, z - .5, 500); letra(z - .5, 500); escribe(s, 12, y, TENUE); CAJAS.push([12, 12 + w, y - z, y + 4]); xn = 22 + w; } else { letra(z, 600); ctx.fillStyle = TENUE; ctx.fillText(T.lugares[l.id].n, 20, L.y0 + i * L.lh + L.ht + L.hb / 2 + 1); }
    /* a la izquierda, el sitio acaba en el nombre del lugar; a la derecha, en el borde, con el margen de los demás rótulos */
    const d = dicho(l, a, b, izq ? L.x - 9 - xn : der, izq ? L.x - 9 - xn : L.xr - 6 - L.x - 9); if (!d) { ocupa[i].push([L.x - 4, L.x + 4]); vacias.push([i, xn]); return; }
    const [t, zr] = d; if (!t.length) { ocupa[i].push([L.x - 4, L.x + 4]); return; }
    const x0 = izq ? L.x - 9 - t.reduce((s, [u, w]) => s + ancho(u, zr, w), 0) : L.x + 9; let x = x0;
    for (const [u, w, c] of t) { letra(zr, w); escribe(u, x, y, c); x += ancho(u, zr, w); }
    ocupa[i].push(izq ? [x0 - 12, L.x + 4] : [L.x - 4, x + 12]); CAJAS.push(izq ? [x0, L.x + 4, y - z, y + 4] : [L.x - 4, x, y - z, y + 4]);
  });
  if (L.junto) { nada(); return; }
  /* los nombres de los sucesos, donde caben, por orden de preferencia y, con la misma, del más cercano al corte al más lejano.
     Los de un lugar que no está en pantalla van los últimos: se escriben donde queda sitio, y no se lo quitan a ningún otro */
  /* En «En otros lugares», como en las filas de los lugares, los rombos van en su línea y los nombres encima: escritos a su
     altura, un nombre tapaba los rombos de los sucesos vecinos (dos de cada tres nombres tapaban alguno) */
  const otros = [[L.x - 4, L.x + 4]], zs = 12.5;
  letra(z, 600); ctx.fillStyle = TENUE; ctx.fillText(T.ui.otros, 20, L.otros + L.ho - 2);
  for (const h of SUC.filter(h => X(h.y) > L.xl + 4 && X(h.y) < L.xr - 4).sort((p, q) => seDice(q) - seDice(p) || p.p - q.p || Math.abs(p.y - S.c) - Math.abs(q.y - S.c))) {
    const x = X(h.y), s = nomS(h), w = ancho(s, zs, 500), luz = enCorte(h, a, b);
    if (h.filas.length && L.lh < 29) continue;
    for (const i of h.filas.length ? h.filas : [-1]) {
      const v = i < 0 ? otros : ocupa[i], y = i < 0 ? L.otros + L.ho - 15 : L.y0 + i * L.lh + L.ht - 6, der = x + 9 + w < L.xr - 6 && libre(v, x + 4, x + 14 + w), izq = !der && x - 9 - w > L.xl + 4 && libre(v, x - 14 - w, x - 4);
      if (!der && !izq) continue;
      const p = der ? x + 9 : x - 9 - w; v.push([p - 5, p + w + 8]); CAJAS.push([Math.min(p, x - 6), Math.max(p + w, x + 6), y - zs, y + 4]); letra(zs, 500); escribe(s, p, y, i < 0 ? alfa(COL.cian, luz ? 1 : .85) : alfa(COL.ambar, luz ? 1 : .85)); break;
    }
  }
  nada();
}
/* El año, o el tramo cuando el corte es más ancho; y lo que hace de él, o lo que dura */
function cabecera(a, b) {
  const inst = a === b, s = dura() ? S.sel : null, y = anoDe(), v = b > hoy + .6;
  let t = prose(inst ? fAno(y) : s ? (s.i.a === s.i.b && (!s.z || s.z.a === s.z.b) ? T.f.tramo(fEx(s.i), s.z ? fEx(s.z) : T.ui.hoy, s.z && s.z.a < 0) : T.f.entre(fEx(s.i), s.z ? fEx(s.z) : T.ui.hoy)) : T.f.tramo(fAno(a), v ? T.ui.hoy : fAno(b - 1 + 1), a < 0 && b < 0));
  /* En el móvil tumbado, lo que dura va sin el nombre de lo elegido, que ya está en su banda. Si su lugar no está en pantalla no
     hay banda que lo diga, y la lectura ahí no se ve: el nombre va aquí, y más abajo se acorta o se quita si con él no cabe */
  const fuera = !!s && L.junto && !(s.en in IX);
  let d = prose(inst ? T.f.hace(hoy - y, ent(hoy - y)) : s ? (L.junto && !fuera ? '' : nombre(s).n + ', ') + fDura(s) : L.junto ? T.f.anos(VIDA) : T.f.unaVida(VIDA));
  const zd = L.junto ? 13.5 : 15, Y = L.cab + (L.junto ? 23 : 28), zt = L.junto ? 23 : 30, h = !L.junto && inst ? delAno(a)[0] : null, n = h ? nomS(h) : ''; let con = 12 + ancho(d, zd, 400);
  /* El año cuelga de la línea. Cuando esta se va hacia el borde y a su derecha ya no cabe con lo que hace de él, se queda a la
     distancia justa para caber; nunca más a la izquierda que con la línea en su sitio. El nombre del suceso no cuenta: se pone
     si después cabe, como siempre, para que el año no dé saltos al pasar de un suceso a otro */
  let x = L.junto && !inst ? 12 : L.x + 8; if (x > L.xc + 8) x = Math.max(L.xc + 8, Math.min(x, L.xh - 11 - ancho(t, zt, 800, FD) - con));
  const cabe = (z, mas) => x + ancho(t, z, 800, FD) + mas <= L.xh - 10, baja = (mas, min) => { let z = zt; while (z > min && !cabe(z, mas)) z--; return z; };
  /* el nombre de lo que no tiene fila: si con lo que duró no cabe, ni con los años tan pequeños como se dejan para lo que duró, va
     él solo, que lo que duró ya lo dicen los años; y lo último, lo que duró sin nombre, como cuando la fila se ve. No se usa el
     nombre corto: está pensado para leerse en su fila («Roma», «Japón»), y aquí no hay fila */
  if (fuera && !cabe(zt, con)) for (const o of [d, nombre(s).n, prose(fDura(s))]) { d = o; con = 12 + ancho(d, zd, 400); if (cabe(17, con)) break; }
  /* si con lo que duró la letra se queda en nada, va sola, que lo que duró ya lo dice la lectura; y si aun así no cabe, porque sus dos
     extremos están en duda, del año más antiguo al más reciente */
  let z = baja(con, 17); if (!cabe(z, con)) z = baja(0, 13);
  if (s && !cabe(z, 0)) { t = prose(T.f.tramo(T.f.ano(s.i.a), s.z ? T.f.ano(s.z.b) : T.ui.hoy, s.z && s.z.b < 0)); z = baja(0, 13); }
  letra(z, 800, FD); escribe(t, x, Y, inst ? TINTA : COL.cian); let u = x + ancho(t, z, 800, FD) + 12;
  if (u + ancho(d, zd, 400) < L.xh - 6) { letra(zd, 400); escribe(d, u, Y, TENUE); u += ancho(d, zd, 400) + 18; }
  if (h && u + ancho(n, zd, 600) < L.xr - 20) { letra(zd, 600); escribe(n, u, Y, h.filas.length ? COL.ambar : COL.cian); }
}

/* ---------- lectura ---------- */
/* Lo que dice el corte, de la versión más larga a la más corta: se pone la primera que cabe entera en las líneas que tiene. Las
   cortas dejan fuera el suceso, que ya está en la pregunta, antes que a la gente */
let leido = null;
const enLugar = id => T.lugares[id].en, B = s => '*' + s + '*', M = s => '{' + s + '}';
const quienes = v => v.map(x => T.f.alguien(B(nombre(x.r || x.e).f), enLugar(x.l)));
/* hasta dónde llega «cerca de ese año»: 34 px de la línea, y nunca menos de doce años. Depende de la escala */
const radio = () => Math.max(12, 34 / ppa());
function lecturas() {
  const [a, b] = corte(), y = anoDe();
  if (a === b) {
    const hs = delAno(a), ca = S.sel && !justo(S.sel) ? 'hacia' : y === hoy ? 'hoy' : '';      /* una fecha dudosa lleva «hacia», y el año en curso, el verbo en presente */
    /* de los lugares de los `k` sucesos que cuenta la frase (o del que está en la pregunta), delante los que tienen a quién nombrar, y
       fuera los demás; pero el último sitio es siempre para alguien de otro lugar */
    const elige = (n, k, ya) => { const v = hs.slice(0, k || 1), en = [...new Set(v.flatMap(h => h.en))], antes = MTT.deCasa(T, LS, en, a, v.map(fraS).join(' ')).slice(0, n - 1); return MTT.elige(LS, a, n, en.filter(i => !antes.includes(i)), ya, antes); };
    const imp = MTT.imperios(LS, a), cerca = SUC.filter(h => !hs.includes(h) && seDice(h) && Math.abs(h.y - a) <= radio()).sort((p, q) => Math.abs(p.y - a) - Math.abs(q.y - a) || p.p - q.p);
    /* Lo que la frase calla: en cuántos lugares más hay algo bajo el corte. No cuentan los que nombra ni los de los imperios que
       reparte (ocupa); los del suceso del año, si no los nombra, sí. Así, en todas las versiones, nombrados y callados suman los
       lugares que tienen algo. Va al final de la lista de nombres, y abre la lista de lugares */
    const mas = (v, i, breve) => { const n = MTT.callados(LS, a, [...v.map(x => x.l), ...imp.slice(0, i).flatMap(q => q.en)]).length; return v.length && n ? M(T.f.mas(n, !!breve)) : ''; };
    const quien = (k, n, i, breve) => { const v = elige(n, k, imp.slice(0, i).map(q => q.c)); return T.f.corte(B(fAno(y)), hs.slice(0, k).map(fraS), quienes(v), ca, mas(v, i || 0, breve)); };      /* sin `i` no reparte ningún imperio: sus lugares cuentan en la cola */
    const ocupa = k => imp.slice(0, k).map(q => T.f.ocupa(B(T.f.imperio(q.c, MTT.ano(y))), q.en.map(i => T.lugares[i].s || T.lugares[i].n))).join(' ');
    const lejos = k => cerca.length ? T.f.cerca(cerca.slice(0, k).map(h => T.f.suceso(nomS(h), fEx(h.x)))) : '';
    const escueta = n => { const v = elige(n); return T.f.escueta(B(fAno(y)), quienes(v), ca, mas(v, 0, true)); };
    /* la breve lleva el nombre corto, que es una etiqueta y no va detrás de un verbo («estaba Visigodos»): va tras dos puntos */
    const solos = (n, breve, sinMas) => { const v = elige(n); return (breve ? T.f.escueta : T.f.vez)(B(fAno(y)), v.map(x => { const q = nombre(x.r || x.e); return B(breve ? q.c : x.r && x.r.t ? q.n : q.f); }), ca, sinMas ? '' : mas(v, 0)); };
    /* de más larga a más corta. Con tres nombres o dos, antes de quitarles sus lugares se acorta la cola («y 7 más») y, si aun
       así no cabe, se quita el verbo («En 1492: A en X y B en Y, y 11 más»): en un móvil estrecho la cola entera dejaba sin
       lugares a una frase de cada cinco, y en inglés, a dos de cada tres */
    return [...[[2, 6, 2, 3], [2, 5, 2, 2], [2, 5, 2, 0], [2, 5, 1, 0], [2, 4, 1, 0], [2, 4, 0, 0], [1, 4, 0, 0], [0, 5, 0, 0], [0, 4, 0, 0], [0, 3, 0, 0], [0, 3, 0, 0, 1], [0, 2, 0, 0], [0, 2, 0, 0, 1]].map(([k, n, i, c, b]) => [quien(k, n, i, b), i && ocupa(i), c && lejos(c)].filter(Boolean).join(' ')), escueta(2), solos(3), solos(2), quien(0, 1), solos(1), solos(1, true), solos(1, true, true)];
  }
  const s = dura() ? S.sel : null, cuenta = LS.map(l => ({ l: l.id, n: MTT.cuantos(l, a, b) })).filter(x => x.n > 1 && !(s && x.l === s.en)).sort((p, q) => q.n - p.n), dentro = SUC.filter(h => h.y >= a && h.y < b && (!s || h.x !== s.i && h.x !== s.z) && (seDice(h) || !!s && h.en.includes(s.en))).sort((p, q) => p.p - q.p);      /* lo que pasó en el lugar de lo elegido se dice aunque ese lugar no se vea */
  /* lo elegido lleva su lugar si su fila no está en pantalla (se llega a ello desde la lista de lugares o con un enlace): sin una
     banda marcada que lo señale, la frase dice de dónde es */
  const suyo = () => { const n = B(nombre(s).f); return s.en in IX ? n : T.f.alguien(n, enLugar(s.en)); };
  const abre = s ? T.f.elegido(suyo(), fEx(s.i), s.z ? fEx(s.z) : T.ui.hoy, fDura(s)) : T.f.vida(B(T.f.deA(fAno(a), b > hoy ? T.ui.hoy : fAno(b))), VIDA);
  /* cuántos reinados cupieron en ese tiempo o, si apenas hubo relevos, con quién coincidió de principio a fin; si solo fueron uno
     o dos, no se dice: parecería que no había nadie más */
  const todo = n => MTT.enteros(LS, s ? Math.min(a, s.i0) : a, s ? Math.max(b, s.z1) : b, n, s ? [s.en] : [], s ? [MTT.mismo(s)] : []), varios = cuenta.length < 2 && todo(3).length === 3;
  const con = k => cuenta.length > 1 ? T.f.caben(cuenta.slice(0, k).map(x => ({ n: B(ent(x.n)), l: x.l, en: enLugar(x.l) }))) : varios ? T.f.entero(quienes(todo(k))) : '';
  const pasa = k => dentro.length ? T.f.entretanto(dentro.slice(0, k).sort((p, q) => p.y - q.y).map(h => T.f.suceso(nomS(h), fEx(h.x)))) : '';
  /* de más larga a más corta. Cuando hay poco sitio van por delante los recuentos, que hablan de todo el tramo: un suceso solo, el
     primero, suele ser el del año en que empieza */
  const V = []; for (const [k, m] of [[5, 5], [5, 4], [4, 3], [3, 3], [3, 2], [2, 2], [2, 1], [3, 0], [1, 1], [2, 0], [0, 2], [1, 0], [0, 1], [0, 0]]) V.push([abre, k && con(k), m && pasa(m)].filter(Boolean).join(' '));
  /* Las más breves. Con su fila a la vista, el nombre corto, pensado para leerse en ella. Sin fila, de dónde es no se quita: se
     va antes lo que duró, que ya lo dicen los años del corte, y el nombre corto lleva su lugar («Roma en Inglaterra») */
  if (s) { const c = B(nombre(s).c), cl = T.f.alguien(c, enLugar(s.en)); V.push(T.f.elegidoBreve(suyo(), fDura(s)), ...(s.en in IX ? [T.f.elegidoBreve(c, fDura(s))] : [T.f.elegidoSolo(suyo()), T.f.elegidoBreve(cl, fDura(s)), T.f.elegidoSolo(cl)])); }
  return V;
}
function leer1() {
  /* la lectura se vuelve a componer cuando cambia algo de lo que depende. También la escala, por los sucesos de cerca: sin ella en la
     clave, la lectura se quedaba con la escala a la que se compuso, y la misma dirección decía otra cosa en una visita nueva */
  const c = corte(), clave = [c.join(), S.sel ? S.sel.tipo + S.sel.id : '', S.W, S.H, root.className, c[0] === c[1] ? SUC.filter(h => seDice(h) && Math.abs(h.y - c[0]) <= radio()).map(h => h.id).join() : ''].join('|'); if (clave === leido) return; leido = clave;
  ponerSuceso(); ponerMandos();      /* antes de medir: los mandos cambian el sitio que le queda a la lectura */
  const V = lecturas(), f = document.activeElement, foco = !!f && f.classList.contains('mas-l') && lecturaEl.contains(f); let k = 0;
  /* Se mide en una gemela que no se ve, con el mismo ancho y la misma letra, y la lectura se escribe una vez y solo si cambia: así
     «y 7 lugares más» sigue siendo el mismo botón mientras la frase no cambie, y el foco vuelve a él al cerrar la lista */
  if (lecturaEl.offsetParent) {
    const alto = lecturaEl.clientHeight + 1; medida.style.width = lecturaEl.getBoundingClientRect().width + 'px';
    for (; k < V.length; k++) { medida.innerHTML = negrita(V[k]); if (medida.scrollHeight <= alto) break; }
    medida.textContent = '';
  }
  const s = V[Math.min(k, V.length - 1)];
  lecturaEl.classList.toggle('rebosa', k === V.length); htm(lecturaEl, negrita(s)); ponerMas(s, foco);      /* si no cabe ni la más corta, se recorta */
  repintar();
}
const medida = lecturaEl.cloneNode(false); medida.removeAttribute('id'); medida.classList.add('medida'); medida.setAttribute('aria-hidden', 'true'); lecturaEl.after(medida);
/* «y 7 lugares más» responde en 44 px de alto, como todo lo que se pulsa. Los que le faltan a la lectura los toma de lo que queda
   libre encima y debajo de ella, midiendo: por arriba, hasta el borde del pie; por abajo, hasta donde empieza la zona de los
   mandos que tenga debajo o, si no tiene ninguno, hasta el final del pie. Si ni así llega (con la lectura en una línea), se queda
   en texto: el botón de la lista de lugares está al lado. Quien lo tenía enfocado lo sigue teniendo cuando la frase cambia */
const ZONA = 44;
function ponerMas(s, foco) {
  const b = $('button.mas-l', lecturaEl); if (!b || !lecturaEl.offsetParent) return;
  const r = lecturaEl.getBoundingClientRect(), q = b.getBoundingClientRect(), d = dock.getBoundingClientRect(), falta = Math.max(0, ZONA - r.height), arriba = Math.max(0, r.top - d.top); let abajo = Math.max(0, d.bottom - r.bottom);
  for (const c of $$('button, a', filaEl)) { const k = c.getBoundingClientRect(), mx = Math.max(0, (ZONA - k.width) / 2), my = Math.max(0, (ZONA - k.height) / 2); if (k.width && k.top >= r.bottom - 1 && k.left - mx < q.right + 8 && k.right + mx > q.left - 8) abajo = Math.max(0, Math.min(abajo, k.top - my - r.bottom)); }
  if (arriba + abajo < falta - .05) { htm(lecturaEl, negrita(s, true)); return; }
  const sube = clamp(falta / 2, falta - abajo, arriba);
  b.style.setProperty('--arr', (r.top - sube - q.top).toFixed(2) + 'px'); b.style.setProperty('--aba', (q.bottom - r.bottom - falta + sube).toFixed(2) + 'px');
  if (foco) b.focus({ preventScroll: true });
}
lecturaEl.addEventListener('click', e => { if (e.target.closest('button.mas-l')) abrirLista(); });
/* el suceso del corte, en la pregunta de arriba */
const bBuscar = $('#b-buscar'), sucesoEl = $('#suceso');
const suceso = () => { const [a, b] = corte(); return a === b ? delAno(a)[0] || null : null; };
/* La pregunta cabe entera en su botón: de más a menos, se pone la primera forma que cabe (decisión 91). Entera; con el arranque
   corto («Qué pasaba cuando»), que solo cambia algo donde el arranque va dentro del botón; con letra menor y en varios renglones; las
   dos cosas; y, si ni así, sin arranque ni rótulo, que le deja su sitio al suceso. Las formas son clases de la banda */
const FORMAS = [[], ['corta'], ['dos'], ['corta', 'dos'], ['sola', 'dos']];
function ponerSuceso() {
  const h = suceso(), f = sucesoEl.parentNode, ba = bBuscar.parentNode; txt(sucesoEl, h ? fraS(h) : T.ui['elige']); bBuscar.classList.toggle('vacio', !h);
  for (const c of FORMAS) { ba.classList.remove('corta', 'dos', 'sola'); ba.classList.add(...c); if (f.scrollWidth <= f.clientWidth + 1 && f.getBoundingClientRect().height <= bBuscar.clientHeight + .5) break; }
}
function ponerMandos() {
  for (const b of $$('#cortes button')) b.setAttribute('aria-pressed', String(!S.sel || S.sel.tipo === 'h' ? b.dataset.v === (S.sel ? 'ano' : S.corte) : false));
  const h = S.sel || suceso(); $('#b-ficha').hidden = !h; root.classList.toggle('con-sel', !!h); ponerLista();
  const y = ahora(); $('#b-ant').disabled = !SUC.some(q => q.y < y - .5); $('#b-sig').disabled = !SUC.some(q => q.y > y + .5);
}

/* El botón que abre la lista dice cuántos lugares se ven, de cuántos hay, y que se pueden cambiar: «13 de 19 lugares · Cambiar».
   Es lo único que lo anuncia siempre: el subtítulo no sale en un móvil ni en una ventana baja. De sus versiones va la más larga
   que cabe entera en su fila, midiendo: con «Cambiar», sin él y, si tampoco, apretando la fila un par de píxeles (.prieta); si ni
   así, el nombre solo, como antes. Donde la lectura comparte renglón con los mandos (un móvil tumbado de más de 700 px de ancho)
   va siempre el nombre solo: lo que creciera el botón se lo quitaría a la frase, y con 43 px menos cambiaba la de uno de cada
   tres años. Con el recorrido abierto los lugares son los de partida y no se cambian, y no dice «Cambiar». Se vuelve a medir
   cuando cambia lo que hay en la fila (measure, y aquí si aparece o se va «Ficha») */
const listaEl = $('#l-lista'); let listaDe = null;
const cabeFila = () => { const v = [...filaEl.children].filter(c => !c.hidden && c.offsetParent), u = v[v.length - 1]; return !u || u.getBoundingClientRect().right <= dock.getBoundingClientRect().right - parseFloat(getComputedStyle(dock).paddingRight) + .5; };
function ponerLista() {
  const junto = S.low && !!lecturaEl.offsetParent, cambiar = S.paso < 0, n = LS.length, m = TODOS.length, k = [n, cambiar, junto, $('#b-ficha').hidden, root.className].join(); if (k === listaDe) return; listaDe = k;
  filaEl.classList.remove('prieta');
  if (!junto) {
    for (const s of cambiar ? [T.f.deLugares(n, m, true), T.f.deLugares(n, m, false)] : [T.f.deLugares(n, m, false)]) { txt(listaEl, prose(s)); if (cabeFila()) return; }
    filaEl.classList.add('prieta'); if (cabeFila()) return;
    filaEl.classList.remove('prieta');
  }
  txt(listaEl, T.ui['lista.corto']);
}

/* ---------- moverse ---------- */
function tope() { S.z = clamp(S.z, EJE.zMin, EJE.zMax); S.c = clamp(S.c, MTT.num(EJE.min) + .5, hoy + .5); }
/* Un viaje parte de donde se está y va a donde ya se iba: varias pulsaciones seguidas suman */
function irA(c, z, ms = EJE.ms) {
  V.v = 0; c = clamp(c, MTT.num(EJE.min) + .5, hoy + .5); z = clamp(z || (V.ir ? V.ir.z : S.z), EJE.zMin, EJE.zMax);
  if (calma.matches || !ms) { S.c = c; S.z = z; V.ir = null; } else V.ir = { c0: S.c, z0: S.z, c, z, t: 0, ms };
  S.dirty = S.lee = true; quitarPista(); guardarLuego();
}
const destino = () => V.ir ? V.ir.c : S.c;
function acercar(k) { irA(destino(), (V.ir ? V.ir.z : S.z) * k, 260); }
function ponAno(n, ms) { S.sel = null; quitarPista(); irA(clamp(n, MTT.num(EJE.min), hoy) + .5, 0, ms); }
const mover = d => ponAno(Math.floor(destino()) + d, 0);
function ponCorte(v) { S.corte = v; S.sel = null; S.dirty = S.lee = true; quitarPista(); irA(Math.floor(destino()) + .5, v === 'vida' ? Math.max(V.ir ? V.ir.z : S.z, VIDA * (L.junto ? 1.9 : 1.75)) : 0); }
/* cuántos años hay que ver para que ese tramo quepa entero entre el corte y el borde */
const cabe = (a, b) => (b - a) * (L.xr - L.xl) / ((L.xr - L.xc) * .9);
/* Elegir algo lo lleva al corte. Un suceso, a su año; un estado o un reinado, con su principio en la línea, y si no cabe entero
   desde ahí hasta el borde, se aleja lo justo */
function elegir(o, z) {
  S.sel = o; quitarPista(); S.dirty = S.lee = true; if (!o) { guardarLuego(); return; }
  const Z = z || Math.min(V.ir ? V.ir.z : S.z, EJE.ir);
  if (o.tipo === 'h') irA(Math.floor(o.y) + .5, Z); else { const [a, b] = MTT.tramo(o); irA(Math.max(a, MTT.num(EJE.min) + .5), Math.max(Z, cabe(a, b))); }
}
/* el suceso anterior o el siguiente, saltando los del mismo año */
function otroSuceso(d) { const y = destino(), v = d > 0 ? SUC.find(h => h.y > y + .5) : [...SUC].reverse().find(h => h.y < y - .5); if (v) elegir(v); }
/* «Todo» enseña la historia entera, y nada más: se aleja hasta que cabe, con el corte en el año en que estaba y sin soltar lo
   elegido. Donde la línea del corte no puede moverse hasta ese año (en una pantalla estrecha, que no tiene sitio para su
   rótulo), no cabría entera: entonces el corte va al año que la deja ver de un extremo al otro (EJE.todo o, si en esa pantalla
   tampoco vale, el más cercano que valga: entera), y suelta lo elegido, que es de otro año. El botón se queda pulsado mientras
   se ve entera y, al pulsarlo otra vez, devuelve la escala que había: quien se aleja, lleva la línea a otro año y vuelve a
   pulsar se acerca a ese año. Si «Todo» había cambiado el año y nadie lo ha movido, devuelve también el año y lo elegido. Todo
   eso se olvida al salir de la vista entera por otro camino */
const C_TODO = MTT.num(EJE.todo) + .5; let antesDeTodo = null;
const cabeTodo = c => MTT.seVeTodo(c, (L.xr - L.xl) / EJE.zMax, cx(c, EJE.zMax), L.xl, L.xr, C0, C1);
const entera = c => { for (let d = 0; d <= C1 - C0; d++) for (const v of [c - d, c + d]) if (v >= C0 && v <= C1 && cabeTodo(v)) return v; return c; };
const enTodo = () => (V.ir ? V.ir.z : S.z) === EJE.zMax && cabeTodo(destino());
function todo() {
  const p = antesDeTodo, c = destino(), z = V.ir ? V.ir.z : S.z; antesDeTodo = null;
  if (!enTodo()) { const a = cabeTodo(c) ? c : entera(C_TODO); antesDeTodo = { c, z, sel: S.sel, corte: S.corte, a }; if (a !== c) { S.sel = null; S.corte = 'ano'; } irA(a, EJE.zMax, 900); }
  else if (!p) irA(c, EJE.ini, 900);
  else if (p.a === p.c || p.a !== c) irA(c, p.z, 900);
  else { S.corte = p.corte; if (p.sel) elegir(p.sel, p.z); else irA(p.c, p.z, 900); }
  S.dirty = S.lee = true;
}

/* ---------- fichas ---------- */
const dFicha = $('#d-ficha'), dLista = $('#d-lista');
let ficha = null;
/* las lecturas de un extremo, una por línea: la fecha y quién la da, con enlace a su página */
function lecturasHTML(x, lugar) {
  const m = new Map(); for (const l of x.L) { const k = T.f.lectura(fEx(l), l.ca), v = m.get(k) || []; for (const c of l.de) { const n = T.fuentes[casa(c)]; if (!v.some(q => q.n === n)) v.push({ n, u: pagina(c, lugar, l) }); } m.set(k, v); }
  return [...m].map(([k, v]) => `${esc(prose(k))}: ${v.map(q => q.u ? `<a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(prose(q.n))}</a>` : esc(prose(q.n))).join('; ')}`).join('<br>');
}
const certezaDe = x => MTT.certeza(x, casa);
function extremoHTML(que, h, x, lugar, sola) {
  const porque = h && (T.hitos[h.id] || {}).q, n = h && !sola && nomS(h);
  return `<dt>${esc(que)}${n ? ': ' + esc(n) : ''}</dt><dd>${lecturasHTML(x, lugar)}<small>${esc(prose(T.certeza[certezaDe(x)]))}${porque ? ' ' + esc(prose(porque)) : ''}</small></dd>`;
}
function pintarFicha() {
  const o = ficha, suceso = o.tipo === 'h', dl = $('#fi-dl'), ver = $('#fi-ver'), d = suceso ? (T.hitos[o.id] || {}).d || (o.t ? T.ui['ficha.otra'] : '') : T.sobre[o.id]; let h = '';
  const aLaVez = (y, sin) => { const v = MTT.elige(LS, y, 6, sin); return v.length ? negrita(T.f.lista2(quienes(v))) : ''; };
  if (suceso) {
    txt($('#fi-lugar'), o.en.length ? T.f.lista(o.en.map(i => T.lugares[i].n)) : T.ui.otros); txt($('#fi-tit'), nomS(o)); txt($('#fi-cuando'), prose(fEx(o.x) + ' · ' + T.f.hace(Math.round(hoy - Math.floor(o.y)), ent(hoy - Math.floor(o.y)))));
    if (!o.t) h = extremoHTML(T.ui['ficha.fecha'], o, o.x, o.en[0], true); const v = aLaVez(o.y, o.en); if (v) h += `<dt>${esc(T.ui['ficha.vez'])}</dt><dd>${v}</dd>`;
  } else {
    txt($('#fi-lugar'), prose(T.lugares[o.lugar].n + (o.tipo === 'r' ? ' · ' + T.ui[o.t === 'papa' ? 'papado' : 'reinado'] : ''))); txt($('#fi-tit'), nombre(o).n); txt($('#fi-cuando'), prose(T.f.deA(fEx(o.i), o.z ? fEx(o.z) : T.ui.hoy) + ' · ' + fDura(o)));
    h = extremoHTML(T.ui['ficha.empieza'], o.hi && H[o.hi], o.i, o.lugar); if (o.z) h += extremoHTML(T.ui['ficha.acaba'], o.hz && H[o.hz], o.z, o.lugar);
    const v = aLaVez(Math.floor(o.ic) + .5, [o.lugar]), w = o.z ? aLaVez(Math.floor(o.zc) + .5, [o.lugar]) : ''; if (v) h += `<dt>${esc(prose(T.f.cuandoEmpieza(fAno(o.ic))))}</dt><dd>${v}</dd>`; if (w && MTT.dura(o)[1] > 8) h += `<dt>${esc(prose(T.f.cuandoAcaba(fAno(o.zc))))}</dt><dd>${w}</dd>`;
  }
  const fd = $('#fi-d'); fd.hidden = !d; txt(fd, d ? prose(d) : ''); htm(dl, h);
  txt(ver, suceso ? T.f.irAlAno(fAno(o.y)) : S.sel && S.sel.tipo === o.tipo && S.sel.id === o.id ? T.ui['ficha.ano'] : T.ui['ficha.corte']);
  const t = $('#fi-tiempo'); t.hidden = !o.t || !suceso; if (suceso && o.t) t.hash = 'linea&s=' + o.id;
}
function abrirFicha(o) { if (!o) return; if (o.prestado || o.en !== o.lugar && o.tipo === 'r') o = DE[o.lugar].R.find(r => r.id === o.id && r.en === o.lugar) || o; ficha = o; if (dLista.open) dLista.close(); pintarFicha(); abrir('#d-ficha'); dFicha.scrollTop = 0; quitarPista(); }
/* lo que viene antes o después en su mismo sitio: otro suceso, otro estado u otro reinado */
function vecina(d) {
  const o = ficha, v = o.tipo === 'h' ? SUC : (o.tipo === 'e' ? DE[o.lugar].E : DE[o.lugar].R).filter(x => x.en === o.lugar).sort((p, q) => p.ic - q.ic || p.zc - q.zc);
  ficha = v[(v.indexOf(o) + d + v.length) % v.length]; if (S.sel) elegir(ficha); pintarFicha(); dFicha.scrollTop = 0;
}
/* el botón de la ficha: lleva a su año, o cambia entre cortar por lo que dura y cortar por un año */
function verFicha() { const o = ficha; dFicha.close(); if (o.tipo !== 'h' && S.sel && S.sel.tipo === o.tipo && S.sel.id === o.id) { S.corte = 'ano'; ponAno(Math.floor(o.ic)); } else elegir(o); }

/* Los lugares, uno a uno: la misma lectura que el dibujo, entera y sin límite de sitio. Cada nombre abre su ficha, y debajo
   lleva de cuándo a cuándo, dentro del mismo botón de 44 px para que la lista no se alargue.
   Primero van los que se ven, con «Quitar» debajo de su nombre; después, los que no, que se leen igual, con «Poner». Caben los que
   caben (L.tope): con la pantalla llena no se pone ninguno hasta quitar otro, y nunca quedan menos de dos. Arriba se dice cuántos
   se ven, de cuántos, y si cabe alguno más; y debajo va «Poner todos», que pone los que faltan hasta donde quepan en esa pantalla
   (y entonces dice cuántos: «Poner los 5 que caben»; MTT.ponTodos). Su fila está donde la pantalla da para dos lugares más que
   los de partida, y solo ahí: depende de la pantalla y no de lo que se quite o se ponga, para que la lista no se mueva bajo el
   dedo. Cuando no hay dos que poner, que para uno ya está su «Poner», el mando se apaga y no se esconde. La cuenta dice además
   si alguno de los pedidos espera sitio, con su nombre como va en una frase («el área maya», y no el rótulo de su fila), y,
   cuando quedan dos, que no se quitan más. Al final, «Volver a los lugares de partida», apagado mientras son los que hay: tampoco
   se esconde. Con el recorrido abierto se ven los de partida, y aquí ni se quita ni se pone */
function pintarLista() {
  const [a, b] = corte(), s = dura() ? S.sel : null, fijo = S.paso >= 0; let k = 0; items = [];
  txt($('#li-tit'), prose(a === b ? T.f.enAno(fAno(anoDe())) : s ? nombre(s).n : T.f.deA(fAno(a), b > hoy ? T.ui.hoy : fAno(b))));
  const h = a === b && suceso(); txt($('#li-que'), prose(s ? T.f.deA(fEx(s.i), s.z ? fEx(s.z) : T.ui.hoy) + ' · ' + fDura(s) : h ? nomS(h) : a === b ? T.f.hace(hoy - anoDe(), ent(hoy - anoDe())) : T.f.unaVida(VIDA)));
  const boton = o => { items.push(o); return `<button type="button" class="ir${o.tipo === 'e' ? ' estado' : ''}" data-k="${k++}"><span>${esc(nombre(o).n)}</span><small>${esc(prose(fechas(o)))}</small></button>`; };
  const fuera = TODOS.filter(l => !(l.id in IX)), sitio = Math.min(L.tope, TODOS.length) - LS.length, espera = fijo ? [] : MTT.esperan(QUIERE, L.tope);
  const mando = (l, pon) => { const n = prose(T.lugares[l.id].n); return fijo ? '' : `<button type="button" class="qp" data-l="${l.id}" data-q="${pon ? 'pon' : 'quita'}" aria-label="${esc(pon ? T.f.poner(n) : T.f.quitar(n))}"${(pon ? sitio > 0 : QUIERE.length > MTT.MIN_LUGARES) ? '' : ' disabled'}>${esc(pon ? T.ui['lista.poner'] : T.ui['lista.quitar'])}</button>`; };
  const fila = (l, pon) => {
    const q = MTT.quien(l, a, b), E = q.E.slice().sort((x, y) => x.o - y.o || x.im - y.im), de = r => a === b ? MTT.deQuien(r, l, a) : null, v = [];
    const R = q.R.filter(de).concat(q.R.filter(r => !de(r)));      /* como en el rótulo del corte: primero, quién reina con su estado detrás; después, quien no es de ninguno */
    R.forEach((r, j) => { v.push(r); const e = de(r); if (e && (j + 1 === R.length || de(R[j + 1]) !== e) && !v.includes(e)) v.push(e); });
    return `<dt${fijo ? ' class="solo"' : ''}><span>${esc(prose(T.lugares[l.id].n))}</span>${mando(l, pon)}</dt><dd>${v.concat(E.filter(e => !v.includes(e))).map(boton).join('') || '<span>' + esc(prose(T.ui.nada)) + '</span>'}</dd>`;
  };
  htm($('#li-dl'), LS.map(l => fila(l, false)).join('')); htm($('#li-dl2'), fuera.map(l => fila(l, true)).join(''));
  txt($('#li-cuenta'), prose(fijo ? T.ui['lista.recorrido'] : T.f.enPantalla(LS.length, TODOS.length, sitio, espera.map(id => T.lugares[id].s || T.lugares[id].n), QUIERE.length <= MTT.MIN_LUGARES)));
  $('#li-fuera').hidden = !fuera.length; $('#li-lleno').hidden = fijo || sitio > 0 || !fuera.length; $('#li-partida').hidden = fijo; $('#li-partida').disabled = !MTT.escribe(QUIERE, DEFECTO);
  const mas = fijo ? 0 : Math.min(sitio, fuera.length), bt = $('#li-todos');
  $('#li-mandos').hidden = fijo || Math.min(L.tope, TODOS.length) - DEFECTO.length < 2; bt.disabled = mas < 2; txt(bt, prose(T.f.ponerTodos(mas, mas < 2 || mas === fuera.length)));
}
let items = [];
function abrirLista() { sinAire(true); pintarLista(); abrir('#d-lista'); dLista.scrollTop = 0; quitarPista(); }
/* Quitar o poner un lugar cambia el dibujo en el acto: se vuelve a medir, a pintar y a leer, y se guarda: desde ese momento son
   los lugares del visitante (MIOS), se hubiera llegado como se hubiera llegado.
   En la lista, lo pulsado no cambia de sitio: donde estaba queda el mando que ocupa su lugar, que tras «Quitar» o «Poner» es el
   siguiente de su parte, o el último si lo era él, y tras «Poner todos» o «Volver a los lugares de partida», él mismo, apagado.
   Así, otra pulsación en el mismo punto hace lo mismo que la anterior o no hace nada, y nunca lo contrario: ni quita un lugar
   tras poner otro ni lo pone tras quitarlo. Para eso la lista se desplaza lo justo y, si se acaba antes, se le da aire al final.
   Junto al punto pulsado no queda un mando encendido de otra clase, ni por encima ni por debajo. El vecino de la parte pulsada
   (el primer «Poner» de los que no están en pantalla, tras «Quitar»; «Volver a los lugares de partida», tras «Poner»; «Poner
   todos», tras quitar el primer lugar; y la casilla de al lado, tras pulsar uno de esos dos mandos) se aparta con aire lo que
   haga falta, porque el navegador lleva al mando más cercano el toque que cae junto a uno: medido, hasta a 14 px, y a 16 ya no
   (CORRIGE les suma un margen, por si el dedo no repite el punto exacto). Por eso el punto es donde se levantó el dedo (pulso),
   no donde dice el click, que ya llega corregido. El aire que va por encima de lo pulsado lo baja, y la lista se desplaza eso
   de más. Si en su parte no queda ningún mando, porque se ha puesto el último que faltaba, bajo el punto queda el final de la
   lista, en blanco. Y la cuenta de arriba no encoge mientras la lista está abierta: al principio de la lista no hay
   desplazamiento con que compensarlo.
   Primero se mide todo y después se escribe, con el desplazamiento al final: un cambio de alto hecho después lo recolocaría el
   navegador por su cuenta, que ancla lo que se ve cuando algo crece más arriba.
   El foco va con el mando que queda en el sitio, para seguir desde ahí; si está apagado o no lo hay, pasa a cerrar, que lo que
   sigue es mirar el dibujo, y no a un mando de la otra parte, que con otro Intro haría lo contrario. Con el teclado (tecla), lo
   que toma el foco se trae a la vista; con el dedo o el ratón, el foco no mueve la lista */
const CORRIGE = 20, HOLGURA = 27;      /* hasta dónde corrige el navegador un toque (menos de 16 px), con 4 de margen; y eso más lo que «Poner todos» y «Volver a los lugares de partida» responden por fuera de su caja, que son hasta 6,6 px */
let pulso = null;
dLista.addEventListener('pointerup', e => { pulso = e.clientY; }, true);
function sinAire(todo) { const f = $('#li-fuera'); $('#li-partida').style.marginBottom = f.style.paddingTop = f.style.paddingBottom = $('#li-mandos').style.paddingBottom = ''; if (todo) $('#li-cuenta').style.minHeight = ''; }
function mudar(quiere, b, tecla) {
  const d1 = $('#li-dl'), d2 = $('#li-dl2'), dl = b.closest('dl'), i = dl ? $$('.qp', dl).indexOf(b) : 0, cu = $('#li-cuenta'), to = $('#li-todos'), pa = $('#li-partida');
  const caja = e => (e.matches('.qp') ? e.parentNode : e).getBoundingClientRect(), r = caja(b);      /* donde responde un mando: «Quitar» y «Poner», en toda su casilla */
  const py = tecla ? null : pulso === null ? (r.top + r.bottom) / 2 : clamp(pulso, r.top - CORRIGE, r.bottom + CORRIGE);
  QUIERE = MIOS = quiere; measure(); guardarLuego(); if (!dLista.open) return;
  cu.style.minHeight = cu.getBoundingClientRect().height + 'px'; pintarLista(); sinAire();
  const v = dl ? $$('.qp', dl) : [b], s = v[Math.min(i, v.length - 1)], st = dLista.scrollTop, max = dLista.scrollHeight - dLista.clientHeight;
  const y = Math.max(0, st + (s ? caja(s).top - r.top : caja(pa).bottom + HOLGURA - (py === null ? r.top : Math.min(r.top, py))));      /* adónde se desplaza la lista */
  /* lo que le falta a un vecino de otra clase, si está encendido, para quedar lejos del punto: al de encima se le mide el borde de abajo, y al de debajo, el de arriba */
  const falta = (e, lado) => { if (!s || py === null || !e || e.disabled || e.closest('[hidden]')) return 0; const c = caja(e)[lado] - (y - st), m = e.matches('.qp') ? CORRIGE : HOLGURA; return Math.max(0, lado === 'top' ? py + m - c : c + m - py); };
  const g = falta(dl === d1 ? to : b === pa ? $$('.qp', d2).pop() : null, 'bottom'), h = falta(b === to ? $('.qp', d1) : dl === d1 ? $('.qp', d2) : dl ? pa : null, 'top');
  if (g) $(dl ? '#li-mandos' : '#li-fuera').style.paddingBottom = g + 'px';      /* el aire de encima baja lo pulsado: la lista se desplaza eso de más */
  if (h) $(b === to ? '#li-mandos' : '#li-fuera').style[dl === d1 ? 'paddingTop' : 'paddingBottom'] = h + 'px';
  if (y > max + h) pa.style.marginBottom = y - max - h + 'px';
  dLista.scrollTop = y + g;
  (s && !s.disabled ? s : $('.x', dLista)).focus({ preventScroll: !tecla });
}
dLista.addEventListener('click', e => {
  const b = e.target.closest('.ir'), q = e.target.closest('.qp'); if (b) abrirFicha(items[+b.dataset.k]);
  else if (q && !q.disabled) mudar(q.dataset.q === 'pon' ? MTT.pon(QUIERE, q.dataset.l, DEFECTO) : MTT.quita(QUIERE, q.dataset.l), q, !e.detail);
});
$('#li-partida').addEventListener('click', e => mudar(DEFECTO.slice(), e.currentTarget, !e.detail));
$('#li-todos').addEventListener('click', e => mudar(MTT.ponTodos(QUIERE, DEFECTO, RESERVA, L.tope), e.currentTarget, !e.detail));
/* Una ventana abierta, la lista de lugares o una ficha, dice lo que el dibujo enseña ahora, no lo que enseñaba al abrirse. Se
   vuelve a pintar cada vez que la lectura se rehace (leer1), que es cuando cambia el corte, lo elegido, los lugares que se ven o
   el tamaño de la pantalla, lo cambie quien lo cambie: otro enlace que llega con ella abierta, el móvil que gira, la ventana que
   encoge o el dibujo que sigue con el impulso del arrastre. Solo se escribe lo que cambia (htm): pintar dos veces lo mismo no
   toca nada, ni el foco. Si al repintar desaparece el mando que lo tenía, el foco pasa al mismo mando en su sitio nuevo (el de
   quitar o poner de su lugar, el mismo estado o reinado, el mismo enlace de la ficha) y, si ya no está, a cerrar; sin mover lo
   que se estaba leyendo */
function repintar() {
  const d = dLista.open ? dLista : dFicha.open ? dFicha : null, f = document.activeElement || document.body; if (!d) return;
  if (d === dFicha) { const i = $$('a', $('#fi-dl')).indexOf(f); pintarFicha(); if (!f.isConnected) ($$('a', $('#fi-dl'))[i] || $('.x', d)).focus({ preventScroll: true }); return; }
  const l = d.contains(f) && f.dataset.l, o = d.contains(f) && f.dataset.k ? items[+f.dataset.k] : null; pintarLista();
  if (!f.isConnected || f.disabled || f.closest('[hidden]')) ((l ? $(`.qp[data-l="${l}"]:not(:disabled)`, d) : o && $(`.ir[data-k="${items.indexOf(o)}"]`, d)) || $('.x', d)).focus({ preventScroll: true });
}

/* ---------- buscar un suceso o un año ---------- */
/* La lista va por el año más temprano que dan las fuentes de cada suceso, y de ese año es el siglo bajo el que sale: por el
   centro de su duda, un suceso de «3350–3200 a. C.» caía detrás de otros que empiezan después */
const q = $('#q'), res = $('#res'), pelado = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PAJAR = SUC.slice().sort((p, q) => p.y0 - q.y0 || p.y - q.y || p.p - q.p).map(h => ({ h, s: pelado([nomS(h), fraS(h), T.f.ano(h.x.a), T.f.ano(h.x.b), ...h.en.map(i => T.lugares[i].n)].join(' ')) }));
/* un año escrito: «1492», «44 a. C.», «-44» */
function anoEscrito(s) {
  const m = /^(-|−)?\s*(\d{1,4})\s*(.*)$/.exec(s.trim()); if (!m || !+m[2]) return null;
  const cola = pelado(m[3]).replace(/[\s.]/g, ''), ac = m[1] || cola && T.ui['a.c.'].split(' ').includes(cola), dc = !cola || T.ui['d.c.'].split(' ').includes(cola); if (!ac && !dc) return null;
  const y = ac ? -m[2] : +m[2]; return y >= EJE.min && y <= hoy ? y : null;
}
function buscar() {
  const s = pelado(q.value.trim()), n = anoEscrito(q.value), v = PAJAR.filter(p => !s || s.split(/\s+/).every(w => p.s.includes(w))).map(p => p.h); let h = '', siglo = null;
  if (n !== null) h += `<li><button type="button" data-y="${n}">${esc(prose(T.f.irAlAno(T.f.ano(n))))}</button></li>`;
  for (const e of v) {
    const g = T.f.siglo(MTT.ano(Math.floor(e.y0))); if (g !== siglo) { siglo = g; h += `<li class="siglo">${esc(prose(g))}</li>`; }
    h += `<li><button type="button" data-id="${e.id}"><span>${esc(T.f.puntos3(fraS(e)))}</span><small>${esc(prose(fEx(e.x)))}</small></button></li>`;
  }
  res.innerHTML = h || `<li class="nada">${esc(T.ui['buscar.nada'])}</li>`;
}
function abrirBuscador() {
  q.value = ''; buscar(); abrir('#d-buscar'); quitarPista(); const h = suceso(), b = h && res.querySelector(`[data-id="${h.id}"]`); res.scrollTop = 0;
  if (b) res.scrollTop = b.offsetTop - res.offsetTop - res.clientHeight / 2; if (!matchMedia('(pointer:coarse)').matches) q.focus(); else (b || $('button', res)).focus({ preventScroll: true });
}
res.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('#d-buscar').close(); if (b.dataset.y) { S.corte = 'ano'; ponAno(MTT.num(+b.dataset.y)); } else elegir(H[b.dataset.id]); });
q.addEventListener('input', buscar);
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('button', res); if (b) b.click(); e.preventDefault(); } });

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su año, su escala y su corte, y lo que no dice vuelve a lo de siempre. Lo que el visitante tenía a la vista se
   guarda aparte mientras dura (S.mio), y vuelve al cerrarlo, a mitad o al final; sus lugares no hace falta, que con el recorrido
   no se tocan (ponerLugares) */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { c: Math.floor(destino()) + .5, z: V.ir ? V.ir.z : S.z, corte: S.corte, sel: S.sel, todo: antesDeTodo }; }
  S.paso = i;
  txt($('#c-num'), prose(T.f.paso(i + 1, RECORRIDO.length))); txt($('#c-tit'), prose(t.n)); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true'); quitarPista(); measure();
  S.corte = p.corte || 'ano'; const z = p.z * (L.junto ? p.junto || 1 : 1);
  if (p.e) elegir(DE[p.e[0]].E.find(e => e.id === p.e[1]), z); else if (p.h) elegir(H[p.h], z); else { S.sel = null; irA(z >= EJE.zMax ? entera(MTT.num(p.y) + .5) : MTT.num(p.y) + .5, z); }      /* la parada que lo enseña todo, con el año que lo deja ver entero en esta pantalla */
  if (nuevo) $('#c-next').focus({ preventScroll: true });                               /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra porque llega un enlace, y lo que se ve lo pone él */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { c, z, corte, sel, todo } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  S.mio = null; S.paso = -1; S.corte = corte; S.sel = sel; antesDeTodo = todo;
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false'); measure();
  if (sigue !== true) { irA(c, z); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: el año del corte y, tras «&», lo que no vale lo de siempre. Va en el hash (#1492&e=america) y, igual, en
   localStorage. z: cuántos años se ven; v=vida, el corte de una vida; e: el suceso elegido; s: el estado o el reinado, con su
   lugar delante (mex.azteca); l: los lugares pedidos, si no son los de partida (l=mex,esp,cor). Los ids no se traducen.
   Un enlace abre siempre lo mismo, lo abra quien lo abra: los lugares que trae o, si no los trae o no valen, los de partida
   (MTT.abre), al llegar (start) y con la página ya abierta (aplicar). Los que trae se buscan en el catálogo (MTT.pide): lo que
   no es un lugar no cuenta, y con menos de dos no valen. Los del visitante (MIOS) van aparte: vuelven con la dirección sin
   enlace, solo los cambia él al quitar o poner (mudar), y abrir un enlace no los toca. Por eso lo que se guarda no es lo que
   va en el hash, sino lo mismo con sus lugares: estado(MIOS). La dirección dice siempre lo que se ve: con el recorrido, los
   lugares de partida; y lo que un enlace pide y no vale, lo corrige (corregirHash) */
function estado(q = S.paso >= 0 ? DEFECTO : QUIERE) {
  const s = S.sel, c = V.ir ? V.ir.c : S.c, z = Math.round(V.ir ? V.ir.z : S.z), p = [String(MTT.ano(Math.floor(c)))];
  if (z !== EJE.ini) p.push('z=' + z); if (S.corte === 'vida' && !s) p.push('v=vida');
  if (s) p.push(s.tipo === 'h' ? 'e=' + s.id : 's=' + s.lugar + '.' + s.id);
  const l = MTT.escribe(q, DEFECTO); if (l) p.push('l=' + l);
  return p.join('&');
}
function leer(str) {
  const m = /^(-?\d{1,4})(?:&(.*))?$/.exec(str || ''); if (!m || !+m[1]) return null;
  const o = Object.create(null); o.y = +m[1];
  for (const kv of (m[2] || '').split('&')) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
function aplicar(o) {
  const q = MTT.abre(o.l, ORDEN, DEFECTO); if (q.join() !== QUIERE.join()) { QUIERE = q; measure(); }
  V.ir = null; V.v = 0; S.sel = null; S.corte = o.v === 'vida' ? 'vida' : 'ano';
  S.z = /^\d{1,4}$/.test(o.z || '') ? +o.z : EJE.ini; S.c = MTT.num(o.y) + .5; tope();
  if (o.e && o.e in H && H[o.e].p) { S.sel = H[o.e]; S.c = Math.floor(S.sel.y) + .5; S.corte = 'ano'; }
  else if (o.s) { const [l, id] = o.s.split('.'), x = l in DE ? DE[l].E.concat(DE[l].R).find(x => x.id === id && x.en === l) : null; if (x) { const [a, b] = MTT.tramo(x); S.sel = x; S.corte = 'ano'; S.c = Math.max(a, MTT.num(EJE.min) + .5); S.z = Math.max(S.z, cabe(a, b)); } }
  tope(); S.dirty = S.lee = true;
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), m = estado(MIOS); if (s === S.hash && m === S.suyo) return;
  if (s !== S.hash) escribirHash(s);
  if (S.mio) return;      /* por donde pasa el recorrido no es donde se dejó */
  S.suyo = m; try { localStorage.setItem(CLAVE, m); } catch (e) {}
}
function escribirHash(s) { S.hash = s; try { history.replaceState(null, '', '#' + s); } catch (e) {} }
function corregirHash(pide) { const s = estado(); if (pide !== s) escribirHash(s); else S.hash = s; }
addEventListener('hashchange', () => { const s = location.hash.slice(1), o = leer(s); if (!s || s === S.hash) return; if (o) { quitarPista(); cerrarRecorrido(true); aplicar(o); } corregirHash(s); });
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
const ROCE = 340;                               /* ms: lo que tarda en pararse el impulso del dedo */
function seguir(dt) {
  if (V.ir) {
    const r = V.ir; r.t = Math.min(r.ms, r.t + dt); const f = suave(r.t / r.ms);
    S.z = Math.exp(Math.log(r.z0) + (Math.log(r.z) - Math.log(r.z0)) * f); S.c = r.c0 + (r.c - r.c0) * f; if (r.t >= r.ms) { S.c = r.c; S.z = r.z; V.ir = null; } S.dirty = S.lee = true;
  } else if (V.v) {
    /* El impulso es del dibujo. Donde el dibujo ya no puede moverse, junto a los extremos, se acaba: la línea no sigue sola, que
       parecería que se escapa. Un arrastre rápido se para donde se para el dibujo, como al llegar al final de una lista, y quien
       suelta con la línea fuera de su sitio la deja donde está */
    const [p, q] = MTT.corteCasa(ppa(), L.xc, L.lo, L.hi, C0, C1);
    if (S.c < p || S.c > q) V.v = 0; else { S.c = clamp(S.c + V.v * dt, p, q); V.v = S.c > p && S.c < q ? V.v * Math.exp(-dt / ROCE) : 0; }
    tope(); S.dirty = S.lee = true; if (Math.abs(V.v) * ppa() < .03) { V.v = 0; asentar(); }
  }
}
/* El texto para un lector de pantalla se dice cada vez que el corte se detiene en una lectura que no se ha dicho, se haya llegado
   como se haya llegado: con el teclado, arrastrando, con la rueda, con un botón o por un enlace. Se espera a que pare, para no
   decir cada año por el que pasa. Lo de antes se borra en cuanto deja de ser lo que se ve, y a los cinco segundos se vacía: en la
   página no queda una segunda lectura escondida, que lo que dice está en la lectura y en la lista de lugares. La de entrada no se
   anuncia: está escrita en la página. S.dicho: la última que se ha dicho, o la de entrada; S.espera: la que está por decir, ''
   mientras el corte se mueve y null si no hay ninguna */
function decir(que, quieto) {
  if (S.dicho === null) S.dicho = que;
  const pide = que === S.dicho ? null : quieto ? que : '', voz = $('#live'); if (pide === S.espera) return;
  S.espera = pide; clearTimeout(S.voz); txt(voz, '');
  if (pide) S.voz = setTimeout(() => { S.dicho = pide; S.espera = null; txt(voz, llano(lecturas()[4])); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}
/* al soltar, el corte se queda en mitad del año que marca */
function asentar() { const c = anoDe() + .5; if (Math.abs(c - S.c) * ppa() > .5) irA(c, 0, 160); else { S.c = c; S.dirty = true; } guardarLuego(); }
/* Con cada cambio se vuelve a medir de cero; con el dedo puesto, de viaje o con el impulso, al soltar o al pararse (base-apriete.js). Medir pide
   componer otra vez la lectura (leido = null), y esa vuelta no cuenta: si no, no se acabaría nunca */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); }, () => !!(V.ir || V.v));
let previo = 0;
function frame(t) {
  const dt = Math.min(60, t - previo); previo = t; seguir(dt);
  if (S.lee) { S.lee = false; const antes = leido; leer1(); if (!S.low && movido(dock, 'top', 1)) measure(true); if (antes) medirDeCero(); }
  if (S.dirty) { S.dirty = false; draw(); }
  if (S.guardar && t > S.guardar && !V.ir && !V.v) guardar();
  decir(corte().join() + '|' + (S.sel ? S.sel.tipo + S.sel.id : ''), !V.ir && !V.v && !dedos.size);
  const p = enTodo(); if (p !== S.todo) { S.todo = p; bTodo.setAttribute('aria-pressed', String(p)); } if (!p && !V.ir) antesDeTodo = null;
  requestAnimationFrame(frame);
}
const bTodo = $('#b-todo');

/* ---------- entrada ---------- */
/* Lo que hay en un punto, a r píxeles como mucho: gana lo más cercano y, a igual distancia, un suceso. Con el dedo, una banda que
   comparte la fila con otras responde en su franja (t0 a t1), no en la raya que mide */
function zona(x, y, r, dedo) {
  let m = null, d = r + 1e-6;
  for (const z of ZONAS) { const f = dedo && z.t1 !== undefined, dx = Math.max(z.x0 - x, 0, x - z.x1), dy = Math.max((f ? z.t0 : z.y0) - y, 0, y - (f ? z.t1 : z.y1)), k = Math.hypot(dx, dy) - (z.punto ? 3 : 0); if (dx <= r && dy <= r && (k < d || k === d && z.punto)) { d = k; m = z; } }
  return m;
}
const dedos = new Map(); let arr = null, atendido = 0;
const separa = p => Math.max(24, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y));
/* Arrastrar mueve el tiempo: los años pasan bajo la línea hacia donde va el dedo. Junto a los extremos el dibujo ya no puede
   seguirlo, y lo que se mueve es la línea, al revés que el dedo: el mismo gesto lleva al mismo año que si el dibujo se moviera.
   Por eso allí la línea, que está fuera de su sitio, también se deja coger: quien la toca (a COGE píxeles, que es un dedo) se
   la lleva, y va con él hasta el extremo o hasta su sitio. Cogida no tiene impulso: se queda donde se suelta */
const COGE = 22, enLinea = (x, y) => Math.abs(L.x - L.xc) > .5 && Math.abs(x - L.x) <= COGE && y >= L.cab && y <= L.y1;
function agarrar() { const p = [...dedos.values()]; arr = { c: S.c, z: S.z, p: p.map(q => ({ x: q.x, y: q.y })), mov: arr ? arr.mov || p.length > 1 : p.length > 1, ult: null }; }
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || dedos.size > 1) return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); stage.setPointerCapture(e.pointerId); V.ir = null; V.v = 0; agarrar(); ocultarTip();
  if (dedos.size === 1 && enLinea(e.clientX, e.clientY)) arr.lin = L.x > L.xc ? 1 : -1;
});
stage.addEventListener('pointermove', e => {
  const d = dedos.get(e.pointerId); if (!d) { if (e.pointerType === 'mouse') asomar(e.clientX, e.clientY); return; }
  d.x = e.clientX; d.y = e.clientY; const p = [...dedos.values()];
  if (p.length === 1) {
    const dx = p[0].x - arr.p[0].x; if (!arr.mov && Math.hypot(dx, p[0].y - arr.p[0].y) < 6) return;
    if (!arr.mov) { arr.mov = true; arr.p[0].x = p[0].x; arr.x = L.x; stage.classList.add('tira'); quitarPista(); if (S.sel) S.sel = null; }
    S.c = arr.lin ? MTT.corteAno(arr.x + p[0].x - arr.p[0].x, ppa(), L.xc, L.lo, L.hi, C0, C1, arr.lin) : arr.c - (p[0].x - arr.p[0].x) / ppa(); const u = arr.ult || []; u.push([e.timeStamp, p[0].x]); while (u.length > 2 && e.timeStamp - u[0][0] > 90) u.shift(); arr.ult = u;
  } else { S.z = arr.z * separa(arr.p) / separa(p); quitarPista(); }
  tope(); S.dirty = S.lee = true;
});
function finArr(e) {
  if (!dedos.has(e.pointerId)) return; dedos.delete(e.pointerId); const a = arr; stage.classList.remove('tira');
  if (dedos.size) { agarrar(); arr.mov = true; return; } arr = null;
  if (a.mov) {
    const u = a.ult, n = u && u.length > 1 ? u[u.length - 1] : null, v = n && e.timeStamp - n[0] < 60 && n[0] > u[0][0] ? (n[1] - u[0][1]) / (n[0] - u[0][0]) : 0;
    if (!a.lin && !calma.matches && e.type === 'pointerup' && Math.abs(v) > .25) V.v = -clamp(v, -4, 4) / ppa(); else asentar();
  } else if (e.type === 'pointerup') { const dedo = e.pointerType === 'touch', z = zona(e.clientX, e.clientY, dedo ? DEDO : 3, dedo), o = z && z.o; tocar(o); }
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body && !$('dialog[open]')) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
/* Tocar algo lo elige; tocar lo ya elegido abre su ficha; tocar fuera lo suelta */
function tocar(o) {
  if (!o) { if (S.sel) { S.sel = null; asentar(); S.lee = true; } return; }
  const r = o.tipo === 'r' && o.en !== o.lugar ? DE[o.lugar].R.find(x => x.id === o.id && x.en === o.lugar) || o : o;
  if (S.sel === r) abrirFicha(r); else elegir(r);
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede haber ya otra cosa: la
   ficha que se acaba de abrir. El visor ya ha atendido el toque, así que anula lo que el navegador iba a mandar detrás; y por si
   alguno no hace caso, el click que llegue sin otro toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);
stage.addEventListener('wheel', e => {
  e.preventDefault(); V.ir = null; V.v = 0; const m = e.deltaMode === 1 ? 16 : 1;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { S.sel = null; S.c += (e.deltaX || e.deltaY) * m / ppa(); clearTimeout(reposo); reposo = setTimeout(asentar, 180); } else S.z *= Math.exp(clamp(e.deltaY * m, -120, 120) * .0016);
  tope(); S.dirty = S.lee = true; quitarPista(); ocultarTip(); guardarLuego();
}, { passive: false });
let reposo = 0;
/* con el ratón, lo que hay debajo dice su nombre y sus fechas */
const tip = $('#tip');
function asomar(x, y) {
  const z = zona(x, y, 3), o = z && z.o; stage.classList.toggle('pulsa', !!o); stage.classList.toggle('coge', !o && enLinea(x, y)); if (!o) { ocultarTip(); return; }
  if (S.raton !== o) { S.raton = o; htm(tip, o.tipo === 'h' ? `<b>${esc(nomS(o))}</b>${esc(prose(fEx(o.x)))}` : `<b>${esc(nombre(o).n)}</b>${esc(prose(T.f.deA(fEx(o.i), o.z ? fEx(o.z) : T.ui.hoy)))}<br>${esc(prose(fDura(o)))}`); }
  tip.classList.add('ver'); const r = tip.getBoundingClientRect(); tip.style.transform = `translate(${Math.round(Math.min(S.W - r.width - 8, x + 14))}px,${Math.round(y - r.height - 12 > G.top ? y - r.height - 12 : y + 18)}px)`;
}
function ocultarTip() { S.raton = null; tip.classList.remove('ver'); }
stage.addEventListener('pointerleave', ocultarTip);

const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else if (S.paso >= 0) cerrarRecorrido(); else if (S.sel) { S.sel = null; asentar(); S.lee = true; } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;                                         /* los atajos son del navegador */
  if (dFicha.open && (k === 'ArrowLeft' || k === 'ArrowRight')) { vecina(k === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
  if ($('dialog[open]') || tag === 'input') return;
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  const lado = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0;
  if (lado) mover(lado * (e.shiftKey ? 10 : 1));
  else if (k === 'ArrowUp' || k === '+' || k === '=') acercar(1 / 1.5);                     /* «=» es el «+» sin mayúsculas en muchos teclados */
  else if (k === 'ArrowDown' || k === '-') acercar(1.5);
  else if (k === ',' || k === '.') otroSuceso(k === '.' ? 1 : -1);
  else if (k === 'v') ponCorte(S.corte === 'vida' && !S.sel ? 'ano' : 'vida');
  else if (k === 'Enter') { const o = S.sel || suceso(); if (!o) return; abrirFicha(o); }
  else if (k === 'b' || k === '/') abrirBuscador();
  else if (k === 'l') abrirLista();
  else if (k === 't') todo();
  else if (k === 'r') { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); }
  else if (k === 'i') abrir('#d-notas');
  else if (k === '?' || k === 'h') abrir('#d-help');
  else if (k === 'PageDown' && S.paso >= 0) siguiente();
  else if (k === 'PageUp' && S.paso > 0) irPaso(S.paso - 1);
  else return;
  e.preventDefault(); quitarPista();
});
$('#cortes').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponCorte(b.dataset.v === 'vida' && S.corte === 'vida' && !S.sel ? 'ano' : b.dataset.v); });
for (const [s, f] of [['#b-buscar', abrirBuscador], ['#b-ant', () => otroSuceso(-1)], ['#b-sig', () => otroSuceso(1)], ['#b-lista', abrirLista], ['#b-ficha', () => abrirFicha(S.sel || suceso())], ['#b-mas', () => acercar(1 / 1.7)], ['#b-menos', () => acercar(1.7)], ['#b-todo', todo],
  ['#fi-prev', () => vecina(-1)], ['#fi-next', () => vecina(1)], ['#fi-ver', verFicha], ['#b-tour', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); }], ['#b-notas', () => abrir('#d-notas')], ['#b-help', () => abrir('#d-help')],
  ['#c-prev', () => { if (S.paso > 0) irPaso(S.paso - 1); }], ['#c-next', siguiente], ['#c-close', cerrarRecorrido]]) $(s).addEventListener('click', f);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
/* Una ventana se cierra al pulsar fuera de ella, y «fuera» se mide con su caja, no con el destino del click: soltar fuera una
   selección de texto que empezó dentro no es pulsar fuera. Hace falta que caigan fuera las dos cosas */
{
  const enCaja = (d, e) => { const r = d.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  let fuera = false;
  for (const d of $$('dialog')) {
    d.addEventListener('pointerdown', e => { fuera = e.target === d && !enCaja(d, e); });
    d.addEventListener('click', e => { if (e.target === d && fuera && !enCaja(d, e)) d.close(); fuera = false; });
  }
}

/* ---------- pista ---------- */
/* La primera vez se dice que el tiempo se arrastra. Se va con el primer cambio, o al rato. No tapa nada escrito: se pone, midiendo
   sobre lo que se acaba de dibujar (CAJAS), en el renglón de la fila más cercana al centro que tenga sitio a continuación de sus
   rótulos; y si ninguna lo tiene, donde menos tape. tapa(): los píxeles de letra que quedarían debajo, con 8 de aire a los lados
   de cada rótulo; de una caja, los 2 de arriba son el hueco que deja la letra sobre sus mayúsculas, y no cuentan */
const hint = $('#hint'); let pista = 0;
function ponerPista() {
  if (hint.classList.contains('off')) return;
  const w = hint.offsetWidth, h = hint.offsetHeight, n = LS.length, m = 8; let mejor = null;
  const tapa = (x, y) => CAJAS.reduce((t, [p, q, c, d]) => t + Math.max(0, Math.min(q + m, x + w) - Math.max(p - m, x)) * Math.max(0, Math.min(d, y + h) - Math.max(c + 2, y)), 0);
  const xs = [...new Set(CAJAS.map(c => Math.round(c[1] + m + 6)).concat(Math.round(L.xr - w - 10)))].filter(x => x > L.x && x + w <= L.xr - 6).sort((p, q) => p - q);
  for (const i of LS.map((_, k) => k).sort((p, q) => Math.abs(p - (n - 1) / 2) - Math.abs(q - (n - 1) / 2))) {
    const y = L.y0 + i * L.lh + L.ht - 4.5 - L.zt * .36 - h / 2; if (y < L.y0 - 4 || y + h > L.y1 + 2) continue;
    for (const x of xs) { const k = tapa(x, y); if (!mejor || k < mejor.k) mejor = { x, y, k }; if (!k) break; }
    if (mejor && !mejor.k) break;
  }
  if (!mejor) mejor = { x: (L.xl + L.xr - w) / 2, y: L.y0 + L.lh * Math.min(6.2, n * .48) };
  hint.style.left = Math.round(mejor.x + w / 2) + 'px'; hint.style.top = Math.round(mejor.y) + 'px';
}
/* el mismo sitio sirve para decir, también un rato, que alguno de los lugares pedidos no cabe (measure). Eso es un aviso (data-aviso), y
   base/base-pista.js, que esconde la pista donde no hay hueco, a él no lo esconde */
function avisar(s) { txt(hint, s); hint.toggleAttribute('data-aviso', s !== T.ui['pista']); hint.classList.remove('off'); clearTimeout(pista); pista = setTimeout(quitarPista, 9000); ponerPista(); }
function darPista() { avisar(T.ui['pista']); }
function quitarPista() { clearTimeout(pista); hint.classList.add('off'); }

/* ---------- arranque ---------- */
/* lo que queda fuera, y de dónde sale cada cosa */
$('#notas').innerHTML = T.notas.map(n => `<div class="nota"><h3>${esc(prose(n.t))}</h3><p>${esc(prose(n.d))}</p></div>`).join('')
  + `<div class="nota"><h3>${esc(T.ui['fuentes'])}</h3><p>${[...new Set(['met', ...Object.values(FUENTES).map(f => f[0])])].filter(c => T.fuentes[c]).map(c => esc(prose(T.fuentes[c]))).join('. ')}.</p></div>`;
txt($('#ay-lugares'), prose(T.f.hayLugares(TODOS.length, DEFECTO.length)));
addEventListener('resize', () => measure());
/* la cabecera y el pie cambian de alto sin que cambie la ventana (el aviso de idioma al cerrarlo, por ejemplo) */
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => { if (S.remide) return; S.remide = requestAnimationFrame(() => { S.remide = 0; if (movido(arriba, 'bottom', 0)) measure(); else if (movido(dock, 'top', 1)) measure(true); }); });
  ro.observe(arriba); ro.observe(dock);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => measure());
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a medir y pintar */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => measure());
(function start() {
  measure(); const pide = location.hash.slice(1), o = leer(pide); let g = null; try { g = leer(localStorage.getItem(CLAVE)); } catch (e) {}
  MIOS = MTT.abre(g ? g.l : undefined, ORDEN, DEFECTO);      /* los del visitante: los que dejó guardados o, si no dejó ninguno, los de partida */
  aplicar(o || g || leer(EJE.entrada)); if (pide) corregirHash(pide); S.listo = true; if (!pide && !g) darPista();      /* con enlace, lo que dice el enlace; sin él, donde uno lo dejó, con sus lugares */
})();
requestAnimationFrame(frame);
})();
