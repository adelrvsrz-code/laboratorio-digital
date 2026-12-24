(function () {
'use strict';
const C = 299792458, TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const log10 = Math.log10;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. */
const { sci, sup, withUnit, fmtLen, fmtTime, fmtCount, fmtTimes, fmtMult, prose } = BASEFMT(T.lang);

/* ---------- datos ---------- */
/* Cada objeto recibe los textos de su idioma: nombre, qué mide el tamaño, descripción (con los miles de sus cifras en
   espacio fino sin salto) y, si los hay, rótulo del icono y nota sobre su imagen. */
for (const o of OBJECTS) {
  const t = T.obj[o.id]; o.n = t.n; o.sub = prose(t.sub); o.d = prose(t.d); o.nota = t.img ? prose(t.img) : '';
  if (t.lab) o.i = [o.i[0], Object.assign({}, o.i[1], { label: t.lab })];
}
const ALL = OBJECTS.slice().sort((a, b) => a.s - b.s);
/* ex: lo que la figura de un objeto ocupa a cada lado de su centro, en veces su tamaño. Es medio cuadro, salvo que su
   imagen sobresalga (los anillos de Saturno, los flagelos de una bacteria): con eso se separan los vecinos y se decide
   si está en pantalla. viene: tiene una imagen, que llegará al final del HTML. */
const MEDIO = [.5, .5];
ALL.forEach((o, i) => {
  o.idx = i; o.lg = log10(o.s); o.col = CATS[o.c].col;
  const g = IMAGENES[o.id]; o.viene = !!g; o.ex = g ? [Math.max(.5, (50 - g.r[0]) / 100), Math.max(.5, (g.r[0] + g.r[2] - 50) / 100)] : MEDIO;
});
const byId = Object.assign(Object.create(null), Object.fromEntries(ALL.map(o => [o.id, o])));
const LG0 = ALL[0].lg - .5, LG1 = ALL[ALL.length - 1].lg + .5;

const realmOf = lg => { for (let i = 0; i < REALMS.length; i++) if (lg < REALMS[i][0]) return i; return REALMS.length - 1; };

/* ---------- estado ---------- */
const S = { W: 1, H: 1, fpx: 300, cy: 0, logS: 0, target: 0, min: -40, max: 40, objs: ALL, hidden: new Set(), sel: null, tour: false, hold: 0, lastT: 0, dirty: true, realm: -1, moved: false, saveAt: 0, saved: null, vis: [], frame: 0, hover: null };
const stage = $('#stage'), lblEls = new Map();
const logFor = o => o.lg - log10(S.fpx);
const focalM = () => 10 ** S.logS * S.fpx;

function rankOf(ls) {
  const list = S.objs, n = list.length, lf = ls + log10(S.fpx);
  if (n < 2) return 0;
  if (lf <= list[0].lg) return 0;
  if (lf >= list[n - 1].lg) return n - 1;
  let i = 0; while (i < n - 1 && list[i + 1].lg <= lf) i++;
  const span = list[i + 1].lg - list[i].lg;
  return i + (span > 1e-9 ? (lf - list[i].lg) / span : .5);
}

function measure() {
  S.W = innerWidth; S.H = innerHeight;
  S.fpx = Math.min(S.H * .42, S.W * .56);
  S.cy = S.H * (S.W > 760 ? .46 : .42);
  S.min = ALL[0].lg - log10(S.fpx) - .15; S.max = ALL[ALL.length - 1].lg - log10(S.fpx) + .15;
  S.target = clamp(S.target, S.min, S.max); S.logS = clamp(S.logS, S.min, S.max);
  drawRuler(); initStars(); S.dirty = true;
}

/* ---------- etiquetas (DOM) ---------- */
for (const o of ALL) {
  const l = document.createElement('div');
  l.className = 'lbl'; l.dataset.id = o.id; l.style.setProperty('--c', o.col);
  l.innerHTML = `<b>${esc(o.n)}</b><span>${fmtLen(o.s)}</span>`;
  stage.appendChild(l); lblEls.set(o.id, l);
}

/* ---------- iconos e imágenes rasterizados (mipmaps en canvas) ----------
   Cada icono SVG se convierte una sola vez en imagen y se rasteriza en
   mapas de bits de tamaño potencia de dos, que luego se dibujan con
   drawImage. Así el navegador no tiene que recomponer capas ni volver a
   rasterizar SVG en cada fotograma del zoom.
   Las ilustraciones (ver «imágenes», más abajo) van por la misma caché. Cada mapa lleva el rectángulo que ocupa, en
   unidades del icono: el de un icono es siempre el cuadro ampliado; el de una imagen, lo que ocupe ella. */
const RASTER = { cache: new Map(), bytes: 0, limit: 96 << 20, queue: [], queued: new Set() };
const MAXL = 2048, AMPLIADO = [-60, -60, 220, 220];
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function iconSrc(o) {
  if (!o.src) o.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ICON.make(o.i).replace('viewBox="0 0 100 100"', 'viewBox="-60 -60 220 220" width="220" height="220"'));
  return o.src;
}
function loadImage(o) {
  if (o.img || o.failed) return;
  const img = new Image(); o.img = img; o.ready = false;
  img.onload = () => { o.ready = true; };
  img.onerror = () => { o.failed = true; };
  img.src = iconSrc(o);
}
/* foto: el mapa es de la ilustración del objeto (o.f) y no de su icono; L es entonces su lado mayor */
function requestMip(o, L, foto) {
  const key = o.id + (foto ? ':f:' : ':') + L;
  if (RASTER.cache.has(key) || RASTER.queued.has(key) || (foto ? !o.f : o.failed)) return;
  if (!foto && !o.img) loadImage(o);
  RASTER.queued.add(key); RASTER.queue.push({ o, L, key, foto });
}
function processQueue() {
  let budget = 1100 * 1100;
  for (let i = 0; i < RASTER.queue.length && budget > 0;) {
    const job = RASTER.queue[i], o = job.o;
    if (job.foto ? !o.f : o.failed) { RASTER.queue.splice(i, 1); RASTER.queued.delete(job.key); continue; }
    if (job.foto ? o.f.st < 3 : !o.ready) { i++; continue; }
    RASTER.queue.splice(i, 1); RASTER.queued.delete(job.key);
    try {
      let c, r = AMPLIADO;
      if (job.foto) { r = o.f.s; const k = job.L / Math.max(r[2], r[3]); c = pintarFoto(o, Math.max(1, Math.round(r[2] * k)), Math.max(1, Math.round(r[3] * k))); estrenar(o); }
      else { c = lienzo(job.L, job.L); c.getContext('2d').drawImage(o.img, 0, 0, job.L, job.L); }
      const bytes = c.width * c.height * 4;
      RASTER.cache.set(job.key, { bmp: c, L: job.L, r, bytes, use: S.frame });
      RASTER.bytes += bytes; budget -= job.L * job.L;
    } catch (e) { if (job.foto) sinFoto(o); else o.failed = true; }
  }
  if (RASTER.bytes > RASTER.limit) {
    const entries = [...RASTER.cache.entries()].sort((a, b) => a[1].use - b[1].use);
    for (const [k, v] of entries) { if (RASTER.bytes <= RASTER.limit * .7) break; if (v.use >= S.frame - 2) continue; RASTER.cache.delete(k); RASTER.bytes -= v.bytes; }
  }
}
/* El mapa de tamaño L o, mientras se hace, el más parecido que haya: primero los menores, después los mayores. Los
   tamaños son potencias de dos y, en una imagen, además su tamaño natural (o.f.top), del que no pasa.
   soloHecho: no encarga el que falta. */
function getMip(o, L, foto, soloHecho) {
  const pre = o.id + (foto ? ':f:' : ':'), top = foto ? o.f.top : MAXL, want = RASTER.cache.get(pre + L); let best = want || null;
  if (!best) { let l = 32; while (l * 2 < L) l *= 2; for (; l >= 32 && l < L && !best; l >>= 1) best = RASTER.cache.get(pre + l) || null; }
  if (!best) { let l = 32; while (l <= L) l *= 2; for (; l < top && !best; l *= 2) best = RASTER.cache.get(pre + l) || null; if (!best && top > L) best = RASTER.cache.get(pre + top) || null; }
  if (!want && !soloHecho) requestMip(o, L, foto);
  if (best) best.use = S.frame;
  return best;
}
const mipLevel = px => { let L = 32; while (L < px && L < MAXL) L <<= 1; return L; };

/* ---------- imágenes ----------
   63 objetos tienen, además de su icono, una ilustración. escalas-imagenes.js dice qué rectángulo ocupa cada una en
   unidades del icono (de 0 a 100 es lo que mide el catálogo; lo que sobresale, sobresale), y los archivos van al final
   del HTML, cada uno en su <script>, que llama a FOTO(id, base64). La exposición arranca sin esperarlas y cambia cada
   icono por su imagen según llega; si el navegador no abre el formato, se queda con el icono. Con una conexión rápida
   llegan en un instante: por eso, durante el primer medio segundo largo (ESPERA), un objeto que espera imagen no enseña
   su icono, para que no se vea un momento y cambie. Tampoco lo enseña mientras se abre una imagen que ya ha llegado.
   Estados de o.f.st: 0 cargando, 1 cargada, 2 en la cola de decodificar, 3 lista. Se decodifican de una en una y solo
   cuando hacen falta: lo pide el visor al ir a dibujarlas, o la ficha, el buscador y el comparador al enseñarlas.
   No pasan por un SVG, como los iconos: WebKit puede no pintar una imagen incrustada en un SVG que se dibuja en un
   canvas (bugs.webkit.org 39059). */
const FUNDIDO = 400, ESPERA = 600, GANANCIA = 1.15;      /* FUNDIDO: ms que tarda una imagen en aparecer; GANANCIA, ver delBrillo */
const T0 = performance.now();
/* ¿Están al llegar las imágenes? Solo al principio: mientras el HTML sigue cargando y no ha pasado la espera */
const llegan = () => performance.now() < T0 + ESPERA && document.readyState === 'loading';
/* ¿Hay que esperar a la imagen de o en vez de enseñar su icono? Si ya ha llegado y se está abriendo, o si está al llegar */
const pendiente = o => o.viene && (o.f ? o.f.st < 3 : o.f === undefined && llegan());
const fotoCola = []; let decodificando = false;
window.FOTO = (id, b64) => {
  const o = byId[id], g = IMAGENES[id];
  if (!o || !g || o.f) return;
  /* r: rectángulo de la imagen; s: el del mapa que se dibuja, que crece si lleva resplandor; t0: cuándo se estrenó */
  const img = new Image(), r = g.r, halo = ICON.glow(o.i), f = o.f = { img, st: 0, r, s: r, dif: !!g.brillo, negro: !!g.negro, halo: null, t0: null };
  if (halo) {       /* una estrella lleva debajo el resplandor de su icono, centrado en el cuadro */
    const R = 50 * halo.k, x0 = Math.min(r[0], 50 - R), y0 = Math.min(r[1], 50 - R);
    f.halo = { R, stops: halo.stops }; f.s = [x0, y0, Math.max(r[0] + r[2], 50 + R) - x0, Math.max(r[1] + r[3], 50 + R) - y0];
  }
  img.onload = () => { if (o.f !== f) return; f.st = 1; if (S.sel === o || dSearch.open || (dCmp.open && (selA.value === id || selB.value === id))) pedirFoto(o); };
  img.onerror = () => { if (o.f === f) sinFoto(o); };
  img.src = 'data:image/avif;base64,' + b64;
};
/* La imagen no se puede usar (el navegador no abre el formato, o no se deja decodificar): el objeto se queda con su icono */
function sinFoto(o) { o.f = null; o.ex = MEDIO; refrescar(o); }
function pedirFoto(o, ya) {       /* ya: la necesita el visor y pasa delante de las que haya pedido una lista */
  const f = o.f; if (!f || f.st < 1 || f.st > 2) return;
  if (f.st === 2) { const i = fotoCola.indexOf(o); if (ya && i > 0) { fotoCola.splice(i, 1); fotoCola.unshift(o); } return; }
  f.st = 2; if (ya) fotoCola.unshift(o); else fotoCola.push(o);
  decodificar();
}
function decodificar() {
  if (decodificando) return;
  let o, f; do { o = fotoCola.shift(); f = o && o.f; } while (o && (!f || f.st !== 2));
  if (!o) return;
  decodificando = true;
  const fin = ok => {
    decodificando = false;
    if (o.f === f) { try { if (ok) prepararFoto(o); } catch (e) { ok = false; } if (!ok) sinFoto(o); }
    decodificar();
  };
  if (f.img.decode) f.img.decode().then(() => fin(true), () => fin(f.img.complete && f.img.naturalWidth > 0)); else fin(true);
}
function prepararFoto(o) {
  const f = o.f, img = f.img;
  f.pw = img.naturalWidth; f.ph = img.naturalHeight;
  f.src = f.dif ? delBrillo(img) : img;
  f.top = Math.min(MAXL, Math.ceil(Math.max(f.s[2], f.s[3]) * f.pw / f.r[2]));     /* lado mayor del mapa a tamaño natural */
  f.st = 3; refrescar(o);
}
/* Los objetos difusos (nebulosas, galaxias) vienen sin canal alfa, sobre negro, porque así pesan entre cuatro y cinco
   veces menos: la transparencia se rehace aquí del brillo, con la misma cuenta que la quitó (escalas-imagenes-gen.py). */
function delBrillo(img) {
  const c = lienzo(img.naturalWidth, img.naturalHeight), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const m = Math.max(p[i], p[i + 1], p[i + 2]), a = Math.min(255, m * GANANCIA), k = a ? 255 / a : 0;
    p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = a;
  }
  x.putImageData(d, 0, 0);
  return c;
}
/* El mapa de una imagen en un lienzo de cw × ch: el resplandor, si lo lleva, y encima la imagen, reducida por mitades
   para que cada paso sea un promedio y no queden dientes al pintarla pequeña. */
