(function () {
'use strict';
const TAU = Math.PI * 2, L10 = Math.log10, LOG2 = Math.log10(2);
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
const redondo = (x, n) => Number(x.toPrecision(n));
/* una cantidad con su palabra de escala, y si la lleva: «268 millones» sí; «1 024» y «4,6·10⁴⁶», no. En español,
   tras la palabra va «de» («268 millones de personas»), y eso lo decide el texto */
const cuenta = x => { const s = F.fmtCount(x); return [s, /\p{L}$/u.test(s)]; };
/* un porcentaje con dos cifras que digan algo: «17 %», «1,2 %», «0,31 %» */
function parte(x) { const p = x * 100; return F.pct(x, p >= 9.95 ? 0 : p >= .995 ? 1 : Math.max(2, 1 - Math.floor(L10(p)))); }
/* Un año de la cuenta de los astrónomos (la que tiene año cero) como se escribe: [cifra, si es antes de Cristo]. Lo
   reciente, con su año; lo demás, redondeado a la decena: nadie sabe en qué año cae la generación 29. */
function fecha(y, fino) { const antes = y < 1, n = antes ? 1 - y : y; return [String(fino ? Math.round(n) : Math.max(1, Math.round(n / 10) * 10)), antes]; }
/* cuánta gente había: «entre 320 y 350 millones de personas», con dos cifras; si la fuente da una sola o las dos se
   escriben igual, «unos 3 700 millones de personas» */
function gente(pob) {
  const lo = redondo(pob.lo, 2), hi = redondo(pob.hi, 2), [b, de] = cuenta(hi);
  if (lo === hi) return T.f.personas(T.f.unos(b), de);
  let a = cuenta(lo)[0]; const i = a.lastIndexOf(' '), j = b.lastIndexOf(' ');
  if (i > 0 && j > 0 && a.slice(i) === b.slice(j)) a = a.slice(0, i);            /* la palabra de escala, una sola vez */
  return T.f.personas(T.f.entre(a, b), de);
}

/* ---------- datos ---------- */
const TINTA = 'rgba(238,240,255,.92)', TENUE = '#b7bfe2', FONDO = '#05081a', APAGADO = 'rgba(255,255,255,.07)';
const AZUL = '#5fb3ff', AMBAR = '#ffd166', NARANJA = '#ff9a6a', VIOLETA = '#b794f6', ROSA = '#f58ef5', CLARO = '#eef0ff', GRIS = '#8fa0d8';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';      /* las mismas de --f-text (abuelos-styles.css) */
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* la tabla de población, el árbol de verdad puesto a puesto y sus personas; los mapas, sin prototipo, para que un
   enlace con d=constructor no pase por alcance */
const TAB = ABU.tabla(CENSO, ONU), ARB = ABU.arbol(REAL);
const PERS = Object.assign(Object.create(null), Object.fromEntries(REAL.personas.map(p => [p.id, p])));
const SITIO = Object.assign(Object.create(null), Object.fromEntries(ARB.sitios.map(s => [s.k, s])));
const ALC = Object.assign(Object.create(null), Object.fromEntries(PUEBLO.alcance.map(a => [a.id, a.v])));
const SUCESOS = typeof HITOS === 'undefined' ? [] : HITOS;              /* los de «Hace cuánto», que pone el ensamblado */
const COLOR = { '-1': AZUL, 0: AMBAR, 1: NARANJA };                       /* caben, depende, no caben */
/* «hace» se cuenta desde hoy: el día en que se abre la página, o el del catálogo si el reloj del equipo va atrasado */
const decimal = f => f[0] + (f[1] - 1) / 12 + (f[2] - 1) / 365.25;
const AHORA = (() => { const d = new Date(); return Math.max(decimal(HOY), decimal([d.getFullYear(), d.getMonth() + 1, d.getDate()])); })();
/* las direcciones de las otras dos exposiciones, que pone el ensamblado */
const aTiempo = $('#a-tiempo'), zTiempo = $('#z-tiempo'), acciones = $('#acciones');
const TIEMPO_BASE = aTiempo.getAttribute('href'), PRIMOS_BASE = $('#c-primos').getAttribute('href');

/* ---------- estado ---------- */
/* Sala 1: g, la generación elegida; a, los años por generación; n, el año en que nace quien hace de raíz; z, los
   años que abarca el eje. Sala 2: modo (el árbol de verdad o el pueblo); k, el puesto elegido del árbol de verdad;
   tam, alc y sem, el pueblo y su tirada; pa y pb, las personas de hoy elegidas (−1, ninguna). Sala 3: kh, la
   generación; semh, la tirada; ph, el antepasado elegido. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  g: G.def, a: ANOS.def, n: NACE.def, z: EJE.cerca,
  modo: 'real', k: 0, tam: PUEBLO.tamDef, alc: PUEBLO.alcance[0].id, sem: PUEBLO.semilla, pa: -1, pb: -1, rev: 0,
  kh: HERENCIA.def, semh: HERENCIA.semilla, ph: -1,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, voz: 0, dicho: '', lec: null,   /* mio: lo del visitante mientras dura el recorrido; dicho: la última lectura que se ha dicho, o que ya estaba al abrir */
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
const A = { on: false, z0: 0, z1: 0, t0: 0 };       /* el viaje del eje de una amplitud a otra */
/* lo que se deduce del estado: el pueblo (P), sus linajes (LN) y los antepasados de las personas elegidas (A, B y lo
   que comparten, C); la tirada de la herencia (H), la generación que se mira (gen) y lo que dejó cada antepasado */
const Q = { clave: '', P: null, LN: null, filas: 0, ca: -2, cb: -2, A: null, B: null, C: null, claveH: 0, H: null, claveG: '', gen: null, deja: null, sinLeyenda: false };
const HU = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { d: null, pueblo: null, rejilla: null, cromo: null };   /* dónde va el dibujo, y dónde cada cosa que se toca */
let HIT = [];                                         /* dónde está en pantalla cada puesto del árbol de verdad */

/* ---------- modelo ---------- */
const anoG = g => ABU.ano(S.n, S.a, g);
const fechaG = g => fecha(anoG(g), g * S.a < 200);
/* hasta qué generación llega un eje de z años (con un respiro en el borde), y cuántos años hacen falta para ver una */
const gVista = z => clamp(Math.floor((z * .985 - EJE.aire) / S.a), G.min, G.max);
const zPara = g => clamp((g * S.a + EJE.aire) / .96, EJE.min, EJE.lejos);
const gTope = () => gVista(EJE.lejos);
const zMeta = () => A.on ? A.z1 : S.z;
function derivar() {
  S.g = clamp(S.g, G.min, gVista(zMeta()));
  if (S.vista === 'pueblo' && S.modo === 'pueblo') {
    const c = S.tam + '|' + S.alc + '|' + S.sem;
    if (c !== Q.clave) {
      Q.clave = c; Q.P = ABU.pueblo(S.tam, ALC[S.alc], PUEBLO.gen, S.sem); Q.LN = ABU.linajes(Q.P);
      Q.filas = clamp((Q.LN.U || PUEBLO.gen) + 3, 14, PUEBLO.gen); Q.ca = Q.cb = -2;
    }
    if (S.pa >= S.tam) S.pa = -1;
    if (S.pb >= S.tam || S.pa < 0 || S.pb === S.pa) S.pb = -1;
    if (Q.ca !== S.pa) { Q.ca = S.pa; Q.A = S.pa >= 0 ? ABU.antepasados(Q.P, S.pa) : null; Q.C = null; }
    if (Q.cb !== S.pb) { Q.cb = S.pb; Q.B = S.pb >= 0 ? ABU.antepasados(Q.P, S.pb) : null; Q.C = null; }
    if (Q.A && Q.B && !Q.C) Q.C = ABU.comunes(Q.A, Q.B);
  }
  if (S.vista === 'herencia') {
    if (Q.claveH !== S.semh) { Q.claveH = S.semh; Q.H = ABU.herencia(MAPA, HERENCIA.max, S.semh); Q.claveG = ''; }
    const c = S.semh + '|' + S.kh;
    if (c !== Q.claveG) {
      Q.claveG = c; Q.gen = Q.H.gens[S.kh]; Q.deja = new Float32Array(2 ** S.kh);
      Q.gen.ids.forEach((p, i) => { Q.deja[p] = Q.gen.parte[i]; });
    }
    if (S.ph >= 2 ** S.kh) S.ph = -1;
  }
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { if (S.listo) quitarPista(); derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }
/* lleva el eje a otra amplitud; con `suave`, pasando por las intermedias */
function irZ(z, suave) {
  z = clamp(z, EJE.min, EJE.lejos);
  if (suave && !reduced && S.vista === 'cuenta' && S.listo) { A.z0 = S.z; A.z1 = z; A.t0 = performance.now(); A.on = true; }
  else { S.z = z; A.on = false; }
  recalc();
}
/* un cambio suave parte de adonde ya se iba: así varias pulsaciones seguidas suman */
const acercar = f => irZ(zMeta() * f, true);
/* elige una generación; si no se ve, el eje se aleja hasta que entre */
function ponG(g) {
  S.g = clamp(g, G.min, gTope());
  if (S.g > gVista(zMeta())) return irZ(zPara(S.g), true);
  recalc();
}
/* dónde está un antepasado en la lista de los que dejaron ADN (−1 si no dejó nada) */
function lugar(ids, p) { let a = 0, b = ids.length - 1; while (a <= b) { const m = (a + b) >> 1; if (ids[m] === p) return m; if (ids[m] < p) a = m + 1; else b = m - 1; } return -1; }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en abuelos-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y
   en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (abuelos-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la
   acompañan en la lista de su sala. Al cambiar de tamaño, de vista o de parada se empieza de cero, y también tras cada
   cambio (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se afloja, para
   que la interfaz no baile. En el recorrido el paso 4 quita la cabecera y sube la cartela, y «Siguiente» se iría de
   debajo del dedo en una parada sí y otra no: ahí se aguanta CON_CARTELA píxeles más.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su lado, en una columna que llega
   hasta el pie (--pie), y el dibujo acaba donde ella empieza. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela'), LEC = { a: $('#lec-a'), t: $('#lec-t'), d: $('#lec-d') };
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4', 'ap5'], MINIMO = { cuenta: [230, 215, 200, 200, 175], pueblo: [250, 230, 210, 186, 170], herencia: [240, 230, 210, 180, 170] }, CON_CARTELA = 14;
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) root.classList.remove(...APRIETO);
  { const casa = S.mob ? zTiempo : acciones; if (aTiempo.parentNode !== casa) casa.appendChild(aTiempo); }   /* el enlace, donde no le quita una fila al dibujo */
  ponerLectura(vs => vs[0]);                                                   /* el apuro se decide con la lectura entera, y después se ajusta */
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= MINIMO[S.vista][i] - (c === 'ap4' && S.paso >= 0 ? CON_CARTELA : 0)) return true; root.classList.add(c); });
  ajustarLectura();
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)];
  root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  HU.top = top + 8; HU.bot = Math.max(HU.top + 60, bot - 6); HU.xL = parseFloat(cs.paddingLeft) || 0;
  HU.xR = lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0);
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  L.d = { x: HU.xL, y: HU.top, w: HU.xR - HU.xL, h: HU.bot - HU.top };
  if (hint) hint.style.top = Math.round(Math.max(HU.top + 4, HU.bot - 22 - hint.offsetHeight)) + 'px';      /* en la parte baja: el cruce, que es lo primero que hay que ver, queda libre */
  S.dirty = true;
}

