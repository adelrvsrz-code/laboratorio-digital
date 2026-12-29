(function () {
'use strict';
const C = 299792458, TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s), root = document.documentElement;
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
const S = { W: 1, H: 1, fpx: 300, cy: 0, cab: [], y1: 0, logS: 0, target: 0, min: -40, max: 40, objs: ALL, hidden: new Set(), antes: null, sel: null, tour: false, hold: 0, mio: null, deja: null, lastT: 0, dirty: true, realm: -1, moved: false, saveAt: 0, saved: null, vis: [], frame: 0, hover: null };
const stage = $('#stage'), lblEls = new Map();
const logFor = o => o.lg - log10(S.fpx);
const foco = ls => ls + log10(S.fpx);      /* al revés que logFor: el logaritmo de lo que mide lo que esté en el centro */

function rankOf(ls) {
  const list = S.objs, n = list.length, lf = foco(ls);
  if (n < 2) return 0;
  if (lf <= list[0].lg) return 0;
  if (lf >= list[n - 1].lg) return n - 1;
  let i = 0; while (i < n - 1 && list[i + 1].lg <= lf) i++;
  const span = list[i + 1].lg - list[i].lg;
  return i + (span > 1e-9 ? (lf - list[i].lg) / span : .5);
}

function measure() {
  const antes = S.fpx;
  S.W = innerWidth; S.H = innerHeight;
  S.fpx = Math.min(S.H * .42, S.W * .56);
  S.cy = S.H * (S.W > 760 ? .46 : .42);
  const k = log10(antes / S.fpx); S.target += k; S.logS += k;      /* al girar el móvil se sigue mirando lo mismo, y no lo mismo por píxel */
  limites(); bordes(); drawRuler(); initStars();
}
/* Los topes son el menor y el mayor de los objetos que se ven: más allá no hay nada que enseñar */
function limites() { S.min = logFor(S.objs[0]); S.max = logFor(S.objs[S.objs.length - 1]); }
/* Hasta dónde llegan la cabecera (a la izquierda, el título; a la derecha, los botones) y el pie, que crece un renglón con las cifras largas:
   entre ellos van los rótulos, el nombre grande del reino y la ficha */
function bordes() {
  const caja = s => $(s).getBoundingClientRect(); S.cab = [caja('.brand'), caja('.tools')]; S.y1 = caja('.readout').top;
  root.style.setProperty('--pie', Math.round(S.H - S.y1) + 'px'); ajustaReino(); S.dirty = true;
}

/* ---------- etiquetas (DOM) ---------- */
/* Syne trae ¹, ² y ³ y ningún otro: el exponente va entero con la letra del texto, que no trae ninguno, y sale todo de la misma */
const conExp = s => esc(s).replace(/[⁰¹²³⁴-⁹⁻]+/g, '<span class="exp">$&</span>');
const rotulo = o => `<b>${esc(o.n)}</b> <span>${fmtLen(o.s)}</span>`;
for (const o of ALL) {
  const l = document.createElement('div');
  l.className = 'lbl'; l.dataset.id = o.id; l.style.setProperty('--c', o.col);
  l.innerHTML = rotulo(o);
  stage.appendChild(l); lblEls.set(o.id, l);
}
/* lo que ocupa cada rótulo, medido de una vez, con lo que crece el del centro. Otra vez cuando llega la letra de verdad */
function medirRotulos() {
  for (const l of lblEls.values()) l.className = 'lbl';
  stage.classList.add('mide'); for (const o of ALL) { const l = lblEls.get(o.id); o.rw = l.offsetWidth * 1.08; o.rh = l.offsetHeight + 1; } stage.classList.remove('mide');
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
/* Con la escala ls, lo que mide cada objeto en píxeles (ds), dónde queda su centro (xs) y entre cuáles se está (r) */
function sitio(ls) {
  const mpp = 10 ** ls, list = S.objs, n = list.length, ds = new Float64Array(n), sw = new Float64Array(n), xs = new Float64Array(n), maxSlot = S.H * 1.15;
  for (let i = 0; i < n; i++) { ds[i] = list[i].s / mpp; sw[i] = clamp(ds[i], 22, maxSlot); }
  for (let i = 1; i < n; i++) xs[i] = xs[i - 1] + sw[i - 1] * list[i - 1].ex[1] + 26 + .1 * Math.max(sw[i - 1], sw[i]) + sw[i] * list[i].ex[0];
  const r = rankOf(ls), i0 = Math.floor(r), cam = S.W * .5 - lerp(xs[i0], xs[Math.min(n - 1, i0 + 1)], r - i0);
  for (let i = 0; i < n; i++) xs[i] += cam;
  return { ds, xs, r };
}
/* Un objeto se nombra en el dibujo si no es ni un punto ni un fondo; y está a la vista si además su centro cae en la ventana */
const conNombre = d => d >= 26 && d <= 1.25 * S.H;
const aLaVista = (ls, vale) => { const { ds, xs } = sitio(ls); return S.objs.some((o, i) => vale(o) && conNombre(ds[i]) && xs[i] > 0 && xs[i] < S.W); };
const pisa = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
function layout() {
  const { W, H, cy } = S, list = S.objs, n = list.length, vis = S.vis = [], nombres = [], { ds, xs, r } = sitio(S.logS), fi = Math.round(r);
  for (let i = 0; i < n; i++) {
    const o = list[i], d = ds[i], sx = xs[i], lb = lblEls.get(o.id), half = d / 2;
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
    if (conNombre(d)) nombres.push({ o, i, sx, d, op, lb }); else lb.classList.remove('on');
  }
  /* Los nombres, del centro hacia fuera: debajo de su figura o, uno sí y otro no, encima, si ahí no pisa la cabecera. El que pisaría a otro ya
     puesto no se escribe: pasa en el móvil tumbado, donde no hay alto para ponerlos a dos alturas */
  const puestos = [];
  nombres.sort((a, b) => Math.abs(a.sx - W / 2) - Math.abs(b.sx - W / 2));
  for (const { o, i, sx, d, op, lb } of nombres) {
    const f = o.f && o.f.t0 != null ? o.f.r : null, half = d / 2, caja = top => ({ left: sx - o.rw / 2, right: sx + o.rw / 2, top, bottom: top + o.rh });     /* con imagen, el rótulo va pegado a ella, no a su cuadro */
    const alto = f ? (f[1] - 50) * d / 100 : -half, bajo = f ? (f[1] + f[3] - 50) * d / 100 : half;
    const encima = d < 150 && i % 2 === 1 && !S.cab.some(c => pisa(c, caja(cy + alto - 10 - o.rh)));
    const y = encima ? cy + alto - 10 : Math.min(cy + bajo + 10, S.y1 - o.rh - 4), c = caja(encima ? y - o.rh : y);
    if (puestos.some(p => pisa(p, c))) { lb.classList.remove('on'); continue; }
    puestos.push(c);
    lb.className = 'lbl on' + (i === fi ? ' focal' : '') + (!encima && y < cy + bajo ? ' sobre' : '');     /* no cabe debajo: va encima de la figura */
    lb.style.opacity = Math.min(1, op);
    lb.style.transform = `translate(${sx.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${encima ? '-100%' : '0'})`;
  }
  if (hint) ponPista(puestos);
  updateHud();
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
  const box = $('#ruler'), svgEl = $('svg', box), alto = box.clientHeight || 58; rulerW = box.clientWidth || 300;
  const step = rulerW < 600 ? 10 : 5; let s = `<line x1="${rulerPad}" y1="30" x2="${rulerW - rulerPad}" y2="30" stroke="rgba(255,255,255,.22)" stroke-width="1"/>`;
  for (let e = Math.ceil(LG0); e <= LG1; e++) {
    const x = uOf(e).toFixed(1);
    if (e % step === 0) s += `<line x1="${x}" y1="25" x2="${x}" y2="35" stroke="rgba(255,255,255,.45)" stroke-width="1"/><text x="${x}" y="51" text-anchor="middle" font-size="10.5" fill="rgba(238,240,255,.62)">10${sup(e)}</text>`;
    else s += `<line x1="${x}" y1="28" x2="${x}" y2="32" stroke="rgba(255,255,255,.18)" stroke-width="1"/>`;
  }
  for (const o of ALL) s += `<circle class="rd" data-id="${o.id}" cx="${uOf(o.lg).toFixed(1)}" cy="30" r="2.6" fill="${o.col}" opacity="${S.hidden.has(o.c) ? .12 : .9}"/>`;
  s += `<g id="rmark"><line x1="0" y1="12" x2="0" y2="48" stroke="#fff" stroke-width="2"/><circle cx="0" cy="30" r="6.5" fill="none" stroke="#fff" stroke-width="2"/></g>`;
  svgEl.setAttribute('viewBox', `0 ${(58 - alto) / 2} ${rulerW} ${alto}`); svgEl.innerHTML = s;      /* del tamaño de su caja: si no, se encogía en el móvil y lo pulsado caía lejos de su marca */
}
/* El objeto en el que está parada la escala ls, si hay uno. Su cifra es entonces la de su ficha, tal cual: rehecha a partir de los píxeles, en
   alguno se iba la última */
const enCentro = ls => S.objs.find(o => Math.abs(o.lg - foco(ls)) < 1e-9);
/* la notación científica, redondeada como la cifra grande: al dividir por la potencia, 2,325 se queda un pelo por debajo, y la moneda medía
   2,33 cm y 2,32 × 10⁻² m */
const cien = m => withUnit(sci(m * (1 + 1e-12), 3), 'm');
function lectura(ls) { const o = enCentro(ls), m = o ? o.s : 10 ** foco(ls); return { o, ri: realmOf(log10(m)), cifra: fmtLen(m), sci: cien(m), luz: T.f.luzRecorre(fmtTime(m / C)) }; }
function updateHud() {
  const { ri, cifra, sci, luz } = lectura(S.logS);
  if (cifra !== S.big) {          /* la clase por longitud ajusta el cuerpo en pantallas estrechas para que la cifra no se corte */
    S.big = cifra; const el = $('#sc-big'); el.innerHTML = conExp(cifra); el.className = 'big' + (cifra.length > 21 ? ' l' : cifra.length > 16 ? ' m' : '');
  }
  $('#sc-sci').textContent = sci; $('#sc-light').textContent = luz;
  if (ri !== S.realm) {
    S.realm = ri; const [, id, tint] = REALMS[ri], [name, sub] = T.realms[id];
    $('#realm-name').textContent = name; $('#realm-sub').textContent = sub;
    const wm = $('#wm'); wm.textContent = name; ajustaReino(); wm.classList.remove('in'); void wm.offsetWidth; wm.classList.add('in');
    root.style.setProperty('--tint', tint);
  }
  const mk = $('#rmark'); if (mk) mk.setAttribute('transform', `translate(${uOf(foco(S.logS)).toFixed(1)} 0)`);
  for (const l of LIMITES) { const si = l.dir < 0 ? S.target <= S.min + 1e-9 : S.target >= S.max - 1e-9; if (l.b.disabled !== si) { l.b.disabled = si; l.b.title = si ? l.tope : l.n; l.b.setAttribute('aria-label', si ? `${l.n}. ${l.tope}` : l.n); } }
}
/* En el tope, el botón que ya no hace nada se apaga y dice por qué */
const LIMITES = [['#prev', -1], ['#zin', -1], ['#next', 1], ['#zout', 1]].map(([s, dir]) => { const b = $(s); return { b, dir, n: b.getAttribute('aria-label'), tope: dir < 0 ? T.ui['tope.menor'] : T.ui['tope.mayor'] }; });
/* El nombre grande del reino se lee entero y debajo de la cabecera: en un renglón, con el cuerpo que quepa, y si para eso tuviera que bajar
   de 34 px, que es el del móvil, en dos */
function ajustaReino() {
  const wm = $('#wm'), ancho = S.W - 28; if (!wm.firstChild) return;
  const cuerpo = px => { wm.style.fontSize = px + 'px'; const g = document.createRange(); g.selectNodeContents(wm); return Math.floor(Math.min(px, px * ancho / g.getBoundingClientRect().width)); };
  wm.style.cssText = ''; let px = cuerpo(parseFloat(getComputedStyle(wm).fontSize)); if (px < 34) { wm.style.textWrap = 'balance'; px = cuerpo(34); }
  wm.style.fontSize = px + 'px'; wm.style.top = Math.max(S.H * .13, ...S.cab.map(c => c.bottom + 6)) + 'px';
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
  const off = S.logS * 150, len = reduced ? 0 : clamp(Math.abs(vel) * 520, 0, 70);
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
  if (S.tour) avanza(t, dt);
  const diff = S.target - S.logS;
  if (Math.abs(diff) > 1e-4 && !reduced) { S.logS += diff * (1 - Math.exp(-dt * 7)); S.dirty = true; }
  else if (S.logS !== S.target) { S.logS = S.target; S.dirty = true; }
  if (S.dirty && S.sel && !aLaVista(S.target, o => o === S.sel)) closePanel();      /* la ficha es de algo que se ve nombrado: si se va de la vista, se va con ello */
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
  if (S.tour || S.target === S.saved) return; S.saved = S.target;      /* por donde pasa el recorrido no es donde se dejó */
  try { localStorage.setItem('om:logS', String(S.target)); } catch (e) {}
}
const alSalir = () => { if (S.saveAt) guardar(); };
addEventListener('pagehide', alSalir); document.addEventListener('visibilitychange', alSalir);
/* Lo que se ve se le dice también a quien usa un lector de pantalla, con una sola frase, cuando el movimiento se asienta (el arrastre, la
   rueda, las flechas, la regla) o se abre una ficha. Lo de antes se borra en el acto: en la región no puede quedar lo de un sitio en el que ya
   no se está. Y una vez dicho se vacía, para que quien recorra la página no lo encuentre repetido al final. No dice nada de lo que ya ha
   contado, ni de la escena con que se abre la página. La ficha no es una región viva: se anunciaba por su cuenta, a trozos. */
const live = $('#live'); let voz = 0, va = {}, dicho = {};
function callar() { clearTimeout(voz); if (live.textContent) live.textContent = ''; }
function decir(frase) { callar(); live.textContent = frase; voz = setTimeout(callar, 5000); }
const donde = () => ({ c: foco(S.target).toFixed(6), o: S.sel });
function asienta() {
  const { c, o } = donde(); if (c === va.c && o === va.o) return;      /* se ha vuelto a pintar sin que cambie nada: una imagen que llega, otro tamaño de ventana */
  va = { c, o }; callar();
  if (c === dicho.c && (!o || o === dicho.o)) { dicho.o = o; return; }
  voz = setTimeout(() => { dicho = va; decir(frase()); }, 700);
}
/* la ficha abierta, entera, si se está en su objeto; si no, el pie, con el nombre del objeto en el que se haya parado. En marcha, el recorrido
   no da tiempo a más */
function frase() {
  const { o, ri, cifra, luz } = lectura(S.target);
  if (o && o === S.sel && !S.tour) return `${o.n}. ${cifra}, ${o.sub}. ${o.d} ${luzDe(o)}`;
  return `${o ? o.n + '. ' : ''}${T.realms[REALMS[ri][1]][0]}: ${cifra}. ${luz}.`;
}

/* ---------- navegación ---------- */
/* Todo lo que mueve quien visita pasa por aquí. Con otra escala, bajo el ratón ya no está lo que decía el globo, y la pista sobra */
function pon(ls) { S.target = clamp(ls, S.min, S.max); S.dirty = true; hideTip(); hideHint(); if (S.hover) { S.hover = null; stage.style.cursor = ''; } }
/* con una ficha abierta, la flecha pasa a la del objeto de al lado; sin ella, solo mueve */
function step(dir) {
  stopTour(true); const r = rankOf(S.target), o = S.objs[clamp(dir > 0 ? Math.floor(r + 1e-6) + 1 : Math.ceil(r - 1e-6) - 1, 0, S.objs.length - 1)];
  if (S.sel && o !== S.sel) select(o, true); else pon(logFor(o));
}
function zoomBy(dz) { stopTour(true); pon(S.target + dz); }

/* ---------- recorrido ----------
   Sube de objeto en objeto desde donde se está y se para en cada uno, sin quedarse con el sitio de lo que hubiera: al ponerlo en marcha se
   apunta lo que se estaba viendo (S.mio), y al pararlo, o al acabarse, vuelven la posición y la ficha, si había una. Mientras dura, lo guardado
   para otra visita no cambia. Pero si lo que lo para es coger la escena (arrastrar, la rueda, una flecha, abrir otra ficha), se sigue desde
   donde se está: queda. Puesto en marcha otra vez desde el mismo sitio, va por la parada que se dejó a medias (S.deja); acabado, o si se ha
   ido a otro, sale de donde se está. Con una ventana abierta espera. */
const PARADA = 2200, PASO = .45;      /* ms en cada objeto; órdenes de magnitud por segundo entre uno y otro */
let para = null, en = null;           /* a qué objeto va y en cuál está parado */
function marcha(si) { S.tour = si; $('#b-tour').setAttribute('aria-pressed', si ? 'true' : 'false'); $('#i-play').style.display = si ? 'none' : ''; $('#i-pause').style.display = si ? '' : 'none'; }
function startTour() {
  hideTip(); hideHint(); guardar();
  const c = foco(S.target), d = S.deja, sigue = d && Math.abs(d.c - c) < 1e-9 && S.objs.includes(d.o), otro = S.objs.find(o => o.lg > c + 1e-6);
  S.mio = { c, sel: S.sel }; S.deja = null; S.hold = 0; en = null; para = sigue ? d.o : otro || S.objs[0];
  if (sigue || !otro) S.target = logFor(para);      /* a la parada de antes o, desde el mayor de todos, al menor */
  if (S.W <= 760) closePanel();      /* en el móvil de pie la ficha taparía lo que enseña */
  marcha(true);
}
function avanza(t, dt) {
  if (document.querySelector('dialog[open]')) S.hold = Math.max(S.hold, t + 1000);
  if (t < S.hold) return;
  if (!para) { en = null; stopTour(); return; }      /* ya se ha parado en el último */
  const fin = logFor(para); S.target = reduced ? fin : Math.min(fin, S.target + PASO * dt); S.dirty = true;
  if (S.target < fin) return;
  en = para; para = S.objs[S.objs.indexOf(en) + 1] || null;
  S.hold = t + PARADA + Math.min(1000, Math.abs(S.logS - fin) * 500);      /* si viene de lejos, lo que tarda en llegar */
  if (S.W > 760) select(en, false, true);
}
function stopTour(queda) {
  if (!S.tour) return; const m = S.mio, o = en || para; S.mio = null; marcha(false); if (queda) return;
  S.deja = o && { c: m.c, o }; pon(m.c - log10(S.fpx));
  if (m.sel) select(m.sel); else closePanel();
}
const toggleTour = () => S.tour ? stopTour() : startTour();

/* ---------- enlace ----------
   La dirección dice lo que se ve: la ficha abierta (#luna) o, sin ninguna, nada; dónde se está queda en localStorage. El nombre de un objeto, en
   cualquier idioma, y su identificador en mayúsculas los cambia base-salas.js por el identificador antes de que se lea aquí. Lo que no existe no
   cuenta: se queda lo que hubiera, y la dirección pasa a decirlo. */
const pide = () => byId[location.hash.slice(1).split('&')[0]];
function ponHash() { try { history.replaceState(null, '', S.sel ? '#' + S.sel.id : location.pathname + location.search); } catch (e) {} }
addEventListener('hashchange', () => {
  const o = pide(); if (!o && location.hash.length > 1) { ponHash(); return; }
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  if (o) select(o, true); else { stopTour(true); closePanel(); }
});

/* ---------- panel ---------- */
const panel = $('#panel');
function select(o, go, tour) {
  if (!tour) stopTour(true);
  if (S.hidden.has(o.c)) { S.hidden.delete(o.c); filtra(); }      /* lo que se pide se ve, aunque su categoría estuviera apagada */
  S.sel = o; renderPanel(o); panel.classList.add('open'); root.classList.add('con-ficha'); panel.scrollTop = 0; S.dirty = true;
  if (go) pon(logFor(o));
  ponHash();
}
function closePanel() { panel.classList.remove('open'); root.classList.remove('con-ficha'); S.sel = null; S.dirty = true; ponHash(); }
const luzDe = o => T.f.luzTarda(fmtTime(o.s / C), o.k);
const MIRADA_BASE = $('#p-mirada').getAttribute('href');      /* la dirección de «Qué verían hoy de nosotros», que pone el ensamblado */
function renderPanel(o) {
  const vista = !!o.f && o.f.st === 3, pi = $('#p-img');      /* la ficha enseña la imagen cuando está lista; antes, el icono */
  ponFigura($('#p-ico'), o);
  pi.textContent = vista ? (o.nota ? T.ui['ficha.generada'] + ' ' + o.nota : T.ui['ficha.imagen']) : ''; pi.hidden = !vista;   /* toda imagen dice que es generada */
  $('#p-name').textContent = o.n;
  const chip = $('#p-cat'); chip.textContent = T.cats[o.c]; chip.style.setProperty('--c', o.col);
  const size = fmtLen(o.s), ps = $('#p-size'); ps.innerHTML = conExp(size); ps.className = 'big' + (size.length > 21 ? ' l' : '');   /* las cifras largas, en un cuerpo menor */
  $('#p-sub').textContent = o.sub;
  $('#p-sci').textContent = cien(o.s);
  $('#p-desc').textContent = o.d;
  $('#p-light').textContent = luzDe(o);
  /* si el objeto es también un lugar de «Qué verían hoy de nosotros» (MIRADA, en los datos), el enlace a lo que allí se ve desde él;
     cómo se dice «desde» ese lugar lo da aquella exposición al ensamblar (DESDE_LUGAR, de mirada-partes.js) */
  const lugar = Object.prototype.hasOwnProperty.call(MIRADA, o.id) ? MIRADA[o.id] : '', de = lugar && Object.prototype.hasOwnProperty.call(DESDE_LUGAR, lugar) ? DESDE_LUGAR[lugar] : '';
  $('#p-otra').hidden = !de; if (de) { $('#p-mirada').textContent = T.f.fichaMirada(de); $('#p-mirada').href = MIRADA_BASE + '#luz&lugar=' + lugar; }
  const refs = o.id === 'humano' ? [byId.hidrogeno, byId.tierra] : [byId.humano];
  const i = S.objs.indexOf(o); if (i > 0) refs.push(S.objs[i - 1]); if (i >= 0 && i < S.objs.length - 1) refs.push(S.objs[i + 1]);
  const seen = new Set([o.id]), rows = [];
  for (const r of refs) { if (!r || seen.has(r.id)) continue; seen.add(r.id); const q = o.s / r.s; rows.push(`<div class="cmp-row"><span>${esc(r.n)}</span><b>${q >= 1 ? '×' + conExp(fmtMult(q)) : '÷' + conExp(fmtMult(1 / q))}</b></div>`); }
  $('#p-cmp').innerHTML = rows.join('');
}

/* ---------- entrada: rueda, puntero, teclado ---------- */
addEventListener('wheel', e => {
  if (e.target.closest('#panel, dialog')) return;
  e.preventDefault(); stopTour(true);
  let dy = e.deltaY; if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= S.H;
  pon(S.target + clamp(dy, -160, 160) * .0024);
}, { passive: false });

const P = new Map(); let pinchD = 0, startX = 0, startY = 0, downT = 0;
const pdist = () => { const v = [...P.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return; stage.setPointerCapture(e.pointerId);
  P.set(e.pointerId, { x: e.clientX, y: e.clientY }); S.moved = false; startX = e.clientX; startY = e.clientY; downT = performance.now();
  if (P.size === 2) pinchD = pdist(); stage.classList.add('drag'); stopTour(true); hideTip(); hideHint();
});
stage.addEventListener('pointermove', e => {
  const p = P.get(e.pointerId);
  if (!p) { if (e.pointerType !== 'touch') { const h = hitAt(e.clientX, e.clientY); if (h !== S.hover) { S.hover = h; stage.style.cursor = h ? 'pointer' : ''; } } return; }
  const dx = e.clientX - p.x; p.x = e.clientX; p.y = e.clientY;
  if (P.size === 2) { const nd = pdist(); if (pinchD > 0 && nd > 0) pon(S.target - log10(nd / pinchD)); pinchD = nd; }
  else pon(S.target - dx / 460);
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

/* puntos pequeños: el globo que dice qué son. No se sale de la ventana, y al irse deja también el árbol accesible */
const tip = $('#tip');
function showTip(o, x, y) { tip.innerHTML = rotulo(o); const m = tip.offsetWidth / 2 + 6; tip.style.left = clamp(x, m, S.W - m) + 'px'; tip.style.top = y + 'px'; tip.classList.add('on'); }
function hideTip() { tip.classList.remove('on'); }
stage.addEventListener('pointerover', e => { const t = e.target.closest('.lbl.tiny'); if (t) showTip(byId[t.dataset.id], e.clientX, e.clientY - 10); });
stage.addEventListener('pointerout', e => { if (e.target.closest('.lbl.tiny')) hideTip(); });

/* Regla. Se pulsa o se arrastra por cualquier sitio, y la escala va detrás. Al soltar sin haber arrastrado, si al lado hay un punto se va a su
   objeto: los puntos miden 5 px y están a uno o dos, así que cuenta el más cercano. Con el ratón es el que dice el globo, y se abre su ficha; con
   el dedo no se puede elegir entre dos tan juntos, y solo se va a él. Los de una categoría apagada no cuentan */
const ruler = $('#ruler'); let rulerX = null, rulerDrag = false;
const enRegla = e => { const r = ruler.getBoundingClientRect(); return { x: clamp(e.clientX - r.left, rulerPad, r.width - rulerPad), r }; };
function rulerSet(e) { const { x, r } = enRegla(e); pon(LG0 + (x - rulerPad) / (r.width - 2 * rulerPad) * (LG1 - LG0) - log10(S.fpx)); }
function puntoDe(e) { const { x } = enRegla(e), lejos = o => Math.abs(uOf(o.lg) - x), o = S.objs.reduce((a, b) => lejos(b) < lejos(a) ? b : a); return lejos(o) <= (e.pointerType === 'mouse' ? 5 : 12) ? o : null; }
ruler.addEventListener('pointerdown', e => { if (e.button > 0) return; rulerX = e.clientX; rulerDrag = false; ruler.setPointerCapture(e.pointerId); stopTour(true); rulerSet(e); });
ruler.addEventListener('pointermove', e => {
  if (rulerX != null) { rulerDrag = rulerDrag || Math.abs(e.clientX - rulerX) > 4; if (rulerDrag) rulerSet(e); return; }
  const o = e.pointerType !== 'touch' && puntoDe(e), r = o && ruler.getBoundingClientRect(); ruler.style.cursor = o ? 'pointer' : '';
  if (o) showTip(o, r.left + uOf(o.lg), r.top + 18); else hideTip();
});
ruler.addEventListener('pointerup', e => { if (rulerX == null) return; const o = rulerDrag ? null : puntoDe(e); rulerX = null; if (!o) return; if (e.pointerType === 'mouse') select(o, true); else pon(logFor(o)); });
ruler.addEventListener('pointercancel', () => { rulerX = null; });
ruler.addEventListener('pointerleave', hideTip);

/* teclado */
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase();
  if (e.key === 'Escape') { const d = document.querySelector('dialog[open]'); if (d) d.close(); else if (S.tour) stopTour(); else closePanel(); return; }      /* de una en una, de arriba abajo */
  if (tag === 'input' || tag === 'select' || tag === 'textarea' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.key === ' ' || e.key === 'Enter') && (tag === 'button' || tag === 'a')) return;
  const k = e.key;
  if (k === 'ArrowRight' || k === 'PageDown') { step(1); }
  else if (k === 'ArrowLeft' || k === 'PageUp') { step(-1); }
  else if (k === 'ArrowDown' || k === '-' || k === '_') { zoomBy(.35); }
  else if (k === 'ArrowUp' || k === '+' || k === '=') { zoomBy(-.35); }
  else if (k === 'Home') { stopTour(true); pon(S.min); }
  else if (k === 'End') { stopTour(true); pon(S.max); }
  else if (k === ' ') { toggleTour(); }
  else if (k === '/' || k === 'f' || k === 'b') { openSearch(); }
  else if (k === 'r') { randomJump(); }
  else if (k === 'c') { openCompare(); }
  else if (k === '?' || k === 'h') { $('#d-help').showModal(); }
  else return;
  e.preventDefault();
});

/* botones */
$('#prev').addEventListener('click', () => step(-1));
$('#next').addEventListener('click', () => step(1));
$('#zin').addEventListener('click', () => zoomBy(-.5));
$('#zout').addEventListener('click', () => zoomBy(.5));
$('#b-tour').addEventListener('click', toggleTour);
$('#b-random').addEventListener('click', randomJump);
$('#b-search').addEventListener('click', openSearch);
$('#b-filter').addEventListener('click', openFilter);
$('#b-compare').addEventListener('click', openCompare);
$('#b-help').addEventListener('click', () => $('#d-help').showModal());
$('#p-close').addEventListener('click', () => { if (S.tour) stopTour(); else closePanel(); });
$('#p-center').addEventListener('click', () => { if (S.sel) { stopTour(true); pon(logFor(S.sel)); } });
$('#p-compare').addEventListener('click', openCompare);
for (const b of document.querySelectorAll('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
function randomJump() { const otros = S.objs.filter(o => o !== enCentro(S.target)), l = otros.length ? otros : S.objs; select(l[Math.floor(Math.random() * l.length)], true); }

/* ---------- buscador ---------- */
/* lo que se teclea y los textos, igualados para compararlos: sin tildes, en minúsculas y con los espacios sin salto de
   las cifras (los pone prose, de la base) como normales, que son los que da un teclado */
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u00a0\u202f]/g, ' ').toLowerCase();
const dSearch = $('#d-search'), qIn = $('#q'), resList = $('#res');
function openSearch() { stopTour(); dSearch.showModal(); qIn.value = ''; renderSearch(''); setTimeout(() => qIn.focus(), 30); }
function renderSearch(q) {
  const n = norm(q.trim());
  const hits = n ? ALL.filter(o => norm(o.n).includes(n) || norm(T.cats[o.c]).includes(n) || norm(o.d).includes(n)) : ALL;
  resList.innerHTML = hits.length ? hits.map(o => `<button class="res" data-id="${o.id}"><span class="mi"></span><span class="rn">${esc(o.n)}</span><span class="rs">${fmtLen(o.s)}</span></button>`).join('') : '<p>' + esc(T.ui['buscar.nada']) + '</p>';
  /* cada figura: el icono, o la imagen; las que no estén abiertas se decodifican en el orden de la lista y entran al acabar */
  for (const b of resList.querySelectorAll('.res')) ponFigura(b.firstChild, byId[b.dataset.id], true);
}
qIn.addEventListener('input', () => renderSearch(qIn.value));
qIn.addEventListener('keydown', e => { if (e.key === 'Enter') { const first = $('.res', resList); if (first) first.click(); e.preventDefault(); } });
resList.addEventListener('click', e => { const b = e.target.closest('.res'); if (!b) return; dSearch.close(); select(byId[b.dataset.id], true); });

/* ---------- filtros ----------
   Lo que se ve con unas categorías apagadas se cuenta siempre desde lo que se veía al abrir la ventana (S.antes): si la del objeto que se miraba
   se apaga y se vuelve a encender, vuelven su sitio y su ficha. Si con las que quedan no hay nada con nombre a la vista, se va al objeto más
   cercano, y la ventana dice las dos cosas: cuántos se ven y adónde se ha ido. */
const dFilter = $('#d-filter'), chips = $('#chips');
chips.innerHTML = Object.entries(CATS).map(([k, c]) => `<button class="chip-f" data-cat="${k}" aria-pressed="true" style="--c:${c.col}">${esc(T.cats[k])}</button>`).join('');
chips.addEventListener('click', e => {
  const b = e.target.closest('.chip-f'); if (!b) return; const k = b.dataset.cat;
  if (S.hidden.has(k)) S.hidden.delete(k); else if (S.hidden.size === chips.children.length - 1) { $('#f-cuenta').textContent = T.ui['filtrar.una']; return; } else S.hidden.add(k);
  filtra();
});
$('#f-all').addEventListener('click', () => { S.hidden.clear(); filtra(); });
const algo = () => true;
function openFilter() { stopTour(true); S.antes = { c: foco(S.target), sel: S.sel, o: S.sel || enCentro(S.target), hay: aLaVista(S.target, algo) }; dFilter.showModal(); filtra(); }
function filtra() {
  const n = S.hidden.size, b = $('#b-filter'), nombre = n ? T.f.filtradas(n) : T.ui['filtrar'];
  if (n) b.dataset.n = n; else delete b.dataset.n; b.title = nombre; b.setAttribute('aria-label', nombre);
  for (const c of chips.children) c.setAttribute('aria-pressed', S.hidden.has(c.dataset.cat) ? 'false' : 'true');
  for (const o of ALL) if (S.hidden.has(o.c)) lblEls.get(o.id).classList.remove('on');
  S.objs = ALL.filter(o => !S.hidden.has(o.c));
  const { c, sel, o, hay } = dFilter.open ? S.antes : { c: foco(S.target), sel: S.sel }, ls = c - log10(S.fpx); limites();
  const otro = ls < S.min - 1e-9 || ls > S.max + 1e-9 || hay && !aLaVista(ls, algo) ? S.objs.reduce((a, b) => Math.abs(b.lg - c) < Math.abs(a.lg - c) ? b : a) : null;
  pon(otro ? logFor(otro) : ls); drawRuler();
  if (!sel || S.hidden.has(sel.c)) closePanel(); else if (sel !== S.sel) select(sel);
  $('#f-cuenta').textContent = T.f.seVen(S.objs.length, ALL.length) + (o && S.hidden.has(o.c) ? ' ' + T.f.queda(o.n, otro && otro.n) : '');
}

/* ---------- comparador ---------- */
const dCmp = $('#d-compare'), selA = $('#cmp-a'), selB = $('#cmp-b');
const opts = ALL.map(o => `<option value="${o.id}">${esc(o.n)} (${fmtLen(o.s)})</option>`).join('');
selA.innerHTML = opts; selB.innerHTML = opts;
function openCompare() { stopTour(true); const a = S.sel || byId.humano; selA.value = a.id; selB.value = a.id === 'tierra' ? 'humano' : a.id === 'humano' ? 'tierra' : 'humano'; dCmp.showModal(); renderCompare(); }
function renderCompare() {
  const a = byId[selA.value], b = byId[selB.value], q = a.s / b.s, r = Math.max(q, 1 / q), big = q >= 1 ? a : b, small = q >= 1 ? b : a;
  $('#cmp-text').innerHTML = r < 1.05 ? T.f.igual(esc(a.n), esc(b.n)) : `<b>${esc(big.n)}</b> ÷ <b>${esc(small.n)}</b> = <b>${conExp(fmtCount(r))}</b>`;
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

/* ---------- pista inicial ----------
   Es de la escena de partida: sale en la primera visita y se va con lo primero que se haga */
let hint = $('#hint');
function hideHint() { if (!hint) return; const h = hint; hint = null; h.classList.add('off'); setTimeout(() => h.remove(), 800); }
/* Va encima del pie. Donde ahí taparía un nombre, que en un móvil era el del objeto de partida, sube hasta quedar encima de él */
function ponPista(nombres) {
  const w = hint.offsetWidth / 2, h = hint.offsetHeight, caja = y => ({ left: S.W / 2 - w, right: S.W / 2 + w, top: y - h, bottom: y });
  const y = [S.y1 - 12, S.y1 - 2, ...nombres.map(n => n.top - 4).sort((a, b) => b - a)].find(y => !nombres.some(n => pisa(n, caja(y))));
  hint.style.bottom = S.H - (y || S.y1 - 12) + 'px';
}

/* ---------- arranque ---------- */
addEventListener('resize', () => { measure(); if (dCmp.open) renderCompare(); if (S.sel && S.sel.f) ponFigura($('#p-ico'), S.sel); });
/* la cabecera y el pie cambian de alto sin que cambie la ventana: se cierra el aviso de idioma, llega la letra, una cifra pide dos renglones */
if (window.ResizeObserver) { const mira = new ResizeObserver(bordes); mira.observe($('.top')); mira.observe($('.readout')); }
/* un rótulo se mide con su letra, y cada peso llega cuando llega */
const letras = () => { medirRotulos(); bordes(); };
if (document.fonts && document.fonts.ready) document.fonts.ready.then(letras);
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', letras);
measure(); medirRotulos();
(function start() {
  const o = pide();
  if (o) { S.logS = S.target = logFor(o); select(o); hideHint(); return; }
  let v = null; try { v = localStorage.getItem('om:logS'); } catch (e) {}
  if (v != null && isFinite(+v)) { S.logS = S.target = clamp(+v, S.min, S.max); hideHint(); }
  else { S.logS = S.target = logFor(byId.humano); hint.classList.remove('off'); setTimeout(hideHint, 9000); }
  if (location.hash) ponHash();                                       /* pedía algo que no existe */
})();
dicho = va = donde();
requestAnimationFrame(frame);
/* Pasada la espera, lo que siguiera aguardando una imagen que no ha llegado enseña su icono */
setTimeout(() => { if (S.sel && !S.sel.f) renderPanel(S.sel); if (dSearch.open) renderSearch(qIn.value); if (dCmp.open) renderCompare(); }, ESPERA + 30);
})();