function pintarFoto(o, cw, ch) {
  const f = o.f, s = f.s, r = f.r, kx = cw / s[2], ky = ch / s[3], c = lienzo(cw, ch), g = c.getContext('2d');
  if (f.halo) {
    const x = (50 - s[0]) * kx, y = (50 - s[1]) * ky, R = f.halo.R * kx, gr = g.createRadialGradient(x, y, 0, x, y, R);
    for (const [en, col, op] of f.halo.stops) gr.addColorStop(en, col + Math.round(op * 255).toString(16).padStart(2, '0'));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill();
  }
  if (f.negro) {    /* un agujero negro: en la imagen lo negro es transparente, y su disco tiene que tapar lo que haya detrás */
    g.fillStyle = '#000'; g.beginPath(); g.ellipse((50 - s[0]) * kx, (50 - s[1]) * ky, 50 * kx, 50 * ky, 0, 0, TAU); g.fill();
  }
  const dw = r[2] * kx, dh = r[3] * ky; let src = f.src, w = f.pw, h = f.ph;
  while (w > dw * 2 && h > dh * 2) {
    const nw = Math.ceil(w / 2), nh = Math.ceil(h / 2), t = lienzo(nw, nh);
    t.getContext('2d').drawImage(src, 0, 0, w, h, 0, 0, nw, nh); src = t; w = nw; h = nh;
  }
  g.drawImage(src, 0, 0, w, h, (r[0] - s[0]) * kx, (r[1] - s[1]) * ky, dw, dh);
  return c;
}
/* La primera vez que hay un mapa de la imagen, que es cuando el objeto está en pantalla: aparece fundiéndose con lo
   que hubiera, su icono o el disco de espera */
