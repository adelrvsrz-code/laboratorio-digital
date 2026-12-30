(function () {
'use strict';
const TAU = Math.PI * 2, RAD = Math.PI / 180, HOUR = 3600000, DAY = 86400000;
const SP = '\u00A0';
/* FMT: formato de números del idioma (base-fmt.js). T, los textos, viene de luna-textos.<idioma>.js */
const FMT = BASEFMT(T.lang), prose = FMT.prose;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* un dato que va en negrita dentro de una frase: se marca al pasarlo y la marca se cambia por la etiqueta al escribir */
const B = s => '\u0001' + s + '\u0002', html = s => esc(s).replace(/\u0001/g, '<b>').replace(/\u0002/g, '</b>');
const A = ASTRO;
const T_MIN = Date.UTC(1900, 0, 1), T_MAX = Date.UTC(2100, 0, 1);
const SEMI_MAX = .28;                      /* semidiámetro lunar máximo (perigeo, visto desde la superficie), en grados */
const COL = ['#ffd166', '#5ee0ff'];        /* observador A y observador B */

/* ---------- formato ---------- */
const fmt = FMT.fixed;                      /* decimales fijos, signo menos tipográfico y espacio fino en los miles */
const fmtDeg = (x, d = 0) => fmt(x, d) + '°';
/* la parte iluminada, siempre con su margen, que es lo que cambia como mucho de un lugar a otro (ASTRO.margen); se redondea hacia
   arriba. pct y mas, por separado, para decirlos con palabras; con, los dos juntos: «90,4 ± 0,5 %» */
function luzDe(F) {
  const m = Math.ceil(A.margen(F) * 1000) / 10;
  return { pct: FMT.pct(F.frac, 1), mas: fmt(m, 1), con: T.f.conMargen(fmt(F.frac * 100, 1), FMT.pct(m / 100, 1)) };
}
const fmtLat = (v, d = 1) => fmt(Math.abs(v), d) + '°' + SP + (v >= 0 ? T.ui['pt.n'] : T.ui['pt.s']);
const fmtLon = (v, d = 1) => fmt(Math.abs(v), d) + '°' + SP + (v >= 0 ? T.ui['pt.e'] : T.ui['pt.o']);
const fmtKm = km => fmt(Math.round(km / 100) * 100) + SP + 'km';
const wind = az => T.rumbos[Math.round(az / 45) % 8];
const clockOf = a => T.f.reloj(Math.round(a / 30) % 12 || 12);
const phaseName = el => { for (const p of PHASES) if (el < p[0]) return T.fases[p[1]]; return T.fases[PHASES[0][1]]; };
const cityName = id => T.lugares[id];
const DF = new Map();
function dfmt(tz, opts) {
  const k = (tz || '') + JSON.stringify(opts); let f = DF.get(k);
  if (!f) { try { f = new Intl.DateTimeFormat(T.locale, Object.assign({}, opts, tz ? { timeZone: tz } : {})); } catch (e) { f = new Intl.DateTimeFormat(T.locale, opts); } DF.set(k, f); }
  return f;
}
const fmtHM = (ms, tz) => dfmt(tz, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(ms);
const fmtDay = (ms, tz) => dfmt(tz, { weekday: 'short', day: 'numeric', month: 'short' }).format(ms).replace(/[.,]/g, '');
const fmtDate = (ms, tz) => dfmt(tz, { day: 'numeric', month: 'short' }).format(ms).replace(/[.,]/g, '');   /* lo mismo, sin el día de la semana */
const fmtWd = (ms, tz) => dfmt(tz, { weekday: 'short' }).format(ms).replace(/\./g, '');
const fmtYear = (ms, tz) => dfmt(tz, { year: 'numeric' }).format(ms);
const fmtKey = (ms, tz) => dfmt(tz, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms);
/* Un lapso desde ahora, hacia delante o hacia atrás: minutos, horas o días. Hasta diez días se dicen también las horas que sobran:
   «dentro de 2 días» podían ser 36 horas o 60. */
function fmtSpan(ms) {
  const a = Math.abs(ms), hs = Math.round(a / HOUR), h = hs % 24, dias = n => T.f.dias(fmt(n));
  const w = a < 90 * 60000 ? FMT.withUnit(Math.max(1, Math.round(a / 60000)), 'min') : hs < 24 ? FMT.withUnit(hs, 'h')
    : hs >= 240 ? dias(Math.round(a / DAY)) : h ? T.f.diasHoras(dias((hs - h) / 24), FMT.withUnit(h, 'h')) : dias(hs / 24);
  return ms >= 0 ? T.f.dentro(w) : T.f.hace(w);
}
function skyState(o) {
  const h = o.sunAltApp;
  return T.cielo[h > -.83 ? 'dia' : h > -6 ? (o.sunAz < 180 ? 'alba' : 'ocaso') : h > -12 ? 'crepusculo' : 'noche'];
}

/* ---------- datos ---------- */
const byId = Object.assign(Object.create(null), Object.fromEntries(CITIES.map(c => [c.id, c])));
const MASK = RENDER.landMask(LAND, 2048);
let mapJob = RENDER.moonMapJob(MOON, innerWidth <= 760 ? 768 : 1024), mapVer = 0;
const MAP = mapJob.map;
/* rejilla de «lunas sobre la Tierra»: anillos de puntos a una altura fija de la Luna, en coordenadas del disco.
   Con el globo grande, tres anillos (70°, 45° y 19°); con el pequeño, dos (64° y 30°). */
const FIELD = [];
function buildField(small) {
  FIELD.length = 0;
  for (const [alt, n, off] of small ? [[64, 5, 0], [30, 10, 18]] : [[70, 6, 0], [45, 12, 15], [19, 18, 0]]) for (let k = 0; k < n; k++) { const th = (off + k * 360 / n) * RAD, rho = Math.cos(alt * RAD); FIELD.push({ x: rho * Math.sin(th), y: rho * Math.cos(th) }); }
}

/* ---------- estado ---------- */
const S = {
  W: 1, H: 1, dpr: 1, L: null,
  t: Date.now(), live: true,
  obs: [{ lat: CITIES[0].lat, lon: CITIES[0].lon, city: CITIES[0].id }], act: 0, cmp: false,
  b: null, mio: null,                      /* el B que se eligió, para cuando se vuelva a comparar; lo que se estaba viendo antes del recorrido */
  field: true, spines: false, panel: null, step: 0, suya: null,      /* suya: el instante que puso la parada del recorrido (hashOf) */
  play: false, rate: 1, tAnim: null, anim: null, script: null,
  F: null, O: [], dirty: true, hud: true, moved: 0, tMoved: 0, hudAt: 0, settled: false, drag: null, focus: false, tint: '#b794f6',
  voz: 0, frase: null
};
const stage = $('#stage'), panel = $('#panel');
const touch = () => { S.dirty = S.hud = true; S.moved = performance.now(); S.settled = false; callar(); };
const txt = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const enciende = (id, si) => $(id).setAttribute('aria-pressed', si ? 'true' : 'false');

/* Lo que se ve se le dice también a quien usa un lector de pantalla, cuando el cambio se asienta (settle). Lo de antes se borra en el
   acto: en la región no puede quedar lo de un lugar o una hora que ya no están. Y una vez dicho se vacía, para que quien recorra la
   página no lo encuentre repetido: lo que solo se dice aquí, hacia dónde queda el lado iluminado, está en el rótulo de cada cielo. De la
   escena con que se abre la página no se dice nada, que ya está escrita (S.frase, sin nada todavía). */
const voz = $('#live');
function callar() { clearTimeout(S.voz); txt(voz, ''); }
function decir(frase) { if (frase === S.frase) return; const abre = S.frase == null; S.frase = frase; if (abre) return; callar(); txt(voz, frase); S.voz = setTimeout(callar, 5000); }

function setTime(ms, keepLive) { S.t = clamp(ms, T_MIN, T_MAX); if (!keepLive) S.live = false; touch(); S.tMoved = S.moved; }
function animateTime(to) {
  to = clamp(to, T_MIN, T_MAX); S.live = false; S.script = null;
  if (reduced) { S.tAnim = null; setTime(to); return; }
  S.tAnim = { from: S.t, to, t0: performance.now(), dur: clamp(Math.abs(to - S.t) / HOUR * 130, 320, 900) };
}
function goLive() { stopPlay(); S.script = null; S.tAnim = null; S.t = Date.now(); S.live = true; touch(); }
function setObs(i, lat, lon, city, animate) {
  lat = clamp(lat, -89.5, 89.5); lon = A.n180(lon);
  if (animate && !reduced && S.obs[i]) { const o = S.obs[i]; S.anim = { i, from: [o.lat, o.lon], to: [lat, lon], city: city || null, t0: performance.now(), dur: 650 }; o.city = null; }
  else { S.obs[i] = { lat, lon, city: city || null }; if (S.anim && S.anim.i === i) S.anim = null; }
  touch();
}
const coord = (o, d) => fmtLat(o.lat, d) + ', ' + fmtLon(o.lon, d);
const placeName = o => o.city ? cityName(o.city) : coord(o, 1);
/* un viaje a medias, de un observador o del tiempo, acaba en el acto: lo que se apunta es adonde se iba */
function posar() {
  if (S.anim) { const a = S.anim; S.obs[a.i] = { lat: a.to[0], lon: a.to[1], city: a.city }; S.anim = null; }
  if (S.tAnim) { S.t = S.tAnim.to; S.tAnim = null; }
}
function localTime(o, ms) {                /* hora oficial si es una ciudad; hora solar media si es un punto cualquiera */
  if (o.city) { const tz = byId[o.city].tz; return (fmtKey(ms, tz) === fmtKey(ms) ? '' : fmtWd(ms, tz) + ' ') + fmtHM(ms, tz); }
  return T.f.horaSolar(fmtHM(ms + o.lon / 15 * HOUR, 'UTC'));
}
function placeTime(o, ms) {                /* un suceso en la hora del lugar, con el día si no es el del instante mostrado */
  if (ms == null) return '—';
  const tz = o.city ? byId[o.city].tz : 'UTC', sh = o.city ? 0 : o.lon / 15 * HOUR;
  return (fmtKey(ms + sh, tz) === fmtKey(S.t + sh, tz) ? '' : fmtWd(ms + sh, tz) + ' ') + fmtHM(ms + sh, tz);
}
function atTime(o, ms) {                   /* la hora de un suceso, con el día de la semana si no es el que se mira */
  const p = placeTime(o, ms).split(' '), hm = p.pop();
  return T.f.aLas(p.length ? p[0] : '', hm);
}

/* ---------- disposición ---------- */
let barsKey = '';
const barsNow = () => $('.top').offsetHeight + ':' + $('.bottom').offsetHeight + ':' + (S.panel ? panel.offsetHeight : 0);
function measure() {
  S.W = innerWidth; S.H = innerHeight;
  /* Dónde va el panel, que lo dicen también los estilos: en el móvil de pie, abajo, donde tapa el pie y no los discos; en el móvil
     tumbado, en una columna a la derecha que llega hasta el borde de abajo, y el pie se queda con lo demás (.lado); y si no, al lado del
     dibujo, entre la cabecera y el pie */
  const mobile = S.W <= 760, tumbado = S.H < 480 && S.W > S.H, abajo = mobile && !tumbado && !!S.panel, cuerpo = document.body.classList;
  cuerpo.toggle('lado', tumbado && !!S.panel);
  const cab = $('.top').offsetHeight, top = cab + 8; document.documentElement.style.setProperty('--cab', cab + 'px');
  pieKey = ''; if (S.F && S.F.ms === S.t) fitPie(pieTexts());                     /* el pie, con los textos que caben, antes de medir su alto */
  barsKey = barsNow();
  if (dPlaces.open) fitPlaces();
  S.dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const bot = Math.max($('.bottom').offsetHeight + 4, abajo ? panel.offsetHeight + 18 : 0);
  const aw = S.W - (S.panel && !abajo ? panel.offsetWidth + (tumbado ? 18 : 32) : 0), ah = S.H - top - bot;
  /* El globo y el cielo van uno al lado del otro donde hay ancho, y uno encima del otro en el móvil de pie; pero con el panel abierto, o en
     una pantalla tan baja que ni con 40 px de radio caben así con sus rótulos (`pila`, el radio que les queda), van al lado: salen enteros y
     más grandes. Donde falta alto, los rótulos pierden la hora (.tight) y, en los móviles tumbados más bajos, también la altura de la Luna
     (.minimo), que está en «Datos» */
  const tight = S.H < 480 || ah < 200, minimo = ah < 115, bajoCielo = tight ? 40 : mobile ? 56 : 61, bajoGlobo = tight ? 24 : mobile ? 26 : 46, pila = (ah - bajoCielo - bajoGlobo - 18) / 4.17;
  const wide = pila < 40 || (abajo ? aw > ah : aw / ah > 1.2 && (aw >= 700 || tumbado)), junto = aw < 700, L = { mobile, wide, sky: [] };
  cuerpo.toggle('tight', tight); cuerpo.toggle('minimo', minimo);
  let ancho, deGlobo, tope;                                                       /* lo que pueden ocupar el rótulo de un cielo y el del globo, y hasta dónde llega uno del dibujo del globo */
  if (wide) {
    const capS = minimo ? 26 : tight ? 42 : mobile ? 62 : 70, R = Math.max(28, Math.min((ah - capS - 12) / 2, aw * (junto && S.cmp ? .18 : .2))), cy = top + (ah - capS) / 2 + 2;
    const gx = junto && S.cmp ? Math.max(R + 16, Math.min(aw * .27, aw - R - 384)) : aw * .27;
    L.globe = { x: gx, y: cy, r: R };
    if (!S.cmp) { L.sky.push({ x: aw * .73, y: cy, r: R }); ancho = aw * .46; tope = aw * .73 - R - 6; }
    else {
      /* los dos cielos se reparten lo que hay entre el globo y el borde; encima, el giro, que donde están juntos puede pedir dos renglones
         (14: lo que ganan sus cifras por ir más grandes) */
      const x0 = gx + R + 16, x1 = aw - 6, cx = junto ? (x0 + x1) / 2 : aw * .73, sitio = Math.min(x1 - cx, cx - x0);
      const hg = [T.f.cmpGiro('000°'), T.ui['cmp.no']].every((t, i) => cabe(t, letra($('#cap-cmp')), 2 * sitio - (i ? 0 : 14))) ? 21 : 38;
      const r = junto ? Math.max(20, Math.min((ah - capS - hg - 8) / 2, sitio / 2 - 4)) : R * .56, y = junto ? cy + hg / 2 : cy + 14;
      const sep = Math.max(2 * r + (junto ? 8 : 24), Math.min(250, sitio)); ancho = sep - 6;
      L.sky.push({ x: cx - sep / 2, y, r }, { x: cx + sep / 2, y, r }); L.cmp = { x: cx, y: y - r - hg - (junto ? 2 : 19), w: 2 * sitio }; tope = junto ? x0 : cx - sep / 2 - r - 6;
    }
    deGlobo = 2 * Math.min(gx - 4, L.sky[0].x - ancho / 2 - 4 - gx);
  } else {
    /* bajo cada cielo van sus renglones y, después, lo que sobresale del globo: la cabeza de un observador o la marca de uno que está
       detrás. No se pisan al arrastrar, porque ningún rótulo pasa de un renglón (pies) */
    const R = Math.min(pila, aw * .4), y1 = top + 4 + R;
    if (!S.cmp) { L.sky.push({ x: aw / 2, y: y1, r: R }); ancho = aw - 16; }
    else {
      const r = Math.min(R - 16, (aw - 36) / 4), sep = Math.max(2 * r + 16, Math.min(250, aw / 2)), y = y1 + R - r; ancho = sep - 8;
      L.sky.push({ x: (aw - sep) / 2, y, r }, { x: (aw + sep) / 2, y, r }); L.cmp = { x: aw / 2, y: y - r - 30, w: aw - 16 };
    }
    L.globe = { x: aw / 2, y: y1 + R + bajoCielo + Math.max(.17 * R + 3.5, 12) + R, r: R }; deGlobo = aw - 16; tope = aw - 4;
  }
  L.small = L.globe.r < 150; L.globe.tope = tope; L.glyph = L.small ? clamp(L.globe.r * .075, 7, 10) : clamp(L.globe.r * .052, 9, 14);
  buildField(L.small);
  S.L = L;
  cv.width = Math.round(S.W * S.dpr); cv.height = Math.round(S.H * S.dpr);
  const rr = $('#ruler'), tw = rr.clientWidth || 300, th = rr.clientHeight || 56;
  tape.width = Math.round(tw * S.dpr); tape.height = Math.round(th * S.dpr);
  L.tape = { w: tw, h: th, pph: mobile ? 13 : 26 };
  /* pies de los discos (DOM) */
  const put = (el, x, y, w) => { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w + 'px'; };
  put($('#cap-earth'), L.globe.x, L.globe.y + L.globe.r + 8, deGlobo);
  L.sky.forEach((p, i) => put($(i ? '#cap-b' : '#cap-a'), p.x, p.y + p.r + 7, ancho));
  L.pies = { ancho, globo: deGlobo, b: letra($('#cap-a b')), s: letra($('#cap-a .when')) };
  /* el botón de ir a la salida no pasa del ancho de su cielo ni llega a su rótulo, que empieza 7 px por debajo del disco: crece hacia arriba
     y, donde no cabe en un renglón, dice su texto breve (34: sus márgenes y su borde) */
  L.sky.forEach((p, i) => {
    const b = $(i ? '#go-b' : '#go-a'); b.classList.remove('breve'); const breve = !cabe(T.ui['irSalida'], letra(b), ancho - 34);
    b.classList.toggle('breve', breve); txt(b, breve ? T.ui['irSalida.breve'] : T.ui['irSalida']);
    b.style.left = p.x + 'px'; b.style.top = p.y + Math.min(p.r * .6 + 18, p.r + 4) + 'px'; b.style.maxWidth = ancho + 'px';
  });
  $('#cap-b').hidden = !S.cmp; $('#cap-cmp').hidden = !S.cmp; if (!S.cmp) $('#go-b').hidden = true;
  if (S.cmp) put($('#cap-cmp'), L.cmp.x, L.cmp.y, Math.min(340, L.cmp.w));
  bg = null; earth.key = ''; moon.key = ''; S.dirty = S.hud = true; S.moved = performance.now(); S.settled = false;      /* como touch(), sin callar: es la misma escena en otro sitio */
}

/* ---------- mapas de bits ---------- */
const cv = $('#scene'), ctx = cv.getContext('2d');
const tape = document.createElement('canvas'), tctx = tape.getContext('2d');
tape.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit';
$('#ruler').appendChild(tape);
let bg = null;
const earth = { cv: document.createElement('canvas'), img: null, size: 0, key: '', q: 0 };
const moon = { cv: document.createElement('canvas'), mini: document.createElement('canvas'), img: null, size: 0, key: '', q: 0 };

function starfield() {                     /* fondo: estrellas fijas, pintadas una sola vez por tamaño de ventana */
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  const c = bg.getContext('2d'); c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
  let s = 12345; const R = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const n = Math.round(S.W * S.H / 6500);
  for (let i = 0; i < n; i++) { const r = .5 + R() * 1.1; c.globalAlpha = .25 + R() * .55; c.fillStyle = R() > .85 ? '#bfdbfe' : R() > .7 ? '#fde68a' : '#fff'; c.fillRect(R() * S.W, R() * S.H, r * 1.5, r * 1.5); }
}
function renderEarth(q) {
  const G = S.L.globe; let size = Math.round(clamp(2 * G.r * S.dpr * q, 96, 1040)); if (q < 1) size = Math.min(size, 400);
  const key = size + ':' + Math.round(S.t / 15000);
  if (key === earth.key) return;
  if (size !== earth.size) { earth.cv.width = earth.cv.height = size; earth.img = earth.cv.getContext('2d').createImageData(size, size); earth.size = size; }
  const v = S.F.view;
  RENDER.earthDisc(size, { right: v.right, up: v.up, front: v.m, sun: S.F.sun.vec }, MASK, earth.img.data);
  earth.cv.getContext('2d').putImageData(earth.img, 0, 0); earth.key = key; earth.q = q;
}
function renderMoon(q) {
  const rmax = Math.max.apply(null, S.L.sky.map(p => p.r)) * .6;
  let size = Math.round(clamp(2 * rmax * S.dpr * q, 64, 820)); if (q < 1) size = Math.min(size, 340);
  const F = S.F, key = size + ':' + Math.round(F.ms / 1500000) + ':' + mapVer + ':' + S.L.glyph;
  if (key === moon.key) return;
  if (size !== moon.size) { moon.cv.width = moon.cv.height = size; moon.img = moon.cv.getContext('2d').createImageData(size, size); moon.size = size; }
  /* imagen geocéntrica con el norte celeste arriba: cada observador la verá girada su ángulo */
  const m = F.view.m, up = F.view.up;
  RENDER.moonDisc(size, { right: A.cross(m, up), up, front: [-m[0], -m[1], -m[2]], xb: F.moon.xb, yb: F.moon.yb, zb: F.moon.pole, sun: F.toSun, shine: .075 * (1 - F.frac) }, MAP, moon.img.data);
  moon.cv.getContext('2d').putImageData(moon.img, 0, 0); moon.key = key; moon.q = q;
  /* versión pequeña: dibujo plano de la fase, nítido a pocos píxeles, con una marca en el norte de la Luna.
     Se usa en la rejilla del globo y en la lista de lugares. */
  const g = S.L.glyph * S.dpr, pad = 4 * S.dpr, ms = Math.round(2 * (g + pad)), h = ms / 2, c = moon.mini.getContext('2d'), right = A.cross(m, up);
  moon.mini.width = moon.mini.height = ms;
  const sunAng = Math.atan2(A.dot(F.toSun, right), A.dot(F.toSun, up)), poleAng = Math.atan2(A.dot(F.moon.pole, right), A.dot(F.moon.pole, up)), ci = Math.cos(F.phaseAngle * RAD);
  c.translate(h, h);
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = Math.max(1, 1.4 * S.dpr); c.beginPath(); c.moveTo(Math.sin(poleAng) * g, -Math.cos(poleAng) * g); c.lineTo(Math.sin(poleAng) * (g + pad * .85), -Math.cos(poleAng) * (g + pad * .85)); c.stroke();
  c.fillStyle = '#1b2247'; c.beginPath(); c.arc(0, 0, g, 0, TAU); c.fill();
  c.save(); c.rotate(sunAng - Math.PI / 2);
  c.fillStyle = '#e9e4d3'; c.beginPath(); c.arc(0, 0, g, -Math.PI / 2, Math.PI / 2);
  c.ellipse(0, 0, Math.max(.01, g * Math.abs(ci)), g, 0, Math.PI / 2, ci > 0 ? 1.5 * Math.PI : -Math.PI / 2, ci < 0); c.closePath(); c.fill(); c.restore();
  c.strokeStyle = 'rgba(210,220,255,.34)'; c.lineWidth = Math.max(1, .7 * S.dpr); c.beginPath(); c.arc(0, 0, g - c.lineWidth / 2, 0, TAU); c.stroke();
}

/* ---------- dibujo ---------- */
const FONT = (px, w) => `${w || 500} ${px}px "Fino", "Instrument Sans", system-ui, sans-serif`;
function label(c, text, x, y, align, color, px, weight) {
  c.font = FONT(px || 11.5, weight); c.textAlign = align || 'left'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(4,7,20,.82)'; c.strokeText(text, x, y);
  c.fillStyle = color || 'rgba(238,240,255,.9)'; c.fillText(text, x, y);
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function skyColor(h) {                     /* color plano del cielo según la altura del Sol */
  const n = [10, 16, 46], tw = [26, 42, 98], hz = [48, 80, 146], d = [62, 116, 184];
  const c = h <= -14 ? n : h <= -6 ? mix(n, tw, (h + 14) / 8) : h <= 0 ? mix(tw, hz, (h + 6) / 6) : h <= 8 ? mix(hz, d, h / 8) : d;
  return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
}
function pt(lat, lon) { const v = A.toView(S.F, lat, lon), G = S.L.globe; return { x: G.x + v[0] * G.r, y: G.y - v[1] * G.r, z: v[2], vx: v[0], vy: v[1] }; }

/* los nombres con que se puede rotular un lugar, del más largo al más corto; al comparar, con su letra */
function nombres(ob, i, suelto) {
  const con = n => S.cmp ? 'AB'[i] + ' · ' + n : n;
  return [ob.city ? cityName(ob.city) : suelto && coord(ob, 1), ob.city ? T.breves[ob.city] : suelto && coord(ob, 0)].filter(Boolean).map(con).concat(S.cmp ? 'AB'[i] : []);
}
function drawGlobe() {
  const G = S.L.globe, F = S.F, g = S.L.glyph, placed = [];
  const free = (x, y, w, h) => { for (const p of placed) if (x < p[0] + p[2] && x + w > p[0] && y < p[1] + p[3] && y + h > p[1]) return false; return true; };
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(earth.cv, G.x - G.r, G.y - G.r, 2 * G.r, 2 * G.r);
  ctx.strokeStyle = 'rgba(150,185,255,.34)'; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.arc(G.x, G.y, G.r, 0, TAU); ctx.stroke();
  if (S.focus) { ctx.strokeStyle = S.tint; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(G.x, G.y, G.r + 6, 0, TAU); ctx.stroke(); }
  /* anillos de altura de la Luna (30° y 60°) y punto sublunar */
  ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1;
  for (const a of [30, 60]) { ctx.beginPath(); ctx.arc(G.x, G.y, G.r * Math.cos(a * RAD), 0, TAU); ctx.stroke(); }
  ctx.setLineDash([]);
  if (!S.L.small) for (const a of [30, 60]) { const r = G.r * Math.cos(a * RAD), th = 197 * RAD; label(ctx, a + '°', G.x + r * Math.sin(th), G.y - r * Math.cos(th) - 8, 'center', 'rgba(238,240,255,.55)', 10.5); }
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.arc(G.x, G.y, 4, 0, TAU); ctx.moveTo(G.x - 8, G.y); ctx.lineTo(G.x + 8, G.y); ctx.moveTo(G.x, G.y - 8); ctx.lineTo(G.x, G.y + 8); ctx.stroke();
  placed.push([G.x - 10, G.y - 10, 20, 20]);

  /* observadores: se reservan primero para que nada los tape */
  const pins = S.obs.map((o, i) => Object.assign(pt(o.lat, o.lon), { o, i }));
  for (const p of pins) if (p.z >= 0) placed.push([p.x - 12, p.y - 12, 24, 24]);
  /* Un lugar que está en la cara que no ve la Luna: marca en el borde, en su dirección, y su rótulo, que tampoco lo tapa nada. Los
     rótulos no pasan de G.tope: más allá está el cielo */
  const mide = (t, px) => { ctx.font = FONT(px, 600); return ctx.measureText(t).width; }, elige = (list, px) => list.find(t => mide(t, px) <= G.tope - 4) || list[list.length - 1] || '';
  const detras = pins.filter(p => p.z < 0).map(p => {
    const k = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / k, uy = p.vy / k, sale = G.r + (G.r < 100 ? 6 : 10), x = G.x + ux * sale, y = G.y - uy * sale, t = elige(nombres(p.o, p.i).map(T.f.cvDetras).concat(T.ui['cv.detras']), 12);
    const w = mide(t, 12), tx = clamp(x + (ux > .2 ? -10 - w : ux < -.2 ? 10 : -w / 2), 4, G.tope - w), ty = y + (Math.abs(ux) > .2 ? 0 : uy > 0 ? 14 : -14), caja = [tx, ty - 8, w, 16];
    placed.push(caja); return { x, y, t, tx, ty, caja, col: COL[p.i] };
  });

  /* verticales (recorrido) o lunas sobre la Tierra */
  if (S.spines) {
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.fillStyle = '#fff'; ctx.lineWidth = 1.5;
    for (const f of FIELD) { const x = G.x + f.x * G.r, y = G.y - f.y * G.r; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(G.x + f.x * 1.15 * G.r, G.y - f.y * 1.15 * G.r); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); }
  } else if (S.field) {
    const ms = moon.mini.width / S.dpr;
    for (const f of FIELD) {
      const x = G.x + f.x * G.r, y = G.y - f.y * G.r; let hit = false;
      for (const p of pins) if (p.z >= 0 && Math.hypot(p.x - x, p.y - y) < g + 12) hit = true;
      for (const { caja: c } of detras) if (x + g > c[0] && x - g < c[0] + c[2] && y + g > c[1] && y - g < c[1] + c[3]) hit = true;
      if (hit) continue;
      const ll = A.fromView(F, f.x, f.y), o = A.observe(F, ll[0], ll[1]);
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.cnorth * RAD); ctx.drawImage(moon.mini, -ms / 2, -ms / 2, ms, ms); ctx.restore();
      placed.push([x - g - 2, y - g - 2, 2 * g + 4, 2 * g + 4]);
    }
  }
  /* El nombre de cada observador, el más largo que cabe: a un lado de su punto y hacia el centro del globo, corrido lo que haga falta si
     por ahí se sale; y si en ese sitio ya está el del otro, a su altura, al otro lado o hacia fuera. No sube ni baja del globo, donde hay
     más rótulos, y se le guarda el sitio antes que a las ciudades */
  const suyos = detras.map(d => d.caja), libre = c => c[1] > G.y - G.r - 8 && c[1] + c[3] < G.y + G.r + 8 && !suyos.some(o => c[0] < o[0] + o[2] && c[0] + c[2] > o[0] && c[1] < o[1] + o[3] && c[1] + c[3] > o[1]);
  for (const p of pins) {
    if (p.z < 0) continue;
    const l = p.vx > .35 ? -1 : 1, v = p.vy > 0 ? 1 : -1, sitios = nombres(p.o, p.i).map(t => [t, mide(t, 12.5)]).filter(n => n[1] <= G.tope - 4).flatMap(([t, w]) => [[l, v], [l, 0], [-l, v], [-l, 0], [l, -v]].map(([l, v]) => {
      const quiere = p.x + (l > 0 ? 12 : -12 - w), x = clamp(quiere, 4, G.tope - w), corrido = Math.abs(x - quiere) > 1, y = p.y + v * (corrido ? 18 : 13); return { t, x, y, no: corrido && !v, caja: [x - 2, y - 7, w + 4, 14] };
    }));
    p.nombre = sitios.find(s => !s.no && libre(s.caja)) || sitios[sitios.length - 5]; if (p.nombre) { suyos.push(p.nombre.caja); placed.push(p.nombre.caja); }
  }
  /* ciudades */
  const fpx = S.L.mobile ? 11 : 11.5; ctx.font = FONT(fpx);
  for (const c of CITIES) {
    if (S.obs.some(o => o.city === c.id)) continue;
    const p = pt(c.lat, c.lon); if (p.z < .03) continue;
    ctx.fillStyle = 'rgba(255,255,255,' + (.35 + .5 * Math.min(1, p.z * 3)) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.9, 0, TAU); ctx.fill();
    if (p.z < .18) continue;
    const cn = cityName(c.id), w = ctx.measureText(cn).width, left = p.vx > .45, lx = left ? p.x - 6 - w : p.x + 6;
    if (lx + w > G.tope || !free(lx - 2, p.y - 8, w + 4, 16)) continue;
    placed.push([lx - 2, p.y - 8, w + 4, 16]);
    label(ctx, cn, left ? p.x - 6 : p.x + 6, p.y, left ? 'right' : 'left', 'rgba(238,240,255,.82)', fpx);
  }
  /* observadores: base en el suelo, vertical hacia fuera y cabeza */
  for (const p of pins) {
    if (p.z < 0) continue;
    const col = COL[p.i], hx = G.x + p.vx * 1.17 * G.r, hy = G.y - p.vy * 1.17 * G.r;
    ctx.strokeStyle = 'rgba(4,7,20,.7)'; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 3.2, 0, TAU); ctx.fill();
    if (S.cmp && p.i === S.act) { ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, 10.5, 0, TAU); ctx.stroke(); }
    if (p.nombre) label(ctx, p.nombre.t, p.nombre.x, p.nombre.y, 'left', '#fff', 12.5, 600);
  }
  for (const d of detras) {
    ctx.setLineDash([3, 3]); ctx.strokeStyle = d.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(d.x, d.y, 5.5, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, d.t, d.tx, d.ty, 'left', d.col, 12, 600);
  }
}

