(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;
const { RAD, PI, MEDIO } = GEO;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Un porcentaje
   lleva tres cifras con sentido; una latitud, su letra. */
const F = BASEFMT(T.lang), prose = F.prose;
const pc3 = x => F.pct(x, x >= .1 ? 1 : x >= .01 ? 2 : 3);
const km = x => F.fmtLen(x * 1000);
const latitud = f => { const g = Math.round(Math.abs(f) / RAD); return g ? T.f.aLat(F.fmtDeg(g), f > 0 ? 'N' : 'S') : T.ui['en.ecuador']; };

/* ---------- datos ---------- */
const TINTE = { pieza: '#ffb454', precio: '#6fe0c0', cascara: '#ff9fb2' };              /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.94)', TENUE = 'rgba(153,162,204,.96)', FONDO = '#05081a';
const MAR = [14, 24, 56], TIERRA = [58, 72, 112];
/* cómo se pinta la pieza que se arrastra, la que se compara y lo que abarca el casquete en el globo */
const EST_A = { relleno: [255, 180, 84, .8], linea: [255, 232, 190, 1], grosor: 1.4 }, EST_B = { relleno: [110, 178, 255, .58], linea: [178, 216, 255, .95], grosor: 1.2 };
const COL_A = '#ffc878', COL_B = '#a9d2ff';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'mapa:estado';
/* los catálogos, sin prototipo, para validar lo que trae un enlace */
const PIEZADE = Object.create(null); for (const p of PIEZAS) PIEZADE[p.id] = p;
const MAPADE = Object.create(null); for (const m of MAPAS) MAPADE[m.id] = m;
const MODODE = Object.create(null); for (const m of MODOS) MODODE[m] = m;
const RMAX = CASCARA.max, MARCAS = CASCARA.marcas.map(v => ({ id: String(v), r: v === 'medio' ? RMAX : v }));
const MARCADE = Object.create(null); for (const m of MARCAS) MARCADE[m.id] = m;
/* el mando de la sala 2: del paso al exponente, y las tres paradas con nombre */
const pDe = t => 1 - 2 * t / MANDO.pasos, tDe = p => Math.round((1 - p) * MANDO.pasos / 2);
const PARADAS = MAPAS.filter(m => m.p !== undefined).map(m => ({ id: m.id, t: tDe(m.p) }));
const T_PARTIDA = tDe(-1);      /* el paso del mando al abrir la página: la parada del mapa de siempre */
/* el mando de la sala 3 es lineal en el logaritmo del radio; entre marcas, el radio va con tres cifras */
const aMando = r => Math.round(CASCARA.pasos * Math.log(r / CASCARA.min) / Math.log(RMAX / CASCARA.min));
const deMando = q => { const m = MARCAS.find(o => aMando(o.r) === q); return m ? m.r : Number((CASCARA.min * Math.pow(RMAX / CASCARA.min, q / CASCARA.pasos)).toPrecision(3)); };
/* la tierra y el mar, y los mapas: cada uno se hace la primera vez que se pide */
const TIERRAS = RENDER.landMask(LAND, IMAGEN.tierra);
const HECHOS = Object.create(null);
function mapaDe(id, t) {
  const k = id || 't' + t;
  if (!HECHOS[k]) {
    const d = id ? MAPADE[id] : null;
    HECHOS[k] = d && d.p !== undefined ? GEO.cilindrico(d.p) : id === 'gallpeters' ? GEO.gallPeters() : id === 'equalearth' ? GEO.equalEarth() : id === 'acimutal' ? GEO.acimutal() : id === 'winkel' ? GEO.winkel() : GEO.cilindrico(pDe(t), true);
  }
  return HECHOS[k];
}
/* las piezas: su figura en el marco propio, su máscara, su sitio, su superficie de referencia en km² y, si entra con
   holgura (mapa-data.js), lo que su silueta se aparta de esa cifra: −0,04 es un 4 % menos; las demás, 0. Cada una
   se prepara la primera vez que se elige */
const FIGURAS = Object.create(null);
function figura(id) {
  if (FIGURAS[id]) return FIGURAS[id];
  const d = PIEZADE[id]; let fig, casa, ref, dev = 0;
  if (d.radio) { fig = GEO.circuloPropio(d.radio / GEO.R); casa = [d.c[0] * RAD, d.c[1] * RAD]; ref = GEO.casquete(d.radio).superficie; }
  else { const s = SILUETAS[id]; casa = [s.c[0] * RAD, s.c[1] * RAD]; fig = GEO.propia(GEO.anillos(s), casa); ref = d.ref; dev = desvio(d); }
  return (FIGURAS[id] = { id, fig, mk: RAS.mascara(fig, LADO), casa, ref, dev });
}
/* lo que la silueta de una pieza se aparta de su cifra, si entra con holgura; y cómo se dice: cuánto, y si es de menos */
function desvio(d) { return d.holgada ? SILUETAS[d.id].km2 / d.ref - 1 : 0; }
const aparta = P => [F.pct(Math.abs(P.dev), 1), P.dev < 0];
/* los círculos iguales y la ruta, como puntos de la esfera: se calculan una vez */
const AROS = []; {
  const ro = CIRCULOS.radio / GEO.R, n = CIRCULOS.lados;
  for (const la of CIRCULOS.lats) for (const lo of CIRCULOS.lons) {
    const m = GEO.giro(lo * RAD, la * RAD), P = new Float64Array(2 * n);
    for (let i = 0; i < n; i++) { const a = TAU * i / n, q = GEO.lonlat(GEO.lleva(m, [Math.cos(ro), Math.sin(ro) * Math.cos(a), Math.sin(ro) * Math.sin(a)])); P[2 * i] = q[0]; P[2 * i + 1] = q[1]; }
    AROS.push(P);
  }
}
const CA = CIUDADES[RUTA.a].map(x => x * RAD), CB = CIUDADES[RUTA.b].map(x => x * RAD), CORTO = GEO.ortodromica(CA, CB), FIJO = GEO.loxodromica(CA, CB);
const CAMINO = { corto: [], fijo: [] }; for (let i = 0; i <= RUTA.puntos; i++) { CAMINO.corto.push(CORTO.punto(i / RUTA.puntos)); CAMINO.fijo.push(FIJO.punto(i / RUTA.puntos)); }
const CENTRO3 = CIUDADES[CASCARA.centro].map(x => x * RAD), GIRO3 = GEO.giro(CENTRO3[0], CENTRO3[1]);

/* ---------- estado ---------- */
/* a, b: la pieza que se arrastra y la que se compara ('' si ninguna); c: dónde está el centro de la primera
   [longitud, latitud], en radianes. Sala 2: mapa, el que tiene nombre ('' si el mando está entre dos paradas); t, el
   paso del mando; ci y ru, los círculos y la ruta. Sala 3: r, el radio en km; modo. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'pieza',
  a: INICIAL.a, b: INICIAL.b, c: [0, 0],
  mapa: 'mercator', t: T_PARTIDA, ci: false, ru: false,
  r: CASCARA.inicial, modo: MODOS[0],
  paso: -1, mio: null, dirty: true, mueve: false, guardar: 0, listo: false, hash: null, todo: null, dicho: '', voz: 0,   /* mio: lo del visitante mientras dura el recorrido */
  cajas: [0, 0], remide: 0,
};
/* lo que se deduce del estado. mapa: el de la sala (en la 1, Mercator); A y B, las dos piezas (FIGURAS); giro, el de
   la primera; fa y fb, lo que el mapa hace con cada una (f, fuera, infinito); real y parece, cuántas veces mide la
   segunda lo que la primera y cuántas lo parece en el mapa; ts, lo que estira el mapa en el centro de la primera;
   marca, lo que conserva el mapa; cas, el casquete de la sala 3 */
const Q = { mapa: null, A: null, B: null, giro: null, fa: null, fb: null, kb: '', real: 0, parece: 0, ts: null, marca: ENTRE, cas: null };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { m: null, g: null, t: null, lado: false, d: null };   /* dónde va cada cosa: el mapa, el globo, las cifras, y el disco de la sala 3 */