function estrenar(o) {
  const f = o.f; if (f.t0 != null) return;
  f.t0 = reduced ? -1e9 : S.lastT; S.dirty = true;
}
/* El mapa de la imagen para pintarla con px de lado mayor, o null si todavía no hay ninguno */
function fotoMip(o, px) {
  const f = o.f;
  if (f.st < 3) { pedirFoto(o, true); return null; }
  return getMip(o, Math.min(mipLevel(px), f.top), true);
}
/* La imagen en un lienzo suelto, a k píxeles de CSS por unidad del icono: para la ficha, el buscador y el comparador */
function lienzoFoto(o, k) {
  const s = o.f.s, q = Math.min(devicePixelRatio || 1, 2), w = s[2] * k, h = s[3] * k;
  const c = pintarFoto(o, Math.max(1, Math.round(w * q)), Math.max(1, Math.round(h * q)));
  c.style.width = w.toFixed(1) + 'px'; c.style.height = h.toFixed(1) + 'px'; c.setAttribute('aria-hidden', 'true');
  return c;
}
/* La figura de un objeto fuera del visor (ficha y buscador): su imagen, si está lista, encajada entera en el hueco; si
   está pendiente, el hueco vacío, que se llena al acabar (refrescar); y si no tiene, su icono.
   guardar: el lienzo se conserva para la próxima vez (el buscador). */
function ponFigura(el, o, guardar) {
  const f = o.f;
  if (f && f.st === 3) {
    const k = (el.clientWidth || 30) / Math.max(f.r[2], f.r[3]), c = guardar ? f.mini || (f.mini = lienzoFoto(o, k)) : lienzoFoto(o, k);
    el.textContent = ''; el.appendChild(c); el.classList.add('foto');
  } else {
    if (f) pedirFoto(o);
    el.classList.remove('foto');
    if (pendiente(o)) el.textContent = ''; else el.innerHTML = o.mini || (o.mini = ICON.make(o.i));
  }
}
/* La imagen de un objeto acaba de quedar lista, o ha fallado: se pone al día donde se esté viendo su figura */
function refrescar(o) {
  S.dirty = true;
  if (S.sel === o) renderPanel(o);
  if (dSearch.open) { const b = resList.querySelector('.res[data-id="' + o.id + '"]'); if (b) ponFigura(b.firstChild, o, true); }
  if (dCmp.open && (selA.value === o.id || selB.value === o.id)) renderCompare();
}

