(function () {
'use strict';
const TAU = Math.PI * 2, lg = PRI.lg;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los números los escribe la base compartida (base-fmt.js), en el idioma del archivo de textos. Una fecha se guarda en
   millones de años y en una frase va en el escalón de cada idioma («1 707 millones de años», «1.707 billion years»: fmtMa),
   con las cifras con las que la publica su fuente; el instante del viaje, que no es de ninguna fuente, con dos cifras. En el
   dibujo, en «El camino» y en la lectura donde no cabe de otra manera va en la unidad de la regla, Ma, en los dos. */
const F = BASEFMT(T.lang), prose = F.prose;
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1), minus = s => s.charAt(0).toLowerCase() + s.slice(1);
const ma = (x, d) => F.num(d == null ? String(x) : x.toFixed(d));
const redondo = (x, n) => Number(x.toPrecision(n));
/* con cuántos decimales da sus fechas el estudio de una estimación, si los datos lo dicen: el cero final también es
   una cifra («48,10» y no «48,1») */
const dec = e => FUENTES[e.f].d;
const enFrase = e => F.fmtMa(e.r || [e.v], dec(e));
const cuando = e => { const [c, u] = enFrase(e); return e.r ? T.f.entre(c[0], c[1], u) : T.f.hacia(c[0], u); };
/* la segunda fecha de una frase calla «de años», que se acaba de decir, pero no su escalón: «hace entre 330 y 299 millones de
   años; […], hace entre 2 386 y 1 958 millones». Y las dos en breve, con un guion en vez de «entre … y …» */
const cuandoCorto = e => { const [c, , p] = enFrase(e); return e.r ? T.f.entreCorto(c[0], c[1], p) : T.f.haciaCorto(c[0], p); };
const breve = e => { const [c, u] = enFrase(e); return e.r ? T.f.tramo(c[0], c[1], u) : T.f.hacia(c[0], u); };
const breveCorto = e => { const [c, , p] = enFrase(e); return e.r ? T.f.tramoCorto(c[0], c[1], p) : T.f.haciaCorto(c[0], p); };
/* una fecha de un solo número, en la frase que la pide; y el instante del viaje */
const suelta = (frase, x, d) => { const [c, u] = F.fmtMa([x], d); return frase(c[0], u); };
const instante = t => suelta(T.f.hace, redondo(t, 2));
const corto = e => e.r ? T.f.cvEntre(ma(e.r[0], dec(e)), ma(e.r[1], dec(e))) : T.f.cvUno(ma(e.v, dec(e)));
const fuente = k => { const f = FUENTES[k]; return T.f.fuente(f.a, f.rev, f.ano); };

/* ---------- datos ---------- */
const ARB = PRI.arbol(SERES, CRUCES);
/* por id y sin prototipo, para que un enlace con a=constructor no pase por ser vivo */
const SER = Object.assign(Object.create(null), Object.fromEntries(SERES.map(s => [s.id, s])));
const TINTE = Object.fromEntries(GRUPOS.map(g => [g.id, g.tinte]));
const tinteDe = id => TINTE[SER[id].g];
const nivelDe = id => T.cert[ARB.nodo[id].z][0];                              /* el nivel de certeza de la fecha de un cruce */
const nombre = id => T.seres[id].n, Nombre = id => mayus(nombre(id));
/* cada cruce con su sitio en la regla (en log₁₀ de Ma): lc, donde se coloca; lv y lj, los extremos de su mancha */
const NODO = Object.create(null);
for (const c of CRUCES) { const f = ARB.fecha(c.id); NODO[c.id] = { c, id: c.id, t: f.c, lc: lg(f.c), lv: lg(f.v), lj: lg(f.j) }; }
/* los sucesos de «Hace cuánto» que caen en la regla (los pone el ensamblado, con las fechas de allí) */
const HI = HITOS.map(h => Object.assign({}, h, { lc: lg(h.c), lv: lg(h.v), lj: lg(h.j) })).sort((a, b) => a.prio - b.prio || b.c - a.c);
const L0 = lg(EJE.min), L1 = lg(EJE.max), TODO = PRI.limitar(0, 99, EJE);
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', ACENTO = '#ffd166', NEUTRO = '#d3d8f3';
const FONDO = getComputedStyle(body).backgroundColor || '#05081a';     /* el del fondo de la página: tapa lo que queda bajo una mancha o un rótulo */
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'primos:estado', CLAVE_ANADIDO = 'primos:anadido';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* quién se une en un paso del camino: sus nombres si son uno o dos; si no, el de su rama, dicho llano */
const quienSeUne = p => p.hojas.length === 1 ? nombre(p.hojas[0]) : p.hojas.length === 2 ? T.f.par(nombre(p.hojas[0]), nombre(p.hojas[1])) : T.cruces[p.rama].g || T.cruces[p.rama].n;
const pasos = (desde, hasta) => ARB.camino(desde, hasta).map(p => Object.assign(p, { c: NODO[p.cruce].t, lc: NODO[p.cruce].lc }));

/* ---------- imágenes ---------- */
/* Llegan al final del archivo, cada una en su <script>, que llama a FOTO(id, base64). Hasta entonces, y para siempre en
   los seres vivos que aún no tienen imagen, se dibuja el icono de su tipo. */
const IMG = Object.create(null), SRC = Object.create(null);
const trazados = new Map();
const trazado = d => { let p = trazados.get(d); if (!p) { p = new Path2D(d); trazados.set(d, p); } return p; };
const svgIcono = k => { const o = ICONOS[k]; return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (o.f ? `<path d="${o.f}" fill="currentColor" fill-rule="evenodd"/>` : '') + (o.s ? `<path d="${o.s}" fill="none" stroke="currentColor" stroke-width="${o.w || 1.8}" stroke-linecap="round" stroke-linejoin="round"/>` : '') + '</svg>'; };
const figura = (id, col) => `<span class="fig" style="--c:${col || tinteDe(id)}">${SRC[id] ? `<img src="${SRC[id]}" alt="">` : svgIcono(SER[id].ico)}</span>`;
window.FOTO = (id, b64) => {
  const im = new Image();
  im.onload = () => { IMG[id] = im; SRC[id] = im.src; S.dirty = true; seresVistos = ''; if (S.listo) pintar(); };
  im.src = 'data:image/avif;base64,' + b64;
};

/* ---------- estado ---------- */
/* enc y trio: los seres vivos elegidos en cada sala (en la 1, de dos a TOPE). resp: en la sala 2, la pareja
   respondida ([i, j], posiciones en trio), «ver» si se enseña sin preguntar, o null si aún no se ha respondido. c y z:
   el centro de lo que se ve de la regla y las décadas que abarca. p: cuánto se ha viajado, de 0 (hoy) a 1 (el
   antepasado). red: se dibuja además el hilo de la mitocondria (solo en el recorrido). mio: con el recorrido abierto, lo
   que se veía al empezarlo. lec: lo que puede decir la lectura, de más largo a más corto; larga: la primera, dicha entera,
   si la hay; desde: cuál de ellas es la primera que puede salir (measure); inv: la invitación a añadir que la acompaña, si
   toca, también de larga a corta. frase: lo que se le ha dicho, o se le va a decir, a quien no ve la pantalla. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  enc: INICIO.encuentro.slice(), trio: INICIO.trio.slice(), resp: null, nTrio: 0,
  c: TODO.c, z: TODO.z, p: 1, red: false,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, voz: 0, frase: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
  lec: null, larga: '', inv: [], desde: 0,
};
const AN = { on: false, c0: 0, z0: 0, c1: 0, z1: 0, t0: 0 };    /* el paso de un encuadre a otro */
const VJ = { on: false, t0: 0, p0: 0, ms: 1 };                  /* el viaje en marcha */
const G = { top: 0, bot: 1, xL: 0, xR: 1 };                     /* el hueco entre la cabecera y el pie */
const L = { d: null };                                          /* dónde va el dibujo */
const FILA = Object.create(null);                               /* la altura a la que se dibuja ahora cada ser vivo */
let HIT = [];                                                   /* qué hay en cada sitio de la pantalla, para tocarlo */
/* lo que se deduce del estado: hojas, los seres vivos a la vista; filas, en qué orden van; cruces, los que se dibujan,
   del más reciente al más antiguo, cada uno con las dos ramas que junta (de) y el cruce en el que se une él (en); fin,
   el último; cam, quién se une a cada rama antes de su cruce; tronco, quién se une después del último */
let M = null;

/* ---------- modelo ---------- */
function derivar() {
  /* el árbol pequeño de los elegidos; el trío sin responder no enseña el suyo */
  const enc = S.vista === 'encuentro', ids = enc ? S.enc : S.trio, visto = enc || S.resp != null, a = ARB.inducido(ids);
  M = { hojas: ids.slice(), filas: visto ? a.filas : ids.slice(), cruces: visto ? a.cruces : [], fin: visto ? a.fin : null, tr: enc ? null : ARB.trio(ids[0], ids[1], ids[2]), cam: Object.create(null) };
  for (const c of M.cruces) for (const r of c.de) M.cam[r] = pasos(r, c.id);
  M.tronco = M.fin ? pasos(M.fin) : [];
  M.lFin = M.fin ? NODO[M.fin].lv + .012 : L0;                  /* hasta dónde llega el viaje: algo más allá de la mancha */
  M.acierto = S.vista === 'trio' && Array.isArray(S.resp) && S.resp.map(i => S.trio[i]).every(id => M.tr.par.includes(id));
  M.conRed = S.red && enc && ids.length === 2 && ids.includes(RED.a) && ids.includes(RED.de);
  for (const k in FILA) if (!ids.includes(k.replace('>', ''))) delete FILA[k];    /* quien ya no está no guarda su altura */
}
/* En «El trío», hasta que se responde, los tres van del mismo color: el de su grupo diría cuáles dos van juntos. */
const colorDe = id => S.vista === 'trio' && S.resp == null ? NEUTRO : tinteDe(id);
/* lo último de cada cambio es volver a medir de cero; con un mando cogido o el viaje en marcha, al soltarlo o al llegar (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); }, () => VJ.on);
function recalc() { derivar(); S.dirty = true; if (S.listo) quitarPista(); pintar(); guardarLuego(); medirDeCero(); }
/* lleva la regla a otro encuadre; con `suave`, pasando por los intermedios */
function irA(c, z, suave) {
  const v = PRI.limitar(c, z, EJE);
  if (suave && !reduced && S.listo) { AN.c0 = S.c; AN.z0 = S.z; AN.c1 = v.c; AN.z1 = v.z; AN.t0 = performance.now(); AN.on = true; }
  else { S.c = v.c; S.z = v.z; AN.on = false; }
  S.dirty = true;
}
/* el encuadre de lo que se mira: de lo primero que pasa (el primer afluente o el primer cruce, con sus sombras) al
   último cruce; el trío sin responder, la regla entera, que no dé pistas */
function encuadre() {
  if (!M.fin) return TODO;
  let j = Infinity;
  for (const cr of M.cruces) { const c = ARB.nodo[cr.id]; j = Math.min(j, PRI.joven(c.e)); for (const q of c.o || []) j = Math.min(j, PRI.joven(q)); }
  for (const id of M.hojas) if (M.cam[id] && M.cam[id].length) j = Math.min(j, M.cam[id][0].c);
  return PRI.encuadre(j, ARB.fecha(M.fin).v, EJE);
}
function encuadrar(suave) { const v = encuadre(); irA(v.c, v.z, suave); }
/* adonde va la regla: su encuadre o, si está de camino a otro, el de llegada */
const destino = () => AN.on ? { c: AN.c1, z: AN.z1 } : { c: S.c, z: S.z };
/* pone en marcha el viaje desde hoy (o lo salta, con movimiento reducido o antes de arrancar) */
function viajar(ms) {
  if (reduced || !S.listo || !M.fin) { S.p = 1; VJ.on = false; return; }
  S.p = 0; VJ.on = true; VJ.p0 = 0; VJ.t0 = performance.now(); VJ.ms = ms || EJE.viaje;
}
/* cambia los seres vivos de la sala que se ve y empieza de nuevo: el viaje sale otra vez de hoy (más deprisa si son
   más de dos, que ya se ha visto), salvo que se pida llegar sin él (sinViaje: al quitar uno). Con más o menos filas
   el dibujo pide otro alto: se vuelve a medir */
function poner(ids, sinViaje) {
  const antes = M.hojas.length;
  if (S.vista === 'encuentro') S.enc = ids.slice(0, TOPE); else { S.trio = ids.slice(0, 3); S.resp = null; }
  derivar(); if (M.hojas.length !== antes) { pintar(); measure(); }
  encuadrar(true);
  if (sinViaje) { S.p = 1; VJ.on = false; } else viajar(ids.length > 2 ? EJE.viaje / 2 : 0);
  recalc();
}
function responder(i, j) {
  if (S.vista !== 'trio' || S.resp != null) return;
  S.resp = [i, j]; derivar(); encuadrar(true); viajar(EJE.viaje / 2); recalc();
}

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en primos-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y
   en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (primos-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan
   en la lista de su sala, más los de POR_FILA por cada ser vivo que pase de dos en la sala 1 (cada uno es una fila
   más). El tercero deja la lectura en dos líneas, y ahí no caben las fechas de tres seres vivos o más (S.larga): antes de
   darlo se prueba con ellas en la unidad de la regla, que ocupan menos (S.desde). Al cambiar de tamaño, de vista, de parada
   o de número de filas se empieza de cero, y también tras cada cambio (medirDeCero); si solo ha cambiado el alto del pie,
   que es la lectura (apretar === true), no se afloja, para que la interfaz no baile. En la disposición baja la cartela del
   recorrido no va encima del dibujo sino a su lado, en una columna que llega hasta el pie (--pie). */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { encuentro: [230, 215, 195, 170], trio: [250, 232, 212, 176] }, POR_FILA = [34, 30, 27, 24];
const minimo = i => MINIMO[S.vista][i] + (S.vista === 'encuentro' ? Math.max(0, S.enc.length - 2) * POR_FILA[i] : 0);
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) root.classList.remove(...APRIETO);
  if (S.lec) escribir(S.lec[0]);                                               /* el apuro se decide con la lectura entera (sin la invitación a añadir ni la versión larga, que no le quitan alto al dibujo), y después se ajusta */
  ajustarAnadir();
  S.desde = 0;
  APRIETO.some((c, i) => {
    const cabe = () => dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= minimo(i);
    if (cabe()) return true;
    if (c === 'ap3' && S.larga) { escribir(S.lec[S.desde = 1]); if (cabe()) return true; escribir(S.lec[S.desde = 0]); }
    root.classList.add(c);
  });
  ajustarAnadir();                                                             /* el último paso retira «Al azar» y deja más sitio en la fila */
  ajustarLectura();
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)];
  root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  G.top = top + 8; G.bot = Math.max(G.top + 60, bot - 6); G.xL = parseFloat(cs.paddingLeft) || 0;
  G.xR = lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0);
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  /* el dibujo: a la derecha, la columna de los seres vivos de hoy; el resto, la regla (xa, wa) */
  const d = { x: G.xL, y: G.top, w: G.xR - G.xL, h: G.bot - G.top };
  d.fig = S.mob || d.h < 250 ? 36 : d.h < 330 ? 46 : 58; d.xa = d.x; d.wa = Math.max(60, d.w - d.fig - 12);
  L.d = d;
  if (hint) hint.style.top = (S.mob || S.low ? G.bot - 46 : G.top + 6) + 'px';   /* donde menos tapa: arriba si hay sitio; si no, sobre la regla */
  bordes();
  S.dirty = true;
}