/* ---------- modelo ---------- */
/* lo que un mapa hace con una pieza puesta en un sitio: por su contorno si el mapa lo permite y, si no, por muestreo */
function mide(P, m, mapa) {
  const o = GEO.medida(P.fig, m, mapa);
  if (o) return { f: o.f, fuera: o.fuera, infinito: false };
  return RAS.factor(P.mk, m, mapa);
}
function derivar() {
  if (S.vista === 'cascara') { Q.cas = GEO.casquete(S.r); return; }
  const mapa = Q.mapa = S.vista === 'pieza' ? mapaDe('mercator') : mapaDe(S.mapa, S.t);
  Q.marca = S.vista === 'pieza' ? MAPADE.mercator.marca : S.mapa ? MAPADE[S.mapa].marca : ENTRE;
  const A = Q.A = figura(S.a), B = Q.B = S.b ? figura(S.b) : null;
  Q.giro = GEO.giro(S.c[0], S.c[1]); Q.fa = mide(A, Q.giro, mapa);
  Q.ts = GEO.escala(mapa, S.c[0], clamp(S.c[1], -mapa.fmax, mapa.fmax));
  if (B) {
    /* la otra pieza no se mueve: lo que el mapa hace con ella solo cambia si cambia ella o el mapa */
    const k = S.b + '|' + mapa.id + '|' + (mapa.p === undefined ? '' : mapa.p);
    if (k !== Q.kb) { Q.kb = k; Q.fb = mide(B, GEO.giro(B.casa[0], B.casa[1]), mapa); }
    Q.real = B.ref / A.ref; Q.parece = Q.real * Q.fb.f / Q.fa.f;
  } else { Q.fb = null; Q.kb = ''; }
}
/* al cambiar algo: se deduce lo demás, se reparte otra vez el hueco (en la sala 2 cada mapa tiene sus proporciones)
   y se pone al día la interfaz. Quien ya ha cambiado algo no necesita la pista del principio */
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); disponer(); S.dirty = true; pintar(); if (S.listo) quitarPista(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en mapa-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y
   en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (mapa-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan
   en la lista de su sala. Al cambiar de tamaño, de sala o de parada se empieza de cero, y también tras cada cambio
   (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se afloja, para que
   la interfaz no baile mientras se mueve un control. El aprieto se decide con la lectura entera y después se le
   quitan las frases que no quepan en las líneas que le deje. En la disposición baja la cartela del recorrido no va
   encima del dibujo sino a su lado, en una columna que llega hasta el pie (--pie), y el dibujo acaba donde ella
   empieza. Los márgenes del dibujo salen de los de la cabecera, que ya cuentan con la zona segura de las pantallas
   con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { pieza: [430, 400, 300, 200], precio: [380, 350, 250, 150], cascara: [400, 370, 290, 200] };
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO); txt(lecturaEl, frases.join(' ')); }
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= MINIMO[S.vista][i]) return true; root.classList.add(c); });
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
  disponer();
  if (hint && L.m) { hint.style.left = L.m.x + L.m.w / 2 + 'px'; hint.style.top = Math.max(G.top + 4, (G.top + G.bot) / 2 - 18) + 'px'; }      /* sobre el mapa, no sobre las cifras de al lado */
  for (const k of Object.keys(CH)) { const c = CH[k].find(b => b.getAttribute('aria-pressed') === 'true'); if (c) aLaVista(c); }
  S.dirty = true;
}
/* Reparte el hueco. Salas 1 y 3: un dibujo cuadrado (el mapa de Mercator, o el casquete aplanado) y, a su lado o
   debajo, según dónde el dibujo salga mayor, un globo con unas cifras. En la sala 1 el globo va a la misma escala
   que el ecuador del mapa: su diámetro es el lado del mapa partido por π. Sala 2: el mapa, tan grande como quepa. */
const HUECO = 14;
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top;
  if (S.vista === 'precio') {
    const mp = Q.mapa || mapaDe(S.mapa, S.t), u = Math.max(8, Math.min(w / (2 * mp.W), h / (2 * mp.H)));
    L.m = { x: G.xL + (w - 2 * mp.W * u) / 2, y: G.top + (h - 2 * mp.H * u) / 2, w: 2 * mp.W * u, h: 2 * mp.H * u, u };
    L.g = L.t = L.d = null; return;
  }
  const uno = S.vista === 'pieza', anchoMin = uno ? 214 : 180, altoMin = 76;
  /* al lado: el panel ocupa lo que el globo o, si es más, lo que piden las cifras; debajo, igual con el alto */
  const dLado = s => uno ? s / PI : clamp(s * .4, 96, 200), dBajo = s => uno ? s / PI : clamp(s * .3, altoMin, 112);
  let sA = Math.min(h, w - HUECO - anchoMin); if (dLado(sA) + 8 > anchoMin) sA = Math.min(h, uno ? (w - HUECO - 8) / (1 + 1 / PI) : w - HUECO - 208);
  let sB = Math.min(w, h - HUECO - altoMin); if (dBajo(sB) > altoMin) sB = Math.min(w, uno ? (h - HUECO) / (1 + 1 / PI) : h - HUECO - dBajo(h - HUECO - altoMin));
  const lado = L.lado = sA >= sB, s = Math.max(60, lado ? sA : sB), d = lado ? dLado(s) : dBajo(s);
  const pw = lado ? Math.max(d + 8, anchoMin) : s, ph = lado ? s : Math.max(d, altoMin);
  const x0 = G.xL + (w - (lado ? s + HUECO + pw : s)) / 2, y0 = G.top + (h - (lado ? s : s + HUECO + ph)) / 2;
  const caja = { x: x0, y: y0, w: s, h: s, u: s / TAU };
  if (uno) { L.m = caja; L.d = null; } else { L.d = caja; L.m = null; }
  if (lado) { L.g = { x: x0 + s + HUECO + (pw - d) / 2, y: y0, d }; L.t = { x: x0 + s + HUECO, y: y0 + d + 10, w: pw, h: s - d - 10 }; }
  else {
    /* debajo: el globo y, a su lado, las cifras; si el dibujo no llena el ancho, la franja puede ser más ancha que él */
    const fw = Math.min(w, Math.max(s, d + 12 + 290)), fx = G.xL + (w - fw) / 2;
    L.g = { x: fx, y: y0 + s + HUECO + (ph - d) / 2, d }; L.t = { x: fx + d + 12, y: y0 + s + HUECO, w: fw - d - 12, h: ph };
  }
}