/* ---------- distribución ---------- */
function layout() {
  const { W, H, fpx, cy } = S, mpp = 10 ** S.logS, list = S.objs, n = list.length, vis = [];
  S.vis = vis; if (!n) return;
  const ds = new Float64Array(n), sw = new Float64Array(n), xs = new Float64Array(n), maxSlot = H * 1.15;
  for (let i = 0; i < n; i++) { ds[i] = list[i].s / mpp; sw[i] = clamp(ds[i], 22, maxSlot); }
  for (let i = 1; i < n; i++) xs[i] = xs[i - 1] + sw[i - 1] * list[i - 1].ex[1] + 26 + .1 * Math.max(sw[i - 1], sw[i]) + sw[i] * list[i].ex[0];
  const r = rankOf(S.logS), i0 = Math.floor(r), i1 = Math.min(n - 1, i0 + 1), fr = r - i0;
  const camX = lerp(xs[i0], xs[i1], fr), cx0 = W * .5, fi = Math.round(r);
  const labelMaxY = H - 168;
  for (let i = 0; i < n; i++) {
    const o = list[i], d = ds[i], sx = cx0 + xs[i] - camX, lb = lblEls.get(o.id), half = d / 2;
    const on = d >= 2 && d <= 7 * H && sx + Math.max(d * o.ex[1], 12) > -240 && sx - Math.max(d * o.ex[0], 12) < W + 240;
    if (!on) { lb.classList.remove('on'); continue; }
    let op = 1;
    if (d < 14) op = .15 + (d - 2) / 12 * .85;
    else if (d > 1.2 * H) op = Math.max(.05, .28 * (1.2 * H / d));
    if (d < 11) {
      lb.className = 'lbl on tiny'; lb.style.opacity = op;
      lb.style.transform = `translate(${sx.toFixed(1)}px, ${cy.toFixed(1)}px) translate(-50%,-50%)`;
      continue;
    }
    vis.push({ o, sx, d, op, focal: i === fi && d <= 1.2 * H, ghost: d > 1.3 * H });
    if (d >= 26 && d <= 1.25 * H) {
      const above = d < 150 && (i % 2 === 1), f = o.f && o.f.t0 != null ? o.f.r : null;     /* con imagen, el rótulo va pegado a ella, no a su cuadro */
      const top = f ? (f[1] - 50) * d / 100 : -half, bot = f ? (f[1] + f[3] - 50) * d / 100 : half;
      const ly = above ? cy + top - 10 : Math.min(cy + bot + 10, labelMaxY);
      lb.className = 'lbl on' + (i === fi ? ' focal' : '') + (!above && ly < cy + bot ? ' sobre' : '');     /* no cabe debajo: va encima de la figura */
      lb.style.opacity = Math.min(1, op);
      lb.style.transform = `translate(${sx.toFixed(1)}px, ${ly.toFixed(1)}px) translate(-50%, ${above ? '-100%' : '0'})`;
    } else lb.classList.remove('on');
  }
  updateHud(r);
}
function hitAt(x, y) {
  for (const v of S.vis) {
    if (v.ghost) continue;
    if (Math.hypot(x - v.sx, y - S.cy) <= Math.max(v.d / 2, 12)) return v.o;
    const f = v.o.f && v.o.f.t0 != null ? v.o.f.r : null, u = v.d / 100;      /* y lo que la imagen sobresale de su cuadro */
    if (f && x >= v.sx + (f[0] - 50) * u && x <= v.sx + (f[0] + f[2] - 50) * u && y >= S.cy + (f[1] - 50) * u && y <= S.cy + (f[1] + f[3] - 50) * u) return v.o;
  }
  return null;
}

/* ---------- HUD ---------- */
let rulerW = 1; const rulerPad = 14;
const uOf = lg => rulerPad + (lg - LG0) / (LG1 - LG0) * (rulerW - 2 * rulerPad);
function drawRuler() {
  const box = $('#ruler'), svgEl = $('svg', box); rulerW = box.clientWidth || 300;
  const step = rulerW < 600 ? 10 : 5; let s = `<line x1="${rulerPad}" y1="30" x2="${rulerW - rulerPad}" y2="30" stroke="rgba(255,255,255,.22)" stroke-width="1"/>`;
  for (let e = Math.ceil(LG0); e <= LG1; e++) {
    const x = uOf(e).toFixed(1);
    if (e % step === 0) s += `<line x1="${x}" y1="25" x2="${x}" y2="35" stroke="rgba(255,255,255,.45)" stroke-width="1"/><text x="${x}" y="51" text-anchor="middle" font-size="10.5" fill="rgba(238,240,255,.62)">10${sup(e)}</text>`;
    else s += `<line x1="${x}" y1="28" x2="${x}" y2="32" stroke="rgba(255,255,255,.18)" stroke-width="1"/>`;
  }
  for (const o of ALL) s += `<circle class="rd" data-id="${o.id}" cx="${uOf(o.lg).toFixed(1)}" cy="30" r="2.6" fill="${o.col}" opacity="${S.hidden.has(o.c) ? .12 : .9}"><title>${esc(o.n)}</title></circle>`;
  s += `<g id="rmark"><line x1="0" y1="12" x2="0" y2="48" stroke="#fff" stroke-width="2"/><circle cx="0" cy="30" r="6.5" fill="none" stroke="#fff" stroke-width="2"/></g>`;
  svgEl.setAttribute('viewBox', `0 0 ${rulerW} 58`); svgEl.innerHTML = s;
}
function updateHud(r) {
  const fm = focalM(), lg = log10(fm);
  const big = fmtLen(fm);
  if (big !== S.big) {          /* la clase por longitud ajusta el cuerpo en pantallas estrechas para que la cifra no se corte */
    S.big = big; const el = $('#sc-big'); el.textContent = big; el.className = 'big' + (big.length > 21 ? ' l' : big.length > 16 ? ' m' : '');
  }
  $('#sc-sci').textContent = withUnit(sci(fm), 'm');
  $('#sc-light').textContent = T.f.luzRecorre(fmtTime(fm / C));
  const ri = realmOf(lg);
  if (ri !== S.realm) {
    S.realm = ri; const [, id, tint] = REALMS[ri], [name, sub] = T.realms[id];
    $('#realm-name').textContent = name; $('#realm-sub').textContent = sub;
    const wm = $('#wm'); wm.textContent = name; wm.classList.remove('in'); void wm.offsetWidth; wm.classList.add('in');
    document.documentElement.style.setProperty('--tint', tint);
  }
  const mk = $('#rmark'); if (mk) mk.setAttribute('transform', `translate(${uOf(lg).toFixed(1)} 0)`);
  $('#prev').disabled = r <= .002; $('#next').disabled = r >= S.objs.length - 1.002;
}