function drawSky(P, o, i) {
  const F = S.F, rm = P.r * .6 * (o.semi / SEMI_MAX), ms = moon.cv;
  const sprite = alpha => { ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(o.cnorth * RAD); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'screen'; ctx.drawImage(ms, -rm, -rm, 2 * rm, 2 * rm); ctx.restore(); };
  ctx.save(); ctx.beginPath(); ctx.arc(P.x, P.y, P.r, 0, TAU); ctx.clip();
  ctx.fillStyle = skyColor(o.sunAltApp); ctx.fillRect(P.x - P.r, P.y - P.r, 2 * P.r, 2 * P.r);
  sprite(1);
  /* horizonte a escala del disco lunar: solo aparece cuando la Luna está saliendo o poniéndose */
  const yh = P.y + o.altApp / o.semi * rm;
  if (yh < P.y + P.r) {
    const y0 = Math.max(yh, P.y - P.r);
    ctx.fillStyle = '#0a0d1c'; ctx.fillRect(P.x - P.r, y0, 2 * P.r, P.y + P.r - y0);
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(P.x - P.r, y0, 2 * P.r, 1);
    if (yh < P.y + rm) { sprite(.13); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(P.x, P.y, rm, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  }
  ctx.restore();
  ctx.strokeStyle = S.cmp ? COL[i] : 'rgba(255,255,255,.3)'; ctx.lineWidth = S.cmp ? 2 : 1.25; ctx.beginPath(); ctx.arc(P.x, P.y, P.r, 0, TAU); ctx.stroke();
  /* marca del cénit en lo alto de la ventana */
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(P.x, P.y - P.r + 3); ctx.lineTo(P.x, P.y - P.r + 11); ctx.stroke();
  if (P.r > 105 && !S.cmp) label(ctx, T.ui['cv.cenit'], P.x, P.y - P.r + 20, 'center', 'rgba(238,240,255,.6)', 10.5);
  /* norte de la Luna */
  const a = o.north * RAD, sx = Math.sin(a), sy = -Math.cos(a);
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(P.x + sx * (rm + 4), P.y + sy * (rm + 4)); ctx.lineTo(P.x + sx * (rm + 11), P.y + sy * (rm + 11)); ctx.stroke();
  label(ctx, T.ui['cv.norte'], P.x + sx * (rm + 18), P.y + sy * (rm + 18), 'center', 'rgba(238,240,255,.75)', 11, 600);
  /* rótulos de la superficie: una llamada desde el accidente hasta fuera del disco, solo si está iluminado y a la vista */
  if (rm > 58 && !S.cmp && o.altApp + o.semi > 0) {
    const m = F.view.m, up = F.view.up, right = A.cross(m, up), ca = Math.cos(o.cnorth * RAD), sa = Math.sin(o.cnorth * RAD);
    for (const L of MOON.labels) {
      const b = A.vecOf(L.lat, L.lon), w = [0, 1, 2].map(k => b[0] * F.moon.xb[k] + b[1] * F.moon.yb[k] + b[2] * F.moon.pole[k]);
      if (-A.dot(w, m) < .12 || A.dot(w, F.toSun) < .05) continue;
      const X = A.dot(w, right), Y = -A.dot(w, up), x = X * ca - Y * sa, y = X * sa + Y * ca, k = Math.hypot(x, y) || 1, ux = x / k, uy = y / k;
      const x0 = P.x + x * rm, y0 = P.y + y * rm, x1 = P.x + ux * (rm + 12), y1 = P.y + uy * (rm + 12);
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(8,12,30,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x0, y0, 1.8, 0, TAU); ctx.fill();
      label(ctx, T.luna[L.id], P.x + ux * (rm + 17), P.y + uy * (rm + 17) + (Math.abs(ux) < .35 ? (uy > 0 ? 6 : -6) : 0), ux > .35 ? 'left' : ux < -.35 ? 'right' : 'center', 'rgba(238,240,255,.85)', 11);
    }
  }
}

/* regla de tiempo: cinta que se desliza bajo una marca fija. Barras: Sol y Luna sobre el horizonte del observador */
const FR = new Map();
function frameAt(b) { let f = FR.get(b); if (!f) { if (FR.size > 1500) FR.clear(); f = A.frame(b * 600000); FR.set(b, f); } return f; }
function drawTape() {
  const tp = S.L.tape, c = tctx, cx = tp.w / 2, pph = tp.pph, hrs = cx / pph + .5;
  c.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); c.clearRect(0, 0, tp.w, tp.h);
  c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(0, 0, tp.w, tp.h);
  const xOf = ms => cx + (ms - S.t) / HOUR * pph;
  /* barras por tramos de 10 minutos, con el cruce interpolado */
  const b0 = Math.floor((S.t - hrs * HOUR) / 600000), b1 = Math.ceil((S.t + hrs * HOUR) / 600000);
  const pitch = S.cmp ? 8 : 9, rows = [{ y: 5, col: 'rgba(255,209,102,.8)', f: o => o.sunAltApp + .27, i: S.act }];
  S.obs.forEach((o, i) => rows.push({ y: 5 + pitch * (i + 1), col: S.cmp ? COL[i] : 'rgba(238,236,224,.9)', f: q => q.altApp + q.semi, i }));
  for (const r of rows) {
    const ob = S.obs[r.i]; let prev = null, start = null; c.fillStyle = r.col;
    for (let b = b0; b <= b1; b++) {
      const v = r.f(A.observe(frameAt(b), ob.lat, ob.lon)), x = xOf(b * 600000);
      if (prev) { if (prev.v < 0 && v >= 0) start = prev.x + (x - prev.x) * (-prev.v) / (v - prev.v); else if (prev.v >= 0 && v < 0) { const e = prev.x + (x - prev.x) * prev.v / (prev.v - v); c.fillRect(start == null ? 0 : start, r.y, e - (start == null ? 0 : start), 4); start = null; } }
      else if (v >= 0) start = x;
      prev = { v, x };
    }
    if (start != null || (prev && prev.v >= 0 && start == null && rows)) { if (prev.v >= 0) c.fillRect(start == null ? 0 : start, r.y, tp.w - (start == null ? 0 : start), 4); }
  }
  /* horas y días, en la hora del dispositivo */
  const base = S.cmp ? 35 : 32; c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, base + .5); c.lineTo(tp.w, base + .5); c.stroke();
  const d = new Date(S.t - hrs * HOUR); d.setMinutes(0, 0, 0); const every = pph < 20 ? 6 : 3;
  for (let ms = d.getTime(); ms < S.t + hrs * HOUR; ms += HOUR) {
    const x = Math.round(xOf(ms)) + .5, h = new Date(ms).getHours();
    c.strokeStyle = h === 0 ? 'rgba(255,255,255,.6)' : h % every === 0 ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.16)';
    c.beginPath(); c.moveTo(x, base - (h === 0 ? 7 : h % every === 0 ? 5 : 2)); c.lineTo(x, base + (h === 0 ? 7 : h % every === 0 ? 5 : 2)); c.stroke();
    if (h % every === 0 && x > (h === 0 ? 86 : 64) && x < tp.w - (h === 0 ? 34 : 8)) { c.font = FONT(10.5, h === 0 ? 600 : 500); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = h === 0 ? 'rgba(238,240,255,.92)' : 'rgba(238,240,255,.58)'; c.fillText(h === 0 ? fmtDay(ms) : String(h), x, base + (tp.h - base) / 2 + 3); }
  }
  /* leyenda y marca central */
  c.font = FONT(S.cmp ? 9 : 10, 600); c.textAlign = 'left'; c.textBaseline = 'middle';
  const lg = c.createLinearGradient(0, 0, 60, 0); lg.addColorStop(0, 'rgba(6,9,24,.96)'); lg.addColorStop(.72, 'rgba(6,9,24,.9)'); lg.addColorStop(1, 'rgba(6,9,24,0)');
  c.fillStyle = lg; c.fillRect(0, 1, 60, 6 + pitch * (S.cmp ? 3 : 2));
  c.fillStyle = 'rgba(255,209,102,.95)'; c.fillText(T.ui['cv.sol'], 6, 7.5);
  if (S.cmp) { c.fillStyle = COL[0]; c.fillText(T.ui['cv.lunaA'], 6, 7.5 + pitch); c.fillStyle = COL[1]; c.fillText(T.ui['cv.lunaB'], 6, 7.5 + 2 * pitch); }
  else { c.fillStyle = 'rgba(238,236,224,.95)'; c.fillText(T.ui['cv.luna'], 6, 7.5 + pitch); }
  if (!S.live) { const xn = xOf(Date.now()); if (xn > 66 && xn < tp.w - 8 && Math.abs(xn - cx) > 9) { c.fillStyle = S.tint; c.beginPath(); c.moveTo(xn - 4.5, base - 9); c.lineTo(xn + 4.5, base - 9); c.lineTo(xn, base - 2); c.closePath(); c.fill(); } }
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, 2); c.lineTo(cx, tp.h - 14); c.stroke();
  c.beginPath(); c.arc(cx, base, 5.5, 0, TAU); c.fillStyle = '#0a0f2a'; c.fill(); c.stroke();
}