/* ---------- dibujo ---------- */
const PX = 12;                                       /* el cuerpo de los rótulos: ningún texto del dibujo baja de aquí */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
/* un rótulo que puede caer sobre el dibujo: con un borde del color del fondo */
function rotuloH(s, x, y, col, al) { ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.strokeStyle = FONDO; ctx.lineWidth = 3.5; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function punto(x, y, r, col, aro) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (aro) { ctx.strokeStyle = aro; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function caja(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
/* el ancho de un texto con una fuente, medido una sola vez (hasta que llegan las tipografías de verdad) */
let ANCHOS = new Map();
function ancho(s, px, peso) { const k = px + '|' + peso + '|' + s; let w = ANCHOS.get(k); if (w === undefined) { fuente(px, peso); w = ctx.measureText(s).width; ANCHOS.set(k, w); } return w; }
/* de varios textos, del más largo al más corto, el primero que cabe entero */
const elQueCabe = (lista, px, peso, sitio) => lista.find(s => ancho(s, px, peso) <= sitio);

/* Sala 1, la cuenta. El eje de abajo es el calendario, con lo antiguo al principio; el otro, cuántos, y cada raya
   es diez veces más que la anterior. La banda es la población del mundo, entre la estimación más baja y la más alta
   de cada año. La recta son los puestos del árbol: uno en el año en que nace la raíz y el doble en cada generación;
   cambia de color cuando deja de caber en la banda. La raya de trazos, todos los que han nacido. Sobre el dibujo, la
   generación elegida y los sucesos de «Hace cuánto», repartidos en carriles (el que no cabe se queda en una marca).
   Al alejarse aparecen las fechas del modelo de 2004. */
function dibCuenta() {
  const o = L.d, w = o.w, prieto = S.mob || o.h < 250, carriles = prieto ? 1 : 2, altoC = 18;
  const yB = o.y + o.h - 22, yT = o.y + carriles * altoC + 8, y1 = yB - 9;
  const xR = S.n + EJE.aire, x0 = xR - S.z, X = y => o.x + (y - x0) / S.z * w;
  const Yl = l => y1 - (l - Y.min) / (Y.max - Y.min) * (y1 - yT);
  const ver = g => { if (!g) return -1; const p = ABU.poblacion(TAB, anoG(g)); return p ? ABU.veredicto(ABU.puestos(g), p) : 1; };
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 1;
  /* las rayas de las potencias de diez */
  for (let k = Y.min; k <= Y.max; k++) { const y = Math.round(Yl(k)) + .5; ctx.strokeStyle = k % 3 === 0 ? 'rgba(255,255,255,.15)' : 'rgba(255,255,255,.07)'; linea(o.x, y, o.x + w, y); }
  /* la población: de la tabla, lo que cae a la vista y sus dos bordes interpolados */
  const ya = Math.max(x0, TAB[0].y), yb = Math.min(xR, TAB[TAB.length - 1].y), pts = [];
  const borde = (y, cual) => Yl(L10(ABU.poblacion(TAB, clamp(y, ya, yb))[cual]));
  if (yb > ya) {
    pts.push([ya, ABU.poblacion(TAB, ya)]);
    for (const r of TAB) if (r.y > ya && r.y < yb) pts.push([r.y, r]);
    pts.push([yb, ABU.poblacion(TAB, yb)]);
    ctx.beginPath();
    pts.forEach(([y, p], i) => { if (i) ctx.lineTo(X(y), Yl(L10(p.hi))); else ctx.moveTo(X(y), Yl(L10(p.hi))); });
    for (let i = pts.length - 1; i >= 0; i--) ctx.lineTo(X(pts[i][0]), Yl(L10(pts[i][1].lo)));
    ctx.closePath(); ctx.fillStyle = hexA(AMBAR, .2); ctx.fill(); ctx.strokeStyle = hexA(AMBAR, .85); ctx.lineWidth = 1.2; ctx.stroke();
  }
  /* todos los que han nacido: la raya; su rótulo va al final, al lado por el que no pasa la recta */
  const yN = Math.round(Yl(L10(NACIDOS.n))) + .5;
  ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(238,240,255,.42)'; ctx.lineWidth = 1; linea(o.x, yN, o.x + w, yN); ctx.setLineDash([]);
  /* las fechas del modelo del mundo: cada juego de supuestos, una barra del momento desde el que cada cual es
     antepasado de todos o de nadie (hueco) al último antepasado común de todos (lleno); sus rótulos van al final */
  const mundo = MUNDO.map((m, i) => ({ m, xa: X(ABU.astro(m.iguales)), xb: X(ABU.astro(m.comun)), y: y1 - 17 - i * (prieto ? 32 : 36) })).filter(v => v.xb > o.x + 6 && v.xa < o.x + w - 6);
  if (mundo.length) {
    ctx.save(); ctx.beginPath(); ctx.rect(o.x, yT, w, yB - yT); ctx.clip();
    for (const v of mundo) {
      ctx.strokeStyle = hexA(VIOLETA, .9); ctx.lineWidth = 2; linea(Math.max(v.xa, o.x - 20), v.y, v.xb, v.y);
      if (v.xa > o.x - 5) punto(v.xa, v.y, 4, FONDO, VIOLETA);
      punto(v.xb, v.y, 4.5, VIOLETA);
    }
    ctx.restore();
  }
  /* los puestos del árbol: la recta y, si hay sitio, un punto por generación */
  const paso = S.a / S.z * w, ultima = Math.min(G.max + 2, Math.ceil((S.n - x0) / S.a) + 1);
  ctx.save(); ctx.beginPath(); ctx.rect(o.x, yT - 3, w, yB - yT + 3); ctx.clip();
  ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let g = 1; g <= ultima; g++) {
    const ya2 = Yl((g - 1) * LOG2); if (ya2 < yT - 30) break;
    ctx.strokeStyle = COLOR[ver(g)]; linea(X(anoG(g - 1)), ya2, X(anoG(g)), Yl(g * LOG2));
  }
  ctx.lineCap = 'butt';
  if (paso >= 5) for (let g = 0; g <= ultima; g++) { const y = Yl(g * LOG2); if (y < yT - 6) break; punto(X(anoG(g)), y, g ? Math.min(3.2, 1.6 + paso / 14) : 4, g ? COLOR[ver(g)] : CLARO, FONDO); }
  else punto(X(S.n), Yl(0), 4, CLARO, FONDO);
  ctx.restore();
  /* el cruce: la primera generación que no cabe ni con la estimación más alta lleva un aro, se mire la que se mire */
  const gc = ABU.cruce(TAB, S.n, S.a, G.max).nocaben, xc = X(anoG(gc)), yc = Yl(gc * LOG2), hayCruce = xc > o.x + 10;
  if (hayCruce) { ctx.beginPath(); ctx.arc(xc, yc, 9, 0, TAU); ctx.strokeStyle = NARANJA; ctx.lineWidth = 1.5; ctx.stroke(); }
  /* la generación elegida: su guía, su punto en la recta (o una flecha, si se sale por arriba) y, en la banda, la
     gente que había */
  const xs = X(anoG(S.g)), ls = S.g * LOG2, sale = ls > Y.max, pob = ABU.poblacion(TAB, anoG(S.g)), xg = Math.round(xs) + .5;
  ctx.strokeStyle = 'rgba(238,240,255,.5)'; ctx.lineWidth = 1; linea(xg, yB, xg, o.y + altoC - 1);
  if (pob) { const ya2 = Yl(L10(pob.hi)), yb2 = Math.max(Yl(L10(pob.lo)), ya2 + 3); ctx.fillStyle = AMBAR; ctx.fillRect(xs - 2.5, ya2, 5, yb2 - ya2); ctx.strokeStyle = FONDO; ctx.lineWidth = 1; ctx.strokeRect(xs - 2.5, ya2, 5, yb2 - ya2); }
  if (sale) { ctx.beginPath(); ctx.moveTo(xs, yT - 2); ctx.lineTo(xs - 5, yT + 7); ctx.lineTo(xs + 5, yT + 7); ctx.closePath(); ctx.fillStyle = NARANJA; ctx.fill(); }
  else punto(xs, Yl(ls), 5, COLOR[ver(S.g)], '#fff');
  /* el eje del calendario */
  ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; linea(o.x, yB + .5, o.x + w, yB + .5);
  fuente(PX);
  const anchoMax = ctx.measureText(T.f.ano('8000', true)).width + 10, cada = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(p => p / S.z * w >= anchoMax) || 5000;
  /* las marcas, de hoy hacia atrás: cada cifra se escribe, metida en el dibujo, si no pisa a la anterior */
  const marcas = [];
  for (let m = Math.floor(xR / cada) * cada; m >= Math.max(cada, x0); m -= cada) marcas.push([m, String(m)]);
  for (let m = cada; 1 - m >= x0; m += cada) marcas.push([1 - m, T.f.ano(String(m), true)]);
  let tope = Infinity;
  for (const [y, s] of marcas) {
    const x = X(y); if (x < o.x - 1 || x > o.x + w + 1) continue;
    const xr = Math.round(x) + .5, ws = ctx.measureText(s).width, xl = clamp(x - ws / 2, o.x, o.x + w - ws);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; linea(xr, yB, xr, yB + 5);
    if (xl + ws + 8 <= tope && Math.abs(xl + ws / 2 - x) <= ws / 2) { rotulo(s, xl, yB + 18, TENUE); tope = xl; }
  }
  /* los carriles: la generación elegida y los sucesos, por orden de preferencia */
  const f = fechaG(S.g), etiqueta = elQueCabe([T.f.cvGen(S.g, T.f.ano(f[0], f[1])), T.f.cvGenCorto(S.g, T.f.ano(f[0], f[1]))], PX, 600, w - 20) || String(S.g);
  const we = ancho(etiqueta, PX, 600) + 16, xe = clamp(xs - we / 2, o.x, o.x + w - we);
  const sucesos = SUCESOS.filter(h => h.y < S.n && h.y > x0).sort((p, q) => p.prio - q.prio || p.y - q.y).map(h => { const ws = ancho(h.n, PX, 500), x = X(h.y), lx = clamp(x - ws / 2, o.x, o.x + w - ws); return { id: h.id, n: h.n, x, lx, a: lx - 2, b: lx + ws + 2 }; });
  const donde = ABU.repartir([{ id: ' g', a: xe, b: xe + we }].concat(sucesos), carriles, 9);
  for (const h of sucesos) {
    const k = donde[h.id], xr = Math.round(h.x) + .5;
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; linea(xr, yB - 3, xr, yB + 1);
    if (k < 0) continue;
    ctx.strokeStyle = 'rgba(255,255,255,.1)'; linea(xr, o.y + k * altoC + altoC - 2, xr, yB - 3);
    fuente(PX, 500); rotulo(h.n, h.lx, o.y + k * altoC + 12, TENUE);
  }
  caja(xe, o.y - 1, we, altoC - 1, 8); ctx.fillStyle = FONDO; ctx.fill(); ctx.fillStyle = hexA(AZUL, .16); ctx.fill(); ctx.strokeStyle = hexA(AZUL, .8); ctx.lineWidth = 1.1; ctx.stroke();
  fuente(PX, 600); rotulo(etiqueta, xe + 8, o.y + 12, '#fff');
  /* Los rótulos, por orden de preferencia: cada uno se escribe solo si cabe y no pisa a otro ni a lo que nombra; lo
     que no cabe lo dice la lectura. Primero se apuntan las marcas que no se deben tapar. */
  const oc = [];
  const anoX = x => x0 + (x - o.x) / w * S.z, yRecta = x => Yl((S.n - anoX(x)) / S.a * LOG2);
  const pisa = (x, y, ww, h) => oc.some(c => x < c[0] + c[2] && c[0] < x + ww && y < c[1] + c[3] && c[1] < y + h);
  const enBanda = (x, y, ww, h) => yb > ya && [0, .5, 1].some(q => { const a = anoX(x + ww * q); return a >= ya && a <= yb && borde(a, 'hi') < y + h && borde(a, 'lo') > y; });
  const enRecta = (x, y, ww, h) => { if (anoX(x) >= S.n) return false; const p = yRecta(x), q = yRecta(x + ww); return Math.min(p, q) < y + h && Math.max(p, q) > y; };
  /* la caja de un texto con la esquina izquierda de su línea base en (x, y), o nada si no puede ir ahí */
  const sitio = (s, x, y, px, peso, evita) => {
    const c = [x - 3, y - px, ancho(s, px, peso) + 6, px + 4];
    if (c[0] < o.x - 2 || c[0] + c[2] > o.x + w + 2 || c[1] < yT - 5 || pisa(...c)) return null;
    if (evita && (evita.includes('b') && enBanda(...c) || evita.includes('r') && enRecta(...c))) return null;
    return c;
  };
  const pon = (s, x, y, col, px, peso, c) => { fuente(px, peso); rotuloH(s, x, y, col); oc.push(c || [x - 3, y - px, ancho(s, px, peso) + 6, px + 4]); };
  const escribe = (s, x, y, col, px, peso, evita) => { const c = sitio(s, x, y, px, peso, evita); if (c) pon(s, x, y, col, px, peso, c); return !!c; };
  if (!sale) oc.push([xs - 7, Yl(ls) - 7, 14, 14]);
  if (hayCruce) oc.push([xc - 11, yc - 11, 22, 22]);
  for (const v of mundo) oc.push([Math.max(v.xa, o.x) - 6, v.y - 5, Math.min(v.xb, o.x + w) - Math.max(v.xa, o.x) + 12, 9]);
  /* tú, y las fechas de las barras del modelo: la del antepasado común siempre; la otra, si no la pisa */
  pon(T.ui['cv.tu'], Math.min(X(S.n) + 8, o.x + w - ancho(T.ui['cv.tu'], PX, 600) - 1), Yl(0) - 9, CLARO, PX, 600);
  const VIO = hexA(VIOLETA, .95);
  for (const v of mundo) {
    const fa = fecha(ABU.astro(v.m.iguales), true), fb = fecha(ABU.astro(v.m.comun), true), sa = T.f.ano(fa[0], fa[1]), sb = T.f.ano(fb[0], fb[1]);
    const wa = ancho(sa, PX, 500), wb = ancho(sb, PX, 500), la = clamp(v.xa - wa / 2, o.x + 2, o.x + w - wa - 2), lb = clamp(v.xb - wb / 2, o.x + 2, o.x + w - wb - 2);
    pon(sb, lb, v.y + 16, VIO, PX, 500);
    if (v.xa > o.x + 2 && la + wa + 8 < lb) escribe(sa, la, v.y + 16, VIO, PX, 500);
  }
  /* las cifras del eje de las cantidades, cada una sobre su raya */
  const cifras = []; for (let k = Y.min; k <= Y.max; k += 3) cifras.push([F.fmtCount(10 ** k), Yl(k)]);
  const wy = Math.max(...cifras.map(c => ancho(c[0], PX, 500)));
  for (const [s, y] of cifras) escribe(s, o.x + 1, y - 3.5, TENUE, PX, 500);
  /* el cruce */
  if (hayCruce) {
    const s = T.ui['cv.cruce'], ws = ancho(s, PX, 600);
    [[14, -12], [14, -22], [14, -32], [-14 - ws, -12], [-14 - ws, 22], [14, 26]].some(([dx, dy]) => escribe(s, xc + dx, yc + dy, NARANJA, PX, 600, 'br'));
  }
  /* la banda: debajo o encima de ella, donde haya sitio */
  if (yb > ya) {
    const s = T.ui['cv.banda'], ws = ancho(s, PX, 600);
    busca: for (const q of [.32, .16, .5, .68, .84, .24, .42, .6, .76, .92]) {
      const xl = clamp(o.x + w * q, X(ya) + ws / 2 + 4, Math.max(X(ya) + ws / 2 + 4, X(yb) - ws / 2 - 4)) - ws / 2, aa = [0, .5, 1].map(k => clamp(anoX(xl + ws * k), ya, yb));
      for (const y of [Math.max(...aa.map(a => borde(a, 'lo'))) + 16, Math.min(...aa.map(a => borde(a, 'hi'))) - 7]) if (y < y1 - 2 && escribe(s, xl, y, AMBAR, PX, 600, 'r')) break busca;
    }
  }
  /* la recta: a su izquierda y por debajo, a la altura que quede libre */
  {
    const s = T.ui['cv.puestos'], ws = ancho(s, PX, 600), gl = clamp(Math.min(15, Math.round(gVista(S.z) * .6)), 2, 15);
    for (const d of [gl * LOG2, gl * LOG2 - .7, gl * LOG2 + .7, 6, 3, 2.2, 7.6, 1.6, 10, 12.2]) {
      const xr = X(S.n - d / LOG2 * S.a) - 10, y = Math.max(Yl(d) + 4, yRecta(xr) + 15);
      if (y < y1 - 1 && escribe(s, xr - ws, y, AZUL, PX, 600, 'b')) break;
    }
  }
  /* los nacidos: al lado de la recta en que haya más sitio, con el texto más largo que quepa; si no, al otro */
  {
    const xl = X(S.n - S.a * Math.log2(NACIDOS.n)), n = F.fmtCount(NACIDOS.n), izq = o.x + wy + 14, der = o.x + w - 4, textos = [T.f.cvNacidos(n), T.f.cvNacidosCorto(n)];
    const prueba = lado => textos.some(s => { const ws = ancho(s, PX, 500); return (lado ? xl + 12 <= der - ws : izq + ws <= xl - 12) && escribe(s, lado ? der - ws : izq, yN - 5.5, 'rgba(238,240,255,.75)', PX, 500); });
    const lado = der - xl >= xl - izq; prueba(lado) || prueba(!lado);
  }
  /* cómo es esa escala y por qué doblar sale recto, en una línea o en dos, junto a sus primeras cifras; si no cabe, lo dice la ayuda */
  if (!mundo.length) {
    const a = T.ui['cv.escala'], b = T.ui['cv.recta'], x = o.x + 1 + ancho(cifras[1][0], PX, 500) + 14, y = Yl(0) - 4;
    if (!escribe(a + ' ' + b, x, y, TENUE, PX, 500, 'br')) {
      const ca = sitio(a, x, y - 15, PX, 500, 'br'), cb = sitio(b, x, y, PX, 500, 'br');
      if (ca && cb) { pon(a, x, y - 15, TENUE, PX, 500, ca); pon(b, x, y, TENUE, PX, 500, cb); }
    }
  }
  /* el nombre de cada juego de supuestos, sobre su barra, y qué es cada extremo: si no caben, lo dice la lectura */
  let sinLeyenda = false;
  if (mundo.length) {
    for (const v of mundo) {
      const s = T.mundo[v.m.id], ws = ancho(s, PX, 500), a = Math.max(v.xa, o.x), b = Math.min(v.xb, o.x + w);
      if (ws + 8 <= b - a) escribe(s, (a + b) / 2 - ws / 2, v.y - 8, VIO, PX, 500, 'b');
    }
    /* la leyenda: con los nombres enteros o, si no cabe, con los cortos; en una fila o en dos, al principio o detrás de
       alguna cifra del eje, y a la altura que quede libre más cerca de las barras */
    const yM = Math.min(...mundo.map(v => v.y)), alturas = Array.from({ length: 34 }, (_, i) => 26 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.5);
    const inicios = [o.x + 4, ...[1, 2, 3].map(i => o.x + ancho(cifras[i][0], PX, 500) + 14)];
    sinLeyenda = ![['cv.comun', 'cv.iguales'], ['cv.comun.corto', 'cv.iguales.corto']].some(par => {
      const sa = '● ' + T.ui[par[0]], sb = '○ ' + T.ui[par[1]], wa = ancho(sa, PX, 500);
      return [0, 1].some(dos => inicios.some(x => alturas.some(dy => {
        const yb1 = yM - dy, ya1 = dos ? yb1 - 15 : yb1, x2 = dos ? x : x + wa + 18, ca = sitio(sa, x, ya1, PX, 500, 'br'), cb = sitio(sb, x2, yb1, PX, 500, 'br');
        if (!ca || !cb) return false;
        pon(sa, x, ya1, VIO, PX, 500, ca); pon(sb, x2, yb1, VIO, PX, 500, cb); return true;
      })));
    });
  }
  if (sinLeyenda !== Q.sinLeyenda) { Q.sinLeyenda = sinLeyenda; setTimeout(pintar, 0); }
  L.cuenta = { x: o.x, w, x0 };
}

/* Sala 2, un árbol de verdad. Una fila por generación, con la raíz en la última; en cada fila, tantas casillas como
   puestos, y sobre cada casilla, las de sus padres: el padre primero y la madre después. Quien ocupa más de un
   puesto va de color, más vivo cuantos más ocupa; al elegir un puesto se encienden todos los de esa persona.
   Los nombres van por filas enteras: tumbados, en una línea o en dos, si caben todos los de la fila; si no, de pie;
   y si tampoco, la fila se queda sin nombres (los dice la lectura al tocar). Cada fila toma el alto que pide su
   rótulo, y lo que sobra se reparte. */
const VECES = [0, 0, .42, .58, .76, .95];
function partir(s) {                      /* un nombre en dos líneas, por el espacio que las deja más parejas */
  let mejor = null;
  for (let i = s.indexOf(' '); i > 0; i = s.indexOf(' ', i + 1)) { const a = s.slice(0, i), b = s.slice(i + 1), w = Math.max(ancho(a, PX, 500), ancho(b, PX, 500)); if (!mejor || w < mejor.w) mejor = { a, b, w }; }
  return mejor;
}
/* lo que dice cada tono, al final del rótulo de la última fila: cuántas veces aparece esa persona en el árbol; en el
   sitio que haya, con su rótulo o sin él */
function leyenda(x, y, sitio) {
  const cada = VECES.slice(2).map((_, i) => '\u00d7' + (i + 2)), w = c => ancho(c, PX, 600) + 12, largo = cada.reduce((t, c) => t + w(c), 0) + 7 * (cada.length - 1), s = T.ui['cv.veces'], ws = ancho(s, PX, 500) + 9;
  if (largo > sitio) return;
  x -= largo;
  if (largo + ws <= sitio) { fuente(PX, 500); rotulo(s, x - ws, y, TENUE); }
  cada.forEach((c, i) => { caja(x, y - 9, 9, 10, 2.5); ctx.fillStyle = hexA(AMBAR, VECES[i + 2]); ctx.fill(); fuente(PX, 600); rotulo(c, x + 12, y, TENUE); x += w(c) + 7; });
}
function dibReal() {
  const o = L.d, elegida = S.k && SITIO[S.k] ? SITIO[S.k].id : null, cab = 16;
  const filas = [];
  for (let g = 0; g <= REAL.gen; g++) {
    const n = 2 ** g, cw = o.w / n, hueco = cw >= 9 ? 2 : cw >= 5 ? 1 : .5, wc = cw - hueco, f = { g, n, cw, hueco, wc, modo: 'nada', pide: 20, basta: 16, min: 7 };
    if (!g) { f.modo = 'raiz'; f.pide = 28; f.basta = 20; f.min = 17; }
    else {
      const m = [...new Set(ARB.sitios.filter(q => q.g === g).map(q => q.id))].map(id => { const c = T.real[id].c, w1 = ancho(c, PX, 600), dos = partir(c); return { w1, w2: dos ? Math.min(w1, dos.w + 3) : w1 }; });
      if (m.every(q => q.w1 + 10 <= wc)) { f.modo = 'h1'; f.pide = 22; f.basta = 17; f.min = 15; }
      else if (m.every(q => q.w2 + 7 <= wc)) { f.modo = 'h2'; f.pide = 34; f.basta = 30; f.min = 26; }
      else if (wc >= 15) { f.modo = 'v'; f.pide = f.basta = f.min = Math.max(...m.map(q => q.w1)) + 12; if (wc >= 32) f.dos = Math.max(...m.map(q => q.w2)) + 12; }
    }
    filas.push(f);
  }
  /* cada fila pide un alto cómodo (pide) y se arregla con menos (basta). Si no llega ni así, los nombres de pie se parten
     en dos líneas donde la casilla es ancha y, si sigue sin llegar, se quedan sin ellos las filas de pie, de la
     generación más lejana a la más cercana */
  const fijo = REAL.gen * cab + 4, alto = o.h - fijo, suma = k => filas.reduce((t, f) => t + f[k], 0);
  while (suma('basta') > alto) {
    const f = filas.find(q => q.modo === 'v' && q.dos < q.pide) || [...filas].reverse().find(q => q.modo[0] === 'v'); if (!f) break;
    if (f.modo === 'v' && f.dos < f.pide) { f.modo = 'v2'; f.pide = f.basta = f.min = f.dos; } else { f.modo = 'nada'; f.pide = 20; f.basta = 16; f.min = 7; }
  }
  /* lo que haya entre lo mínimo de cada una (min, lo que ocupa su rótulo) y lo que pide se reparte entre todas */
  const pide = suma('pide'), justo = suma('min'), sobra = alto - pide, holgura = clamp((alto - justo) / (pide - justo), 0, 1), escala = Math.min(1, alto / justo);
  let y = o.y + o.h;
  for (const f of filas) { f.hc = Math.max(5, sobra < 0 ? (f.min + (f.pide - f.min) * holgura) * escala : Math.min(f.pide + sobra / filas.length, f.modo[0] === 'v' ? f.pide + 40 : 96)); y -= f.hc; f.y = y; y -= f.g ? cab : 4; f.yr = y + cab + 11 - cab; }
  ctx.setLineDash([]); HIT = [];
  for (const s of ARB.sitios) {
    const f = filas[s.g], x = o.x + (s.k - f.n) * f.cw + f.hueco / 2, wc = f.wc, hc = f.hc, yc = f.y;
    const v = s.g ? ARB.veces[s.id] : 1, es = s.id === elegida, alfa = (v > 1 ? VECES[Math.min(v, 5)] : .16) * (elegida && !es ? .5 : 1);
    caja(x, yc, wc, hc, Math.min(6, wc / 3)); ctx.fillStyle = es ? CLARO : hexA(v > 1 ? AMBAR : GRIS, alfa); ctx.fill();
    if (s.k === S.k) { ctx.strokeStyle = AZUL; ctx.lineWidth = 2.5; ctx.stroke(); }
    HIT.push({ id: s.k, x0: x - f.hueco / 2, y0: yc - (s.g ? clamp(24 - hc, 0, cab - 3) : 0), x1: x + wc + f.hueco / 2, y1: yc + hc });      /* una casilla baja se acierta también en el rótulo de su fila */
    const t = T.real[s.id], p = PERS[s.id], tinta = es || alfa >= .5 ? '#071020' : TINTA, peso = es ? 700 : 500, cx = x + wc / 2, cy = yc + hc / 2 + .5;
    if (f.modo === 'raiz') { const n = elQueCabe([T.f.vida(t.n, p.n, p.m), t.n, t.c], 13, 700, wc - 12); if (n) { fuente(13, 700); rotulo(n, cx, cy, tinta, 'center', 'middle'); } }
    else if (f.modo === 'h1' || f.modo === 'h2') {
      const dos = ancho(t.c, PX, 600) + 10 > wc ? partir(t.c) : null;
      fuente(PX, peso);
      if (dos) { const d = clamp(hc / 4, 5.5, 7); rotulo(dos.a, cx, cy - d, tinta, 'center', 'middle'); rotulo(dos.b, cx, cy + d, tinta, 'center', 'middle'); } else rotulo(t.c, cx, cy, tinta, 'center', 'middle');
    } else if (f.modo[0] === 'v') {
      const dos = f.modo === 'v2' && ancho(t.c, PX, 600) + 10 > hc ? partir(t.c) : null;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Math.PI / 2); fuente(PX, peso);
      if (dos) { rotulo(dos.a, 0, -7, tinta, 'center', 'middle'); rotulo(dos.b, 0, 7, tinta, 'center', 'middle'); } else rotulo(t.c, 0, 0, tinta, 'center', 'middle');
      ctx.restore();
    }
  }
  /* sobre cada fila, cuántos puestos tiene y cuántas personas los ocupan */
  for (const f of filas) {
    if (!f.g) continue;
    const pg = ARB.porGen[f.g], s = elQueCabe([T.f.fila(f.g, pg.puestos, pg.personas), T.f.filaCorta(f.g, pg.puestos, pg.personas)], PX, 600, o.w - 4);
    if (s) { fuente(PX, 600); rotulo(s, o.x + 1, f.y - 5, pg.personas < pg.puestos ? AMBAR : TENUE); }
    if (f.g === REAL.gen) leyenda(o.x + o.w - 1, f.y - 5, o.w - (s ? ancho(s, PX, 600) : 0) - 13);
  }
}

/* Sala 2, el pueblo. Una fila por generación, con la de hoy en la última, y en cada fila todas las personas, cada una
   en su sitio del corro. Sin nadie elegido, cada persona se enciende según de cuántos de los de hoy es antepasada:
   apagada, de nadie; clara del todo, de todos. Con una persona elegida se encienden sus antepasados, fila a fila; con
   dos, los de una, los de la otra y, más claros, los que comparten. Las filas con marca son las que nombra la
   lectura. */
const PALETA = Array.from({ length: 33 }, (_, i) => hexA(AZUL, .2 + .62 * i / 32));
function dibPueblo(t) {
  const o = L.d, P = Q.P, n = P.n, R = Q.filas, LN = Q.LN, ancha = o.w >= 720;
  const canal = 34, der = ancha ? 250 : 0, x0 = o.x + canal, w = o.w - canal - der, cw = w / n;
  const hf = Math.min((o.h - 6) / (R + 1), 32), sw = Math.max(1, cw - (cw >= 4 ? 1 : cw >= 2.4 ? .5 : 0)), sh = Math.max(1, hf - (hf >= 6 ? 2 : 1));
  const Yf = g => o.y + o.h - (g + 1) * hf - (g ? 6 : 0) + (hf - sh) / 2;
  /* las filas que ya se han encendido, si se está siguiendo a alguien */
  let vistas = R;
  if (S.rev) { const k = reduced ? R : (t - S.rev) / PUEBLO.ms; if (k >= R) S.rev = 0; else { vistas = Math.floor(k); S.dirty = true; } }
  ctx.setLineDash([]);
  for (let g = 0; g <= R; g++) {
    const y = Yf(g), fa = Q.A && g <= vistas ? Q.A.filas[g] : null, fb = Q.B && g <= vistas ? Q.B.filas[g] : null, c = LN.cuenta[g];
    for (let j = 0; j < n; j++) {
      if (!g) ctx.fillStyle = j === S.pa ? AZUL : j === S.pb ? ROSA : Q.A ? 'rgba(238,240,255,.3)' : 'rgba(238,240,255,.78)';
      else if (Q.A) ctx.fillStyle = fa && fa[j] ? (fb && fb[j] ? '#ffffff' : AZUL) : fb && fb[j] ? ROSA : APAGADO;
      else ctx.fillStyle = c[j] === n ? CLARO : c[j] ? PALETA[Math.round(c[j] / n * 32)] : APAGADO;
      if (!g && (j === S.pa || j === S.pb)) ctx.fillRect(x0 + j * cw - 1, y - 3, sw + 2, sh + 6); else ctx.fillRect(x0 + j * cw, y, sw, sh);
    }
  }
  /* las filas que nombra la lectura, con su marca */
  const marcas = [];
  const marcar = (g, col, clave) => { if (g != null && g <= R && !marcas.some(m => m.g === g)) marcas.push({ g, col, s: T.ui[clave] }); };
  if (Q.C) { marcar(Q.C.primero, '#ffffff', 'cv.primero'); marcar(Q.C.iguales, AMBAR, 'cv.mismos'); }
  else if (Q.A) { marcar(repite(Q.A), AMBAR, 'cv.repite'); marcar(LN.U, CLARO, 'cv.U'); }
  else { marcar(LN.T, AZUL, 'cv.T'); marcar(LN.U, CLARO, 'cv.U'); }
  for (const m of marcas) {
    const y = Math.round(Yf(m.g) + sh + (hf - sh) / 2) + .5;
    ctx.strokeStyle = hexA(m.col.length === 7 ? m.col : CLARO, .75); ctx.lineWidth = 1; linea(x0 - 4, y, x0 + w + (ancha ? 10 : 0), y);
    if (ancha && ancho(m.s, PX, 600) <= der - 18) { fuente(PX, 600); rotulo(m.s, x0 + w + 16, y - 3, m.col); }
  }
  /* el canal: «hoy» y el número de algunas generaciones, y siempre el de las marcadas */
  const cada = hf >= 11 ? 5 : 10;
  for (let g = 0; g <= R; g++) {
    const m = marcas.find(q => q.g === g); if (!m && g % cada) continue;
    fuente(PX, m ? 700 : 500); rotulo(g ? String(g) : T.ui['cv.hoy'], x0 - 7, Yf(g) + sh / 2 + .5, m ? m.col : TENUE, 'right', 'middle');
  }
  L.pueblo = { x0, cw, n };
}
/* la primera generación en la que a una persona le salen menos antepasados que puestos */
function repite(An) { for (let g = 1; g < An.cuenta.length; g++) if (An.cuenta[g] < 2 ** g) return g; return null; }

/* Sala 3, la herencia. La rejilla tiene una casilla por antepasado de la generación que se mira: una mitad es la
   familia del padre y la otra, la de la madre; dentro de cada una, una mitad por cada abuelo, y así. Se enciende la
   casilla de quien dejó algún trozo de ADN, más viva cuanto más dejó. Al lado, los 22 pares de cromosomas, cada uno
   con sus dos copias pintadas a trozos: cada tono es un antepasado. Con uno elegido, sus trozos van en ámbar. */
const lienzo = document.createElement('canvas');
let lienzoDe = '';
const tono = (p, k) => { const h = (Math.imul(p + 1, 0x9E3779B1) >>> 0) / 4294967296; return `hsl(${p >> (k - 1) ? 300 : 207},${64 + Math.round(h * 997 % 26)}%,${40 + Math.round(h * 36)}%)`; };
function dibHerencia() {
  const o = L.d, k = S.kh, gen = Q.gen, deja = Q.deja, medida = ABU.celda(0, k), cols = medida.cols, filas = medida.filas;
  const alLado = o.w >= 560 && o.w >= o.h * 1.35, altoK = alLado ? Math.min(o.h - 20, 300) : clamp(o.h * .3, 62, 120);
  const bx = o.x, by = o.y + 20, bw = alLado ? o.w * .5 - 14 : o.w, bh = alLado ? o.h - 20 : o.h - 20 - altoK - 28;
  const kx = alLado ? o.x + o.w * .5 + 14 : o.x, kw = alLado ? o.w * .5 - 14 : o.w, ky = alLado ? o.y + 20 + (o.h - 20 - altoK) / 2 : o.y + o.h - altoK;
  ctx.setLineDash([]);
  /* la rejilla */
  let c = Math.min(bw / cols, bh / filas, 72); if (c >= 3) c = Math.floor(c * dpr) / dpr;      /* la casilla, un número entero de píxeles de la pantalla */
  const gw = c * cols, gh = c * filas, gx = bx + (bw - gw) / 2, gy = by + Math.max(0, (bh - gh) / 2), mitad = 2 ** (k - 1);
  if (c >= 4) {
    const hueco = c >= 9 ? 1.5 : 1, r = Math.min(5, c / 4);
    for (let p = 0; p < 2 ** k; p++) {
      const q = ABU.celda(p, k), d = deja[p];
      ctx.fillStyle = p === S.ph ? AMBAR : d ? hexA(p < mitad ? AZUL : ROSA, clamp(.42 + .3 * d * 2 ** k, .5, 1)) : APAGADO;
      if (c >= 12) { caja(gx + q.x * c + hueco / 2, gy + q.y * c + hueco / 2, c - hueco, c - hueco, r); ctx.fill(); } else ctx.fillRect(gx + q.x * c + hueco / 2, gy + q.y * c + hueco / 2, c - hueco, c - hueco);
    }
  } else {
    /* casillas de menos de cuatro píxeles: se pintan en un mapa de bits de un punto por casilla y se amplía */
    const de = Q.claveG + '|' + S.ph;
    if (de !== lienzoDe) {
      lienzoDe = de; lienzo.width = cols; lienzo.height = filas;
      const lc = lienzo.getContext('2d'), im = lc.createImageData(cols, filas), px = im.data;
      for (let p = 0; p < 2 ** k; p++) {
        const q = ABU.celda(p, k), i = (q.y * cols + q.x) * 4, d = deja[p], padre = p < mitad;
        if (p === S.ph) { px[i] = 255; px[i + 1] = 209; px[i + 2] = 102; px[i + 3] = 255; }
        else if (d) { px[i] = padre ? 95 : 245; px[i + 1] = padre ? 179 : 142; px[i + 2] = padre ? 255 : 245; px[i + 3] = Math.round(255 * clamp(.5 + .3 * d * 2 ** k, .6, 1)); }
        else { px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = 14; }
      }
      lc.putImageData(im, 0, 0);
    }
    ctx.imageSmoothingEnabled = c < 1; ctx.drawImage(lienzo, gx, gy, gw, gh); ctx.imageSmoothingEnabled = true;
  }
  /* la raya entre las dos familias, y sus nombres */
  ctx.strokeStyle = 'rgba(238,240,255,.3)'; ctx.lineWidth = 1; linea(Math.round(gx + gw / 2) + .5, gy - 4, Math.round(gx + gw / 2) + .5, gy + gh + 4);
  const lados = [['cv.padre', 'cv.madre'], ['cv.padre.corto', 'cv.madre.corto']].find(par => par.every(q => ancho(T.ui[q], PX, 600) <= gw / 2 - 4));      /* los dos nombres largos, los dos cortos o ninguno */
  if (lados) lados.forEach((q, i) => { fuente(PX, 600); rotulo(T.ui[q], gx + gw / 4 + i * gw / 2, gy - 7, i ? ROSA : AZUL, 'center'); });
  if (S.ph >= 0) { const q = ABU.celda(S.ph, k), cx = gx + (q.x + .5) * c, cy = gy + (q.y + .5) * c; ctx.beginPath(); ctx.arc(cx, cy, Math.max(7, c * .75), 0, TAU); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke(); }
  L.rejilla = { x: gx, y: gy, c, cols, filas };
  /* los cromosomas: 22 pares, cada uno con la copia que vino del padre y la que vino de la madre, del largo de su
     mapa genético */
  const C = MAPA.h.length, hueco = kw / C, lw = clamp(hueco * .3, 1.5, 10), sep = lw >= 4 ? 2 : 1, largo = altoK - 16, yPie = ky + largo, pmax = Math.max(...Q.H.peso);
  for (let cr = 0; cr < C; cr++) {
    const len = largo * Q.H.peso[cr] / pmax, xc = kx + (cr + .5) * hueco;
    for (let copia = 0; copia < 2; copia++) {
      const s = gen.segs[copia][cr], x = copia ? xc + sep / 2 : xc - sep / 2 - lw;
      for (let i = 0; i < s.own.length; i++) {
        const a = s.ini[i], b = i + 1 < s.ini.length ? s.ini[i + 1] : 1, es = s.own[i] === S.ph;
        ctx.globalAlpha = S.ph >= 0 && !es ? .38 : 1; ctx.fillStyle = es ? AMBAR : tono(s.own[i], k);
        ctx.fillRect(x, yPie - len + a * len, lw, Math.max(es ? 1.5 : .5, (b - a) * len));
      }
    }
    ctx.globalAlpha = 1;
    if (hueco >= 19 || cr % 2 === 0 && hueco >= 9) { fuente(PX); rotulo(String(cr + 1), xc, yPie + 12, TENUE, 'center'); }
  }
  { const s = elQueCabe([T.ui['cv.cromosomas'], T.ui['cv.cromosomas.corto']], PX, 600, kw - 4); if (s) { fuente(PX, 600); rotulo(s, kx + 1, ky - 8, TENUE); } }
  L.cromo = { x: kx, hueco, lw, sep, yPie, largo, pmax };
}

function draw(t) {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'cuenta') dibCuenta(); else if (S.vista === 'herencia') dibHerencia(); else if (S.modo === 'real') dibReal(); else dibPueblo(t);
}