/* ---------- escena (canvas): estrellas y objetos ---------- */
const cv = $('#scene'), ctx = cv.getContext('2d'); let stars = [], dpr = 1;
function initStars() {
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  cv.width = Math.round(S.W * dpr); cv.height = Math.round(S.H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const R = (() => { let t = 12345; return () => { t = (t * 1664525 + 1013904223) >>> 0; return t / 4294967296; }; })();
  const n = Math.round(S.W * S.H / 5200); stars = [];
  for (let i = 0; i < n; i++) stars.push({ x: R() * S.W, y: R() * S.H, z: .25 + R() * 1.1, r: .5 + R() * 1.3, ph: R() * TAU, tw: .4 + R() * 1.8, c: R() > .85 ? '#bfdbfe' : R() > .7 ? '#fde68a' : '#fff' });
}
function drawScene(t, vel) {
  const { W, H, cy } = S; ctx.clearRect(0, 0, W, H);
  const off = (S.logS - S.min) * 150, len = reduced ? 0 : clamp(Math.abs(vel) * 520, 0, 70);
  for (const s of stars) {
    let x = (s.x - off * s.z) % W; if (x < 0) x += W;
    const a = reduced ? .75 : .45 + .55 * Math.abs(Math.sin(t / 1000 * s.tw + s.ph));
    ctx.globalAlpha = a * (.5 + s.z * .4); ctx.fillStyle = s.c;
    const L = len * s.z;
    if (L > 1.5) ctx.fillRect(x - (vel > 0 ? L : 0), s.y, L + s.r, s.r); else ctx.fillRect(x, s.y, s.r * 1.6, s.r * 1.6);
  }
  const need = Math.min(dpr, 1.6), llegando = llegan();
  for (let i = S.vis.length - 1; i >= 0; i--) {
    const v = S.vis[i], { o, sx, d } = v, u = d / 100, f = o.f, lvl = mipLevel(d * 2.2 * need);
    /* Con imagen: su mapa y, mientras aparece, el icono que ya estuviera hecho (no se encarga uno nuevo). k va de 0 a 1.
       Sin ella: el icono, salvo que la imagen esté al llegar. */
    let foto = null, ico = null, k = 0;
    if (f) {
      foto = fotoMip(o, Math.max(f.s[2], f.s[3]) * u * need);
      k = f.t0 == null ? 0 : clamp((t - f.t0) / FUNDIDO, 0, 1);
      if (k < 1) ico = getMip(o, lvl, false, true);
    } else ico = getMip(o, lvl, false, llegando && o.viene && f === undefined);
    const halo = f && f.dif ? 1 - k : 1;      /* detrás de una nebulosa el disco del foco se transparenta: se va con su icono */
    if (v.focal && halo > 0) {
      const g = ctx.createRadialGradient(sx, cy, d * .5, sx, cy, d * .5 + 34);
      g.addColorStop(0, o.col + '70'); g.addColorStop(1, o.col + '00');
      ctx.globalAlpha = halo; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, cy, d * .5 + 34, 0, TAU); ctx.fill();
    }
    const pinta = (m, op) => { ctx.globalAlpha = op; ctx.drawImage(m.bmp, sx + (m.r[0] - 50) * u, cy + (m.r[1] - 50) * u, m.r[2] * u, m.r[3] * u); };
    if (ico) pinta(ico, v.op * (1 - k));
    else if (k < 1) { ctx.fillStyle = o.col; ctx.globalAlpha = v.op * .25 * (1 - k); ctx.beginPath(); ctx.arc(sx, cy, d / 2, 0, TAU); ctx.fill(); }      /* disco de espera */
    if (foto && k > 0) pinta(foto, v.op * k);
  }
  ctx.globalAlpha = 1;
}

/* ---------- bucle ---------- */
function frame(t) {
  const dt = Math.min(.05, (t - S.lastT) / 1000 || 0); S.lastT = t; S.frame++;
  if (S.tour && t >= S.hold) {
    const before = rankOf(S.target); let nt = Math.min(S.max, S.target + .45 * dt); const after = rankOf(nt);
    if (Math.floor(after + 1e-6) > Math.floor(before + 1e-6)) { const k = Math.min(S.objs.length - 1, Math.floor(after + 1e-6)); nt = logFor(S.objs[k]); S.hold = t + 2200; if (S.W > 760) select(S.objs[k], false); }
    S.target = nt; if (S.target >= S.max) stopTour();
  }
  const diff = S.target - S.logS;
  if (Math.abs(diff) > 1e-4) { S.logS += diff * (1 - Math.exp(-dt * 7)); S.dirty = true; }
  else if (S.logS !== S.target) { S.logS = S.target; S.dirty = true; }
  if (S.dirty) { layout(); asienta(); S.dirty = false; }
  if (t > S.saveAt) guardar();
  processQueue();
  drawScene(t, diff);
  requestAnimationFrame(frame);
}
/* La posición se guarda cada 0,8 s como mucho, si ha cambiado. Se mira en todos los fotogramas y no solo en los que mueven algo: así también
   queda lo que se movió justo antes de parar, y la exposición se vuelve a abrir donde se dejó. Al salir o pasar a otra pestaña no hay más
   fotogramas, y se guarda en el momento; una pestaña que no se ha llegado a ver (saveAt a cero) no tiene nada que guardar. */
function guardar() {
  S.saveAt = performance.now() + 800;
  if (S.target === S.saved) return; S.saved = S.target;
  try { localStorage.setItem('om:logS', String(S.target)); } catch (e) {}
}
const alSalir = () => { if (S.saveAt) guardar(); };
addEventListener('pagehide', alSalir); document.addEventListener('visibilitychange', alSalir);
/* Dónde se está se anuncia cuando el movimiento se asienta (el arrastre, la rueda, las flechas o la regla), con el objeto si se ha parado en
   uno. No dice nada de una posición de la que ya se ha hablado: la de partida o la del objeto cuya ficha está abierta. */
let voz = 0, dicho = null;
function asienta() {
  clearTimeout(voz); voz = setTimeout(() => {
    if (S.target === dicho) return;
    dicho = S.target; if (S.sel && logFor(S.sel) === S.target) return;
    const t = id => $(id).textContent, r = rankOf(S.target), k = Math.round(r), o = Math.abs(r - k) < .002 && S.objs[k];
    $('#live').textContent = `${o ? o.n + '. ' : ''}${t('#realm-name')}: ${t('#sc-big')}. ${t('#sc-light')}.`;
  }, 700);
}