/* ---------- imagen: los mapas de píxeles ---------- */
/* El mapa (tierra y mar) y las dos piezas son tres capas de píxeles del tamaño del mapa. Cada capa tiene dos
   versiones: una gruesa, con la mitad de píxeles por lado, que se pinta deprisa mientras algo se mueve, y una fina,
   que se pinta cuando lleva un momento quieto (IMAGEN.espera). nivel dice cuál vale: 'g', 'f' o ninguna. La rejilla
   (de cada píxel, a qué punto de la Tierra corresponde) también es doble; la fina se hace al afinar. En los mapas
   que separan longitud y latitud (los cilíndricos) pintar la pieza es tan barato que, con la rejilla fina hecha, se
   pinta fina sobre la marcha. */
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); return { c, x, d: x.createImageData(w, h) }; }
const capa = () => ({ f: null, g: null, nivel: '', cajaF: null, cajaG: null, clave: '' });
const R = { clave: '', rw: 0, rh: 0, g: null, gg: null, fondo: capa(), a: capa(), b: capa(), buf: null, bufG: null, pend: 0 };
function prepararMapa() {
  const o = L.m, mp = Q.mapa, tope = mp.tipo === 'sep' ? IMAGEN.tope : IMAGEN.tope / 2;
  const kr = Math.min(dpr, Math.sqrt(tope / (o.w * o.h))), rw = Math.max(4, 2 * Math.round(o.w * kr / 2)), rh = Math.max(4, 2 * Math.round(o.h * kr / 2));
  const clave = mp.id + '|' + (mp.p !== undefined ? mp.p : '') + '|' + rw + '|' + rh;
  if (clave === R.clave) return;
  R.clave = clave;
  if (rw !== R.rw || rh !== R.rh) {
    R.rw = rw; R.rh = rh; R.buf = null; R.bufG = new Float32Array((rw >> 1) * (rh >> 1));
    for (const k of ['fondo', 'a', 'b']) { R[k].f = null; R[k].g = lienzo(rw >> 1, rh >> 1); R[k].cajaF = R[k].cajaG = null; }
  }
  R.gg = RAS.rejilla(mp, rw >> 1, rh >> 1, -mp.W, mp.H, (rw >> 1) / (2 * mp.W)); R.g = null;
  for (const k of ['fondo', 'a', 'b']) R[k].nivel = '';
}
function pintaFondo(nv) {
  const cap = R.fondo, li = nv === 'f' ? (cap.f || (cap.f = lienzo(R.rw, R.rh))) : cap.g;
  RAS.fondo(nv === 'f' ? R.g : R.gg, TIERRAS, li.d.data, MAR, TIERRA); li.x.putImageData(li.d, 0, 0); cap.nivel = nv;
}
function pintaPieza(k, P, m, c, est, nv) {
  const cap = R[k], fino = nv === 'f', g = fino ? R.g : R.gg;
  if (fino && !cap.f) { cap.f = lienzo(R.rw, R.rh); cap.cajaF = null; }
  const li = fino ? cap.f : cap.g, antes = fino ? cap.cajaF : cap.cajaG, out = li.d.data;
  let caja = null;
  if (P) caja = RAS.pieza(g, P.mk, m, c[0], c[1], fino ? (R.buf || (R.buf = new Float32Array(R.rw * R.rh))) : R.bufG, out, est, antes);
  else if (antes) for (let j = antes[1]; j <= antes[3]; j++) out.fill(0, (j * g.w + antes[0]) * 4, (j * g.w + antes[2] + 1) * 4);
  /* al lienzo solo va el trozo que ha cambiado: lo que había y lo que hay */
  const u = antes && caja ? [Math.min(antes[0], caja[0]), Math.min(antes[1], caja[1]), Math.max(antes[2], caja[2]), Math.max(antes[3], caja[3])] : antes || caja;
  if (u) li.x.putImageData(li.d, 0, 0, u[0], u[1], u[2] - u[0] + 1, u[3] - u[1] + 1);
  if (fino) cap.cajaF = caja; else cap.cajaG = caja;
  cap.nivel = nv;
}
const giroB = () => GEO.giro(Q.B.casa[0], Q.B.casa[1]);
function pintarCapas() {
  prepararMapa();
  const ka = S.a + '|' + S.c[0] + '|' + S.c[1], kb = S.b;
  if (R.a.clave !== ka) { R.a.clave = ka; R.a.nivel = ''; }
  if (R.b.clave !== kb) { R.b.clave = kb; R.b.nivel = ''; }
  if (!R.fondo.nivel) pintaFondo('g');
  if (!R.b.nivel) pintaPieza('b', Q.B, Q.B && giroB(), Q.B && Q.B.casa, EST_B, R.g && R.g.sep ? 'f' : 'g');
  if (!R.a.nivel) pintaPieza('a', Q.A, Q.giro, S.c, EST_A, R.g && R.g.sep ? 'f' : 'g');
  if (R.fondo.nivel !== 'f' || R.b.nivel !== 'f' || R.a.nivel !== 'f') R.pend = performance.now() + IMAGEN.espera;
}
/* las versiones finas, cuando todo lleva un momento quieto */
function afinar() {
  R.pend = 0;
  if (S.vista === 'cascara') { afinarDisco(); S.dirty = true; return; }
  const mp = Q.mapa; if (!R.g) R.g = RAS.rejilla(mp, R.rw, R.rh, -mp.W, mp.H, R.rw / (2 * mp.W));
  if (R.fondo.nivel !== 'f') pintaFondo('f');
  if (R.b.nivel !== 'f') pintaPieza('b', Q.B, Q.B && giroB(), Q.B && Q.B.casa, EST_B, 'f');
  if (R.a.nivel !== 'f') pintaPieza('a', Q.A, Q.giro, S.c, EST_A, 'f');
  S.dirty = true;
}
/* el globo testigo de la sala 1: la Tierra de frente al centro de la pieza (cambia al arrastrarla) y, encima, la
   pieza, que en ese globo sale siempre igual (se pinta una vez). Lleva un píxel de margen por lado. */
const GL = { lado: 0, fondo: null, pieza: null, buf: null, cf: '', cp: '' };
function pintarGlobo(giro, cf, P) {
  const lado = Math.max(16, Math.round(L.g.d * dpr) + 2);
  if (lado !== GL.lado) { GL.lado = lado; GL.fondo = lienzo(lado, lado); GL.pieza = lienzo(lado, lado); GL.buf = new Float32Array(lado * lado); GL.cf = GL.cp = ''; }
  if (cf !== GL.cf) { GL.cf = cf; RAS.globo(lado, giro, TIERRAS, GL.fondo.d.data, MAR, TIERRA); GL.fondo.x.putImageData(GL.fondo.d, 0, 0); }
  const cp = P ? P.id : '';
  if (cp !== GL.cp) { GL.cp = cp; if (P) { RAS.globoPieza(lado, P.mk, GL.buf, GL.pieza.d.data, EST_A); GL.pieza.x.putImageData(GL.pieza.d, 0, 0); } }
}
/* el casquete aplanado de la sala 3: grueso mientras se mueve el mando y fino después */
const D3 = { lado: 0, f: null, g: null, nivel: '', clave: '' };
function pintarDisco() {
  const o = L.d, kr = Math.min(dpr, IMAGEN.disco[1] / o.w), lado = Math.max(16, 2 * Math.round(o.w * kr / 2)), gr = Math.min(lado >> 1, IMAGEN.disco[0]);
  if (lado !== D3.lado) { D3.lado = lado; D3.f = null; D3.g = lienzo(gr, gr); D3.nivel = ''; }
  const clave = S.r + '|' + S.modo; if (clave !== D3.clave) { D3.clave = clave; D3.nivel = ''; }
  if (!D3.nivel) { RAS.aplanado(gr, GIRO3, TIERRAS, Q.cas.a, S.modo === 'cortar' ? CASCARA.gajos : 0, D3.g.d.data, MAR, TIERRA); D3.g.x.putImageData(D3.g.d, 0, 0); D3.nivel = 'g'; }
  if (D3.nivel !== 'f') R.pend = performance.now() + IMAGEN.espera;
}
function afinarDisco() {
  if (!D3.f) D3.f = lienzo(D3.lado, D3.lado);
  RAS.aplanado(D3.lado, GIRO3, TIERRAS, Q.cas.a, S.modo === 'cortar' ? CASCARA.gajos : 0, D3.f.d.data, MAR, TIERRA); D3.f.x.putImageData(D3.f.d, 0, 0); D3.nivel = 'f';
}