/* ---------- dibujo ---------- */
const fuenteCv = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
/* con halo, el texto lleva alrededor un borde del color del fondo, para que se lea encima de una línea */
function rotulo(s, x, y, col, al, base, halo) {
  ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic';
  if (halo) { ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = FONDO; ctx.strokeText(s, x, y); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function caja(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
/* el ancho de un texto con una fuente, medido una sola vez (hasta que llegan las tipografías de verdad) */
let ANCHOS = new Map();
function ancho(s, px, peso) { const k = px + '|' + peso + '|' + s; let w = ANCHOS.get(k); if (w === undefined) { fuenteCv(px, peso); w = ctx.measureText(s).width; ANCHOS.set(k, w); } return w; }
/* un ser vivo en un cuadro de lado s centrado en (x, y): su imagen entera o su icono */
function dibFigura(id, x, y, s) {
  const im = IMG[id];
  if (im) { const k = s / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; ctx.drawImage(im, x - w / 2, y - h / 2, w, h); return; }
  const o = ICONOS[SER[id].ico], k = s * .72 / 24;
  ctx.save(); ctx.translate(x - 12 * k, y - 12 * k); ctx.scale(k, k);
  ctx.fillStyle = ctx.strokeStyle = colorDe(id); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.f) ctx.fill(trazado(o.f), 'evenodd');
  if (o.s) { ctx.lineWidth = o.w || 1.8; ctx.stroke(trazado(o.s)); }
  ctx.restore();
}
/* Una rama, de derecha (hoy, xr) a izquierda (lo antiguo, xl): recta a la altura de su fila y, en los últimos k
   píxeles, una ese que la lleva a la altura del cruce. en(x): a qué altura va la rama en esa x. */
function rama(xr, yr, xl, yl, k) {
  const xk = Math.min(xr, xl + k), c1 = xk - (xk - xl) * .55, c2 = xl + (xk - xl) * .45;
  const bez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
  return {
    xl, xr, yl, yr,
    dib() { ctx.beginPath(); ctx.moveTo(xr, yr); ctx.lineTo(xk, yr); ctx.bezierCurveTo(c1, yr, c2, yl, xl, yl); ctx.stroke(); },
    en(x) {
      if (x >= xk) return yr; if (x <= xl) return yl;
      let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (bez(m, xk, c1, c2, xl) > x) a = m; else b = m; }
      return bez((a + b) / 2, yr, yr, yl, yl);
    },
  };
}

/* El dibujo. La regla es el logaritmo de los millones de años que hace: lo antiguo a la izquierda, y cada marca queda
   diez veces más atrás que la siguiente. A la derecha, hoy, están los seres vivos elegidos; de cada uno sale su
   linaje. Donde dos se juntan se dibuja la mancha del cruce: va del extremo más antiguo de su fecha al más reciente,
   a escala, y las ramas entran en ella sin tocarse, porque dentro no se sabe dónde se juntan. Un cruce cuya fuente no
   da margen es un aro; una cota, una mancha hueca de trazos; las otras estimaciones, sombras debajo. Con más de dos
   seres vivos el dibujo es el árbol pequeño de los elegidos: cada cruce junta dos ramas, que son un ser vivo o el
   tronco que sale de un cruce anterior, y su mancha va a media altura entre las dos. Los afluentes son los demás
   seres vivos del catálogo que se unen por el camino. Los rótulos no se pisan: cada uno apunta su caja y el
   siguiente solo se escribe si no cae sobre ninguna, así que van por orden de importancia; la fecha de un cruce,
   además, solo donde no la cruce una rama ni tape otra mancha. */
function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  const o = L.d, Lg = S.c + S.z / 2, X = l => o.xa + (Lg - l) / S.z * o.wa, px = o.wa / S.z;
  const xHoy = o.xa + o.wa, yR = o.y + o.h - 22, prieto = S.mob || o.h < 250;
  HIT = [];
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  const cajas = [], pisa = (x0, y0, x1, y1) => cajas.some(c => x0 < c[2] && x1 > c[0] && y0 < c[3] && y1 > c[1]);
  /* escribe s con el borde izquierdo en x0 y la línea de base en y, si cabe en el dibujo (a lo ancho y por arriba,
     donde está la cabecera) y no pisa otro rótulo */
  const pone = (s, x0, y, cuerpo, peso, col) => {
    const w = ancho(s, cuerpo, peso);
    if (x0 < o.xa + 1 || x0 + w > xHoy - 1 || y - cuerpo < o.y - 4 || pisa(x0 - 3, y - cuerpo, x0 + w + 3, y + 4)) return false;
    fuenteCv(cuerpo, peso); rotulo(s, x0, y, col, 'left', null, true); cajas.push([x0 - 3, y - cuerpo, x0 + w + 3, y + 4]); return true;
  };

  /* la regla: una marca por década y, entre ellas, las de 2 a 9; cifra en las décadas y, si hay sitio, en el 2 y el 5 */
  fuenteCv(11);
  const e0 = Math.floor(Lg - S.z) - 1, e1 = Math.ceil(Lg), wMax = ancho(T.f.regla(ma(2000)), 11, 500) + 12;
  ctx.lineWidth = 1;
  for (let e = e0; e <= e1; e++) for (let m = 1; m <= 9; m++) {
    const l = e + lg(m), x = X(l); if (x < o.xa - 1 || x > xHoy + 1 || l < L0 - 1e-9 || l > L1 + 1e-9) continue;
    const xr = Math.round(x) + .5;
    if (m === 1) { ctx.strokeStyle = 'rgba(255,255,255,.07)'; linea(xr, o.y + 2, xr, yR); }
    ctx.strokeStyle = m === 1 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.16)'; linea(xr, yR, xr, yR + (m === 1 ? 6 : 3));
    if (m === 1 ? px > wMax : (m === 2 || m === 5) && px * .3 > wMax) { const s = T.f.regla(ma(m * Math.pow(10, e))), ws = ancho(s, 11, 500); fuenteCv(11); rotulo(s, clamp(x - ws / 2, o.xa, xHoy - ws), yR + 18, TENUE); }
  }
  ctx.strokeStyle = 'rgba(255,255,255,.3)'; linea(Math.max(o.xa, X(L1)), yR + .5, xHoy, yR + .5);
  fuenteCv(11, 600); rotulo(T.ui['cv.hoy'], o.x + o.w, yR + 18, TENUE, 'right');

  /* los sucesos de «Hace cuánto»: una marca sobre la regla (una barra, si su fecha es un intervalo) y, si cabe, su nombre */
  const carriles = prieto ? 1 : 2, altoH = 14, yH = yR - 7;
  const vis = HI.filter(h => X(h.lc) > o.xa + 2 && X(h.lc) < xHoy - 2).map(h => { const w = ancho(h.n, 10.5, 500), x = X(h.lc); return { h, x, w, lx: clamp(x, o.xa + w / 2 + 2, xHoy - w / 2 - 2) }; });
  const donde = PRI.colocar(vis.map(v => ({ x: v.lx, w: v.w })), carriles, 6);
  vis.forEach((v, i) => {
    const k = donde[i], xa = X(v.h.lv), xb = X(v.h.lj), xr = Math.round(v.x) + .5;
    ctx.strokeStyle = 'rgba(153,162,204,.75)'; ctx.lineWidth = 1; linea(xr, yR - 5, xr, yR);
    if (xb - xa > 3) { ctx.lineWidth = 2; linea(Math.max(o.xa, xa), yR - 1.5, Math.min(xHoy, xb), yR - 1.5); ctx.lineWidth = 1; }
    if (k < 0) return;
    ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(153,162,204,.22)'; linea(xr, o.y + 4, xr, yH - (k + 1) * altoH + 2); ctx.setLineDash([]);
    fuenteCv(10.5); rotulo(v.h.n, v.lx, yH - k * altoH - 3, 'rgba(153,162,204,.9)', 'center');
    cajas.push([v.lx - v.w / 2 - 3, yH - k * altoH - 14, v.lx + v.w / 2 + 3, yH - k * altoH + 1]);
  });

  /* las filas: cada ser vivo, a su altura, que cambia poco a poco cuando cambia el orden. Si quedan muy juntas
     (denso), el nombre va más pequeño y pegado a su línea */
  const yT0 = o.y + 6, yT1 = yH - carriles * altoH - 8, n = M.filas.length, paso = clamp((yT1 - yT0) / n, 16, 104), yC = (yT0 + yT1) / 2;
  const denso = paso < 26, cNom = denso ? 11 : 12.5, dNom = denso ? 5 : 7;
  M.filas.forEach((id, i) => { const y = yC + (i - (n - 1) / 2) * paso; if (FILA[id] == null || reduced || !S.listo) FILA[id] = y; FILA[id + '>'] = y; });
  const yDe = id => FILA[id];
  const hB = prieto ? 13 : 16, grosor = prieto ? 2.4 : 3;
  /* hasta dónde ha llegado el viaje: su logaritmo, su sitio en la pantalla y los Ma que son */
  const lh = L0 + S.p * (M.lFin - L0), xh = S.p >= 1 ? -1e6 : X(lh), th = Math.pow(10, lh);
  /* hoy: el nombre de cada ser vivo y cuántos del catálogo se le han unido ya; se escriben al final, pero su sitio es
     suyo y se aparta en cuanto se sabe por dónde van las ramas */
  const nombres = M.hojas.map(id => {
    const y = yDe(id), nom = Nombre(id), wn = ancho(nom, cNom, 600), u = M.cam[id] ? PRI.unidos(M.cam[id], S.p >= 1 ? 1e9 : th) : 0, su = u > 0 ? T.f.unidos(u) : '', wu = su ? ancho(su, 11, 500) + 7 : 0;
    return { id, y, nom, wn, su, x0: xHoy - 5 - wn - wu - 4, bajo: false };
  });
  /* dónde queda la mancha de un cruce: de xa a xb, a la altura y; si su margen no llega al alto, un círculo */
  const mancha = (id, y) => { const N = NODO[id]; let xa = X(N.lv), xb = X(N.lj); if (xb - xa < hB) { const xc = X(N.lc); xa = xc - hB / 2; xb = xc + hB / 2; } return { id, N, xa, xb, y, ramas: [] }; };

  ctx.save(); ctx.beginPath(); ctx.rect(o.xa, o.y, o.wa + 1, yR - o.y); ctx.clip();
  /* lo ya recorrido: de la cabeza del viaje hacia hoy */
  ctx.save(); ctx.beginPath(); ctx.rect(xh, o.y, 2e6, o.h); ctx.clip();
  const sitio = Object.create(null);                                         /* de dónde sale cada rama: x y altura */
  for (const id of M.hojas) sitio[id] = { x: xHoy, y: yDe(id) };
  const manchas = [], afl = [], ramas = [], porId = Object.create(null);
  if (!M.cruces.length) {
    /* el trío sin responder: tres linajes que se pierden hacia lo antiguo */
    for (const id of M.hojas) {
      const g = ctx.createLinearGradient(o.xa, 0, xHoy, 0), col = colorDe(id); g.addColorStop(0, hexA(col, 0)); g.addColorStop(.55, hexA(col, .25)); g.addColorStop(1, hexA(col, .95));
      ctx.strokeStyle = g; ctx.lineWidth = grosor; ctx.lineCap = 'round'; linea(o.xa, yDe(id), xHoy, yDe(id));
    }
  }
  M.cruces.forEach(cr => {
    const ys = cr.de.map(r => sitio[r].y), y = (ys[0] + ys[1]) / 2, m = mancha(cr.id, y); manchas.push(m); porId[cr.id] = m; m.en = cr.en;
    cr.de.forEach((r, j) => {
      const s = sitio[r], sep = Math.sign(ys[j] - y) * Math.min(3.5, Math.abs(ys[j] - y)), k = clamp(Math.abs(s.y - y) * 1.25, 22, 96);
      const rm = rama(s.x, s.y, m.xb - 1, y + sep, Math.min(k, Math.max(6, (s.x - m.xb) * .85)));
      ctx.strokeStyle = SER[r] ? tinteDe(r) : TINTA; ctx.lineWidth = grosor; ctx.lineCap = 'round'; rm.dib(); m.ramas.push(rm); ramas.push(rm);
      /* los afluentes de esta rama: hacia fuera del dibujo, para no cruzar a la vecina */
      const lado = s.y < y ? -1 : s.y > y ? 1 : -1;
      for (const p of M.cam[r] || []) { const x = X(p.lc); if (x > m.xb + 3 && x < s.x - 3) afl.push({ p, x, y: rm.en(x), lado, borde: SER[r] && (M.filas[0] === r ? -1 : M.filas[n - 1] === r ? 1 : 0) }); }
    });
    sitio[cr.id] = { x: m.xa + 1, y };
  });
  ctx.restore();                                                              /* fin de lo ya recorrido */
  /* si una rama pasa por una caja. Entre dos cruces de fechas casi iguales la rama no avanza: baja de una mancha a
     la otra, y entonces cuenta todo lo que hay entre las dos */
  const cruza = (x0, y0, x1, y1) => ramas.some(r => {
    if (r.xl >= r.xr) return x0 < r.xl + 2 && x1 > r.xr - 2 && Math.min(r.yl, r.yr) < y1 && Math.max(r.yl, r.yr) > y0;
    const a = Math.max(x0, r.xl), b = Math.min(x1, r.xr); if (a > b) return false;
    const ya = r.en(a), yb = r.en(b); return Math.min(ya, yb) < y1 && Math.max(ya, yb) > y0;
  });
  /* el nombre va encima de su línea. Si por ahí sube su propia rama (el cruce le queda cerca de hoy y más arriba), o
     queda pegado al nombre de la fila anterior, que ha ido debajo, y debajo hay sitio, va debajo */
  for (const q of nombres.slice().sort((a, b) => a.y - b.y)) {
    const arriba = [q.x0, q.y - dNom - cNom - 1.5, xHoy + 2, q.y - 2], abajo = [q.x0, q.y + 3, xHoy + 2, q.y + cNom + 7];
    q.bajo = (cruza(...arriba) || pisa(arriba[0], arriba[1] - 7, arriba[2], arriba[3])) && !cruza(...abajo) && !pisa(...abajo) && abajo[3] < yT1 + 8;
    cajas.push(q.bajo ? abajo : arriba);
  }

  /* más allá del último cruce: el tronco, que sigue hasta el origen, con quienes se le unen; solo al llegar */
  let origen = null, sigue = null;
  if (M.fin && S.p >= 1 && M.fin !== ARB.raiz) {
    const s = sitio[M.fin];
    origen = mancha(ARB.raiz, s.y);
    const xi = Math.max(o.xa, origen.xb), g = ctx.createLinearGradient(xi, 0, s.x, 0);
    g.addColorStop(0, 'rgba(238,240,255,' + (origen.xb > o.xa ? .5 : .08) + ')'); g.addColorStop(1, 'rgba(238,240,255,.5)');
    ctx.strokeStyle = g; ctx.lineWidth = grosor; ctx.setLineDash([1, 5]); ctx.lineCap = 'round'; linea(xi, s.y, s.x, s.y); ctx.setLineDash([]);
    ramas.push({ xl: xi, xr: s.x, yl: s.y, yr: s.y, en: () => s.y });
    for (const p of M.tronco) { const x = X(p.lc); if (x > xi + 3 && x < s.x - 3 && p.cruce !== ARB.raiz) afl.push({ p, x, y: s.y, lado: -1, borde: null, tenue: true }); }
    if (origen.xb <= o.xa + 4) { origen = null; sigue = s; }
  }
  /* los afluentes: un trazo corto que entra en la rama */
  for (const a of afl) {
    const col = a.p.hojas.length === 1 ? tinteDe(a.p.hojas[0]) : '#99a2cc', y1 = a.y + a.lado * 10;
    if (a.x < xh) continue;
    ctx.strokeStyle = hexA(col, a.tenue ? .55 : .9); ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x + 7, y1); ctx.quadraticCurveTo(a.x + 1, y1, a.x, a.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(a.x + 7, y1, 1.9, 0, TAU); ctx.fillStyle = hexA(col, a.tenue ? .55 : .95); ctx.fill();
  }
  /* las manchas */
  const dibMancha = (m, tenue) => {
    const c = m.N.c, e = c.e, alfa = tenue ? .5 : 1;
    (c.o || []).forEach((q, i) => {                                           /* otras estimaciones: sombras debajo */
      const y = m.y + hB / 2 + 7 + i * 9;
      ctx.strokeStyle = 'rgba(153,162,204,' + .8 * alfa + ')'; ctx.lineWidth = 1.2;
      if (q.r) { const xa = X(lg(q.r[0])), xb = Math.max(X(lg(q.r[1])), xa + 6); caja(xa, y - 3, xb - xa, 6, 3); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(X(lg(q.v)), y, 3, 0, TAU); ctx.stroke(); }
    });
    if (!e.r) { ctx.beginPath(); ctx.arc((m.xa + m.xb) / 2, m.y, hB / 2 - 1, 0, TAU); ctx.fillStyle = FONDO; ctx.fill(); ctx.strokeStyle = hexA(ACENTO, alfa); ctx.lineWidth = 2.2; ctx.stroke(); }
    else {
      caja(m.xa, m.y - hB / 2, m.xb - m.xa, hB, hB / 2);
      ctx.fillStyle = FONDO; ctx.fill();
      if (e.t === 'cota') { ctx.setLineDash([4, 4]); ctx.strokeStyle = hexA(ACENTO, .9 * alfa); ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); }
      else { ctx.fillStyle = hexA(ACENTO, .34 * alfa); ctx.fill(); ctx.strokeStyle = hexA(ACENTO, .95 * alfa); ctx.lineWidth = 1.5; ctx.stroke(); }
      if (e.v != null && m.xb - m.xa > hB + 2) { ctx.beginPath(); ctx.arc(X(lg(e.v)), m.y, 2.6, 0, TAU); ctx.fillStyle = hexA('#eef0ff', alfa); ctx.fill(); }
    }
    HIT.push({ cruce: m.id, x0: Math.min(m.xa, (m.xa + m.xb) / 2 - 16), x1: Math.max(m.xb, (m.xa + m.xb) / 2 + 16), y0: m.y - 16, y1: m.y + 16 });
  };
  /* primero todas las manchas y después sus fechas, para que ninguna mancha tape la fecha de otra */
  const vistas = manchas.filter(m => m.xb >= xh);                             /* a las demás aún no se ha llegado */
  if (origen) dibMancha(origen, true);
  for (const m of vistas) dibMancha(m, false);
  /* lo que una fecha no puede tapar: las otras manchas, con sus sombras, y los afluentes */
  const bultos = (origen ? [origen] : []).concat(vistas).map(m => ({ m, x0: Math.min(m.xa, X(m.N.lv)) - 3, x1: m.xb + 3, y0: m.y - hB / 2 - 2, y1: m.y + hB / 2 + 2 + (m.N.c.o || []).length * 9 }));
  for (const a of afl) if (a.x >= xh) bultos.push({ m: null, x0: a.x - 2, x1: a.x + 10, y0: Math.min(a.y, a.y + a.lado * 10) - 2, y1: Math.max(a.y, a.y + a.lado * 10) + 2 });
  const libre = (x0, y0, x1, y1, m) => !bultos.some(b => b.m !== m && x0 < b.x1 && x1 > b.x0 && y0 < b.y1 && y1 > b.y0) && !cruza(x0, y0, x1, y1);
  for (const m of vistas) {
    /* su fecha: en la boca que abren las dos ramas, donde ya se han separado lo bastante (y no la cruza el hilo de
       la mitocondria); si no, encima del tronco que sale de la mancha, sin llegar al cruce siguiente; si tampoco,
       debajo de la mancha, encima de ella o a su izquierda (donde hay sitio si el cruce siguiente le queda encima o
       debajo, y no más atrás) */
    const s = corto(m.N.c.e), w = ancho(s, 11.5, 600), sup = m.en && porId[m.en], tope = sup ? sup.xb + 8 : o.xa + 2, sombras = (m.N.c.o || []).length;
    const cabe = (x, y) => libre(x - 2, y - 11.5, x + w + 2, y + 3, m) && pone(s, x, y, 11.5, 600, TINTA);
    const xFin = Math.max(o.xa + 2, m.xb + 4 - w);
    let ya = false;
    if (!(M.conRed && S.p >= 1)) for (let d = 12; d <= 72 && !ya; d += 3) ya = m.ramas.every(r => Math.abs(r.en(m.xb + d) - m.y) >= 11) && cabe(m.xb + d + 2, m.y + 4);
    ya = ya || (S.p >= 1 && m.xa - 8 - w >= tope && cabe(m.xa - 8 - w, m.y - 8))
      || cabe(xFin, m.y + hB / 2 + 15 + sombras * 9)
      || cabe(xFin, m.y - hB / 2 - 6)
      || cabe(m.xa - 6 - w, m.y + 4);
  }
  if (sigue) pone('← ' + T.ui['cv.origen'], o.xa + 4, sigue.y + 16, 10.5, 500, 'rgba(153,162,204,.85)');
  /* los nombres de los afluentes, donde caben: solo los de las ramas de los bordes, que tienen sitio hacia fuera */
  if (!prieto || S.z < 1.6) for (const b of [-1, 1]) {
    const lista = afl.filter(a => a.borde === b && a.x >= xh).map(a => { const s = quienSeUne(a.p), w = ancho(s, 10.5, 500); return { a, s, w, x: clamp(a.x + 7, o.xa + w / 2 + 2, xHoy - w / 2 - 2) }; });
    const dn = PRI.colocar(lista, 2, 5), yDn = (q, k) => q.a.y + b * (17 + k * 12) + (b > 0 ? 8 : 0);
    lista.forEach((q, i) => { if (dn[i] >= 0) pone(q.s, q.x - q.w / 2, yDn(q, dn[i]), 10.5, 500, 'rgba(153,162,204,.92)') || pone(q.s, q.x - q.w / 2, yDn(q, 1 - dn[i]), 10.5, 500, 'rgba(153,162,204,.92)'); });
  }
  /* el hilo de la mitocondria: sale del lado de las bacterias, sin fecha, y entra en el linaje del otro */
  if (M.conRed && S.p >= 1) {
    const ya = yDe(RED.a), yb = yDe(RED.de), xa = X(lg(RED.r[0])), xb = X(lg(RED.r[1])), xm = (xa + xb) / 2, col = tinteDe(RED.de), x0 = xa - Math.min(70, o.wa * .12);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = hexA(col, .95); ctx.lineWidth = 1.6; caja(xa, ya - hB / 2 - 3, xb - xa, hB + 6, hB / 2 + 3); ctx.stroke();
    const g = ctx.createLinearGradient(x0, 0, xm, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(.5, hexA(col, .95)); g.addColorStop(1, hexA(col, .95));
    ctx.setLineDash([1, 6]); ctx.lineCap = 'round'; ctx.lineWidth = 2.6; ctx.strokeStyle = g;
    ctx.beginPath(); ctx.moveTo(x0, yb); ctx.bezierCurveTo(x0 + (xm - x0) * .7, yb, xm, yb + (ya - yb) * .45, xm, ya + Math.sign(yb - ya) * (hB / 2 + 3)); ctx.stroke(); ctx.setLineDash([]);
    /* su rótulo, con su imagen si la hay: entre las dos filas, junto al hilo, o más allá de la fila de las bacterias */
    const t = T.ui['cv.red'] + ' · ' + corto(RED), w = ancho(t, 11, 600), im = IMG.mitocondria ? 28 : 0, yt = (ya + yb) / 2 + 4, yFuera = yb + Math.sign(yb - ya) * 22 + 4;
    for (const [tx, ty] of [[xm + 12, yt], [clamp(xm - (w + im) / 2, o.xa + 2, xHoy - w - im - 4), yFuera], [o.xa + 4, yFuera]]) if (pone(t, tx + im, ty, 11, 600, hexA(col, 1))) { if (im) dibFigura('mitocondria', tx + 12, ty - 4, 24); break; }
  }
  ctx.restore();                                                              /* fin del recorte de la regla */

  /* la cabeza del viaje */
  if (S.p > 0 && S.p < 1) {
    const xr = Math.round(xh) + .5, s = T.f.regla(ma(redondo(th, 2))), w = ancho(s, 11, 600);
    ctx.strokeStyle = 'rgba(238,240,255,.5)'; ctx.lineWidth = 1; linea(xr, o.y + 14, xr, yR);
    fuenteCv(11, 600); rotulo(s, clamp(xr, o.xa + w / 2, xHoy - w / 2), o.y + 10, TINTA, 'center', null, true);
  }
  /* hoy: cada ser vivo, con su nombre y cuántos del catálogo se le han unido ya */
  const xF = o.x + o.w - o.fig / 2;
  nombres.forEach((q, i) => {
    dibFigura(q.id, xF, q.y, Math.max(12, Math.min(o.fig, paso - 6)));
    const yN = q.bajo ? q.y + cNom + 3 : q.y - dNom, lado = q.bajo ? [.38, .62] : [.62, .38];
    fuenteCv(cNom, 600); rotulo(q.nom, xHoy - 5, yN, colorDe(q.id), 'right', null, true);
    if (q.su) { fuenteCv(11, 500); rotulo(q.su, xHoy - 5 - q.wn - 7, yN, TENUE, 'right', null, true); }
    /* dónde se toca: su franja, que no llega a la de la fila vecina (más ancha por el lado del nombre) */
    HIT.push({ ser: i, x0: xHoy - q.wn - 8, x1: o.x + o.w, y0: q.y - Math.min(Math.max(22, o.fig / 2), paso * lado[0]), y1: q.y + Math.min(Math.max(22, o.fig / 2), paso * lado[1]) });
  });
}