/* ---------- navegación ---------- */
function goTo(o) { stopTour(); S.target = clamp(logFor(o), S.min, S.max); }
function step(dir) {
  stopTour(); const r = rankOf(S.target), n = S.objs.length;
  const k = clamp(dir > 0 ? Math.floor(r + 1e-6) + 1 : Math.ceil(r - 1e-6) - 1, 0, n - 1);
  S.target = clamp(logFor(S.objs[k]), S.min, S.max);
}
function zoomBy(dz) { stopTour(); S.target = clamp(S.target + dz, S.min, S.max); }
function startTour() { S.tour = true; S.hold = 0; $('#b-tour').setAttribute('aria-pressed', 'true'); $('#i-play').style.display = 'none'; $('#i-pause').style.display = ''; }
function stopTour() { if (!S.tour) return; S.tour = false; $('#b-tour').setAttribute('aria-pressed', 'false'); $('#i-play').style.display = ''; $('#i-pause').style.display = 'none'; }
function toggleTour() { if (S.tour) stopTour(); else { if (S.target >= S.max - .01) S.target = S.min; startTour(); } }

/* ---------- panel ---------- */
const panel = $('#panel');
function select(o, go) {
  S.sel = o; renderPanel(o); panel.classList.add('open'); panel.scrollTop = 0;
  if (go) goTo(o);
  try { history.replaceState(null, '', '#' + o.id); } catch (e) {}
}
function closePanel() { panel.classList.remove('open'); S.sel = null; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
function renderPanel(o) {
  const vista = !!o.f && o.f.st === 3, pi = $('#p-img');      /* la ficha enseña la imagen cuando está lista; antes, el icono */
  ponFigura($('#p-ico'), o);
  pi.textContent = vista ? (o.nota ? T.ui['ficha.generada'] + ' ' + o.nota : T.ui['ficha.imagen']) : ''; pi.hidden = !vista;   /* toda imagen dice que es generada */
  $('#p-name').textContent = o.n;
  const chip = $('#p-cat'); chip.textContent = T.cats[o.c]; chip.style.setProperty('--c', o.col);
  const size = fmtLen(o.s), ps = $('#p-size'); ps.textContent = size; ps.className = 'big' + (size.length > 21 ? ' l' : '');   /* las cifras largas, en un cuerpo menor */
  $('#p-sub').textContent = o.sub;
  $('#p-sci').textContent = withUnit(sci(o.s, 3), 'm');
  $('#p-desc').textContent = o.d;
  $('#p-light').textContent = T.f.luzTarda(fmtTime(o.s / C), o.k);
  const refs = o.id === 'humano' ? [byId.hidrogeno, byId.tierra] : [byId.humano];
  const i = S.objs.indexOf(o); if (i > 0) refs.push(S.objs[i - 1]); if (i >= 0 && i < S.objs.length - 1) refs.push(S.objs[i + 1]);
  const seen = new Set([o.id]), rows = [];
  for (const r of refs) { if (!r || seen.has(r.id)) continue; seen.add(r.id); const q = o.s / r.s; rows.push(`<div class="cmp-row"><span>${esc(r.n)}</span><b>${q >= 1 ? '×' + fmtMult(q) : '÷' + fmtMult(1 / q)}</b></div>`); }
  $('#p-cmp').innerHTML = rows.join('');
}

/* ---------- entrada: rueda, puntero, teclado ---------- */
addEventListener('wheel', e => {
  if (e.target.closest('#panel, dialog')) return;
  e.preventDefault(); stopTour(); hideHint();
  let dy = e.deltaY; if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= S.H;
  S.target = clamp(S.target + clamp(dy, -160, 160) * .0024, S.min, S.max);
}, { passive: false });

const P = new Map(); let pinchD = 0, startX = 0, startY = 0, downT = 0;
const pdist = () => { const v = [...P.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return; stage.setPointerCapture(e.pointerId);
  P.set(e.pointerId, { x: e.clientX, y: e.clientY }); S.moved = false; startX = e.clientX; startY = e.clientY; downT = performance.now();
  if (P.size === 2) pinchD = pdist(); stage.classList.add('drag'); stopTour(); hideHint();
});
stage.addEventListener('pointermove', e => {
  const p = P.get(e.pointerId);
  if (!p) { if (e.pointerType !== 'touch') { const h = hitAt(e.clientX, e.clientY); if (h !== S.hover) { S.hover = h; stage.style.cursor = h ? 'pointer' : ''; } } return; }
  const dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY;
  if (P.size === 2) { const nd = pdist(); if (pinchD > 0 && nd > 0) S.target = clamp(S.target - log10(nd / pinchD), S.min, S.max); pinchD = nd; }
  else S.target = clamp(S.target - dx / 460, S.min, S.max);
  if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) S.moved = true;
});
function pointerEnd(e) {
  if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size < 2) pinchD = 0;
  if (!P.size) stage.classList.remove('drag');
  if (e.type === 'pointerup' && !S.moved && performance.now() - downT < 600) {
    const t = document.elementFromPoint(e.clientX, e.clientY), lab = t && t.closest('.lbl');
    const o = lab ? byId[lab.dataset.id] : hitAt(e.clientX, e.clientY);
    if (o) { suelta(); select(o, true); abierta = performance.now(); } else if (!t || !t.closest('.top, .bottom, .arrow')) closePanel();
  }
}
stage.addEventListener('pointerup', pointerEnd); stage.addEventListener('pointercancel', pointerEnd);

/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí ya no está el visor:
   está la ficha que el toque acaba de abrir. Con las animaciones quitadas la ficha está entera desde el primer instante,
   y ese click pulsaba lo que tuviera debajo («cerrar», «centrar», «comparar»). Se apunta cuándo abrió la ficha un toque en
   el visor; el visor, que ya lo ha atendido, anula lo que el navegador iba a mandar detrás («preventDefault» en el
   «touchend») y, por si un navegador no hace caso, se descarta el click que llega después, sin otro toque entre medias,
   si cae en la ficha. El toque se sigue atendiendo al levantar el dedo: atenderlo en un «click» del visor quita la ayuda
   que el navegador da al dedo que cae junto a un botón. */