function draw() {
  ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); ctx.clearRect(0, 0, S.W, S.H);
  if (!bg) starfield();
  ctx.drawImage(bg, 0, 0, S.W, S.H);
  drawGlobe();
  S.L.sky.forEach((P, i) => { if (S.O[i]) drawSky(P, S.O[i], i); });
  drawTape();
}

/* ---------- HUD ---------- */
const riseCache = new Map();
function events(o) {                       /* próximos sucesos de la Luna en un lugar; se calculan con la escena en reposo */
  const k = o.lat.toFixed(2) + ',' + o.lon.toFixed(2) + ',' + Math.round(S.t / 60000); let e = riseCache.get(k);
  if (!e) { if (riseCache.size > 40) riseCache.clear(); e = { rise: A.nextRise(o.lat, o.lon, S.t), set: A.nextSet(o.lat, o.lon, S.t), transit: A.nextTransit(o.lat, o.lon, S.t) }; riseCache.set(k, e); }
  return e;
}
/* ---------- rótulos de los cielos y del globo ----------
   Ninguno se corta ni pasa de un renglón, que es el sitio que les deja el dibujo: de cada texto hay versiones, de la más larga a la más
   corta, y se pone la más larga que cabe. Las de la hora y la altura son las mismas en los dos cielos, para que se puedan comparar.
   Como en el pie, se mide con las cifras cambiadas por ceros. */