/* ---------- interfaz: controles y lectura ---------- */
const rg = $('#r-g'), ra = $('#r-a'), rn = $('#r-n'), rk = $('#r-k');
function montarControles() {
  rg.min = G.min; ra.min = ANOS.min; ra.max = ANOS.max; rn.min = NACE.min; rn.max = NACE.max; rn.step = NACE.paso; rk.min = HERENCIA.min; rk.max = HERENCIA.max;
  $('#s-tam').innerHTML = PUEBLO.tam.map(n => `<button type="button" data-v="${n}" aria-pressed="false">${n}</button>`).join('');
  $('#s-alc').innerHTML = PUEBLO.alcance.map(a => `<button type="button" data-v="${a.id}" aria-pressed="false">${esc(T.ui['alc.' + a.id])}</button>`).join('');
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = o.z && T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3>${z ? `<span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span>` : ''}<p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* esos dos párrafos llevan un enlace, que se perdería */
}
const seg = (sel, v) => { for (const b of $$(sel + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
const nombreDe = id => { const p = PERS[id]; return T.f.vida(T.real[id].n, p.n, p.m); };
const enEntrada = () => S.g === G.def && S.a === ANOS.def && S.n === NACE.def && Math.abs(zMeta() - EJE.cerca) < 1;
const haySel = () => S.vista === 'herencia' ? S.ph >= 0 : S.vista === 'pueblo' && (S.modo === 'real' ? S.k > 0 : S.pa >= 0);

/* Lo que dice la lectura: la entrada, el titular y el detalle, cada uno de más largo a más corto. Donde tienen el sitio
   contado (abuelos-styles.css) se pone lo más largo que quepa entero, que una frase cortada por la mitad no dice nada. Las
   frases las arman los textos. */
function lecCuenta() {
  const g = S.g, p = ABU.puestos(g), pob = ABU.poblacion(TAB, anoG(g)), f = fechaG(g);
  const [cp, dep] = g <= 40 ? [F.num(ABU.exacto(g)), false] : cuenta(p), v = ABU.veredicto(p, pob);
  let juicio, corto;
  if (v < 0) { const r = pob.lo / p; juicio = r < 2 ? T.ui['v.justo'] : T.f.caben(T.f.porPuesto(...cuenta(redondo(r, 2)))); corto = T.ui[r < 2 ? 'v.justo' : 'v.caben.corto']; }
  else if (!v) { juicio = T.ui['v.duda']; corto = T.ui['v.duda.corto']; }
  else { const r = p / pob.hi; juicio = r < 2 ? T.ui['v.nocaben'] : T.f.noCaben(T.f.porPersona(...cuenta(redondo(r, 2)))); corto = T.ui['v.nocaben.corto']; }
  return T.f.lecCuenta(g, T.gen[g] || '', T.f.hacia(f[0], f[1]), T.f.puestos(cp, dep), gente(pob), juicio, corto, p > NACIDOS.n ? T.ui['v.nacidos'] : '', Q.sinLeyenda ? T.ui['lec.mundo'] : '');
}
function lecPueblo() {
  if (S.modo === 'real') {
    const s = S.k && SITIO[S.k], ult = ARB.porGen[REAL.gen], raiz = T.real[REAL.raiz].c;
    if (!s) return T.f.lecReal(nombreDe(REAL.raiz), raiz, ARB.total, ARB.distintas, REAL.gen, ult.puestos, ult.personas);
    return s.g ? T.f.lecPersona(nombreDe(s.id), T.real[s.id].c, ARB.veces[s.id], ARB.total, raiz) : T.f.lecRaiz(nombreDe(s.id), raiz);
  }
  const LN = Q.LN, n = Q.P.n, U = LN.U;
  if (Q.C) return T.f.lecDos(S.pa + 1, S.pb + 1, Q.C.primero, Q.C.iguales, PUEBLO.gen);
  if (Q.A) { const r = repite(Q.A); return T.f.lecUno(S.pa + 1, n, r, r && Q.A.cuenta[r], r && 2 ** r, U, U && LN.todos[U], PUEBLO.gen); }
  return T.f.lecPueblo(n, LN.T, U, U && LN.todos[U], U && n - LN.todos[U], PUEBLO.gen);
}
function lecHerencia() {
  const k = S.kh, gen = Q.gen, n = 2 ** k, con = gen.ids.length, quien = T.gen[k] || '';
  if (S.ph >= 0) {
    const i = lugar(gen.ids, S.ph), lado = T.ui[S.ph < n / 2 ? 'lado.p' : 'lado.m'];
    return i < 0 ? T.f.lecAntNada(lado) : T.f.lecAnt(lado, gen.trozos[i], parte(gen.parte[i]));
  }
  let max = 0, min = 1; for (const x of gen.parte) { if (x > max) max = x; if (x < min) min = x; }
  if (con === n) return parte(min) === parte(max) ? T.f.lecHerenciaIgual(k, quien, F.num(String(n)), parte(max)) : T.f.lecHerenciaTodos(k, quien, F.num(String(n)), parte(min), parte(max));
  return T.f.lecHerencia(k, quien, F.num(String(n)), F.num(String(con)), F.num(String(n - con)), F.num(String(Math.round(MEDIA[k]))), parte(max));
}
const lectura = () => S.vista === 'cuenta' ? lecCuenta() : S.vista === 'pueblo' ? lecPueblo() : lecHerencia();
const ponerLectura = f => { if (S.lec) for (const k in LEC) txt(LEC[k], f(S.lec[k], LEC[k])); };
/* de cada parte, la versión más larga que cabe entera; si no cabe ninguna, la más corta */
const ajustarLectura = () => ponerLectura((vs, el) => vs.find(v => { txt(el, v); return el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 2; }) ?? vs[vs.length - 1]);
/* A quien no ve el dibujo se le dice la lectura entera, cuando el cambio se asienta. La frase de antes se borra en el acto:
   en la región no puede quedar una cifra que ya no está en pantalla. Y pasado un momento se vacía, que la lectura se
   puede leer en su sitio. Al abrir la página no se dice nada, que la lectura ya está ahí. */
function decir(frase) {
  if (frase === S.dicho) return;
  const voz = $('#live'); S.dicho = frase; clearTimeout(S.voz); txt(voz, '');
  if (S.listo) S.voz = setTimeout(() => { txt(voz, frase); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}

function pintar() {
  body.dataset.modo = S.modo;
  if (S.vista === 'cuenta') {
    const z = zMeta(), f = fechaG(S.g);
    rg.max = gVista(z); rg.value = S.g; txt($('#o-g'), String(S.g)); rg.setAttribute('aria-valuetext', T.f.cvGen(S.g, T.f.ano(f[0], f[1])));
    ra.value = S.a; txt($('#o-a'), T.f.anos(S.a)); ra.setAttribute('aria-valuetext', T.f.anos(S.a));
    rn.value = S.n; txt($('#o-n'), String(S.n));
    seg('#s-vista', Math.abs(z - EJE.cerca) < 1 ? 'cerca' : Math.abs(z - EJE.lejos) < 1 ? 'lejos' : '');
    /* esa fecha, en «Hace cuánto»: su línea, centrada en los años que hace */
    aTiempo.href = TIEMPO_BASE + '#linea&c=' + (Math.round(L10(AHORA - anoG(S.g)) * 1000) / 1000) + '&z=1.2';
  } else if (S.vista === 'pueblo') { seg('#s-modo', S.modo); seg('#s-tam', String(S.tam)); seg('#s-alc', S.alc); }
  else { rk.value = S.kh; txt($('#o-k'), String(S.kh)); }
  $('#b-quitar').hidden = !haySel(); $('#b-cero').hidden = S.paso >= 0 || enEntrada();
  /* la lectura solo se vuelve a ajustar si dice otra cosa (o si cambia la disposición: measure) */
  const l = lectura(); if (JSON.stringify(l) !== JSON.stringify(S.lec)) { S.lec = l; ajustarLectura(); }
  decir([l.a[0], l.t[0], l.d[0]].filter(Boolean).join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; body.dataset.modo = S.modo;
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.className = v === 'cuenta' ? 'lado' : 'dedo';
  if (v !== 'cuenta') A.on = false;
  derivar(); pintar(); measure(); recalc();
}
function setModo(m) { S.modo = m === 'pueblo' ? 'pueblo' : 'real'; S.rev = 0; body.dataset.modo = S.modo; derivar(); pintar(); measure(); recalc(); }
/* suelta lo elegido en la sala que se ve */
function soltar() {
  if (S.vista === 'herencia') S.ph = -1; else if (S.vista === 'pueblo') { if (S.modo === 'real') S.k = 0; else { S.pa = S.pb = -1; S.rev = 0; } }
  recalc();
}
/* la sala 1, como se abre: el botón se esconde al cumplir, y el foco, si lo tenía, pasa al mando de la generación */
function reponer() {
  S.g = G.def; S.a = ANOS.def; S.n = NACE.def;
  if (document.activeElement === $('#b-cero')) rg.focus({ preventScroll: true });
  irZ(EJE.cerca, true);
}
/* una persona del pueblo de hoy: la primera que se toca es una; la segunda, la otra; con dos ya elegidas, se empieza
   de nuevo. Con `mover`, cambia la última elegida (es lo que hace arrastrar y lo que hacen las flechas). */
function tocarPersona(j, mover) {
  j = clamp(j, 0, S.tam - 1);
  if (mover) { if (S.pb >= 0) { if (j !== S.pa) S.pb = j; } else S.pa = j; S.rev = 0; }
  else {
    if (S.pa < 0 || S.pb >= 0) { S.pa = j; S.pb = -1; } else if (j !== S.pa) S.pb = j; else return;
    S.rev = reduced ? 0 : performance.now();
  }
  recalc();
}
function tirada() {
  if (S.vista === 'herencia') { S.semh = S.semh % HERENCIA.semillas + 1; S.ph = -1; }
  else if (S.vista === 'pueblo') { if (S.modo !== 'pueblo') return setModo('pueblo'); S.sem = S.sem % PUEBLO.semillas + 1; S.rev = 0; }
  else return;
  recalc();
}
/* las flechas: en la sala 1, la generación de antes o la de después, como en el dibujo (lo antiguo, al principio); en
   el árbol de verdad, el puesto de al lado; en el pueblo, la persona de al lado; en la sala 3, la generación */
function lados(d) {
  if (S.vista === 'cuenta') return ponG(S.g - d);
  if (S.vista === 'herencia') { S.kh = clamp(S.kh + d, HERENCIA.min, HERENCIA.max); S.ph = -1; return recalc(); }
  if (S.modo === 'real') { const g = S.k ? SITIO[S.k].g : 1, n = 2 ** g; S.k = S.k ? n + (S.k - n + d + n) % n : d > 0 ? 2 : 3; return recalc(); }
  tocarPersona(S.pa < 0 ? Math.floor(S.tam / 2) : ((S.pb >= 0 ? S.pb : S.pa) + d + S.tam) % S.tam, true);
}
/* arriba y abajo: en la sala 1, acercar y alejar; en el árbol de verdad, a los padres o al hijo; en el pueblo, pasar
   de una persona elegida a la otra; en la sala 3, de un antepasado con ADN al siguiente */
function vertical(d) {
  if (S.vista === 'cuenta') return acercar(d > 0 ? 1 / 1.5 : 1.5);
  if (S.vista === 'herencia') {
    const ids = Q.gen.ids, i = S.ph < 0 ? (d > 0 ? -1 : 0) : lugar(ids, S.ph);
    S.ph = ids[((i < 0 && S.ph >= 0 ? 0 : i + d) + ids.length) % ids.length]; return recalc();
  }
  if (S.modo === 'real') { S.k = !S.k ? 1 : d > 0 ? (SITIO[2 * S.k] ? 2 * S.k : S.k) : Math.max(1, S.k >> 1); return recalc(); }
  if (S.pa < 0) return tocarPersona(Math.floor(S.tam / 2), true);
  if (S.pb < 0) { S.pb = (S.pa + Math.floor(S.tam / 2)) % S.tam; S.rev = 0; return recalc(); }
  [S.pa, S.pb] = [S.pb, S.pa]; S.rev = 0; recalc();
}

/* ---------- recorrido guiado ---------- */
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
function cerrar() { for (const d of $$('dialog[open]')) d.close(); }
/* Mientras dura, lo que el visitante tenía en las tres salas se guarda aparte, y vuelve al cerrarlo, a mitad o al final */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], antes = S.vista, nuevo = S.paso < 0;
  if (nuevo) S.mio = { vista: S.vista, g: S.g, a: S.a, n: S.n, z: zMeta(), modo: S.modo, k: S.k, tam: S.tam, alc: S.alc, sem: S.sem, pa: S.pa, pb: S.pb, kh: S.kh, semh: S.semh, ph: S.ph };
  S.paso = i;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  $('#c-primos').hidden = !p.primos; if (p.primos) $('#c-primos').href = PRIMOS_BASE + '#' + p.primos;
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); cerrar();
  if (p.vista === 'cuenta') {
    S.a = ANOS.def; S.n = NACE.def; S.g = p.g;
    const z = p.z === 'lejos' ? EJE.lejos : p.z === 'cerca' ? EJE.cerca : p.z;
    if (antes === 'cuenta' && !reduced) { A.z0 = S.z; A.z1 = z; A.t0 = performance.now(); A.on = Math.abs(z - S.z) > 1; if (!A.on) S.z = z; } else { S.z = z; A.on = false; }
  } else if (p.vista === 'pueblo') {
    S.modo = p.modo;
    if (p.modo === 'real') S.k = p.k || 0;
    else { S.tam = PUEBLO.tamDef; S.alc = p.alc || PUEBLO.alcance[0].id; S.sem = PUEBLO.semilla; S.pa = p.pa == null ? -1 : p.pa; S.pb = p.pb == null ? -1 : p.pb; S.rev = S.pa >= 0 && !reduced ? performance.now() : 0; }
  } else { S.kh = p.k; S.semh = HERENCIA.semilla; S.ph = -1; }
  setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1, rev: 0 }); A.on = false;
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
function irSala(v) { cerrarRecorrido(true); setVista(v); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre en ella. Va en el hash (#cuenta&g=40), y solo
   ahí: la dirección sin hash abre siempre la misma escena, la del cruce. Cada sala escribe lo suyo y nada de las otras; lo
   que un enlace trae de otra no cuenta, y lo que falta o no vale lo pone la escena de partida, también en la dirección.
   Sala 1: g, la generación; a, los años por generación; n, el año de nacimiento; z, los años que abarca el eje («lejos»,
   todo lo que hay). Sala 2: k, el puesto elegido del árbol de verdad; o m=pueblo y, del pueblo, t, d y s, el tamaño, el
   alcance y la tirada, y p y q, las personas elegidas, contadas desde 1. Sala 3: h, la generación; r, la tirada; x, el
   antepasado elegido. Los identificadores no se traducen. */
function estado() {
  const p = [S.vista], pon = (k, v, def) => { if (v !== def) p.push(k + '=' + v); };
  if (S.vista === 'cuenta') {
    const z = zMeta();
    pon('g', S.g, G.def); pon('a', S.a, ANOS.def); pon('n', S.n, NACE.def);
    if (Math.abs(z - EJE.cerca) >= 1) pon('z', Math.abs(z - EJE.lejos) < 1 ? 'lejos' : Math.round(z));
  } else if (S.vista === 'herencia') { pon('h', S.kh, HERENCIA.def); pon('r', S.semh, HERENCIA.semilla); pon('x', S.ph, -1); }
  else if (S.modo === 'real') pon('k', S.k, 0);
  else {
    pon('m', S.modo); pon('t', S.tam, PUEBLO.tamDef); pon('d', S.alc, PUEBLO.alcance[0].id); pon('s', S.sem, PUEBLO.semilla);
    pon('p', S.pa + 1, 0); pon('q', S.pb + 1, 0);
  }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.assign(Object.create(null), { vista: v });
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* un entero escrito con cifras y dentro de sus límites; si no, lo de siempre */
const entero = (v, a, b, def) => v != null && /^\d{1,6}$/.test(v) && +v >= a && +v <= b ? +v : def;
function aplicar(o) {
  const si = x => x ? o : {}, c = si(o.vista === 'cuenta'), p = si(o.vista === 'pueblo' && o.m === 'pueblo'), h = si(o.vista === 'herencia');
  S.vista = o.vista; A.on = false; S.rev = 0;
  S.a = entero(c.a, ANOS.min, ANOS.max, ANOS.def);
  S.n = entero(c.n, NACE.min, NACE.max, NACE.def); if ((S.n - NACE.min) % NACE.paso) S.n = NACE.def;
  S.z = c.z === 'lejos' ? EJE.lejos : entero(c.z, EJE.min, EJE.lejos, EJE.cerca);
  S.g = entero(c.g, G.min, gTope(), G.def); if (S.g > gVista(S.z)) S.z = zPara(S.g);     /* que la generación del enlace se vea */
  S.modo = p.m || 'real';
  S.k = entero(si(o.vista === 'pueblo' && S.modo === 'real').k, 1, 2 ** (REAL.gen + 1) - 1, 0);
  S.tam = entero(p.t, 0, 1e5, PUEBLO.tamDef); if (!PUEBLO.tam.includes(S.tam)) S.tam = PUEBLO.tamDef;
  S.alc = p.d != null && p.d in ALC ? p.d : PUEBLO.alcance[0].id;
  S.sem = entero(p.s, 1, PUEBLO.semillas, PUEBLO.semilla);
  S.pa = entero(p.p, 1, S.tam, 0) - 1; S.pb = S.pa >= 0 ? entero(p.q, 1, S.tam, 0) - 1 : -1; if (S.pb === S.pa) S.pb = -1;
  S.kh = entero(h.h, HERENCIA.min, HERENCIA.max, HERENCIA.def);
  S.semh = entero(h.r, 1, HERENCIA.semillas, HERENCIA.semilla);
  S.ph = entero(h.x, 0, 2 ** S.kh - 1, -1);
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() { S.guardar = 0; const s = estado(); if (s !== S.hash) escribirHash(s); }
function escribirHash(s) { S.hash = s; try { history.replaceState(null, '', '#' + s); } catch (e) {} }
/* la dirección pasa a decir lo que se ve: lo que pedía (pide) podía traer algo que no vale, o de otra sala */
function corregirHash(pide) { const s = estado(); S.hash = s; if (pide !== s) escribirHash(s); }
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = leer(s); if (!s || s === S.hash) return;
  if (o) { cerrar(); cerrarRecorrido(true); aplicar(o); setVista(S.vista); }      /* un enlace que llega cierra lo que tape lo que trae */
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia, mientras el eje viaja de una amplitud a otra y mientras se encienden las filas del
   pueblo. Con movimiento reducido no hay viaje ni encendido: todo salta. */
const suave = s => s * s * (3 - 2 * s);
function frame(t) {
  if (A.on) {
    const s = (t - A.t0) / EJE.ms;
    if (s >= 1) { S.z = A.z1; A.on = false; pintar(); }
    else S.z = A.z0 * (A.z1 / A.z0) ** suave(Math.max(0, s));
    S.dirty = true;
  }
  if (S.dirty) { S.dirty = false; draw(t); }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* Sala 1: tocar o arrastrar elige la generación que cae bajo el dedo; dos dedos, o la rueda, acercan y alejan el eje,
   que no suelta el año de nacimiento. Sala 2: en el árbol de verdad, un toque elige un puesto; en el pueblo, un toque
   elige una persona de hoy (la columna que se toca) y arrastrar la cambia. Sala 3: un toque elige un antepasado, en
   la rejilla o en un trozo de cromosoma. El toque se atiende al levantar el dedo (más abajo, lo que el navegador manda
   detrás). */
const dedos = new Map(); let gesto = null, atendido = 0;                      /* atendido: cuándo atendió el visor el último toque */
const tocado = (x, y) => { for (let i = HIT.length - 1; i >= 0; i--) { const h = HIT[i]; if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) return h.id; } return 0; };
const genEn = x => { const c = L.cuenta; return c ? Math.round((S.n - (c.x0 + (x - c.x) / c.w * S.z)) / S.a) : S.g; };
const personaEn = x => { const p = L.pueblo; return p ? clamp(Math.floor((x - p.x0) / p.cw), 0, p.n - 1) : 0; };
/* el antepasado que hay bajo un punto de la sala 3: una casilla de la rejilla o un trozo de cromosoma; −1, nada */
function antepasadoEn(x, y) {
  const r = L.rejilla, c = L.cromo, k = S.kh;
  if (r) { const cx = Math.floor((x - r.x) / r.c), cy = Math.floor((y - r.y) / r.c); if (cx >= 0 && cx < r.cols && cy >= 0 && cy < r.filas) return ABU.deCelda(cx, cy, k); }
  if (!c) return -1;
  const cr = Math.floor((x - c.x) / c.hueco); if (cr < 0 || cr >= MAPA.h.length) return -1;
  const xc = c.x + (cr + .5) * c.hueco, len = c.largo * Q.H.peso[cr] / c.pmax, pos = (y - (c.yPie - len)) / len;
  if (pos < 0 || pos > 1 || Math.abs(x - xc) > c.sep / 2 + c.lw + 3) return -1;
  const s = Q.gen.segs[x < xc ? 0 : 1][cr]; let i = 0; while (i + 1 < s.ini.length && s.ini[i + 1] <= pos) i++;
  return s.own[i];
}
function empezarGesto() {
  const p = [...dedos.values()];
  if (p.length === 1) gesto = { x: p[0].x, y: p[0].y, movido: gesto ? gesto.movido : false };
  else if (p.length >= 2) gesto = { dos: true, d: Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)), z: S.z, movido: true };
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  stage.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (dedos.size === 1) gesto = null;
  empezarGesto(); quitarPista();
});
stage.addEventListener('pointermove', e => {
  if (!dedos.has(e.pointerId) || !gesto) return;
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const p = [...dedos.values()];
  if (gesto.dos && p.length >= 2) { if (S.vista === 'cuenta') irZ(gesto.z * gesto.d / Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y))); }
  else if (!gesto.dos) {
    if (!gesto.movido && Math.hypot(e.clientX - gesto.x, e.clientY - gesto.y) < 6) return;
    gesto.movido = true;
    if (S.vista === 'cuenta') ponG(genEn(e.clientX));
    else if (S.vista === 'pueblo' && S.modo === 'pueblo') tocarPersona(personaEn(e.clientX), true);
  }
});
function finGesto(e) {
  if (!dedos.has(e.pointerId)) return;
  dedos.delete(e.pointerId);
  if (dedos.size) return empezarGesto();
  const g = gesto; gesto = null;
  if (!g || g.movido || e.type === 'pointercancel') return;
  const f = document.activeElement; if (f && f !== body) f.blur();           /* lo que haría el «mousedown» que se anula más abajo */
  const x = e.clientX, y = e.clientY;
  if (S.vista === 'cuenta') ponG(genEn(x));
  else if (S.vista === 'herencia') { S.ph = antepasadoEn(x, y); recalc(); }
  else if (S.modo === 'real') { S.k = tocado(x, y); recalc(); }
  else tocarPersona(personaEn(x));
  atendido = performance.now();
}
stage.addEventListener('pointerup', finGesto); stage.addEventListener('pointercancel', finGesto);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede no estar ya
   el visor: el pie crece cuando la lectura se alarga o aparece «Soltar», y ese click pulsaría el botón o el enlace que
   quedara bajo el dedo. El visor ya ha atendido el toque, así que anula lo que el navegador iba a mandar detrás
   («preventDefault» en el «touchend»). Por si un navegador no hace caso, el click que llegue sin otro toque de por
   medio y no caiga en el visor se descarta. Atender el toque en un «click» del visor ahorraría todo esto, pero el
   visor ocupa toda la ventana y, con ese listener, el navegador deja de corregir el toque que cae junto a un botón. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);