/* ---------- dibujo ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
const ancho = s => ctx.measureText(s).width;
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
/* un rótulo sobre el mapa: con un filo oscuro alrededor, para que se lea encima de la tierra y de las piezas */
function sobre(s, x, y, col, al) { ctx.textAlign = al || 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(5,8,26,.86)'; ctx.strokeText(s, x, y); ctx.fillStyle = col; ctx.fillText(s, x, y); }
/* de varias maneras de decir lo mismo, de la más larga a la más corta, la primera que cabe en w; si ninguna, nada */
const cabe = (lista, w) => lista.find(s => ancho(s) <= w) || '';
const P2 = [0, 0];

/* El mapa de las salas 1 y 2: el contorno del mapa hace de máscara; dentro van la tierra y el mar, la cuadrícula,
   los círculos, las dos piezas y la ruta; encima, lo que el mapa agranda cada pieza. */
function dibMapa() {
  const o = L.m, mp = Q.mapa, u = o.u, X = x => o.x + (x + mp.W) * u, Y = y => o.y + (mp.H - y) * u;
  const borde = mp.contorno();
  const trazo = () => { ctx.beginPath(); borde.forEach((p, i) => { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); }); ctx.closePath(); };
  /* una línea de puntos de la Tierra [lon, lat], que se corta donde el mapa no llega o da un salto de lado a lado */
  const linea = (n, punto) => {
    ctx.beginPath(); let va = false, xa = 0, ya = 0;
    for (let i = 0; i < n; i++) {
      const q = punto(i); if (!mp.fwd(q[0], q[1], P2)) { va = false; continue; }
      const x = X(P2[0]), y = Y(P2[1]);
      if (va && Math.abs(x - xa) + Math.abs(y - ya) < mp.W * u) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      va = true; xa = x; ya = y;
    }
  };
  pintarCapas();
  ctx.save(); trazo(); ctx.fillStyle = `rgb(${MAR})`; ctx.fill(); ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  const pon = cap => { const li = cap.nivel === 'f' ? cap.f : cap.g; ctx.drawImage(li.c, o.x, o.y, o.w, o.h); };
  pon(R.fondo);
  /* la cuadrícula: meridianos y paralelos, y el ecuador algo más marcado */
  const fm = Math.min(mp.fmax, MEDIO - 1e-6); ctx.lineWidth = 1; ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(255,255,255,.075)';
  for (let lo = -180; lo < 180; lo += CUADRICULA) { linea(61, i => [lo * RAD, -fm + 2 * fm * i / 60]); ctx.stroke(); }
  for (let la = -90 + CUADRICULA; la < 90; la += CUADRICULA) { if (Math.abs(la * RAD) > fm) continue; ctx.strokeStyle = la ? 'rgba(255,255,255,.075)' : 'rgba(255,255,255,.2)'; linea(121, i => [(-180 + 3 * i) * RAD * (1 - 1e-9), la * RAD]); ctx.stroke(); }
  /* los círculos iguales */
  if (S.vista === 'precio' && S.ci) {
    ctx.fillStyle = 'rgba(111,224,192,.2)'; ctx.strokeStyle = 'rgba(141,236,208,.9)'; ctx.lineWidth = 1.2;
    for (const A of AROS) {
      let entero = true, xa = 0, ya = 0; ctx.beginPath();
      for (let i = 0, n = A.length / 2; i < n; i++) {
        if (!mp.fwd(A[2 * i], A[2 * i + 1], P2)) { entero = false; break; }
        const x = X(P2[0]), y = Y(P2[1]); if (i && Math.abs(x - xa) + Math.abs(y - ya) > mp.W * u) { entero = false; break; }
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); xa = x; ya = y;
      }
      if (!entero) continue;
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  if (Q.B) pon(R.b);
  pon(R.a);
  /* la ruta: el camino más corto, continuo, y el de rumbo fijo, de rayas; y las dos ciudades */
  if (S.vista === 'precio' && S.ru) {
    ctx.lineWidth = 3.4; ctx.strokeStyle = 'rgba(5,8,26,.55)'; ctx.setLineDash([]);
    linea(CAMINO.corto.length, i => CAMINO.corto[i]); ctx.stroke(); linea(CAMINO.fijo.length, i => CAMINO.fijo[i]); ctx.stroke();
    ctx.lineWidth = 1.8; ctx.strokeStyle = '#fff'; linea(CAMINO.corto.length, i => CAMINO.corto[i]); ctx.stroke();
    ctx.setLineDash([6, 5]); linea(CAMINO.fijo.length, i => CAMINO.fijo[i]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  trazo(); ctx.strokeStyle = 'rgba(255,255,255,.24)'; ctx.lineWidth = 1; ctx.stroke();
  fuente(10.5);
  if (o.w >= 300 && mp.fwd(-PI * .999, 0, P2)) { const x = X(P2[0]) + 6, y = Y(P2[1]) - 4; if (x < o.x + o.w / 3) sobre(T.ui['cv.ecuador'], x, y, TENUE, 'left'); }
  const puestos = [];                       /* los rótulos ya escritos [x del centro, y, medio ancho], para no pisarlos */
  if (S.vista === 'precio' && S.ru) {
    fuente(11.5, 600);
    for (const [id, c, al] of [[RUTA.a, CA, 'right'], [RUTA.b, CB, 'left']]) {
      if (!mp.fwd(c[0], c[1], P2)) continue;
      const x = X(P2[0]), y = Y(P2[1]), w = ancho(T.ciudades[id]) / 2, d = al === 'right' ? -7 : 7;
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = 'rgba(5,8,26,.8)'; ctx.lineWidth = 1; ctx.stroke();
      sobre(T.ciudades[id], x + d, y - 6, TINTA, al); puestos.push([x + d + (d < 0 ? -w : w), y - 6, w + 2]);
    }
  }
  /* lo que el mapa agranda cada pieza: debajo de la que se compara y encima de la que se arrastra. Si ahí no cabe o
     pisa a la otra cifra, al otro lado; y si tampoco, dentro de la pieza */
  fuente(S.mob ? 12 : 13, 700);
  const cifra = (cap, f, col, debajo, cen) => {
    const fino = cap.nivel === 'f', c = fino ? cap.cajaF : cap.cajaG; if (!c || !f) return;
    const k = (fino ? R.rw : R.rw >> 1) / o.w, s = f.infinito ? T.f.por('∞') : T.f.por(F.auto(f.f)), w = ancho(s) / 2 + 3;
    /* a lo ancho va con el centro de la pieza y no con el de su caja: una pieza que asoma por los dos lados del mapa
       (Rusia, Estados Unidos con las Aleutianas) tiene una caja tan ancha como el mapa */
    const xc = mp.fwd(cen[0], clamp(cen[1], -fm, fm), P2) ? clamp(X(P2[0]), o.x + c[0] / k, o.x + (c[2] + 1) / k) : o.x + (c[0] + c[2] + 1) / 2 / k;
    const x = clamp(xc, o.x + w, o.x + o.w - w), y0 = o.y + (c[1] + 3) / k, y1 = o.y + (c[3] - 2) / k;
    const sitios = debajo ? [y1 + 15, y0 - 6, y1 - 6] : [y0 - 6, y1 + 15, y0 + 16];
    const vale = y => y >= o.y + 13 && y <= o.y + o.h - 4, libre = y => !puestos.some(q => Math.abs(q[0] - x) < q[2] + w && Math.abs(q[1] - y) < 15);
    const y = sitios.find(q => vale(q) && libre(q)) || sitios.find(vale) || clamp(sitios[0], o.y + 13, o.y + o.h - 4);
    puestos.push([x, y, w]); sobre(s, x, y, col);
  };
  if (Q.B) cifra(R.b, Q.fb, COL_B, true, Q.B.casa);
  cifra(R.a, Q.fa, COL_A, false, S.c);
}

/* Las cifras del panel: unas líneas pequeñas de cabecera y, debajo, cada cifra con lo que la presenta. Si hay alto,
   cada una va en tres líneas (lo que la presenta, la cifra en grande y lo que la remata); si no, en una, con la
   cifra detrás; y si tampoco, se quedan las líneas que quepan, por orden. Al lado del dibujo van centradas bajo el
   globo; debajo del dibujo, a un lado del globo y a media altura. Cada texto se da de más largo a más corto y se
   pone el más largo que cabe entero. Una línea de la cabecera puede ser un aviso (su tercer dato: 1, el de la
   pieza; 2, el de la otra), y un aviso no es lo que se quita: si bajo la cifra no caben todos, el de la pieza se
   mete en la línea de su cifra (sola) y deja su sitio. */
function dibPanel(cab, items, sola) {
  const o = L.t; if (!o || o.w < 60) return;
  const filas = [], n = items.length;          /* cada fila: su alto, su hueco por encima y sus trozos [texto, px, peso, color] */
  const fila = (alto, antes, ...trozos) => filas.push({ alto, antes, trozos });
  fuente(12); const cabs = []; for (const [lista, col, av] of cab) { const s = cabe(lista, o.w); if (s) cabs.push([s, col, av]); }
  const grande = clamp(Math.round(o.w / 8.5), 17, 25);
  const tres = n && o.h - cabs.length * 16 - 4 >= n * (grande + 40), una = !tres && n && o.h >= n * 18;
  const caben = tres ? cabs.length : Math.max(0, Math.min(cabs.length, Math.floor((o.h - (una ? n * 18 : 0)) / 16)));
  const avisos = cabs.filter(c => c[2]).length, suyo = cabs.findIndex(c => c[2] === 1);
  if (sola && (suyo < 0 || caben < 1 + avisos)) { fuente(12); const u = cabe(sola, o.w); if (u && cabs.length) { cabs[0] = [u, cabs[0][1]]; if (suyo > 0) cabs.splice(suyo, 1); } }
  for (let i = 0; i < Math.min(caben, cabs.length); i++) fila(16, 0, [cabs[i][0], 12, 500, cabs[i][1]]);
  if (tres) for (const it of items) {
    fuente(12); const r = cabe(it.rot, o.w), f = it.fin ? cabe(it.fin, o.w) : '';
    if (r) fila(16, filas.length ? 9 : 0, [r, 12, 500, TENUE]);
    fila(grande + 3, r || !filas.length ? 0 : 9, [it.val, grande, 700, it.col || TINTA]);
    if (f) fila(15, 0, [f, 12, 500, TENUE]);
  } else if (una) for (const it of items) {
    fuente(13, 700); const wv = ancho(it.val); fuente(12); const r = cabe(it.rot, o.w - wv - 6);
    fila(18, 0, ...(r ? [[r + ' ', 12, 500, TENUE]] : []), [it.val, 13, 700, it.col || TINTA]);
  }
  let alto = 0; for (const f of filas) alto += f.alto + f.antes;
  let y = L.lado ? o.y : o.y + Math.max(0, (o.h - alto) / 2);
  for (const f of filas) {
    y += f.antes; let wf = 0;
    for (const t of f.trozos) { fuente(t[1], t[2]); t[4] = ancho(t[0]); wf += t[4]; }
    let x = L.lado ? o.x + (o.w - wf) / 2 : o.x;
    for (const t of f.trozos) { fuente(t[1], t[2]); rotulo(t[0], x, y + f.alto - 4, t[3], 'left'); x += t[4]; }
    y += f.alto;
  }
}
function dibGlobo(con) {
  const o = L.g, m = 1 / dpr; if (!o || o.d < 24) return;
  ctx.drawImage(GL.fondo.c, o.x - m, o.y - m, o.d + 2 * m, o.d + 2 * m);
  if (con) ctx.drawImage(GL.pieza.c, o.x - m, o.y - m, o.d + 2 * m, o.d + 2 * m);
  ctx.beginPath(); ctx.arc(o.x + o.d / 2, o.y + o.d / 2, o.d / 2, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,.24)'; ctx.lineWidth = 1; ctx.stroke();
}
function dibPieza() {
  dibMapa();
  if (S.vista !== 'pieza') return;
  pintarGlobo(Q.giro, S.c[0] + '|' + S.c[1], Q.A); dibGlobo(true);
  const na = T.frase[S.a], sup = F.withWord(Q.A.ref, 'km²');
  /* si la pieza entra con holgura, lo que su silueta se aparta va justo debajo de su cifra, y lo que se aparta la
     de la otra, que es la que se compara con ella, debajo; y, por si no caben todas esas líneas, una versión de la
     cifra que lleva dentro su aviso */
  const cab = [[[T.f.cvKm(T.piezas[S.a], sup), sup], TINTA]]; let sola = null;
  if (Q.A.dev) { const ap = aparta(Q.A), con = T.f.cvKmAparta(sup, ...ap); cab.push([[T.f.cvAparta(...ap), T.f.cvApartaC(...ap)], TENUE, 1]); sola = [T.f.cvKm(T.piezas[S.a], con), con]; }
  if (Q.B && Q.B.dev) { const ap = aparta(Q.B); cab.push([[T.f.cvApartaDe(T.frase[S.b], ...ap), T.f.cvApartaDeC(T.piezas[S.b], ...ap)], TENUE, 2]); }
  cab.push([[T.ui['cv.escala'], T.ui['cv.escala.c']], TENUE]);
  const items = Q.B ? [{ rot: [T.f.cvMide(T.frase[S.b]), T.f.cvMide(T.corta[S.b] || T.frase[S.b])], val: F.fmtTimes(Q.real), fin: [T.f.cvLoQue(na), T.f.cvLoQue(T.corta[S.a] || na)] }, { rot: [T.ui['cv.parece'], T.ui['cv.parece.c'], T.ui['cv.parece.m']], val: F.fmtTimes(Q.parece), col: COL_A }]
    : [{ rot: [T.ui['cv.leda']], val: Q.fa.infinito ? T.ui['cv.infinito'] : F.fmtTimes(Q.fa.f), fin: [T.ui['cv.letoca'], T.ui['cv.letoca.c']], col: COL_A }];
  dibPanel(cab, items, sola);
}
/* Sala 3: el casquete puesto plano y, en el globo, lo que abarca. El borde del dibujo es el borde del casquete: al
   estirar, un círculo entero; al cortar, lo que queda entre los huecos. */
function dibCascara() {
  const o = L.d, c = Q.cas; pintarDisco();
  const li = D3.nivel === 'f' ? D3.f : D3.g, cx = o.x + o.w / 2, cy = o.y + o.h / 2, rad = o.w / 2;
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(li.c, o.x, o.y, o.w, o.h);
  ctx.beginPath(); ctx.arc(cx, cy, rad - .5, 0, TAU); ctx.strokeStyle = S.modo === 'cortar' ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.34)'; ctx.lineWidth = 1; ctx.setLineDash(S.modo === 'cortar' ? [3, 4] : []); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = 'rgba(5,8,26,.8)'; ctx.stroke();
  /* la ciudad del centro y, debajo, que no se mueve: se dice ahí, que es de donde se intentaría arrastrar */
  fuente(11.5, 600); sobre(T.ciudades[CASCARA.centro], cx + 7, cy - 6, TINTA, 'left');
  fuente(10.5); if (cabe([T.ui['cv.centro']], rad - 16)) sobre(T.ui['cv.centro'], cx + 7, cy + 13, TINTA, 'left');
  /* el globo, de frente al centro del casquete, con lo que abarca */
  pintarGlobo(GIRO3, 'cascara', null); dibGlobo(false);
  const g = L.g;
  if (g && g.d >= 24) {
    const rg = Math.max(1.5, g.d / 2 * Math.sin(c.a));
    ctx.beginPath(); ctx.arc(g.x + g.d / 2, g.y + g.d / 2, rg, 0, TAU); ctx.fillStyle = 'rgba(255,159,178,.3)'; ctx.fill(); ctx.strokeStyle = '#ffc1cd'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  dibPanel([], [{ rot: [T.ui['cv.borde']], val: km(c.borde) }, { rot: [T.ui['cv.plano'], T.ui['cv.plano.c']], val: km(c.plano) }, { rot: [T.ui['cv.faltan']], val: km(c.falta), col: '#ffc1cd' }]);
}
function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'cascara') dibCascara(); else dibPieza();
}

/* ---------- interfaz: controles y lectura ---------- */
const sA = $('#s-a'), sB = $('#s-b'), rP = $('#r-p'), rR = $('#r-r'), lecturaEl = $('#lectura'), masEl = $('#lec-mas');
const ESTADO = ['no', 'parte', 'si'];
let CH = { mapas: [], marcas: [], modos: [] }, LUCES = [];
function montarControles() {
  /* las piezas, por orden alfabético en cada idioma; el círculo, que no es un país, al final */
  const op = p => `<option value="${p.id}">${esc(T.piezas[p.id])}</option>`, orden = PIEZAS.slice().sort((p, q) => (p.radio ? 1 : 0) - (q.radio ? 1 : 0) || T.piezas[p.id].localeCompare(T.piezas[q.id], T.lang));
  sA.innerHTML = orden.map(op).join(''); sB.innerHTML = `<option value="nada">${esc(T.ui['nada'])}</option>` + orden.map(op).join('');
  $('#mapas').innerHTML = MAPAS.map(m => `<button type="button" class="chipb" data-v="${m.id}" aria-pressed="false">${esc(T.mapas[m.id])}</button>`).join('');
  $('#marcas').innerHTML = MARCAS.map(m => `<button type="button" class="chipb" data-v="${m.id}" aria-pressed="false">${esc(m.id === 'medio' ? T.ui['medio'] : km(m.r))}</button>`).join('');
  $('#marcador').innerHTML = PROPIEDADES.map(k => `<span class="prop" data-e="0"><i aria-hidden="true"></i><span>${esc(T.props[k])}</span></span>`).join('');
  LUCES = $$('#marcador .prop');
  for (const k of Object.keys(CH)) CH[k] = $$('#' + k + ' .chipb');
  rP.min = 0; rP.max = MANDO.pasos; rR.min = 0; rR.max = CASCARA.pasos;
  /* la nota de las piezas que entran con holgura lleva, detrás de su texto, una frase por pieza: la misma que la lectura */
  const holgadas = orden.filter(p => p.holgada).map(p => `<p>${esc(prose(T.f.lecApartaDe(T.frase[p.id], ...aparta({ dev: desvio(p) }), T.porque[p.id])))}</p>`).join('');
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p>${o.id === 'holgura' ? holgadas : ''}</article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rP.value = S.t; rR.value = aMando(S.r); }
/* en las filas de fichas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
function marcar(lista, v) { for (const c of lista) { const on = c.dataset.v === v; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); } }

/* La lectura, frase a frase y de más a menos necesaria. Sala 1: dónde está la pieza que se arrastra, qué hace el mapa
   con ella y la comparación con la otra. Sala 2: qué mapa es y qué conserva, qué hace con la pieza (si conserva las
   superficies, ya está dicho), la comparación y, después, lo que estira y lo que haya a la vista.
   La de una pieza que llega al borde del mapa, detrás de la comparación (alBorde).
   Sala 3: el borde del casquete, lo que mediría plano y lo que falta.
   De una pieza que entra con holgura se dice cuánto se aparta su silueta de su cifra y por qué, pegado a la frase
   que dice esa cifra (en la sala 1, la primera) o que la usa (la comparación): para lo que se quita cuando la
   lectura no cabe, la frase y su aviso son una sola cosa. */
const justa = f => Math.round(f * 100) === 100;
const aviso = (P, suya) => !P.dev ? '' : ' ' + (suya ? T.f.lecAparta(...aparta(P), T.porque[P.id]) : T.f.lecApartaDe(T.frase[P.id], ...aparta(P), T.porque[P.id]));
/* Una pieza que llega al borde del mapa parece cortada, y si el mapa no se corta ahí no lo está: o cubre un polo, que en
   todos estos mapas menos el acimutal es una línea, y se extiende por ella, o queda tan aplastada contra el borde que
   casi lo toca (BORDE, en mapa-data.js). El de Mercator, que no aplasta y sí se corta, y el acimutal, que tiene un polo
   en el centro y el otro por todo el borde, dicen lo suyo en su frase. */
const P3 = [0, 0];
function alBorde() {
  const mp = Q.mapa, m = Q.giro, na = T.frase[S.a]; if (S.mapa === 'acimutal' || S.mapa === 'mercator' || Q.fa.fuera >= .0005) return '';
  for (const h of [1, -1]) { const o = GEO.trae(m, [0, 0, h]), d = 1 + o[0]; if (d > 1e-6 && RAS.distancia(Q.A.mk, 2 * o[1] / d, 2 * o[2] / d) < 0) return T.f.lecPolo(na, h > 0 ? 'N' : 'S'); }
  let z = 0; for (const r of Q.A.fig.rings) for (let i = 0; i < r.length; i += 2) { const o = GEO.dePlano(r[i], r[i + 1]); z = Math.max(z, Math.abs(m[6] * o[0] + m[7] * o[1] + m[8] * o[2])); }
  return mp.fwd(0, Math.asin(Math.min(1, z)), P3) && 1 - P3[1] / mp.H < BORDE ? T.f.lecEntera(na) : '';
}
function lectura() {
  const s = []; breves = [];
  if (S.vista === 'cascara') {
    const c = Q.cas;
    s.push(T.f.lecCasquete(km(S.r), T.ciudades[CASCARA.centro], km(c.borde)), T.f.lecPlano(km(c.plano), km(c.falta)));
    s.push(c.estira < 1e-4 ? T.ui['lec.casi'] : S.modo === 'cortar' ? T.f.lecCortar(pc3(c.hueco)) : T.f.lecEstirar(pc3(c.estira)));
    return s;
  }
  const A = Q.A, fa = Q.fa, na = T.frase[S.a], dos = S.vista === 'precio';
  if (dos) { const k = Math.cos(MANDO.latitud * RAD), que = [F.fmtDeg(MANDO.latitud), F.auto(1 / k), F.auto(Math.pow(k, pDe(S.t)))]; s.push(S.mapa ? T.dice[S.mapa] : T.f.lecEntre(...que)); breves = [S.mapa ? T.breve[S.mapa] : T.f.lecEntreBreve(...que)]; }
  if (!dos) {
    const sup = F.withWord(A.ref, 'km²');
    s.push(T.f.lecDonde(na, sup, latitud(S.c[1])) + aviso(A, true), fa.infinito ? T.ui['lec.sinfin'] : justa(fa.f) ? T.ui['lec.justa'] : T.f.lecDa(F.fmtTimes(fa.f)));
    if (A.dev) breves = [T.f.lecApartaDe(na, ...aparta(A), T.porque[A.id]), T.f.lecApartaBreve(na, sup, ...aparta(A))];
  }
  else if (fa.infinito) s.push(T.ui['lec.sinfin']);
  else if (!Q.mapa.igual && !justa(fa.f)) s.push(T.f.lecOtra(na, F.fmtTimes(fa.f)));
  if (fa.fuera >= .0005) s.push(T.f.lecFuera(pc3(fa.fuera)));
  if (Q.B) { const real = F.fmtTimes(Q.real), parece = F.fmtTimes(Q.parece); s.push((real === parece ? T.f.lecRazonIgual(T.frase[S.b], na, real) : T.f.lecRazon(T.frase[S.b], na, real, parece)) + (dos ? aviso(A, false) : '') + aviso(Q.B, false)); }
  if (dos) {
    const a = F.auto(Q.ts.a), b = F.auto(Q.ts.b), borde = alBorde(); if (borde) s.push(borde);
    s.push(justa(Q.ts.a) && justa(Q.ts.b) ? T.ui['lec.fiel'] : a === b ? T.f.lecEstiraIgual(a) : T.f.lecEstira(a, b));
    if (S.ci) s.push(T.f.lecCirculos(km(CIRCULOS.radio)));
    if (S.ru) s.push(T.f.lecRuta(T.ciudades[RUTA.a], T.ciudades[RUTA.b], km(CORTO.d * GEO.R), km(FIJO.d * GEO.R)));
  } else if (Q.B && !justa(Q.fb.f)) s.push(T.f.lecOtra(T.frase[S.b], F.fmtTimes(Q.fb.f)));
  return s;
}
/* Donde la lectura tiene tope de alto (las pantallas bajas y los pasos de aprieto), no se corta a media frase: se
   le quitan frases enteras, las últimas, hasta que cabe. Si no cabe ni la primera (en un móvil tumbado le queda una
   línea, y la de un mapa es larga, como la de una pieza con su aviso), se pone una versión breve, si las tiene: la
   más larga que quepa (de un mapa, lo que conserva en menos palabras; de una pieza que entra con holgura, el aviso
   con su porqué y, si no, solo cuánto se aparta). Y si tampoco, nada: lo que diría está en el dibujo y en el
   marcador. Para quien usa un lector de pantalla no se pierde nada: lo que no cabe va detrás de la lectura en un
   párrafo que no se ve (#lec-mas), sin repetir nada. */
let frases = [], breves = [];
function ajustarLectura() {
  const sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
  let n = frases.length; txt(lecturaEl, frases.join(' '));
  while (n > 1 && sobra()) txt(lecturaEl, frases.slice(0, --n).join(' '));
  if (sobra()) { n = 0; for (const b of breves.concat('')) { txt(lecturaEl, b); if (!sobra()) break; } }
  if (!lecturaEl.getClientRects().length) n = 0;            /* con el recorrido abierto puede no verse */
  if (n) lecturaEl.removeAttribute('aria-hidden'); else lecturaEl.setAttribute('aria-hidden', 'true');
  const mas = frases.slice(n).join(' '); masEl.hidden = !mas; txt(masEl, mas);
}
/* La lectura entera se le dice a quien usa un lector de pantalla cuando el cambio se asienta. La de antes se borra en el
   acto: en la región no puede quedar una cifra que ya no es la de la pantalla. Y a los cinco segundos se vacía, para que
   no quede en la página una segunda lectura escondida. Al abrir la página no se dice nada, que la lectura ya está ahí. */
function decir(frase) {
  if (frase === S.dicho) return;
  const voz = $('#live'); S.dicho = frase; clearTimeout(S.voz); txt(voz, '');
  if (S.listo) S.voz = setTimeout(() => { txt(voz, frase); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}

/* si el mapa elegido no es de la familia del mando: entonces el mando no actúa, ni él ni sus teclas */
const deOtra = () => !!S.mapa && MAPADE[S.mapa].p === undefined;
function pintar() {
  if (S.vista === 'cascara') {
    const m = MARCAS.find(o => o.r === S.r), s = km(S.r);
    txt($('#o-r'), s); rR.setAttribute('aria-valuetext', s);
    marcar(CH.marcas, m ? m.id : ''); marcar(CH.modos, S.modo);
  } else {
    if (sA.value !== S.a) sA.value = S.a;
    if (sB.value !== (S.b || 'nada')) sB.value = S.b || 'nada';
    if (S.vista === 'precio') {
      /* junto al mando, el mapa en el que está o, si el elegido no es de su familia, que no lo es */
      const fuera = deOtra(), dice = fuera ? T.ui['mando.fuera'] : S.mapa ? T.mapas[S.mapa] : T.ui['mando.entre'];
      txt($('#o-p'), dice); rP.setAttribute('aria-valuetext', dice); rP.disabled = fuera; $('#c-p').classList.toggle('fuera', fuera);
      marcar(CH.mapas, S.mapa);
      $('#b-ci').setAttribute('aria-pressed', S.ci); $('#b-ru').setAttribute('aria-pressed', S.ru);
      LUCES.forEach((el, i) => { const e = Q.marca[i], s = T.f.marca(T.props[PROPIEDADES[i]], T.estados[ESTADO[e]]); el.dataset.e = e; el.title = s; el.setAttribute('aria-label', s); });
    }
  }
  frases = lectura(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.className = ''; stage.setAttribute('aria-label', v === 'pieza' ? T.ui['escena.pieza'] : v === 'precio' ? T.ui['escena.precio'] : T.ui['escena.cascara']);
  if (v !== 'pieza') quitarPista(true);
  R.pend = 0;                 /* lo que la otra sala tuviera por afinar ya no se ve, y lo de esta aún no se ha pintado */
  derivar(); pintar(); measure(); recalc();
}
/* cambiar de sala a mano cierra el recorrido: su cartela contaría una sala que ya no se ve */
function irASala(v) { if (v !== S.vista) cerrarRecorrido(true); setVista(v); }

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su escena. Lo que el visitante tenía en las tres salas se guarda aparte mientras dura (S.mio), y vuelve
   al cerrarlo, a mitad o al final */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, a: S.a, b: S.b, c: S.c, mapa: S.mapa, t: S.t, ci: S.ci, ru: S.ru, r: S.r, modo: S.modo }; }
  S.paso = i;
  S.a = p.a || INICIAL.a; S.b = p.b === null ? '' : p.b || INICIAL.b;
  S.c = p.c ? [p.c[0] * RAD, p.c[1] * RAD] : figura(S.a).casa.slice();
  if (p.vista === 'precio') { ponMapa(p.mapa); S.ci = !!p.ci; S.ru = !!p.ru; }
  if (p.vista === 'cascara') { S.r = p.r === 'medio' ? RMAX : p.r; S.modo = p.modo; }
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  sincronizar(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 }); sincronizar();
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. a y b, las piezas (b=nada, ninguna); c, el
   centro de la primera, en grados; m, el mapa de la sala 2, o p, el exponente del mando si no tiene nombre; ci y ru, los
   círculos y la ruta; r, el radio de la sala 3, en km o con el nombre de su marca; modo.
   En el hash va solo lo de la sala que se ve (#precio&m=equalearth&ci=1): un enlace lleva a una escena, y lo puesto en
   otra sala le cambiaría esa otra a quien lo abre sin que nada se lo diga. El de las tres salas (todo) va en localStorage
   y con la entrada del historial, que no se comparte: así, al volver o al recargar no se pierde nada. Un enlace con
   parámetros de otra sala, como los de antes, se lee entero; lo que le falta o no vale lo pone la escena de partida, y la
   dirección pasa a decir lo que se ve. */
const dos = x => String(Math.round(x * 100) / 100);
function estado(todo) {
  const p = [S.vista], casa = figura(S.a).casa, mr = MARCAS.find(o => o.r === S.r), va = (...salas) => todo || salas.includes(S.vista);
  if (va('pieza', 'precio')) {
    if (S.a !== INICIAL.a) p.push('a=' + S.a);
    if (S.b !== INICIAL.b) p.push('b=' + (S.b || 'nada'));
    if (S.c[0] !== casa[0] || S.c[1] !== casa[1]) p.push('c=' + dos(S.c[0] / RAD) + ',' + dos(S.c[1] / RAD));
  }
  if (va('precio')) {
    if (S.mapa !== 'mercator') p.push(S.mapa ? 'm=' + S.mapa : 'p=' + dos(pDe(S.t)));
    if (S.ci) p.push('ci=1'); if (S.ru) p.push('ru=1');
  }
  if (va('cascara')) {
    if (S.r !== CASCARA.inicial) p.push('r=' + (mr ? mr.id : String(S.r)));
    if (S.modo !== MODOS[0]) p.push('modo=' + S.modo);
  }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* un centro, llevado a centésimas de grado: lo que guarda el enlace es, sin redondeos, lo que se ve */
const centro = (lon, lat) => [Math.round(GEO.envuelve(lon) / RAD * 100) / 100 * RAD, Math.round(clamp(lat, -MEDIO, MEDIO) / RAD * 100) / 100 * RAD];
/* un mapa de fuera de la familia del mando no tiene sitio en él: el mando, apagado, vuelve adonde estaba al abrir la página, que es
   donde lo encuentra quien llega a esa dirección en una visita nueva (la dirección dice el mapa y no el paso) */
function ponMapa(id) { S.mapa = id; S.t = MAPADE[id].p !== undefined ? tDe(MAPADE[id].p) : T_PARTIDA; }
/* el mando: junto a una parada se queda en ella, y el mapa es el suyo; si no, uno sin nombre */
function ponT(t) { t = clamp(Math.round(t), 0, MANDO.pasos); const par = PARADAS.find(o => Math.abs(o.t - t) <= MANDO.iman); S.t = par ? par.t : t; S.mapa = par ? par.id : ''; }
function aplicar(o) {
  const p = +o.p, r = +o.r, c = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(o.c || '') ? o.c.split(',').map(Number) : null;
  S.a = o.a in PIEZADE ? o.a : INICIAL.a;
  S.b = o.b === 'nada' ? '' : o.b in PIEZADE && o.b !== S.a ? o.b : INICIAL.b !== S.a ? INICIAL.b : '';
  S.c = c && Math.abs(c[0]) <= 180 && Math.abs(c[1]) <= 90 ? centro(c[0] * RAD, c[1] * RAD) : figura(S.a).casa.slice();
  if (o.m in MAPADE) ponMapa(o.m); else if (o.p != null && o.p !== '' && p >= -1 && p <= 1) ponT(tDe(p)); else ponMapa('mercator');
  S.ci = o.ci === '1'; S.ru = o.ru === '1';
  S.r = o.r in MARCADE ? MARCADE[o.r].r : o.r != null && o.r !== '' && r >= CASCARA.min && r <= RMAX ? deMando(aMando(r)) : CASCARA.inicial;
  S.modo = o.modo in MODODE ? o.modo : MODOS[0];
  S.vista = o.vista;
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), todo = estado(true); if (s === S.hash && todo === S.todo) return; escribirHash(s, todo);
  try { if (!S.mio) localStorage.setItem(CLAVE, todo); } catch (e) {}      /* por donde pasa el recorrido no es donde se dejó */
}
function escribirHash(s, todo) { S.hash = s; S.todo = todo; try { history.replaceState(todo, '', '#' + s); } catch (e) {} }
/* la dirección pasa a decir lo que se ve: lo que pedía (pide) podía traer algo que no vale, o de otra sala */
function corregirHash(pide) { const s = estado(), todo = estado(true), h = history.state; S.hash = s; S.todo = todo; if (pide !== s || h && h !== todo) escribirHash(s, todo); }
/* lo que pide la dirección: lo que esta entrada del historial guardó de las tres salas o, si se llega de fuera, su hash */
const deLaDireccion = () => leer(typeof history.state === 'string' ? history.state : '') || leer(location.hash.slice(1));
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = deLaDireccion(); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); aplicar(o); sincronizar(); setVista(S.vista); }      /* un enlace que llega cierra lo que tape lo que trae */
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Nada se mueve solo: se redibuja cuando algo cambia. Mientras algo se mueve se pintan las capas gruesas y, cuando
   lleva un momento quieto, las finas. */