/* ---------- interfaz: controles y lectura ---------- */
const lecturaEl = $('#lectura'), viajeEl = $('#viaje');
const seresEl = $('#seres'), anadirEl = $('#b-anadir');
let seresVistos = '', seresMedidos = '', respVistas = '', recien = false;     /* recien: se acaba de añadir un ser vivo */
function pintarSeres() {
  const enc = S.vista === 'encuentro', ids = enc ? S.enc : S.trio, quienes = S.vista + '|' + ids.join(), s = quienes + '|' + ids.map(id => (SRC[id] ? 1 : 0) + colorDe(id)).join('');
  if (s === seresVistos) return; seresVistos = s;
  seresEl.innerHTML = ids.map((id, k) => `<button type="button" class="ser" data-k="${k}" aria-label="${esc(T.f.cambiar(Nombre(id), enc && ids.length > 2))}">${figura(id, colorDe(id))}<span class="nom">${esc(Nombre(id))}</span></button>`).join('');
  /* con más de dos, cada botón guarda su ancho y la fila se desplaza de lado: que se vea el recién llegado */
  seresEl.classList.toggle('varios', enc && ids.length > 2);
  anadirEl.disabled = ids.length >= TOPE;
  if (quienes !== seresMedidos) { seresMedidos = quienes; ajustarAnadir(); }  /* con otros nombres la fila mide otra cosa (una imagen que llega no la cambia) */
  if (recien) { seresEl.scrollLeft = seresEl.scrollWidth; recien = false; }
  bordes();
}
/* El botón de añadir dice lo más que cabe: el signo y la palabra; si no, la palabra sola (.palabra en primos-styles.css),
   que se entiende mejor que el signo solo; y, si tampoco, el signo (.signo). Se prueba con cada elegido a su ancho
   entero (.mide): cabe si así la fila de los elegidos no se sale de su hueco. Se mide con decimales (scrollWidth
   redondea, y a un elegido le basta medio píxel de menos para partir su nombre). Lo que cede es el botón, nunca un
   nombre; quien no ve la pantalla oye siempre su nombre entero.
   Con el botón ya en el signo, dos nombres largos pueden no caber en sus dos renglones con la figura al lado, y el
   tercero no se vería. Entonces cede la figura (.sinfig), que está también en el dibujo: la de los dos, para que la fila
   vaya igualada. */