const metro = document.createElement('canvas').getContext('2d');
const letra = e => { const c = getComputedStyle(e); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; };
const cabe = (t, letra, ancho) => { metro.font = letra; return metro.measureText(t.replace(/\d/g, '0')).width <= ancho; };
const alto = o => o.altApp + o.semi > 0, cenit = o => o.alt > 89;             /* a la vista; y tan arriba que no tiene rumbo ni lado */
function rotulos(ob, o, i) {
  const hora = localTime(ob, S.t), e = !alto(o) && S.settled ? events(ob) : null;
  return {
    nombre: nombres(ob, i, true), hora: [hora + ' · ' + skyState(o), hora],
    donde: alto(o) ? cenit(o) ? [T.ui['cap.cenit']] : T.f.capAltura(fmtDeg(Math.max(0, o.altApp)), wind(o.az)) : e && e.rise ? T.f.capSale(atTime(ob, e.rise)) : [T.ui['cap.bajo']],
    lado: alto(o) && !cenit(o) ? T.f.capLado(clockOf(o.limb)) : '', sale: e && e.rise ? e.rise + 100 * 60000 : '',
  };
}
function pies() {
  const P = S.L.pies, filas = S.obs.map((ob, i) => rotulos(ob, S.O[i], i)), els = filas.map((r, i) => $(i ? '#cap-b' : '#cap-a'));
  const cabeEn = (list, letra, ancho) => list.find(t => cabe(t, letra, ancho)) || list[list.length - 1];
  filas.forEach((r, i) => txt($('b', els[i]), cabeEn(r.nombre, P.b, P.ancho - 18)));                                       /* 18: su punto de color */
  for (const que of ['hora', 'donde']) {
    let k = 0; while (filas.some(r => k < r[que].length - 1 && !cabe(r[que][k], P.s, P.ancho))) k++;
    filas.forEach((r, i) => txt($(que === 'hora' ? '.when' : '.where', els[i]), ver(r[que], k)));
  }
  filas.forEach((r, i) => {
    els[i].style.setProperty('--c', COL[i]); txt($('.lado', els[i]), r.lado);
    const btn = $(i ? '#go-b' : '#go-a'); if (alto(S.O[i]) || S.settled) btn.dataset.t = r.sale; btn.hidden = alto(S.O[i]) || !S.settled || !btn.dataset.t || S.play || !!S.script;
  });
  /* el globo dice qué es, qué es su centro y qué su borde; y si un lugar cae detrás, por qué no está en él */
  txt($('#cap-earth b'), cabeEn(T.f.capTierra(), P.b, P.globo));
  const no = S.obs.map((ob, i) => i).filter(i => !alto(S.O[i]) && A.toView(S.F, S.obs[i].lat, S.obs[i].lon)[2] < 0);
  const v = no.length > 1 ? T.f.capLosdos() : no.length ? T.f.capDetras(S.obs[no[0]].city ? cityName(S.obs[no[0]].city) : S.cmp ? 'AB'[no[0]] : T.ui['cap.observador']) : T.f.capBorde();
  txt($('#cap-earth span'), cabeEn(v, P.s, P.globo));
}
/* ---------- pie ----------
   El pie no corta sus textos. De lo que puede no caber hay versiones, de la más larga a la más corta, y de todas las
   combinaciones con las que no se corta ninguno se pone la que deja el pie más bajo, porque el alto que gana el pie se
   lo quita a los discos; entre las que difieren menos de 4 px, la que más dice. Lo primero que se quita es el día de
   la semana; luego, «en todo el planeta», y luego, «tu hora local». El nombre de la fase puede ir en dos líneas y el
   reloj también, la fecha en una y la hora en otra (con lo mismo dicho, mejor en una), pero ninguna palabra se parte.
   Si ni así cabe el reloj al lado de la fase, baja a una fila propia, debajo. Se mide con las cifras cambiadas por
   ceros, que con cifras tabulares son las más anchas de las dos tipografías: lo decidido vale mientras solo cambian
   las cifras, que es lo que pasa cuando corre el tiempo, y no hace falta medir en cada fotograma. */