stage.addEventListener('wheel', e => {
  if (S.vista !== 'cuenta') return;
  e.preventDefault(); quitarPista();
  irZ(S.z * Math.exp(clamp(e.deltaY, -120, 120) * .0022));
}, { passive: false });

const VISTA_TECLA = { 1: 'cuenta', 2: 'pueblo', 3: 'herencia' };
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { if ($('dialog[open]')) cerrar(); else if (S.paso >= 0) cerrarRecorrido(); else soltar(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || tag === 'input') return;
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') lados(k === 'ArrowRight' ? 1 : -1);
  else if (k === 'ArrowUp' || k === 'ArrowDown') vertical(k === 'ArrowUp' ? 1 : -1);
  else if (k === '+' || k === '-') { if (S.vista === 'cuenta') acercar(k === '+' ? 1 / 1.5 : 1.5); }
  else if (k === 'm') { if (S.vista === 'cuenta') irZ(Math.abs(zMeta() - EJE.lejos) < 1 ? EJE.cerca : EJE.lejos, true); else if (S.vista === 'pueblo') setModo(S.modo === 'real' ? 'pueblo' : 'real'); }
  else if (k === 't') tirada();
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
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v) f(b.dataset.v); }); }
alPulsar('#s-vista', v => irZ(EJE[v], true));
alPulsar('#s-modo', setModo);
alPulsar('#s-tam', v => { S.tam = +v; S.pa = S.pb = -1; S.rev = 0; recalc(); });
alPulsar('#s-alc', v => { S.alc = v; S.rev = 0; recalc(); });
/* el mando de la generación va al revés, como el dibujo: lo antiguo, al principio. Sus flechas se atienden aquí para
   que hagan lo mismo en todos los navegadores */