let abierta = 0;
const suelta = () => { const f = document.activeElement; if (f && f !== document.body) f.blur(); };   /* lo que haría el «mousedown» que se anula */
stage.addEventListener('touchend', e => { if (abierta && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { abierta = 0; }, true);
addEventListener('click', e => {
  const t = abierta; abierta = 0;
  if (t && performance.now() - t < 700 && panel.contains(e.target)) { e.stopPropagation(); e.preventDefault(); }
}, true);

/* puntos pequeños: tooltip */
const tip = $('#tip');
function showTip(o, x, y) { tip.innerHTML = `<b>${esc(o.n)}</b><span>${fmtLen(o.s)}</span>`; tip.style.left = x + 'px'; tip.style.top = y + 'px'; tip.style.opacity = 1; }
function hideTip() { tip.style.opacity = 0; }
stage.addEventListener('pointerover', e => { const t = e.target.closest('.lbl.tiny'); if (t) showTip(byId[t.dataset.id], e.clientX, e.clientY - 10); });
stage.addEventListener('pointerout', e => { if (e.target.closest('.lbl.tiny')) hideTip(); });

/* regla */
const ruler = $('#ruler'); let rulerDrag = false;
function rulerSet(e) { const rect = ruler.getBoundingClientRect(); const x = clamp(e.clientX - rect.left, rulerPad, rect.width - rulerPad); const lg = LG0 + (x - rulerPad) / (rect.width - 2 * rulerPad) * (LG1 - LG0); S.target = clamp(lg - log10(S.fpx), S.min, S.max); }
ruler.addEventListener('pointerdown', e => { rulerDrag = true; ruler.setPointerCapture(e.pointerId); stopTour(); hideHint(); if (!e.target.classList.contains('rd')) rulerSet(e); });
ruler.addEventListener('pointermove', e => { if (rulerDrag) rulerSet(e); else { const d = e.target.closest('.rd'); if (d) showTip(byId[d.dataset.id], e.clientX, e.clientY - 12); else hideTip(); } });
ruler.addEventListener('pointerup', e => { rulerDrag = false; const d = e.target.closest('.rd'); if (d) { const o = byId[d.dataset.id]; if (S.hidden.has(o.c)) setHidden(o.c, false); select(o, true); } });
ruler.addEventListener('pointercancel', () => { rulerDrag = false; });
ruler.addEventListener('pointerleave', hideTip);

/* teclado */
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (e.key === 'Escape') { for (const d of document.querySelectorAll('dialog[open]')) d.close(); closePanel(); return; }
  if (tag === 'input' || tag === 'select' || tag === 'textarea' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.key === ' ' || e.key === 'Enter') && (tag === 'button' || tag === 'a')) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'PageDown') { step(1); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { step(-1); }
  else if (k === 'ArrowDown' || k === '-' || k === '_') { zoomBy(.35); }
  else if (k === 'ArrowUp' || k === '+' || k === '=') { zoomBy(-.35); }
  else if (k === 'Home') { stopTour(); S.target = S.min; }
  else if (k === 'End') { stopTour(); S.target = S.max; }
  else if (k === ' ') { toggleTour(); }
  else if (k === '/' || k === 'f' || k === 'b') { openSearch(); }
  else if (k === 'r') { randomJump(); }
  else if (k === 'c') { openCompare(); }
  else if (k === '?' || k === 'h') { $('#d-help').showModal(); }
  else return;
  e.preventDefault(); hideHint();
});

/* botones */
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
$('#zin').addEventListener('click', () => zoomBy(-.5));
$('#zout').addEventListener('click', () => zoomBy(.5));
$('#b-tour').addEventListener('click', toggleTour);
$('#b-random').addEventListener('click', randomJump);
$('#b-search').addEventListener('click', openSearch);
$('#b-filter').addEventListener('click', () => $('#d-filter').showModal());
$('#b-compare').addEventListener('click', openCompare);
$('#b-help').addEventListener('click', () => $('#d-help').showModal());
$('#p-close').addEventListener('click', closePanel);
$('#p-center').addEventListener('click', () => { if (S.sel) goTo(S.sel); });
$('#p-compare').addEventListener('click', openCompare);
for (const b of document.querySelectorAll('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
function randomJump() { const list = S.objs.length ? S.objs : ALL; select(list[Math.floor(Math.random() * list.length)], true); }

/* ---------- buscador ---------- */
/* lo que se teclea y los textos, igualados para compararlos: sin tildes, en minúsculas y con los espacios sin salto de
   las cifras (los pone prose, de la base) como normales, que son los que da un teclado */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u00a0\u202f]/g, ' ').toLowerCase();
const dSearch = $('#d-search'), qIn = $('#q'), resList = $('#res');
function openSearch() { dSearch.showModal(); qIn.value = ''; renderSearch(''); setTimeout(() => qIn.focus(), 30); }
function renderSearch(q) {
  const n = norm(q.trim());
  const hits = n ? ALL.filter(o => norm(o.n).includes(n) || norm(T.cats[o.c]).includes(n) || norm(o.d).includes(n)) : ALL;
  resList.innerHTML = hits.length ? hits.map(o => `<button class="res" data-id="${o.id}"><span class="mi"></span><span class="rn">${esc(o.n)}</span><span class="rs">${fmtLen(o.s)}</span></button>`).join('') : '<p>' + esc(T.ui['buscar.nada']) + '</p>';
  /* cada figura: el icono, o la imagen; las que no estén abiertas se decodifican en el orden de la lista y entran al acabar */
  for (const b of resList.querySelectorAll('.res')) ponFigura(b.firstChild, byId[b.dataset.id], true);
}
qIn.addEventListener('input', () => renderSearch(qIn.value));
qIn.addEventListener('keydown', e => { if (e.key === 'Enter') { const first = $('.res', resList); if (first) first.click(); e.preventDefault(); } });
resList.addEventListener('click', e => { const b = e.target.closest('.res'); if (!b) return; const o = byId[b.dataset.id]; dSearch.close(); if (S.hidden.has(o.c)) setHidden(o.c, false); select(o, true); });

/* ---------- filtros ---------- */
const chips = $('#chips');
chips.innerHTML = Object.entries(CATS).map(([k, c]) => `<button class="chip-f" data-cat="${k}" aria-pressed="true" style="--c:${c.col}">${esc(T.cats[k])}</button>`).join('');
chips.addEventListener('click', e => { const b = e.target.closest('.chip-f'); if (b) setHidden(b.dataset.cat, b.getAttribute('aria-pressed') === 'true'); });
$('#f-all').addEventListener('click', () => { for (const k of Object.keys(CATS)) setHidden(k, false); });
function setHidden(cat, hide) {
  if (hide) S.hidden.add(cat); else S.hidden.delete(cat);
  const b = $(`.chip-f[data-cat="${cat}"]`); if (b) b.setAttribute('aria-pressed', hide ? 'false' : 'true');
  S.objs = ALL.filter(o => !S.hidden.has(o.c));
  if (!S.objs.length) { S.objs = ALL; S.hidden.clear(); for (const c of document.querySelectorAll('.chip-f')) c.setAttribute('aria-pressed', 'true'); }
  for (const o of ALL) if (S.hidden.has(o.c)) lblEls.get(o.id).classList.remove('on');
  if (S.sel && S.hidden.has(S.sel.c)) closePanel();
  if (S.objs.length) { const lf = S.target + log10(S.fpx); let best = S.objs[0]; for (const o of S.objs) if (Math.abs(o.lg - lf) < Math.abs(best.lg - lf)) best = o; if (Math.abs(best.lg - lf) > .9) S.target = clamp(logFor(best), S.min, S.max); }
  drawRuler(); S.dirty = true;
}