function frame(t) {
  if (S.mueve) { S.mueve = false; recalc(); }                 /* al arrastrar llegan varios movimientos por fotograma: se cuenta una vez */
  if (R.pend && t > R.pend && !document.hidden) afinar();
  if (S.dirty) { S.dirty = false; draw(); }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
function ponCentro(lon, lat) { S.c = centro(lon, lat); recalc(); }
/* cambiar una pieza: si se elige la que ya está en el otro papel, se cambian los papeles; la que se arrastra
   empieza siempre en su sitio */
function ponPieza(cual, id) {
  if (cual === 'a') { if (!(id in PIEZADE)) return; if (id === S.b) S.b = S.a; S.a = id; S.c = figura(id).casa.slice(); }
  else { if (id !== 'nada' && !(id in PIEZADE)) return; if (id === S.a) { S.a = S.b || INICIAL.a; if (S.a === id) S.a = INICIAL.b; S.c = figura(S.a).casa.slice(); } S.b = id === 'nada' ? '' : id; }
  recalc();
}
function ponRadio(r) { S.r = clamp(r, CASCARA.min, RMAX); sincronizar(); recalc(); }
function conmutar(k) { S[k] = !S[k]; recalc(); }
function aCasa() { const c = figura(S.a).casa; S.c = c.slice(); recalc(); }
function alEcuador() { ponCentro(S.c[0], 0); }
/* el punto de la Tierra que señala el puntero en el mapa: deja en q su longitud y su latitud; false si cae fuera */
function puntoEn(e, q) {
  const o = L.m, mp = Q.mapa; if (!o || S.vista === 'cascara') return false;
  return mp.inv((e.clientX - o.x) / o.u - mp.W, mp.H - (e.clientY - o.y) / o.u, q);
}
/* si el puntero está sobre la pieza que se arrastra: dentro de la caja que ocupa en el dibujo, con un margen */
function sobreA(e, margen) {
  const o = L.m, cap = R.a; if (!o || S.vista === 'cascara' || !cap.nivel) return false;
  const fino = cap.nivel === 'f', c = fino ? cap.cajaF : cap.cajaG; if (!c) return false;
  const k = (fino ? R.rw : R.rw >> 1) / o.w, x = (e.clientX - o.x) * k, y = (e.clientY - o.y) * k, m = margen * k;
  return x >= c[0] - m && x <= c[2] + m && y >= c[1] - m && y <= c[3] + m;
}
/* La pieza se coge por donde se toca: ese punto suyo se queda bajo el puntero mientras se arrastra. Con el dedo hay
   más margen alrededor, porque una pieza puede ser muy pequeña; fuera de ella, el toque no hace nada. */
let arr = null, atendido = 0;
const Q2 = [0, 0];
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || S.vista === 'cascara' || arr) return;
  if (!sobreA(e, e.pointerType === 'touch' ? 18 : 6) || !puntoEn(e, Q2)) return;
  arr = { id: e.pointerId, o: GEO.trae(Q.giro, GEO.vec(Q2[0], Q2[1])) };
  stage.setPointerCapture(e.pointerId); stage.classList.add('tira'); quitarPista();
});
stage.addEventListener('pointermove', e => {
  if (arr && e.pointerId === arr.id) { if (puntoEn(e, Q2)) { const c = GEO.centroPara(arr.o, GEO.vec(Q2[0], Q2[1])); S.c = centro(c[0], c[1]); S.mueve = true; } return; }
  if (e.pointerType === 'mouse') stage.classList.toggle('mano', sobreA(e, 6));
});
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return;
  arr = null; stage.classList.remove('tira'); if (S.mueve) { S.mueve = false; recalc(); } if (R.pend) R.pend = performance.now();
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede no estar ya
   el dibujo: el pie crece cuando la lectura se alarga, y ese click caería en el mando o en la ficha que quedara bajo
   el dedo. El visor ya ha atendido el toque (la pieza va con el dedo), así que anula lo que el navegador iba a
   mandar detrás («preventDefault» en el «touchend»). Por si un navegador no hace caso, el click que llegue sin otro
   toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);