const PIE = [];                            /* [reloj en dos líneas, sin «en todo el planeta», sin «tu hora local», sin día de la semana] */
for (const c of [0, 1]) for (const b of [0, 1]) for (const d of [0, 1]) for (const a of [0, 1]) PIE.push([a, b, c, d]);   /* de la que más dice a la que menos */
let pieKey = '', pie = { p: PIE[0], fila: false };
function pieTexts() {                      /* los textos del pie; los que pueden no caber, con sus versiones */
  const now = Date.now(), y = fmtYear(S.t) === fmtYear(now) ? '' : ' ' + fmtYear(S.t);
  return {
    fase: phaseName(S.F.elong), luz: T.f.iluminadaPie(luzDe(S.F).con), dia: [fmtDay(S.t) + y, fmtDate(S.t) + y], hora: fmtHM(S.t),
    reloj: S.live ? [T.ui['reloj.ahora']] : T.f.relojLocal(fmtSpan(S.t - now)),
  };
}
const ver = (list, k) => list[Math.min(k, list.length - 1)];
function putPie(v, { p, fila }, ceros) {
  const z = ceros ? s => s.replace(/\d/g, '0') : s => s;
  $('.readout').classList.toggle('apilado', fila);
  $('#ph-name').textContent = v.fase;
  $('#ph-sub').textContent = z(ver(v.luz, p[1]));
  $('#ck-big').textContent = z(v.dia[p[3]] + (p[0] ? '\n' : ' · ') + v.hora);
  $('#ck-sub').textContent = z(ver(v.reloj, p[2]));
}
/* las líneas de un texto: cuántas son y cuánto mide la más ancha, con decimales (un texto que se pasa de su caja por
   menos de un píxel ya lleva puntos suspensivos) */
function lines(e) {
  const r = document.createRange(); r.selectNodeContents(e); let w = 0; const tops = new Set();
  for (const q of r.getClientRects()) if (q.width) { w = Math.max(w, q.width); tops.add(Math.round(q.top)); }
  return { w, n: tops.size };
}
function pieFits() {                       /* ningún texto pasa de su caja y el reloj no se sale del pie */
  for (const id of ['#ph-name', '#ph-sub', '#ck-big', '#ck-sub']) { const e = $(id); if (lines(e).w > e.getBoundingClientRect().width + .01) return false; }
  return $('.clock').getBoundingClientRect().right <= $('.readout').getBoundingClientRect().right + .01;
}
function choosePie(v, fila) {             /* de las combinaciones que caben, la que más dice de las que dejan el pie más bajo */
  const fit = [];
  for (const p of PIE) {
    const c = { p, fila }; putPie(v, c, true); if (!pieFits()) continue;
    fit.push(Object.assign(c, { h: $('.readout').getBoundingClientRect().height }));
    if (!p[0] && lines($('#ph-name')).n < 2) break;                                    /* fase y reloj en una línea: no hay pie más bajo */
  }
  const h = Math.min(...fit.map(c => c.h));
  return fit.find(c => c.h < h + 4);                                                   /* menos de 4 px no compensa quitar nada */
}
function fitPie(v) {
  const k = innerWidth + '|' + $('.readout').clientWidth + '|' + JSON.stringify(v).replace(/\d/g, '0');
  if (k !== pieKey) {
    pieKey = k;
    pie = !$('.readout').getClientRects().length ? { p: PIE[0], fila: false }          /* con el pie oculto no hay nada que medir */
      : choosePie(v, false) || choosePie(v, true) || { p: PIE[PIE.length - 1], fila: true };
  }
  putPie(v, pie, false);
}
/* el giro de un cielo al otro, si los dos ven la Luna; g es como se escribe */
const giroDe = g => { const [a, b] = S.O; return alto(a) && alto(b) ? T.f.cmpGiro(g(fmtDeg(Math.abs(A.n180(b.north - a.north))))) : T.ui['cmp.no']; };
function updateHud() {
  if (S.O.length !== S.obs.length || S.F.ms !== S.t) compute();
  const act = S.O[S.act];
  fitPie(pieTexts());
  enciende('#t-now', S.live);
  pies();
  if (S.cmp && S.O[1]) $('#cap-cmp').innerHTML = html(giroDe(B));
  const h = act.sunAltApp;
  S.tint = h > -.83 ? '#ffd166' : h > -12 ? '#ff9a6a' : '#b794f6'; document.documentElement.style.setProperty('--tint', S.tint);
  const rr = $('#ruler'); rr.setAttribute('aria-valuenow', Math.round(S.t / 60000)); rr.setAttribute('aria-valuetext', fmtDay(S.t) + ', ' + fmtHM(S.t));
  if (S.panel === 'data') renderData();
  miraPista();
  S.hud = false; S.hudAt = performance.now();
}
/* lo que se ve, dicho entero: de un cielo o, al comparar, de los dos y del giro que hay entre ellos */
function resumen() {
  const l = luzDe(S.F), luz = T.f.vivoLuz(phaseName(S.F.elong), l.pct, l.mas);
  const donde = o => !alto(o) ? T.ui['vivo.bajo'] : cenit(o) ? T.ui['cap.cenit'] : T.f.vivoLuna(fmtDeg(Math.max(0, o.altApp)), wind(o.az), clockOf(o.limb));
  const [a, b] = S.obs.map((ob, i) => [placeName(ob), localTime(ob, S.t), donde(S.O[i])]);
  return b ? T.f.vivoDos(luz, giroDe(g => g), T.f.vivoCielo('A', ...a), T.f.vivoCielo('B', ...b)) : T.f.vivoUno(a[0], a[1], luz, a[2]);
}
function settle() {                        /* la escena lleva un momento quieta: cálculos caros, enlace y resumen accesible */
  S.settled = true; updateHud(); decir(resumen()); guardar();
}

/* ---------- panel de datos ---------- */
/* k, un texto; v, HTML ya escapado: un valor o, al comparar, el de A y el de B, cada uno con su letra para quien no ve los colores, si no la lleva ya */
const row = (k, ...v) => `<div${v[1] == null ? '' : ' class="dos"'}><dt>${esc(k)}</dt>` + v.map((x, i) => `<dd>${v[1] == null || x.startsWith('AB'[i] + ' · ') ? '' : `<span class="sr">${'AB'[i]}: </span>`}${x}</dd>`).join('') + '</div>';
/* lo de un lugar: [qué, cuánto] */
function datosDe(ob, o) {
  const tilt = o.north <= 180 ? o.north : 360 - o.north, e = S.settled ? events(ob) : null, hora = ms => esc(placeTime(ob, ms));
  return [
    [T.ui['d.altura'], '<b>' + fmtDeg(o.altApp, 1) + '</b>' + (alto(o) ? '' : ' ' + esc(T.ui['d.bajo']))],
    [T.ui['d.rumbo'], esc(fmtDeg(o.az) + ' (' + wind(o.az) + ')')],
    [T.ui['d.lado'], esc(T.f.haciaReloj(clockOf(o.limb), fmtDeg(o.limb)))],
    [T.ui['d.norte'], esc(tilt < .5 ? T.ui['d.arriba'] : (o.north <= 180 ? T.f.norteDer : T.f.norteIzq)(fmtDeg(tilt)))],
    [T.ui['d.diametro'], fmt(o.semi * 120, 1) + '′'],
    [T.ui['d.sol'], esc(fmtDeg(o.sunAltApp, 1) + ' (' + skyState(o) + ')')],
    ...(e ? [[T.ui['d.sale'], hora(e.rise)], [T.ui['d.paso'], hora(e.transit)], [T.ui['d.pone'], hora(e.set)], [T.ui['d.horas'], esc(ob.city ? T.ui['d.oficial'] : T.ui['d.solar'])]] : []),
  ];
}
function renderData() {
  const F = S.F, dos = S.obs.length > 1, sm = F.sub.moon, punto = fmtLat(sm[0]) + ', ' + fmtLon(sm[1]);
  const donde = ob => placeName(ob) + (ob.city ? ' (' + coord(ob, 1) + ')' : ''), rumbo = S.obs.map(ob => A.bearing(sm[0], sm[1], ob.lat, ob.lon));
  $('#d-frac').textContent = T.f.iluminada(luzDe(F).con);
  $('#d-phase').textContent = T.f.datoFase(phaseName(F.elong), fmtKm(F.moon.dist));
  $('#d-giro').hidden = !dos; $('#d-place').hidden = dos;
  if (dos) $('#d-giro').innerHTML = html(giroDe(B)); else $('#d-place').textContent = donde(S.obs[0]);
  const [a, b] = S.obs.map((ob, i) => datosDe(ob, S.O[i]));
  $('#d-obs').innerHTML = (dos ? row(T.ui['lugares.corto'], ...S.obs.map((ob, i) => esc('AB'[i] + ' · ' + donde(ob)))) : '') + a.map(([k, v], i) => dos ? row(k, v, b[i][1]) : row(k, v)).join('');
  $('#d-rule').innerHTML = html(dos ? T.f.reglaDos(punto, B(fmtDeg(rumbo[0], 1)), B(fmtDeg(rumbo[1], 1)), B(fmtDeg(Math.abs(A.n180(rumbo[1] - rumbo[0])), 1)))
    : T.f.regla(punto, B(fmtDeg(rumbo[0], 1)), B(fmtDeg(S.O[0].cnorth, 1))));
  $('#d-geo').innerHTML =
    row(T.ui['d.distancia'], ...S.obs.map(ob => fmtDeg(Math.acos(clamp(A.dot(A.vecOf(ob.lat, ob.lon), F.view.m), -1, 1)) / RAD, 1))) +
    row(T.ui['d.subsolar'], esc(fmtLat(F.sub.sun[0]) + ', ' + fmtLon(F.sub.sun[1]))) +
    row(T.ui['d.elongacion'], fmtDeg(F.elong, 1)) +
    row(T.ui['d.ut'], esc(dfmt('UTC', { day: 'numeric', month: 'short', year: 'numeric' }).format(S.t).replace(/\./g, '') + ', ' + fmtHM(S.t, 'UTC')));
}