/* ---------- comparador ---------- */
const dCmp = $('#d-compare'), selA = $('#cmp-a'), selB = $('#cmp-b');
const opts = ALL.map(o => `<option value="${o.id}">${esc(o.n)} (${fmtLen(o.s)})</option>`).join('');
selA.innerHTML = opts; selB.innerHTML = opts;
function openCompare() { const a = S.sel || byId.humano; selA.value = a.id; selB.value = a.id === 'tierra' ? 'humano' : a.id === 'humano' ? 'tierra' : 'humano'; dCmp.showModal(); renderCompare(); }
function renderCompare() {
  const a = byId[selA.value], b = byId[selB.value], q = a.s / b.s, r = Math.max(q, 1 / q), big = q >= 1 ? a : b, small = q >= 1 ? b : a;
  $('#cmp-text').innerHTML = r < 1.05 ? T.f.igual(esc(a.n), esc(b.n)) : `<b>${esc(big.n)}</b> ÷ <b>${esc(small.n)}</b> = <b>${fmtCount(r)}</b>`;
  $('#cmp-vol').textContent = r < 1.05 ? '' : (a.k || b.k) ? T.f.mayor(fmtTimes(r)) : T.f.mayorVol(fmtTimes(r), fmtTimes(r ** 3));
  /* Los dos, a escala entre sí. De una imagen cuenta todo lo que ocupa, no solo su cuadro, y el tamaño sale de medir el
     hueco: así una que sobresale mucho (Saturno con sus anillos, un cabello) no se sale de la ventana. kb: píxeles por
     unidad del icono en el mayor; el cuadro del mayor mide como mucho 200 px, o 150 en pantallas estrechas. */
  const vis = $('#cmp-vis'), tope = S.W > 760 ? 200 : 150, hueco = 28;
  const ocupa = o => {
    const f = o.f; if (!f || f.st < 3) { if (f) pedirFoto(o, true); return [0, 0, 100, 100]; }
    const x0 = Math.min(0, f.r[0]), y0 = Math.min(0, f.r[1]); return [x0, y0, Math.max(100, f.r[0] + f.r[2]) - x0, Math.max(100, f.r[1] + f.r[3]) - y0];
  };
  const eb = ocupa(big), es = ocupa(small);
  let kb = Math.min(tope / 100, tope / Math.max(eb[3], es[3] / r), ((vis.clientWidth || 2 * tope + hueco) - hueco) / (eb[2] + es[2] / r));
  const celda = (o, e, k) => {
    const cv = document.createElement('div'), foto = !!o.f && o.f.st === 3; cv.className = 'cv';
    if (100 * k < 3) { cv.innerHTML = `<div class="dot"></div><small>${T.f.subpixel(esc(o.n))}</small>`; return cv; }
    cv.innerHTML = `<div class="cf" style="width:${(e[2] * k).toFixed(1)}px;height:${(e[3] * k).toFixed(1)}px">${foto || pendiente(o) ? '' : ICON.make(o.i)}</div><small>${esc(o.n)}</small>`;
    if (foto) { const c = lienzoFoto(o, k); c.style.left = ((o.f.s[0] - e[0]) * k).toFixed(1) + 'px'; c.style.top = ((o.f.s[1] - e[1]) * k).toFixed(1) + 'px'; cv.firstChild.appendChild(c); }
    return cv;
  };
  /* El nombre de debajo puede ser más ancho que su figura: si con ellos no caben, se encoge lo que sobra y se mide otra vez */
  for (let i = 0; i < 3; i++) {
    vis.textContent = ''; vis.appendChild(celda(big, eb, kb)); vis.appendChild(celda(small, es, kb / r));
    const sobra = vis.lastChild.getBoundingClientRect().right - vis.firstChild.getBoundingClientRect().left - vis.clientWidth;
    if (!(sobra > .5) || !vis.clientWidth) break;
    kb *= Math.max(.5, 1 - (sobra + 1) / (eb[2] * kb));
  }
  for (const sv of vis.querySelectorAll('svg')) { sv.style.width = '100%'; sv.style.height = '100%'; }
}
selA.addEventListener('change', renderCompare); selB.addEventListener('change', renderCompare);
$('#cmp-swap').addEventListener('click', () => { const t = selA.value; selA.value = selB.value; selB.value = t; renderCompare(); });

/* ---------- pista inicial ---------- */
const hint = $('#hint'); let hintOff = false;
function hideHint() { if (hintOff) return; hintOff = true; hint.classList.add('off'); setTimeout(() => hint.remove(), 800); }
setTimeout(hideHint, 9000);
if (location.hash.length > 1) hideHint();

/* ---------- arranque ---------- */
addEventListener('resize', () => { measure(); if (dCmp.open) renderCompare(); if (S.sel && S.sel.f) ponFigura($('#p-ico'), S.sel); });
addEventListener('hashchange', () => { const o = byId[location.hash.slice(1)]; if (o) select(o, true); });
measure();
(function start() {
  const h = location.hash.slice(1), o = byId[h];
  if (o) { S.logS = S.target = clamp(logFor(o), S.min, S.max); select(o, false); return; }
  let v = null; try { v = localStorage.getItem('om:logS'); } catch (e) {}
  if (v != null && isFinite(+v)) S.logS = S.target = clamp(+v, S.min, S.max);
  else S.logS = S.target = clamp(logFor(byId.humano), S.min, S.max);
})();
dicho = S.target;
requestAnimationFrame(frame);
/* Pasada la espera, lo que siguiera aguardando una imagen que no ha llegado enseña su icono */
setTimeout(() => { if (S.sel && !S.sel.f) renderPanel(S.sel); if (dSearch.open) renderSearch(qIn.value); if (dCmp.open) renderCompare(); }, ESPERA + 30);
})();