/* el control principal de cada sala (flechas arriba y abajo) y el secundario (izquierda y derecha). Sala 1: las
   cuatro mueven la pieza. Sala 2: el mando, si el mapa es de su familia, y el mapa anterior o el siguiente. Sala 3: el
   radio, y la marca anterior o la siguiente. */
function principal(d, mucho) {
  if (S.vista === 'pieza') ponCentro(S.c[0], S.c[1] + d * (mucho ? PASO.mucho : PASO.tecla) * RAD);
  else if (S.vista === 'precio') { if (deOtra()) return; ponT(S.t + d * (mucho ? MANDO.mucho : Math.max(MANDO.tecla, PARADAS.some(o => o.t === S.t) ? MANDO.iman + 1 : 0))); sincronizar(); recalc(); }
  else ponRadio(deMando(clamp(aMando(S.r) + d * (mucho ? CASCARA.mucho : CASCARA.tecla), 0, CASCARA.pasos)));
}
function secundario(d, mucho) {
  if (S.vista === 'pieza') { ponCentro(S.c[0] + d * (mucho ? PASO.mucho : PASO.tecla) * RAD, S.c[1]); return; }
  if (S.vista === 'precio') {
    const i = S.mapa ? MAPAS.findIndex(m => m.id === S.mapa) : -1, n = MAPAS.length;
    const j = i >= 0 ? (i + d + n) % n : d > 0 ? MAPAS.findIndex(m => m.p !== undefined && tDe(m.p) > S.t) : MAPAS.map(m => m.p !== undefined && tDe(m.p) < S.t).lastIndexOf(true);
    if (j >= 0) { ponMapa(MAPAS[j].id); sincronizar(); recalc(); }
    return;
  }
  const o = d > 0 ? MARCAS.find(q => q.r > S.r + 1e-9) : MARCAS.filter(q => q.r < S.r - 1e-9).pop(); if (o) ponRadio(o.r);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'pieza', 2: 'precio', 3: 'cascara' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if (tag === 'select') return;                                          /* una lista se maneja con las flechas y con las letras */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irASala(VISTA_TECLA[k]);
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') secundario(k === 'ArrowRight' ? 1 : -1, e.shiftKey);
  else if (k === 'c' && S.vista !== 'cascara') aCasa();
  else if (k === 'e' && S.vista !== 'cascara') alEcuador();
  else if (k === 'o' && S.vista === 'precio') conmutar('ci');
  else if (k === 't' && S.vista === 'precio') conmutar('ru');
  else if (k === 'm' && S.vista === 'cascara') { S.modo = MODOS[(MODOS.indexOf(S.modo) + 1) % MODOS.length]; recalc(); }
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
  irASala(v); $('#t-' + v).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => irASala(v));