/* ---------- enlace profundo ----------
   Solo letras, dígitos y guiones: lugar[-vs-lugar][-tAAAAMMDDhhmm][-sinlunas][-datos | -pasoN]. El lugar es el id de una ciudad o unas
   coordenadas (n4042w00370 = 40,42° N, 3,70° O). Sin la t, el instante es «ahora»; con ella va en hora universal. Un enlace dice una
   escena entera: no hereda nada de lo que hubiera, y lo que le falte es lo de la escena de partida. Lo que no es de aquí (un mes 13,
   una parada que no existe) no cuenta, y la dirección pasa a decir lo que se ve. Las palabras de los botones (PALABRAS, en
   luna-data.js) valen también solas: hacen lo que el botón, sobre lo que haya. */
const pad = (n, w) => String(n).padStart(w, '0');
const tokOf = o => o.city || (o.lat >= 0 ? 'n' : 's') + pad(Math.round(Math.abs(o.lat) * 100), 4) + (o.lon >= 0 ? 'e' : 'w') + pad(Math.round(Math.abs(o.lon) * 100), 5);
function placeOf(tok) {
  if (byId[tok]) return { lat: byId[tok].lat, lon: byId[tok].lon, city: tok };
  const m = /^([ns])(\d{1,4})([ew])(\d{1,5})$/.exec(tok); if (!m) return null;
  const lat = (m[1] === 'n' ? 1 : -1) * m[2] / 100, lon = (m[3] === 'e' ? 1 : -1) * m[4] / 100;
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { lat: clamp(lat, -89.5, 89.5), lon, city: null } : null;
}
/* La dirección dice la parada del recorrido mientras el instante es el que ella puso (S.suya: 'ahora' si la parada pone el reloj en
   hora, un instante si lo elige ella, null si no lo toca). Una parada, al abrirse, pone el suyo: si la dirección la siguiera diciendo
   cuando quien visita ha pulsado «Ahora» o ha movido el tiempo, abierta de nuevo enseñaría otro instante que el que se veía. Cuenta
   adonde va el tiempo, no por donde pasa, y con el minuto, que es lo que la dirección escribe. */
const minuto = t => Math.floor(t / 60000), adonde = () => S.script && S.script.kind === 'night' ? S.script.to : S.tAnim ? S.tAnim.to : S.t;
const enParada = () => S.suya == null || (S.suya === 'ahora' ? S.live : !S.live && minuto(adonde()) === minuto(S.suya));
function hashOf() {
  let h = tokOf(S.obs[0]); if (S.cmp && S.obs[1]) h += '-vs-' + tokOf(S.obs[1]);
  if (!S.live) { const d = new Date(S.t); h += '-t' + d.getUTCFullYear() + pad(d.getUTCMonth() + 1, 2) + pad(d.getUTCDate(), 2) + pad(d.getUTCHours(), 2) + pad(d.getUTCMinutes(), 2); }
  if (!S.field) h += '-sinlunas';
  if (S.panel === 'tour') { if (enParada()) h += '-paso' + (S.step + 1); } else if (S.panel === 'data') h += '-datos';
  return h;
}
let lastHash = '';
function syncHash() { const h = hashOf(); if (h === lastHash && location.hash === '#' + h) return; lastHash = h; try { history.replaceState(null, '', '#' + h); } catch (e) {} }
/* Para otra visita se guardan el lugar y si las lunas pequeñas están puestas, y solo cuando los cambia quien visita: ni lo que trae un
   enlace, que se mira y ya está, ni lo de una parada del recorrido. */