function ajustarAnadir() {
  const a = seresEl.firstElementChild, z = seresEl.lastElementChild; seresEl.classList.remove('sinfig'); if (S.vista !== 'encuentro' || !a) return;
  const e = getComputedStyle(seresEl), relleno = parseFloat(e.paddingLeft) + parseFloat(e.paddingRight);
  const cabe = forma => { anadirEl.classList.remove('palabra', 'signo'); if (forma) anadirEl.classList.add(forma); return z.getBoundingClientRect().right - a.getBoundingClientRect().left <= seresEl.getBoundingClientRect().width - relleno + .005; };
  seresEl.classList.add('mide');
  if (!cabe('') && !cabe('palabra')) cabe('signo');
  seresEl.classList.remove('mide');
  seresEl.classList.toggle('sinfig', $$('#seres .nom').some(n => n.scrollHeight > n.clientHeight + 1));
}
/* la fila de seres vivos se difumina por el lado por el que sigue */
function bordes() { const c = seresEl; c.classList.toggle('ini', c.scrollLeft > 2); c.classList.toggle('fin', c.scrollLeft + c.clientWidth < c.scrollWidth - 2); }
const PAREJAS = [[0, 1], [0, 2], [1, 2]];
function pintarRespuestas() {
  const s = S.trio.join() + '|' + JSON.stringify(S.resp);
  if (s === respVistas) return; respVistas = s;
  const visto = S.resp != null, bien = M.tr.par;
  $('#respuestas').innerHTML = PAREJAS.map(([i, j]) => {
    const a = S.trio[i], b = S.trio[j], es = bien.includes(a) && bien.includes(b), mia = Array.isArray(S.resp) && S.resp[0] === i && S.resp[1] === j;
    return `<button type="button" class="chipb" data-v="${i}${j}"${visto ? ` aria-disabled="true" aria-pressed="${mia}"` + (es ? ' data-r="bien"' : mia ? ' data-r="mal"' : '') : ''}>${esc(T.f.par(Nombre(a), nombre(b)))}</button>`;
  }).join('');
}
function montarControles() {
  $('#b-azar').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.6" cy="8.6" r=".7" fill="currentColor"/><circle cx="15.4" cy="15.4" r=".7" fill="currentColor"/><circle cx="12" cy="12" r=".7" fill="currentColor"/></svg><span></span>';
  $('#notas').innerHTML = NOTAS.map(id => { const t = T.notas[id]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><p>${esc(prose(t.d))}</p></article>`; }).join('');
  $('#fuentes').innerHTML = Object.keys(FUENTES).map(k => `<li>${esc(fuente(k))}</li>`).join('');
  dosLargos($('#b-ficha2'), T.ui['ficha.tres'], T.ui['ficha.tres.corta'], T.ui['ficha.tres.voz']);
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd, #d-camino > p, #d-notas > p:not(.errores):not(.lee)')) el.textContent = prose(el.textContent);   /* el aviso de errores y el enlace a las notas llevan enlaces y los escribe la base */
}
/* la fecha de un cruce, escrita con `como` y, detrás, su nivel de certeza: con tres o más seres vivos hay dos en la misma frase, y cada
   una lleva el suyo */
const conNivel = (como, id) => T.f.conNivel(como(ARB.nodo[id].e), minus(nivelDe(id)));
/* Lo que dice la lectura, de más largo a más corto: donde tiene las líneas contadas (primos-styles.css) se pone lo
   más largo que quepa entero, que una frase cortada por la mitad no dice nada. Con tres o más son tres frases: quiénes
   son los más cercanos, cuándo vivieron los antepasados y, si lo hay, el aviso de debate. Lo primero que se quita son
   las fechas, que ya las llevan los rótulos del dibujo, y antes la del antepasado de todos; el aviso no se quita, que no está en ningún otro sitio a la vista.
   Las dos fechas van primero en breve y, si no caben, en la unidad de la regla; si ni así, solo la primera. Dichas enteras son la versión
   larga, que es la que oye quien no ve la pantalla y solo se ve donde no ocupa más que la breve. En cada una, un salto de renglón separa el
   titular del detalle; si empieza por él, no lleva titular.
   dentro y fuera: el cruce de los dos más cercanos y el de todos, que son n. */
function frases(r, par, dentro, n, fuera, aviso, avisoCorto) {
  const quien = T.f.lecCercanos(r, par), con = t => `${quien}\n${t}${aviso ? ' ' + aviso : ''}`, fechas = (a, b) => con(T.f.lecFechasCorta(conNivel(a, dentro), n, b ? conNivel(b, fuera) : ''));
  return {
    larga: con(T.f.lecFechas(conNivel(cuando, dentro), n, conNivel(cuandoCorto, fuera))),
    ls: [fechas(breve, breveCorto), fechas(corto, corto), fechas(breve), aviso ? `${quien}\n${aviso}` : quien, T.f.lecCercanosCorta(r, par) + (avisoCorto ? '\n' + avisoCorto : '')],
  };
}
/* Quien todavía no ha añadido ningún ser vivo lee además, al final del encuentro de dos, que puede hacerlo: es lo que
   menos se ve al llegar. La invitación deja de salir en cuanto se añade uno, y se apunta (CLAVE_ANADIDO) para que no
   vuelva en otra visita. Con el recorrido abierto no sale, que sus paradas cuentan otra cosa. */
let anadido = false; try { anadido = localStorage.getItem(CLAVE_ANADIDO) === '1'; } catch (e) {}
function apuntarAnadido() { if (anadido) return; anadido = true; try { localStorage.setItem(CLAVE_ANADIDO, '1'); } catch (e) {} }
const invitar = () => !anadido && S.paso < 0 && S.vista === 'encuentro' && S.p >= 1 && M.hojas.length === 2;
function lecturas() {
  if (S.vista === 'encuentro') {
    if (S.p <= 0) return { ls: [T.ui['lec.hoy'], T.ui['lec.hoy.corta']] };
    if (S.p < 1) { const t = Math.pow(10, L0 + S.p * (M.lFin - L0)); let n = 0; for (const r in M.cam) n += PRI.unidos(M.cam[r], t); return { ls: [T.f.lecViaje(mayus(instante(t)), n)] }; }
    if (M.hojas.length === 2) {
      const cu = cuando(ARB.nodo[M.fin].e), nivel = nivelDe(M.fin);
      return { ls: [T.f.lecEncuentro(T.f.par(Nombre(S.enc[0]), nombre(S.enc[1])), cu, nivel), T.f.lecEncuentro('', cu, nivel), T.f.lecEncuentroCorta(cu, nivel)] };
    }
    /* con más de dos: los dos más cercanos (los que junta el cruce más reciente) y el antepasado de todos; y, si el
       árbol pequeño depende en algún punto de un grupo en debate, se dice */
    const c = M.cruces[0];
    const firme = M.cruces.every(x => x.firme);
    return frases('ver', T.f.par(nombre(c.de[0]), nombre(c.de[1])), c.id, M.hojas.length, M.fin, firme ? '' : T.ui['lec.debate.varios'], firme ? '' : T.ui['lec.debate.corta']);
  }
  if (S.resp == null) return { ls: [T.f.tres(Nombre(S.trio[0]), nombre(S.trio[1]), nombre(S.trio[2])), ''].map(tres => '\n' + T.f.lecTrioAntes(tres)) };
  const t = M.tr;
  const aviso = t.firme ? '' : T.ui['lec.debate'];
  return frases(S.resp === 'ver' ? 'ver' : M.acierto ? 'si' : 'no', T.f.par(nombre(t.par[0]), nombre(t.par[1])), t.dentro, 3, t.fuera, aviso, aviso);
}
/* Pone la lectura más larga que cabe entera; si no cabe ninguna, la más corta, que se corta donde diga la hoja de
   estilos. La versión larga (S.larga), en vez de la primera, y la invitación a añadir (S.inv), detrás de la que sea, se
   prueban después y con otra vara: solo se quedan si caben en el sitio que la lectura ya ocupa sin ellas, de modo que no
   le quitan ni una línea al dibujo ni mueven el pie. */
const escribir = s => { const [t, d = ''] = s.split('\n'); txt($('#lec-t'), t); txt($('#lec-d'), d); };
const cabeLectura = () => lecturaEl.scrollHeight <= lecturaEl.clientHeight + 2;
function ajustarLectura() {
  const ls = S.lec; if (!ls) return;
  let i = S.desde;
  for (; i < ls.length; i++) { escribir(ls[i]); if (i === ls.length - 1 || cabeLectura()) break; }
  const mas = S.larga && !i ? [S.larga] : S.inv.map(v => `${ls[i]} ${v}`); if (!mas.length) return;
  const alto = lecturaEl.getBoundingClientRect().height + .5;
  for (const v of mas) { escribir(v); if (cabeLectura() && lecturaEl.getBoundingClientRect().height <= alto) return; }
  escribir(ls[i]);
}
/* La lectura entera se le dice a quien usa un lector de pantalla cuando el cambio se asienta. La de antes se borra en el
   acto: en la región no puede quedar lo de unos seres vivos que ya no están, ni el final de un viaje que ha vuelto a empezar.
   Y una vez dicha se vacía, para que quien recorra la página no la encuentre otra vez al final. Al abrir la página no se dice
   nada, que la lectura ya está ahí. */
function decir(frase) {
  if (frase === S.frase) return;
  const voz = $('#live'); S.frase = frase; clearTimeout(S.voz); txt(voz, '');
  if (S.listo) S.voz = setTimeout(() => { txt(voz, frase); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}
/* un botón con dos largos de texto, el corto para donde el largo no cabe (lo decide primos-styles.css), y su nombre
   entero para quien no lo ve */
function dosLargos(el, largo, corto, voz) {
  if (el._largo === largo) return; el._largo = largo;
  el.innerHTML = `<span class="largo">${esc(largo)}</span><span class="corto">${esc(corto)}</span>`; el.setAttribute('aria-label', voz);
}
function pintar() {
  pintarSeres();
  const trio = S.vista === 'trio', visto = !trio || S.resp != null;
  txt($('#b-azar span'), T.ui[trio ? 'azar.trio' : 'azar']); $('#b-azar').setAttribute('aria-label', T.ui[trio ? 'azar.trio' : 'azar']);
  if (trio) pintarRespuestas();
  else {
    txt($('#b-viajar'), T.ui[VJ.on ? 'parar' : 'viajar']);
    const v = String(Math.round(S.p * 1000)); if (viajeEl.value !== v) viajeEl.value = v;
    viajeEl.setAttribute('aria-valuetext', S.p <= 0 ? T.ui['cv.hoy'] : instante(Math.pow(10, L0 + S.p * (M.lFin - L0))));
  }
  dosLargos($('#b-ficha'), T.ui[trio ? 'ficha.par' : 'ficha'], T.ui[trio ? 'ficha.par.corta' : 'ficha.corta'], T.ui[trio ? 'ficha.par.voz' : 'ficha']);
  $('#b-ficha').classList.toggle('fuerte', trio);                             /* en la sala 1, lo principal es «Viajar»: un solo botón relleno en cada una */
  $('#b-ficha').hidden = !visto; $('#b-ficha2').hidden = !trio || !visto; $('#b-camino').hidden = trio;
  const v = encuadre();
  $('#b-todo').disabled = Math.abs(S.z - v.z) < 1e-6 && Math.abs(S.c - v.c) < 1e-6 && !AN.on;
  const zv = destino().z;                                                     /* el tope se mira adonde se va, no por donde se pasa */
  $('#b-mas').disabled = zv <= EJE.zMin + 1e-9; $('#b-menos').disabled = zv >= TODO.z - 1e-9;
  /* la lectura solo se vuelve a ajustar si dice otra cosa (o si cambia la disposición: measure); a quien no ve el dibujo se
     le dice entera, y mientras el viaje va en marcha, que la cambia en cada cuadro, nada (en «El trío» no la cambia) */
  const { ls, larga = '' } = lecturas(), inv = invitar() ? [T.ui['lec.anade'], T.ui['lec.anade.corta']] : [];
  lecturaEl.classList.toggle('pareja', !trio && M.hojas.length === 2);
  if (!S.lec || ls.join('|') !== S.lec.join('|') || inv.length !== S.inv.length) { S.lec = ls; S.larga = larga; S.inv = inv; S.desde = 0; ajustarLectura(); }
  decir(VJ.on && !trio ? '' : [(larga || ls[0]).replace('\n', ' ').trim(), ...inv.slice(0, 1)].join(' '));
}
/* Lo que cambia con la sala además del dibujo y los mandos: la pestaña, el subtítulo y cómo se llama el dibujo para quien no lo ve. Ese
   nombre es fijo: lo que hay en él lo cuenta la lectura, y dicho también ahí se oía dos veces. */
function ponSala(v) {
  const trio = v === 'trio'; S.vista = v; body.dataset.vista = v;
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  txt($('.brand .sub'), T.ui[trio ? 'subtitulo.trio' : 'subtitulo']); stage.setAttribute('aria-label', T.ui[trio ? 'escena.trio' : 'escena']);
}
function setVista(v) {
  if (S.listo) quitarPista(true);
  ponSala(v); VJ.on = false; if (S.p < 1) S.p = 1;
  derivar(); encuadrar(false); pintar(); measure(); recalc();
}
/* acerca o aleja la regla. Con ancla (rueda, pellizco), al momento y sin mover lo que hay bajo el dedo; sin ella
   (botones, teclado), con suavidad y partiendo de adonde ya se iba, para que varias pulsaciones seguidas sumen */
function acercar(f, ancla) {
  const d = ancla == null ? destino() : S, c0 = d.c, z0 = d.z;
  const o = L.d, Lg = c0 + z0 / 2, a = ancla == null ? .5 : clamp((ancla - o.xa) / o.wa, 0, 1), l = Lg - a * z0, z = PRI.limitar(c0, z0 * f, EJE).z;
  irA(l + a * z - z / 2, z, ancla == null); pintar();
}
/* otros seres vivos: en la sala 1, dos al azar; en la 2, los tríos preparados y, después, al azar entre los que no
   dependen de una rama en debate */
function azar() {
  const uno = () => SERES[Math.floor(Math.random() * SERES.length)].id;
  if (S.vista === 'encuentro') { let a, b; do { a = uno(); b = uno(); } while (a === b || (a === S.enc[0] && b === S.enc[1])); return poner([a, b]); }
  for (; S.nTrio < TRIOS.length; ) { const t = TRIOS[S.nTrio++]; if (t.join() !== S.trio.join()) return poner(t); }
  for (;;) { const t = [uno(), uno(), uno()]; if (new Set(t).size === 3 && ARB.trio(t[0], t[1], t[2]).firme) return poner(t); }
}

/* ---------- selector, ficha y camino ---------- */
const dElegir = $('#d-elegir'), q = $('#q'), res = $('#res');
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
function cerrar() { for (const d of $$('dialog[open]')) d.close(); }
const llano = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
let hueco = 0;                                                                /* a cuál de los elegidos sustituye el selector; si es uno más de los que hay, lo añade */
function buscar() {
  const k = llano(q.value.trim()), ids = S.vista === 'encuentro' ? S.enc : S.trio;
  const html = GRUPOS.map(g => {
    const suyos = SERES.filter(s => s.g === g.id && (!k || llano(nombre(s.id)).includes(k) || llano(s.sci).includes(k)));
    return suyos.length ? `<h3>${esc(T.grupos[g.id])}</h3><ul>` + suyos.map(s => {
      const es = ids[hueco] === s.id, ya = !es && ids.includes(s.id), dice = es || ya ? `<b>${esc(T.ui[es ? 'elegir.actual' : 'elegir.ya'])}</b> · ` : '';
      return `<li><button type="button" data-v="${s.id}"${es ? ' aria-current="true"' : ya ? ' disabled' : ''}>${figura(s.id)}<span>${esc(Nombre(s.id))}<small>${dice}<i>${esc(s.sci)}</i></small></span></button></li>`;
    }).join('') + '</ul>' : '';
  }).join('');
  res.innerHTML = html || `<p class="nada">${esc(T.ui['elegir.nada'])}</p>`;
}
function abrirSelector(k) {
  const enc = S.vista === 'encuentro', ids = enc ? S.enc : S.trio; if (k > ids.length || k >= (enc ? TOPE : 3)) return;
  hueco = k; q.value = ''; buscar();
  txt($('#el-tit'), T.ui[k === ids.length ? 'elegir.mas' : 'elegir']);
  quitarPista();                                                              /* que un ser vivo se cambia tocándolo ya se sabe */
  /* quitarlo: solo en la sala 1 y mientras queden más de dos */
  const b = $('#b-quitar'); b.hidden = !(enc && k < ids.length && ids.length > 2); txt(b, b.hidden ? '' : T.f.quitar(nombre(ids[k])));
  abrir('#d-elegir'); const c = $('button[aria-current]', res); if (c) c.focus();
}
function elegirSer(id) {
  if (!SER[id]) return;
  const ids = (S.vista === 'encuentro' ? S.enc : S.trio).slice(); if (ids.includes(id)) return cerrar();
  recien = hueco === ids.length; if (recien) apuntarAnadido();
  ids[hueco] = id; cerrar(); cerrarRecorrido(true); poner(ids);
}
function quitarSer() {
  if (S.vista !== 'encuentro' || S.enc.length <= 2 || hueco >= S.enc.length) return;
  const ids = S.enc.slice(); ids.splice(hueco, 1); cerrar(); cerrarRecorrido(true); poner(ids, true);
}
/* una lista de seres vivos, abreviada si es larga */
const listado = ids => { const ns = ids.map(nombre); return ns.length === 1 ? ns[0] : ns.length === 2 ? T.f.par(ns[0], ns[1]) : ns.length === 3 ? T.f.tres(ns[0], ns[1], ns[2]) : T.f.yMas(ns.slice(0, 3).join(', '), ns.length - 3); };
function abrirFicha(id) {
  const c = ARB.nodo[id]; if (!c) return;
  const t = T.cruces[id], e = c.e, z = T.cert[c.z], hs = c.h.map(h => ARB.hojas(h)), N = NODO[id];
  txt($('#fi-tit'), t.n);
  $('#fi-cz').innerHTML = `<b>${esc(z[0])}</b>${esc(z[1])}`;
  $('#fi-quien').innerHTML = esc(T.f.quien(t.g || T.f.par(nombre(hs[0][0]), nombre(hs[1][0])))) + (t.d ? ' ' + esc(prose(t.d)) : '') + `<small>${esc(T.f.lados(listado(hs[0]), listado(hs[1])))}</small>`;
  const tipo = !e.r ? 'punto' : e.t || FUENTES[e.f].t;
  $('#fi-cuando').innerHTML = esc(mayus(cuando(e))) + '.' + `<small>${esc(T.ui['tipo.' + tipo])}${e.r && e.v != null ? ' ' + esc(suelta(T.f.central, e.v, dec(e))) : ''}</small>`;
  txt($('#fi-fuente'), fuente(e.f));
  $('#fi-otras-t').hidden = $('#fi-otras').hidden = !c.o;
  $('#fi-otras').innerHTML = c.o ? '<ul>' + c.o.map(x => `<li>${esc(T.f.otra(mayus(cuando(x)), fuente(x.f)))}</li>`).join('') + '</ul>' : '';
  $('#fi-fos-t').hidden = $('#fi-fos').hidden = c.fos == null; txt($('#fi-fos'), c.fos == null ? '' : suelta(T.f.fosil, c.fos));
  $('#fi-dt-t').hidden = $('#fi-dt').hidden = !c.dt; txt($('#fi-dt'), c.dt ? prose(t.dt) : '');
  /* la misma época en «Hace cuánto»: su línea, centrada en el cruce (allí la regla va en log₁₀ de años) */
  const a = $('#fi-tiempo'); a.href = a.dataset.base + '#linea&c=' + (N.lc + 6).toFixed(3) + '&z=' + Math.max(1.2, (N.lv - N.lj) * 3).toFixed(3);
  abrir('#d-ficha');                                                          /* desde «El camino», encima de él: al cerrarla se vuelve a la lista, por donde iba */
}
function abrirCamino() {
  if (S.vista !== 'encuentro') return;
  const fila = (p, cls) => `<li><button type="button" data-v="${p.cruce}"${cls ? ` class="${cls}"` : ''}><span>${esc(mayus(p.s))}</span><small>${esc(corto(ARB.nodo[p.cruce].e))} <i>${esc(minus(nivelDe(p.cruce)))}</i></small></button></li>`;
  const tramo = (tit, ps) => `<h3>${esc(tit)}</h3>` + (ps.length ? '<ol>' + ps.map(p => fila({ cruce: p.cruce, s: quienSeUne(p) })).join('') + '</ol>' : `<p class="nadie">${esc(T.ui['camino.nadie'])}</p>`);
  /* quiénes del dibujo cuelgan de una rama, y quiénes se encuentran en un cruce: los de un lado con los del otro */
  const suyos = r => SER[r] ? [r] : M.cruces.find(c => c.id === r).de.reduce((l, x) => l.concat(suyos(x)), []);
  const quienes = c => c.de.every(r => SER[r]) ? T.f.par(nombre(c.de[0]), nombre(c.de[1])) : T.f.con(listado(suyos(c.de[0])), listado(suyos(c.de[1])));
  $('#camino').innerHTML = M.hojas.map(id => tramo(T.f.caminoDe(nombre(id)), M.cam[id])).join('')
    + `<h3>${esc(T.ui[M.cruces.length > 1 ? 'camino.encuentros' : 'camino.encuentro'])}</h3><ol>` + M.cruces.map(c => fila({ cruce: c.id, s: quienes(c) }, 'encuentro')).join('') + '</ol>'
    + M.cruces.filter(c => c.en).map(c => tramo(T.f.caminoJuntos(listado(suyos(c.id))), M.cam[c.id])).join('')
    + (M.tronco.length ? tramo(T.ui['camino.juntos'], M.tronco) : '');
  abrir('#d-camino');
}

/* ---------- recorrido guiado ---------- */
/* El recorrido enseña sus seres vivos sin quedarse con el sitio de los que hubiera: al empezar se apunta lo que se estaba viendo (S.mio)
   y al cerrarlo vuelve todo, la sala, los elegidos de las dos, la respuesta del trío, el encuadre y por dónde iba el viaje. Mientras
   dura, la dirección es la de cada parada, que se puede compartir, y lo guardado para otra visita no cambia. */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id];
  if (S.paso < 0) { if (S.guardar) guardar(); S.mio = Object.assign(destino(), { vista: S.vista, enc: S.enc, trio: S.trio, resp: S.resp, p: VJ.on ? 1 : S.p }); }
  S.paso = i;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); cerrar();
  S.red = !!p.red;
  if (S.vista !== p.vista) ponSala(p.vista);
  const antes = (p.vista === 'encuentro' ? S.enc : S.trio).join() + '|' + (p.vista === 'trio' ? JSON.stringify(S.resp) : '');
  if (p.vista === 'encuentro') S.enc = p.s.slice(); else { S.trio = p.s.slice(); S.resp = p.ver ? 'ver' : null; }
  derivar(); pintar(); measure(); encuadrar(true);
  if (antes !== p.s.join() + '|' + (p.vista === 'trio' ? JSON.stringify(S.resp) : '')) viajar(p.vista === 'trio' ? EJE.viaje / 2 : 0); else { S.p = 1; VJ.on = false; }
  recalc();
}
/* sigue: lo que lo cierra lleva ya a otro sitio (una pestaña, un enlace, otro ser vivo en la escena de la parada). Vuelven los elegidos, y la
   sala y lo demás los pone quien llama */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return;
  const m = S.mio; S.mio = null; S.paso = -1; S.red = false; S.enc = m.enc; S.trio = m.trio; S.resp = m.resp;
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'false');
  if (sigue !== true) { ponSala(m.vista); S.p = m.p; VJ.on = false; }
  derivar(); pintar(); measure();
  if (sigue !== true) irA(m.c, m.z, true); else encuadrar(true);
  recalc();
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», sus seres vivos, cada uno con su letra (#encuentro&a=humano&b=champinon;
   en la sala 1 puede seguir con c, d… hasta TOPE; en la sala 2 son a, b y c). Va en el hash y, igual, en localStorage.
   La respuesta del trío no se guarda: quien recibe el enlace, juega. Los identificadores no se traducen. */
const LETRAS = 'abcdefghij'.slice(0, Math.max(3, TOPE));
function estado() { const ids = S.vista === 'encuentro' ? S.enc : S.trio; return S.vista + ids.map((id, i) => '&' + LETRAS[i] + '=' + id).join(''); }
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.assign(Object.create(null), { vista: v });
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Un enlace no hereda nada de lo que hubiera. De sus seres vivos valen los que existen y no se repiten, cada uno en su sitio; el hueco
   que quede entre los primeros (los dos de la sala 1, los tres de la 2) lo ocupa el siguiente que valga y, si no hay más, uno de los de
   partida. Con solo la sala, se ve como estuviera, igual que al pulsar su pestaña. */
function aplicar(o) {
  const enc = o.vista === 'encuentro', letras = [...LETRAS.slice(0, enc ? TOPE : 3)], n = enc ? 2 : 3, van = [];
  S.vista = o.vista; S.red = false;
  if (!letras.some(k => k in o)) return;
  for (const k of letras) van.push(SER[o[k]] && !van.includes(o[k]) ? o[k] : '');
  const resto = van.slice(n).filter(Boolean), hay = [...resto, ...INICIO[o.vista].filter(id => !van.includes(id))], ids = van.slice(0, n).map(id => id || hay.shift());
  if (enc) S.enc = [...ids, ...resto.filter(id => !ids.includes(id))]; else { S.trio = ids; S.resp = null; }
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(); if (s === S.hash) return; S.hash = s;
  escribirHash(s);
  try { if (!S.mio) localStorage.setItem(CLAVE, s); } catch (e) {}            /* lo de una parada del recorrido no es de quien lo mira */
}
const escribirHash = s => { try { history.replaceState(null, '', '#' + s); } catch (e) {} };
/* una dirección a medias, o que no es de aquí, pasa a decir lo que se ve; lo guardado no cambia, que nadie ha tocado nada */
function corregirHash(pide) { S.hash = estado(); if (pide !== S.hash) escribirHash(S.hash); }
/* Una dirección nueva cambia la escena por debajo de lo que hubiera abierto: se cierran el recorrido y las ventanas, que hablarían de
   otros seres vivos. */
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = leer(s); if (!s || s === S.hash) return;
  if (o) { cerrar(); cerrarRecorrido(true); aplicar(o); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia, mientras la regla pasa de un encuadre a otro, mientras dura el viaje y mientras las
   filas se recolocan. Con movimiento reducido nada de eso se anima: salta. */
const suave = s => s * s * (3 - 2 * s);
function frame(t) {
  if (AN.on) {
    const s = (t - AN.t0) / EJE.ms;
    if (s >= 1) { S.c = AN.c1; S.z = AN.z1; AN.on = false; pintar(); }
    else { const k = suave(Math.max(0, s)); S.c = AN.c0 + (AN.c1 - AN.c0) * k; S.z = AN.z0 * Math.pow(AN.z1 / AN.z0, k); }
    S.dirty = true;
  }
  if (VJ.on) {
    const s = (t - VJ.t0) / VJ.ms;
    if (s >= 1) { S.p = 1; VJ.on = false; } else S.p = VJ.p0 + (1 - VJ.p0) * Math.max(0, s);
    pintar(); S.dirty = true;
  }
  for (const id of M.hojas) { const y = FILA[id + '>']; if (y != null && Math.abs(FILA[id] - y) > .4) { FILA[id] += (y - FILA[id]) * .22; S.dirty = true; } else if (y != null) FILA[id] = y; }
  if (S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* Un dedo o el ratón arrastran la regla; dos dedos la acercan o la alejan sin soltar lo que hay entre ellos; un toque
   sin arrastre abre la ficha de la mancha que hay debajo o cambia el ser vivo tocado. El toque se atiende al levantar
   el dedo. */
const dedos = new Map(); let gesto = null, atendido = 0;                      /* atendido: cuándo abrió una ventana el último toque del visor */
/* de lo que hay bajo el dedo, lo que tiene el centro más cerca (con varias filas, dos manchas pueden quedar juntas) */
const tocado = (x, y) => { let mejor = null, dm = Infinity; for (const h of HIT) if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) { const d = Math.hypot(x - (h.x0 + h.x1) / 2, y - (h.y0 + h.y1) / 2); if (d < dm) { dm = d; mejor = h; } } return mejor; };
function empezarGesto() {
  const p = [...dedos.values()];
  if (p.length === 1) gesto = { x: p[0].x, y: p[0].y, c: S.c, z: S.z, movido: gesto ? gesto.movido : false };
  else if (p.length >= 2) { const mx = (p[0].x + p[1].x) / 2; gesto = { dos: true, d: Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)), z: S.z, l: S.c + S.z / 2 - (mx - L.d.xa) / L.d.wa * S.z, movido: true }; }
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
  if (gesto.dos && p.length >= 2) {
    const z = PRI.limitar(S.c, gesto.z * gesto.d / Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)), EJE).z, a = ((p[0].x + p[1].x) / 2 - L.d.xa) / L.d.wa;
    irA(gesto.l + a * z - z / 2, z); pintar();
  } else if (!gesto.dos) {
    const dx = e.clientX - gesto.x;
    if (!gesto.movido && Math.hypot(dx, e.clientY - gesto.y) < 6) return;
    gesto.movido = true; stage.classList.add('tira'); irA(gesto.c + dx / L.d.wa * gesto.z, gesto.z); pintar();
  }
});
function finGesto(e) {
  if (!dedos.has(e.pointerId)) return;
  dedos.delete(e.pointerId); stage.classList.remove('tira');
  if (dedos.size) return empezarGesto();
  const g = gesto; gesto = null;
  if (!g || g.movido || e.type === 'pointercancel') return;
  const h = tocado(e.clientX, e.clientY); if (!h) return;
  const f = document.activeElement; if (f && f !== body) f.blur();           /* lo que haría el «mousedown» que se anula más abajo */
  if (h.cruce) abrirFicha(h.cruce); else abrirSelector(h.ser);
  atendido = performance.now();
}
stage.addEventListener('pointerup', finGesto); stage.addEventListener('pointercancel', finGesto);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí ya no está el
   visor: está la ventana que el toque acaba de abrir. Ese click la cerraría, si cae fuera de su caja, o pulsaría lo que
   quedara debajo (en el selector, otro ser vivo); el mousedown le quitaría el foco al ser vivo marcado y dejaría
   resaltado lo que hubiera bajo el dedo. El visor ya ha atendido el toque, así que anula lo que el navegador iba a
   mandar detrás («preventDefault» en el «touchend»). Por si un navegador no hace caso, el click que llegue sin otro
   toque de por medio y no caiga en el visor se descarta. Atender el toque en un «click» del visor ahorraría todo esto,
   pero quita la ayuda que el navegador da al dedo que cae junto a un botón. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);
stage.addEventListener('wheel', e => {
  e.preventDefault(); quitarPista();
  acercar(Math.exp(clamp(e.deltaY, -120, 120) * .0022), e.clientX);
}, { passive: false });

const VISTA_TECLA = { 1: 'encuentro', 2: 'trio' };
/* la ficha que abren el botón principal e Intro: en la sala 1, la del antepasado de todos; en la 2, la del de los dos parientes */
function fichaPrincipal() { if (M.fin) abrirFicha(S.vista === 'encuentro' ? M.fin : M.cruces[0].id); }
function alternarViaje() {
  if (S.vista !== 'encuentro') return;
  if (VJ.on) VJ.on = false;
  else if (reduced) S.p = S.p >= 1 ? .25 : Math.min(1, S.p + .25);
  else { viajar(); }
  recalc();
}
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') {
    /* cierra lo de encima, y solo eso: sin anularla, el navegador cerraría además la ventana que quede debajo */
    const d = $('#d-ficha[open]') || $('dialog[open]');
    if (d) { d.close(); e.preventDefault(); } else if (S.paso >= 0) cerrarRecorrido();
    return;
  }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || tag === 'input') return;
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) { cerrarRecorrido(true); setVista(VISTA_TECLA[k]); }
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = destino(); irA(d.c + (k === 'ArrowLeft' ? .15 : -.15) * d.z, d.z, true); pintar(); }
  else if (k === 'ArrowUp' || k === '+') acercar(1 / 1.5);
  else if (k === 'ArrowDown' || k === '-') acercar(1.5);
  else if (k === 't' || k === '0') { encuadrar(true); pintar(); }
  else if (k === 'v') alternarViaje();
  else if (k === 'a') { cerrarRecorrido(true); azar(); }
  else if (k === 'Enter') fichaPrincipal();
  else if (k === 'c') abrirCamino();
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
  cerrarRecorrido(true); setVista(v); $('#t-' + v).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => { cerrarRecorrido(true); setVista(v); });
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) f(b.dataset); }); }
alPulsar('#seres', d => { if (d.k != null) abrirSelector(+d.k); });
seresEl.addEventListener('scroll', bordes, { passive: true });
anadirEl.addEventListener('click', () => abrirSelector(S.enc.length));
$('#b-quitar').addEventListener('click', quitarSer);
alPulsar('#respuestas', d => { if (d.v) responder(+d.v[0], +d.v[1]); });      /* con el recorrido abierto no se ven */
alPulsar('#res', d => { if (d.v) elegirSer(d.v); });
alPulsar('#camino', d => { if (d.v) abrirFicha(d.v); });
q.addEventListener('input', buscar);
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('button:not(:disabled):not([aria-current])', res); if (b) b.click(); e.preventDefault(); } });
$('#b-azar').addEventListener('click', () => { cerrarRecorrido(true); azar(); });
$('#b-viajar').addEventListener('click', alternarViaje);
viajeEl.addEventListener('input', () => { VJ.on = false; S.p = clamp(+viajeEl.value / 1000, 0, 1); S.dirty = true; pintar(); medirDeCero(); });
$('#b-todo').addEventListener('click', () => { encuadrar(true); pintar(); });
$('#b-mas').addEventListener('click', () => acercar(1 / 1.6));
$('#b-menos').addEventListener('click', () => acercar(1.6));
$('#b-ficha').addEventListener('click', fichaPrincipal);
$('#b-ficha2').addEventListener('click', () => { if (M.fin) abrirFicha(M.fin); });
$('#b-camino').addEventListener('click', abrirCamino);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* La pista dice qué hacer con la escena de partida, así que solo sale en ella: sala 1, sin enlace y con los dos del principio. Se
   va con el primer cambio (recalc), al abrir la lista de seres vivos o a los doce segundos y, al salir de la sala, en el acto. */
let hint = $('#hint');
function quitarPista(ya) { if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; } h.classList.add('off'); setTimeout(() => h.remove(), 800); }

/* ---------- arranque ---------- */
addEventListener('resize', measure);
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, las respuestas, el aviso de idioma al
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
/* cuando llegan las tipografías de verdad, los anchos medidos con las de respaldo ya no valen */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ANCHOS = new Map(); measure(); });
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { ANCHOS = new Map(); S.dirty = true; });
(function start() {
  $('#fi-tiempo').dataset.base = $('#fi-tiempo').getAttribute('href');
  montarControles();
  const partida = estado(), pide = location.hash.slice(1); let o = leer(pide);
  if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o);
  setVista(S.vista);
  if (pide || estado() !== partida) quitarPista(true); else if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide);
  S.listo = true;
})();
requestAnimationFrame(frame);
})();