rg.addEventListener('input', () => { S.g = +rg.value; recalc(); });
rg.addEventListener('keydown', e => { const d = { ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); S.g = clamp(S.g + d, G.min, gVista(zMeta())); recalc(); });
ra.addEventListener('input', () => { S.a = +ra.value; recalc(); });
rn.addEventListener('input', () => { S.n = +rn.value; recalc(); });
rk.addEventListener('input', () => { S.kh = +rk.value; S.ph = -1; recalc(); });
$('#b-tirada').addEventListener('click', tirada);
$('#b-tirada3').addEventListener('click', tirada);
$('#b-quitar').addEventListener('click', soltar);
$('#b-cero').addEventListener('click', reponer);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Lo primero que se puede hacer. Solo en la escena de partida: quien llega por un enlace ya sabe a qué viene. Se va con el
   primer cambio, o al rato, y no queda en la página */
let hint = $('#hint');
function quitarPista(ya) {
  if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; }
  h.classList.add('off'); setTimeout(() => h.remove(), 800);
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
/* cuando llegan las tipografías de verdad, ni los anchos medidos con las de respaldo ni lo que cupo con ellas valen */
if (document.fonts) {
  const otraLetra = () => { ANCHOS = new Map(); measure(); };
  if (document.fonts.ready) document.fonts.ready.then(otraLetra);
  if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', otraLetra);
}
(function start() {
  montarControles(); const pide = location.hash.slice(1), o = leer(pide);
  if (o) aplicar(o); if (pide) quitarPista(true);
  setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