let visto = '';
const apunte = () => { const a = S.obs[0]; return JSON.stringify({ a: { lat: +a.lat.toFixed(4), lon: +a.lon.toFixed(4), city: a.city }, f: S.field }); };
function llegar() { syncHash(); visto = apunte(); }                             /* la escena viene de una dirección: ya está vista */
function guardar() {
  syncHash(); const v = apunte(); if (S.mio || v === visto) return;
  visto = v; try { localStorage.setItem('lml:v1', v); } catch (e) {}
}
const palabra = Object.assign(Object.create(null), PALABRAS);
/* un instante que existe, o null: «202613450000» no pasa a febrero */
function instante(m) {
  const [y, mes, d, h, min] = m.slice(1), t = Date.UTC(y, mes - 1, d, h, min);
  return new Date(t).toISOString().replace(/\D/g, '').startsWith(m.slice(1).join('')) ? clamp(t, T_MIN, T_MAX) : null;
}
function leer(h) {                         /* lo que pide una dirección, o null si no pide nada de aquí */
  const o = { a: null, b: null, t: null, paso: null, comparar: false, datos: false, field: true }; let algo = false, vs = false;
  for (const tok of h.toLowerCase().split('-')) {
    const p = placeOf(tok), w = palabra[tok]; let m;
    if (tok === 'vs') { vs = true; continue; }
    if (p) { if (vs && o.a) o.b = p; else o.a = p; }
    else if ((m = /^t(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(tok))) { if ((o.t = instante(m)) == null) continue; }
    else if ((m = /^paso(\d+)$/.exec(tok))) { if (!TOUR[m[1] - 1]) continue; o.paso = m[1] - 1; }
    else if (tok === 'sinlunas') o.field = false;
    else if (w === 'recorrido') o.paso = 0;
    else if (w) o[w] = true;
    else continue;
    algo = true;
  }
  return algo ? o : null;
}
/* Una dirección nueva cambia la escena por debajo de lo que hubiera abierto: se cierran las ventanas y el panel, y el recorrido devuelve lo
   que había antes de abrirlo, que es sobre lo que actúa una palabra sola. */
function aplicar(o) {
  for (const d of $$('dialog[open]')) d.close();
  stopPlay(); S.script = S.tAnim = S.anim = null; closePanel(true);
  if (o.a || o.t != null) {
    S.obs = [o.a || { lat: CITIES[0].lat, lon: CITIES[0].lon, city: CITIES[0].id }]; S.b = null; S.act = 0; S.cmp = !!o.b; if (o.b) { S.obs[1] = o.b; S.act = 1; }
    S.live = o.t == null; S.t = S.live ? Date.now() : o.t; setField(o.field);
  } else if (!o.field) setField(false);
  if (o.comparar && !S.cmp) setCompare(true);
  enciende('#b-compare', S.cmp); measure();
  if (o.paso != null) { S.step = o.paso; openPanel('tour'); } else if (o.datos) openPanel('data');
}

/* ---------- acciones ---------- */
function stopPlay() { if (!S.play) return; S.play = false; $('#t-play').setAttribute('aria-pressed', 'false'); $('#i-play').style.display = ''; $('#i-pause').style.display = 'none'; touch(); }
function startPlay(rate) { S.play = true; S.rate = rate || 1; S.live = false; S.tAnim = null; S.stepAt = 0; $('#t-play').setAttribute('aria-pressed', 'true'); $('#i-play').style.display = 'none'; $('#i-pause').style.display = ''; }
function togglePlay() { S.script = null; if (S.play) stopPlay(); else startPlay(1); }
function setField(on) { S.field = on; enciende('#b-field', on); touch(); }
function setCompare(on, a, b) {
  posar();
  if (on) {
    if (a) S.obs[0] = a;
    if (b || (S.b && tokOf(S.b) !== tokOf(S.obs[0]))) S.obs[1] = b || S.b;         /* el que se eligió la vez anterior, si no es ya el A */
    else if (!S.obs[1]) {             /* por defecto, el punto simétrico respecto al sublunar: misma altura, media vuelta de giro */
      compute(); const v = A.toView(S.F, S.obs[0].lat, S.obs[0].lon), k = v[2] > .1 ? 1 : 0, ll = A.fromView(S.F, k ? -v[0] : .35, k ? -v[1] : -.45);
      S.obs[1] = { lat: ll[0], lon: ll[1], city: null, solo: true };              /* solo: lo ha puesto la página, así que la próxima vez se vuelve a calcular */
    }
    S.cmp = true; S.act = 1;
  } else { if (S.cmp) S.b = S.obs[1].solo ? null : S.obs[1]; S.obs.length = 1; S.cmp = false; S.act = 0; }
  enciende('#b-compare', on); measure(); touch();
}
function moveObs(dLat, dLon) { const o = S.obs[S.act]; S.script = null; setObs(S.act, o.lat + dLat, o.lon + dLon, null); }
function visiblePlace() {                  /* asegura que el observador activo tiene la Luna bien visible */
  compute(); if (S.O[S.act].alt > 12) return;
  let best = null, alt = 15;
  for (const c of CITIES) { const o = A.observe(S.F, c.lat, c.lon); if (o.alt > alt) { alt = o.alt; best = c; } }
  if (best) setObs(S.act, best.lat, best.lon, best.id, true); else { const ll = A.fromView(S.F, .3, .4); setObs(S.act, ll[0], ll[1], null, true); }
}

/* ---------- recorrido ----------
   Cada parada pone su escena sin quedarse con el sitio de la que hubiera: al abrirlo se apunta lo que se estaba viendo (S.mio) y al
   cerrarlo, se cierre como se cierre, vuelve todo: el lugar o los dos, el instante, las lunas pequeñas y, si estaban abiertos, los datos,
   que comparten panel con él. Mientras dura, la dirección es la de la parada, que se puede compartir, hasta que quien visita cambia el
   instante que ella puso (enParada), y lo guardado para otra visita no cambia. */
function apuntar() { posar(); return { obs: S.obs.map(o => Object.assign({}, o)), act: S.act, cmp: S.cmp, b: S.b, field: S.field, t: S.t, live: S.live }; }
function devolver(m) {
  stopPlay(); S.script = S.tAnim = S.anim = null; S.spines = false;
  Object.assign(S, { obs: m.obs, act: m.act, cmp: m.cmp, b: m.b, live: m.live, t: m.live ? Date.now() : m.t }); setField(m.field); enciende('#b-compare', S.cmp);
}
const GO = {
  intro() { setCompare(false); S.spines = false; setField(true); goLive(); S.suya = 'ahora'; visiblePlace(); },
  vertical() { setCompare(false); S.spines = true; visiblePlace(); },
  orbit() { setCompare(false); S.spines = false; setField(true); compute(); const v = A.toView(S.F, S.obs[0].lat, S.obs[0].lon); S.anim = null; S.script = { kind: 'orbit', t0: performance.now(), dur: 10000, th0: v[2] > 0 ? Math.atan2(v[0], v[1]) : 0, n: 0 }; },
  night() {
    setCompare(false); S.spines = false; setField(true);
    const o = S.obs[0].city ? S.obs[0] : { lat: CITIES[0].lat, lon: CITIES[0].lon, city: CITIES[0].id }; S.obs[0] = o; S.anim = null;
    const rise = A.nextRise(o.lat, o.lon, S.t - 13 * HOUR), set = rise && A.nextSet(o.lat, o.lon, rise + 20 * 60000);
    const from = rise ? rise - 30 * 60000 : S.t, to = set ? set + 30 * 60000 : from + 14 * HOUR;
    S.live = false; S.tAnim = null; stopPlay(); S.t = from; S.suya = to; S.script = { kind: 'night', t0: performance.now(), from, to, dur: (to - from) / HOUR * 620, n: 0 }; touch();
  },
  border() {
    S.spines = false; setField(true);
    const M = byId.madrid, C = byId.elcabo;
    setCompare(true, { lat: M.lat, lon: M.lon, city: M.id }, { lat: C.lat, lon: C.lon, city: C.id });
    /* instante en que el punto sublunar cae sobre el círculo máximo que une las dos ciudades:
       quedan a lados opuestos de él y el giro entre sus cielos es de media vuelta */
    let t = A.nextTransit(0, 7.5, Math.max(S.t - 3 * HOUR, T_MIN));
    for (let k = 0; k < 3 && t; k++) {
      const dec = A.frame(t).sub.moon[0]; let lo = 0, hi = 1;
      for (let j = 0; j < 30; j++) { const mid = (lo + hi) / 2; if (A.slerp(M.lat, M.lon, C.lat, C.lon, mid)[0] > dec) lo = mid; else hi = mid; }
      t = A.nextTransit(0, A.slerp(M.lat, M.lon, C.lat, C.lon, (lo + hi) / 2)[1], t - 2 * HOUR) || t;
    }
    if (t) { animateTime(t); S.suya = clamp(t, T_MIN, T_MAX); }
  }
};
function showStep(k) {
  S.step = clamp(k, 0, TOUR.length - 1); const st = TOUR[S.step], tx = T.pasos[st.id];
  $('#s-n').textContent = T.f.paso(S.step + 1, TOUR.length);
  $('#s-t').textContent = tx.n; $('#s-d').textContent = prose(tx.d); $('#s-d').scrollTop = 0;
  $('#s-prev').disabled = S.step === 0; $('#s-next').textContent = S.step === TOUR.length - 1 ? T.ui['fin'] : T.ui['siguiente'];
  const d = $('#s-demo'); d.hidden = !st.demo; if (st.demo) d.textContent = tx.demo;
  S.script = null; stopPlay(); S.suya = null; GO[st.go](); touch();
  if (S.script) syncHash();                /* la que se mueve sola tarda en quedarse quieta: su dirección, desde el principio */
}
function runScript(now) {
  const sc = S.script, u = clamp((now - sc.t0) / sc.dur, 0, 1);
  if (sc.kind === 'orbit') {
    /* una vuelta alrededor del punto sublunar, a 52° de altura de la Luna; con movimiento reducido, en ocho saltos */
    const steps = 8, k = reduced ? Math.floor(u * steps) / steps : ease(u), th = sc.th0 + k * TAU, rho = .62;
    if (reduced && Math.floor(u * steps) === sc.n && u < 1 && sc.n > 0) return; sc.n = Math.floor(u * steps);
    const ll = A.fromView(S.F, rho * Math.sin(th), rho * Math.cos(th)); S.obs[0] = { lat: ll[0], lon: ll[1], city: null }; touch();
  } else if (sc.kind === 'night') {
    const hrs = Math.round((sc.to - sc.from) / HOUR), k = reduced ? Math.floor(u * hrs) / hrs : u;
    S.t = sc.from + (sc.to - sc.from) * k; touch(); S.tMoved = S.moved;
  }
  if (u >= 1) S.script = null;
}

/* ---------- paneles y diálogos ---------- */
function openPanel(kind) {
  if (S.panel === 'tour' && kind !== 'tour') closePanel(true);
  if (kind === 'tour' && S.panel !== 'tour') S.mio = Object.assign(apuntar(), { datos: S.panel === 'data' });
  S.panel = kind; $('#p-data').hidden = kind !== 'data'; $('#p-tour').hidden = kind !== 'tour';
  panel.classList.add('open'); panel.scrollTop = 0; enciende('#b-data', kind === 'data'); enciende('#b-tour', kind === 'tour');
  measure();
  if (kind === 'tour') showStep(S.step); else { compute(); renderData(); }
}
/* sigue: si detrás va otra escena u otro panel, que ya dirá quien lo cierra */
function closePanel(sigue) {
  if (!S.panel) return; const m = S.mio; S.panel = S.mio = null; panel.classList.remove('open');
  enciende('#b-data', false); enciende('#b-tour', false);
  if (m) devolver(m); S.spines = false;
  measure(); if (m && m.datos && sigue !== true) openPanel('data');
}
const dPlaces = $('#d-places');
function openPlaces() {
  compute(); renderMoon(1); listar();
  dPlaces.showModal(); hideHint();
  fitPlaces(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPlaces);      /* y otra vez si alguna letra estaba por llegar */
}
/* Primero, el que se va a cambiar, que lleva «actual»; después, los demás, de la Luna más alta a la más baja. Al comparar se elige cuál de
   los dos se cambia, y el otro no se puede repetir. */
function listar() {
  const list = CITIES.map(c => ({ c, o: A.observe(S.F, c.lat, c.lon) })).map(r => Object.assign(r, { up: alto(r.o) })).sort((a, b) => b.o.alt - a.o.alt);
  const n = list.filter(r => r.up).length, es = S.obs[S.act].city, otro = S.cmp ? S.obs[1 - S.act].city : null;
  $('h2', dPlaces).textContent = S.live ? T.ui['lugares.ahora'] : T.ui['lugares.titulo'];
  $('#pl-sub').textContent = T.f.lugaresSub(fmtDay(S.t), fmtHM(S.t), n, list.length, luzDe(S.F).con);
  dPlaces.style.setProperty('--c', COL[S.act]);                                    /* el color del cielo que se cambia */
  $('#pl-que').hidden = !S.cmp; if (S.cmp) S.obs.forEach((o, i) => { const b = $(i ? '#pl-b' : '#pl-a'); txt(b, 'AB'[i] + ' · ' + placeName(o)); b.setAttribute('aria-pressed', i === S.act ? 'true' : 'false'); });
  const box = $('#pl-list'), k = list.findIndex(r => r.c.id === es); if (k > 0) list.unshift(...list.splice(k, 1));
  box.innerHTML = ''; box.scrollTop = 0;
  for (const r of list) {
    const b = document.createElement('button'), id = r.c.id, dice = id === es ? T.ui['lugares.actual'] : id === otro ? T.f.lugarYa('AB'[1 - S.act]) : ''; b.className = 'res' + (r.up ? '' : ' down'); b.dataset.id = id;
    if (id === es) b.setAttribute('aria-current', 'true'); else b.disabled = !!dice;
    const k = document.createElement('canvas'), px = Math.round(30 * S.dpr); k.width = k.height = px;
    const c = k.getContext('2d'); c.translate(px / 2, px / 2); c.rotate(r.o.cnorth * RAD); c.globalAlpha = r.up ? 1 : .32; c.imageSmoothingQuality = 'high'; c.drawImage(moon.mini, -px / 2 + 1, -px / 2 + 1, px - 2, px - 2);
    b.appendChild(k);
    b.insertAdjacentHTML('beforeend', `<span class="rn">${esc(cityName(id))}${dice ? ` <b>${esc(dice)}</b>` : ''}</span><span class="rs">${esc(fmtHM(S.t, r.c.tz) + ' · ' + (r.up ? fmtDeg(Math.max(0, r.o.altApp)) + ', ' + wind(r.o.az) : T.ui['lugares.bajo']))}</span>`);
    box.appendChild(b);
  }
}
for (const i of [0, 1]) $(i ? '#pl-b' : '#pl-a').addEventListener('click', () => { S.act = i; touch(); listar(); fitPlaces(); });
/* En cada fila, el nombre y a su derecha la hora y la altura de la Luna. Si en alguna no caben, toda la lista pasa a dos renglones: con
   unas filas de una manera y otras de otra no se podrían comparar de un vistazo. */
function fitPlaces() { const box = $('#pl-list'); box.classList.remove('two'); box.classList.toggle('two', box.scrollWidth > box.clientWidth); }
$('#pl-list').addEventListener('click', e => { const b = e.target.closest('.res'); if (!b) return; const c = byId[b.dataset.id]; dPlaces.close(); S.script = null; setObs(S.act, c.lat, c.lon, c.id, true); });

/* ---------- entrada: puntero, rueda, regla y teclado ---------- */
function globeHit(e, slack) { const G = S.L.globe; return Math.hypot(e.clientX - G.x, e.clientY - G.y) <= G.r + (slack || 0); }
function obsFromPointer(e) {
  const G = S.L.globe; let x = (e.clientX - G.x) / G.r, y = -(e.clientY - G.y) / G.r; const r = Math.hypot(x, y);
  if (r > .985) { x *= .985 / r; y *= .985 / r; }
  return A.fromView(S.F, x, y);
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || !S.F) return; hideHint();
  if (!globeHit(e, 14)) {
    if (S.cmp) S.L.sky.forEach((P, i) => { if (Math.hypot(e.clientX - P.x, e.clientY - P.y) <= P.r) { S.act = i; touch(); } });
    return;
  }
  stage.setPointerCapture(e.pointerId); S.script = null; S.anim = null;
  let i = S.act;
  if (S.cmp) { let best = 30; S.obs.forEach((o, k) => { const p = pt(o.lat, o.lon), d = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (p.z >= 0 && d < best) { best = d; i = k; } }); S.act = i; }
  S.drag = { id: e.pointerId, i, x: e.clientX, y: e.clientY, moved: false };
  const ll = obsFromPointer(e); setObs(i, ll[0], ll[1], null); stage.classList.add('drag');
});
stage.addEventListener('pointermove', e => {
  const d = S.drag;
  if (!d || d.id !== e.pointerId) { if (e.pointerType !== 'touch' && S.L) stage.classList.toggle('grab', globeHit(e, 0)); return; }
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 5) d.moved = true;
  const ll = obsFromPointer(e); setObs(d.i, ll[0], ll[1], null);
});
function pointerEnd(e) {
  const d = S.drag; if (!d || d.id !== e.pointerId) return; S.drag = null; stage.classList.remove('drag');
  if (e.type === 'pointerup' && !d.moved) {          /* toque sin arrastre: si cae junto a una ciudad, el observador se queda en ella */
    let best = null, bd = 16;
    for (const c of CITIES) { const p = pt(c.lat, c.lon), q = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (p.z > 0 && q < bd) { bd = q; best = c; } }
    if (best) setObs(d.i, best.lat, best.lon, best.id);
  }
  touch();
}
stage.addEventListener('pointerup', pointerEnd); stage.addEventListener('pointercancel', pointerEnd);
stage.addEventListener('focus', () => { try { S.focus = stage.matches(':focus-visible'); } catch (e) { S.focus = true; } S.dirty = true; });
stage.addEventListener('blur', () => { S.focus = false; S.dirty = true; });