sA.addEventListener('change', () => ponPieza('a', sA.value));
sB.addEventListener('change', () => ponPieza('b', sB.value));
rP.addEventListener('input', () => { ponT(+rP.value); recalc(); });
rP.addEventListener('change', sincronizar);                 /* al soltarlo junto a una parada, el mando se pone en ella */
/* Con el teclado puesto en el mando, sus flechas hacen lo mismo que fuera de él: de paso en paso, el imán de una
   parada lo devolvería a ella y no se saldría nunca. Inicio y Fin se quedan como son, que llevan a los extremos. */
rP.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
  if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
  principal(d, e.shiftKey || e.key.startsWith('Page')); e.preventDefault();
});
rR.addEventListener('input', () => { S.r = deMando(+rR.value); recalc(); });
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
alPulsar('#mapas', v => { if (v in MAPADE) { ponMapa(v); sincronizar(); recalc(); } });
alPulsar('#marcas', v => { if (v in MARCADE) ponRadio(MARCADE[v].r); });
alPulsar('#modos', v => { if (v in MODODE) { S.modo = v; recalc(); } });
$('#b-ci').addEventListener('click', () => conmutar('ci'));
$('#b-ru').addEventListener('click', () => conmutar('ru'));
$('#b-casa').addEventListener('click', aCasa);
$('#b-ecuador').addEventListener('click', alEcuador);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* La pista dice qué hacer con la escena de partida, así que solo sale en ella: quien llega por un enlace, o vuelve a donde lo
   dejó, ya sabe a qué viene. Se va con el primer cambio (recalc) o a los doce segundos y, al salir de la sala, en el acto. */
let hint = $('#hint');
function quitarPista(ya) { if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; } h.classList.add('off'); setTimeout(() => h.remove(), 800); }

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
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
/* un peso de letra que solo usa el dibujo se pide al escribir con él, a veces al entrar en una sala, y llega cuando ya está pintado */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles();
  S.c = figura(S.a).casa.slice();
  const partida = estado(true), pide = location.hash.slice(1); let o = deLaDireccion();
  if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o); if (pide || estado(true) !== partida) quitarPista(true);
  sincronizar(); setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