addEventListener('wheel', e => {
  if (e.target.closest('#panel, dialog')) return;
  e.preventDefault(); hideHint(); stopPlay(); S.script = null; S.tAnim = null;
  let dy = e.deltaY; if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= S.H;
  setTime(S.t + clamp(dy, -240, 240) * 18000);
}, { passive: false });

const ruler = $('#ruler'); let rdrag = null;
ruler.addEventListener('pointerdown', e => { rdrag = { id: e.pointerId, x: e.clientX, t: S.t }; ruler.setPointerCapture(e.pointerId); stopPlay(); S.script = null; S.tAnim = null; hideHint(); });
ruler.addEventListener('pointermove', e => { if (rdrag && rdrag.id === e.pointerId) setTime(rdrag.t - (e.clientX - rdrag.x) / S.L.tape.pph * HOUR); });
ruler.addEventListener('pointerup', () => { rdrag = null; }); ruler.addEventListener('pointercancel', () => { rdrag = null; });
ruler.addEventListener('keydown', e => {
  const k = e.key, s = e.shiftKey ? HOUR : 600000;
  if (k === 'ArrowLeft' || k === 'ArrowDown') setTime(S.t - s); else if (k === 'ArrowRight' || k === 'ArrowUp') setTime(S.t + s); else return;
  stopPlay(); S.script = null; e.preventDefault(); e.stopPropagation();
});

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { for (const d of $$('dialog[open]')) d.close(); closePanel(); return; }
  if (tag === 'input' || tag === 'select' || tag === 'textarea' || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === ' ' && tag === 'button') return;
  const st = e.shiftKey ? 10 : 2;
  if (k === 'ArrowUp') moveObs(st, 0); else if (k === 'ArrowDown') moveObs(-st, 0);
  else if (k === 'ArrowLeft') moveObs(0, -st); else if (k === 'ArrowRight') moveObs(0, st);
  else if (k === '+' || k === '=') { stopPlay(); animateTime(S.t + HOUR); } else if (k === '-') { stopPlay(); animateTime(S.t - HOUR); }
  else if (k === 'PageDown' || k === '*') { stopPlay(); animateTime(S.t + DAY); } else if (k === 'PageUp' || k === '_') { stopPlay(); animateTime(S.t - DAY); }
  else if (k === 'Home') goLive();
  else if (k === ' ') togglePlay();
  else if (k === '/' || k === 'b') openPlaces();
  else if (k === 'l') { S.spines = false; setField(!S.field); }
  else if (k === 'c') setCompare(!S.cmp);
  else if (k === 'd') { if (S.panel === 'data') closePanel(); else openPanel('data'); }
  else if (k === 'r') { if (S.panel === 'tour') closePanel(); else openPanel('tour'); }
  else if (k === '?' || k === 'h') $('#d-help').showModal();
  else return;
  e.preventDefault(); hideHint();
});

/* botones */
$('#t-dm').addEventListener('click', () => { stopPlay(); animateTime(S.t - DAY); });
$('#t-hm').addEventListener('click', () => { stopPlay(); animateTime(S.t - HOUR); });
$('#t-hp').addEventListener('click', () => { stopPlay(); animateTime(S.t + HOUR); });
$('#t-dp').addEventListener('click', () => { stopPlay(); animateTime(S.t + DAY); });
$('#t-play').addEventListener('click', togglePlay);
$('#t-now').addEventListener('click', goLive);
$('#b-places').addEventListener('click', openPlaces);
$('#b-field').addEventListener('click', () => { S.spines = false; setField(!S.field); });
$('#b-compare').addEventListener('click', () => setCompare(!S.cmp));
$('#b-tour').addEventListener('click', () => { if (S.panel === 'tour') closePanel(); else openPanel('tour'); });
$('#b-data').addEventListener('click', () => { if (S.panel === 'data') closePanel(); else openPanel('data'); });
$('#b-help').addEventListener('click', () => $('#d-help').showModal());
$('#p-close').addEventListener('click', closePanel);
$('#s-prev').addEventListener('click', () => showStep(S.step - 1));
$('#s-next').addEventListener('click', () => { if (S.step >= TOUR.length - 1) closePanel(); else showStep(S.step + 1); });
$('#s-demo').addEventListener('click', () => { stopPlay(); GO[TOUR[S.step].go](); if (S.script) syncHash(); });      /* como al abrir la parada: su dirección, desde el principio */
$('#d-jump').addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (!b) return; const t = A.phaseTime(S.t + 60000, +b.dataset.ph, 1); if (t) { stopPlay(); S.script = null; S.tAnim = null; setTime(t); } });
for (const el of $$('.go')) el.addEventListener('click', () => { if (el.dataset.t) { stopPlay(); S.script = null; animateTime(+el.dataset.t); el.hidden = true; } });
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ----------
   Dice qué hacer con la escena de partida, así que solo sale en ella: en la primera visita y sin enlace. Se va con el primer cambio, sea
   cual sea (la dirección deja de ser la de partida), al tocar el dibujo o a los doce segundos; y mientras está, dice lo que es verdad. */
const PARTIDA = hashOf(); let hint = $('#hint');
function hideHint() { if (!hint) return; const h = hint; hint = null; h.classList.add('off'); setTimeout(() => h.remove(), 800); }
function miraPista() {
  if (!hint) return; if (hashOf() !== PARTIDA) { hideHint(); return; }
  txt(hint, alto(S.O[0]) ? T.ui['pista'] : T.f.pistaOculta(placeName(S.obs[0])));
}

/* ---------- bucle ---------- */
function compute() {
  if (!S.F || S.F.ms !== S.t) S.F = A.frame(S.t);
  S.O = S.obs.map(o => A.observe(S.F, o.lat, o.lon));
}
let last = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (S.live && !S.drag && Math.abs(Date.now() - S.t) > 15000) { S.t = Date.now(); S.dirty = S.hud = true; }
  if (S.play) {
    if (reduced) { if (now - (S.stepAt || 0) > 800) { S.stepAt = now; setTime(S.t + S.rate * HOUR / 2); } }
    else setTime(S.t + dt * S.rate * HOUR);
    if (S.t >= T_MAX) stopPlay();
  }
  if (S.tAnim) { const a = S.tAnim, u = clamp((now - a.t0) / a.dur, 0, 1); S.t = a.from + (a.to - a.from) * ease(u); if (u >= 1) S.tAnim = null; touch(); S.tMoved = now; }
  if (S.anim) { const a = S.anim, u = clamp((now - a.t0) / a.dur, 0, 1), ll = A.slerp(a.from[0], a.from[1], a.to[0], a.to[1], ease(u)); S.obs[a.i] = { lat: ll[0], lon: ll[1], city: u >= 1 ? a.city : null }; if (u >= 1) { S.obs[a.i].lat = a.to[0]; S.obs[a.i].lon = a.to[1]; S.anim = null; } touch(); }
  if (S.script && S.F) runScript(now);
  if (mapJob) { if (mapJob.step(S.dirty ? 5 : 11) >= 1) { mapJob = null; mapVer++; S.dirty = true; } }
  const moving = now - S.tMoved < 170;                                        /* mientras el tiempo corre, la Tierra y la Luna se pintan a media resolución */
  if (!S.dirty && (earth.q < 1 || moon.q < 1) && now - S.tMoved > 200) S.dirty = true;   /* al parar, a resolución completa */
  if (S.dirty && S.L) {
    compute();
    const q = moving && earth.key ? .5 : 1;
    renderEarth(q); renderMoon(q < 1 && moon.key ? .5 : 1);
    draw(); S.dirty = false;
  }
  if (S.hud && S.F && now - S.hudAt > 90) updateHud();
  if (!S.settled && !S.drag && !S.play && !S.script && !S.tAnim && !S.anim && now - S.moved > 450 && S.F) settle();
  requestAnimationFrame(frame);
}

/* ---------- arranque ---------- */
addEventListener('resize', measure);
/* si la cabecera o el pie cambian de alto (textos que llegan, fuentes que cargan), se recoloca la escena */
if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (barsNow() !== barsKey) measure(); }); ro.observe($('.top')); ro.observe($('.bottom')); ro.observe(panel); }
addEventListener('hashchange', () => { const h = location.hash.slice(1), o = leer(h); if (h === lastHash) return; if (o) aplicar(o); llegar(); });
/* el enlace de idioma se lleva la dirección que haya al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (!S.settled && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);
(function start() {
  $('#d-jump').innerHTML = JUMPS.map(([el, id]) => `<button class="chip-f" data-ph="${el}">${esc(T.fases[id])}</button>`).join('');
  ruler.setAttribute('aria-valuemin', Math.round(T_MIN / 60000)); ruler.setAttribute('aria-valuemax', Math.round(T_MAX / 60000));
  const pide = location.hash.slice(1), o = leer(pide);
  /* sin enlace, se vuelve al lugar de la última vez, con las lunas pequeñas como se dejaron */
  try { const v = JSON.parse(localStorage.getItem('lml:v1') || 'null'); if (v && v.a && isFinite(v.a.lat) && isFinite(v.a.lon)) { S.obs[0] = { lat: clamp(+v.a.lat, -89.5, 89.5), lon: A.n180(+v.a.lon), city: byId[v.a.city] ? v.a.city : null }; if (v.f === false) setField(false); } } catch (e) {}
  measure(); compute(); if (o) aplicar(o); llegar();
  if (pide || lastHash !== PARTIDA) { hint.remove(); hint = null; } else { miraPista(); hint.classList.remove('off'); setTimeout(hideHint, 12000); }
  /* cuando llegan las tipografías de verdad, lo medido con las de respaldo ya no vale. Un peso que solo usa el dibujo puede llegar cuando
     document.fonts.ready ya se ha cumplido: se mira cada vez que llega alguno */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', measure);
  requestAnimationFrame(frame);
})();
})();
