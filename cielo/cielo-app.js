(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Los grados
   llevan un decimal solo cuando el mando no está en un grado entero; la parte del aire, uno cuando es pequeña. */
const F = BASEFMT(T.lang), prose = F.prose;
const grados = x => F.fmtDeg(x, Number.isInteger(x) ? 0 : 1);
const parteAire = f => F.pct(f, f > 0 && f < .1 ? 1 : 0);
const parteRecta = p => F.pct(p, p < .1 ? p < .001 ? 2 : 1 : 0);      /* lo que sigue recto de un color: la misma cifra en la lectura y en la gráfica */

/* ---------- datos ---------- */
const C = CIELO;
const TINTE = { rayo: '#ffd166', cielo: '#8ec5ff' };              /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', FONDO = '#05081a', SUELO_COL = '#0b1026';
const CONO = { L: '#ff9a86', M: '#86dc92', S: '#86aaff' };          /* con qué color se dibuja cada cono */
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'cielo:estado';
const css = c => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
/* el aire que cruza la luz del Sol cuando se le ve en el horizonte: el tope del mando de la sala 1 */
const MMAX = C.masaRefractada(0);
/* las alturas con marca y lo que cruza la luz en cada una; y, sin prototipo, para validar lo que trae un enlace */
const ALTS = ALTURAS.map(e => ({ e, m: e >= 90 ? 1 : e <= 0 ? MMAX : C.masaRefractada(e) }));
const ALTDE = Object.create(null); for (const a of ALTS) ALTDE[String(a.e)] = a;
const aMando = m => Math.round(MASA.pasos * Math.log(m) / Math.log(MMAX));                /* el mando es lineal en el logaritmo */
const deMando = u => Math.exp(u / MASA.pasos * Math.log(MMAX));
/* el aire que cruza el rayo, dentro de sus límites; si el mando cae en el sitio de una altura con marca, el de esa altura */
function masaDe(m) { m = clamp(m, 1, MMAX); const a = ALTS.find(o => aMando(o.m) === aMando(m)); return a ? a.m : m; }
/* los lugares con marca: la parte del aire que queda encima de cada uno */
const LUGS = LUGARES.map(o => ({ id: o.id, z: o.z, f: o.f != null ? o.f : C.subida(o.z, 1, 4000)[0] / C.N0 }));
const LUGDE = Object.create(null); for (const l of LUGS) LUGDE[l.id] = l;
const SOLDE = Object.create(null); for (const s of SOLES) SOLDE[s.id] = s;
/* las bandas, según los dos interruptores de la sala 1; las de verdad son las de la sala 2 */
const BANDAS = Object.create(null);
function bandasDe(gris, plano) { const k = (gris ? 'g' : '') + (plano ? 'p' : ''); return BANDAS[k] || (BANDAS[k] = C.bandas(TABLAS, 1, { gris, plano })); }
const B1 = bandasDe(false, false), BLANCO = C.crom(C.xyz(B1, B1.E)), LOC = C.lugar(B1);
/* el color de cada banda, para la tira de colores del eje */
const ARCO = Array.from({ length: B1.n }, (x, i) => css(C.muestra([B1.x[i], B1.y[i], B1.z[i]])));

/* ---------- estado ---------- */
/* Sala 1: m, cuánto aire cruza el rayo; gris y plano, los dos interruptores. Sala 2: sol, altura del Sol en grados;
   f, cuánto aire queda encima; ozono, si lo hay. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'rayo',
  m: ALTS[0].m, gris: false, plano: false,
  sol: SOL.inicial, f: AIRE.inicial, ozono: true,
  paso: -1, mio: null,                      /* la parada del recorrido y lo que había antes de abrirlo */
  dirty: true, guardar: 0, listo: false, hash: null, todo: null,
  voz: 0, dicho: '',                        /* lo que se ha dicho por la región viva */
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* lo que se deduce del estado. Sala 1: B, las bandas; r, el rayo; bl, el blanco de esa luz; cE, cR y cD, el color de
   lo que entra, de lo que sigue recto y de lo desviado; conos, lo que responde cada uno a lo desviado; alt, la altura
   a la que se ve el Sol; pa y pr, la parte del azul y del rojo que sigue recta. Sala 2: k, la exposición; cen, hor y
   dis, el color del cenit, del horizonte y del disco; veces, cuánto más aire cruza la mirada hacia el horizonte que
   hacia el cenit, y dis.veces, la luz del Sol, contada igual; lug, el lugar con marca, si lo es. */
const Q = { B: B1, r: null, bl: BLANCO, cE: null, cR: null, cD: null, conos: [1, 1, 1], alt: 90, pa: 1, pr: 1, k: 1, cen: null, hor: null, dis: null, veces: 0, lug: null };
/* la imagen del cielo: los modelos (lectura, gruesa, fina y el de referencia para la exposición), sus cielos en XYZ,
   sus mapas de píxeles y si la que hay pintada es la fina; pend, cuándo toca afinar */
const I = { clave: '', mL: null, mg: null, mf: null, ref: null, xg: null, xf: null, cg: null, cf: null, dg: null, df: null, fina: false, pend: 0 };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { s: null, g: null, o: null, c: null, p: null };   /* dónde va cada cosa del dibujo */

/* ---------- modelo ---------- */
/* El color de una luz: X, su color para el ojo; Y, su luminancia; rgb, su tono con toda la luz de la pantalla; y a
   qué equivale: lam, la longitud de onda del color puro; pureza; parte, la del brillo que pone ese color puro; tono,
   su nombre; puro, el color puro en la pantalla. Sin tono si es el blanco o una mezcla de púrpuras. */
function color(B, luz, blanco) {
  const X = C.xyz(B, luz), o = { X, Y: X[1], rgb: css(C.muestra(X)), lam: 0, pureza: 0, parte: 0, tono: null, puro: null };
  if (!(X[1] > 0)) return o;
  const d = C.dominante(C.crom(X), blanco, LOC); if (!d) return o;
  o.lam = d.lam; o.pureza = d.pureza; o.parte = C.parteDelPuro(d.pureza, d.xy[1], blanco[1]);
  o.tono = tonoDe(d.lam); o.puro = css(C.muestra([d.xy[0] / d.xy[1], 1, (1 - d.xy[0] - d.xy[1]) / d.xy[1]]));
  return o;
}
const conTono = c => !!(c && c.tono && c.pureza >= PUREZA.blanco), tonoDe = nm => TONOS.find(t => nm < t[0])[1];
/* cómo se dice un color: en una frase y, más corto, en el dibujo. En los dos sitios, con las mismas cifras */
const nombre = c => !conTono(c) ? T.ui['tono.casiblanco'] : (c.pureza > PUREZA.puro ? T.f.casiPuro : T.f.como)(T.tonos[c.tono], F.fmtNm(c.lam), F.pct(c.pureza));
const corto = c => !conTono(c) ? T.ui['tono.casiblanco'] : T.f.puro(T.tonos[c.tono], F.fmtNm(c.lam)) + ', ' + T.f.pureza(F.pct(c.pureza));

function derivarRayo() {
  const B = bandasDe(S.gris, S.plano), r = C.rayo(B, S.m), bl = C.crom(C.xyz(B, B.E));
  Q.B = B; Q.r = r; Q.bl = bl;
  Q.cE = color(B, r.entra, bl); Q.cR = color(B, r.recto, bl); Q.cD = color(B, r.desviado, bl);
  const cn = C.conos(B, r.desviado), cb = C.conos(B, r.entra), q = cn.map((x, i) => x / cb[i]), mx = Math.max(...q);
  Q.conos = q.map(x => x / mx);
  const a = ALTS.find(o => o.m === S.m); Q.alt = a ? a.e : C.alturaDeMasa(S.m);
  const sg = nm => C.sigma(S.gris ? 550 : nm);
  Q.pa = Math.exp(-sg(COLOR.azul) * C.N0 * S.m); Q.pr = Math.exp(-sg(COLOR.rojo) * C.N0 * S.m);
}
/* un lienzo aparte para la imagen del cielo, con su mapa de píxeles */
function lienzo(g) { const c = document.createElement('canvas'); c.width = g.Wo; c.height = g.Ho; return c; }
function derivarCielo() {
  const g = IMAGEN.gruesa, f = IMAGEN.fina, clave = S.f + '|' + S.ozono;
  if (!I.ref) {
    I.ref = C.modelo(C.bandas(TABLAS, g.bandas), { pasos: g.pasos });
    I.xg = new Float64Array(g.W * g.H * 3); I.xf = new Float64Array(f.W * f.H * 3);
    I.cg = lienzo(g); I.cf = lienzo(f);
    I.dg = I.cg.getContext('2d').createImageData(g.Wo, g.Ho); I.df = I.cf.getContext('2d').createImageData(f.Wo, f.Ho);
  }
  if (I.clave !== clave) {
    const o = { aire: S.f, ozono: S.ozono ? 1 : 0 }; I.clave = clave;
    I.mL = C.modelo(C.bandas(TABLAS, LECTURA.bandas), Object.assign({ pasos: LECTURA.pasos }, o));
    I.mg = C.modelo(I.ref.B, Object.assign({ pasos: g.pasos }, o));
    I.mf = C.modelo(C.bandas(TABLAS, f.bandas), Object.assign({ pasos: f.pasos }, o));
  }
  const m = I.mL, B = m.B, en = ev => { const c = color(B, C.radiancia(m, S.sol, ev, 0), BLANCO); c.cd = c.Y * C.CD; return c; };
  Q.k = C.exposicion(I.ref, S.sol);
  Q.cen = en(90); Q.hor = en(0);
  const d = C.disco(m, S.sol), encima = C.masaVista(m, 90), veces = x => S.f > 0 ? x / encima : 0;      /* los dos, en veces el aire del cenit de donde se mira */
  Q.dis = d ? Object.assign(color(B, d.L, BLANCO), { veces: veces(d.masa) }) : null; Q.veces = veces(C.masaVista(m, 0));
  Q.lug = LUGS.find(l => l.f === S.f) || null;
  C.imagen(I.mg, S.sol, g.W, g.H, I.xg); C.pinta(I.xg, g.W, g.H, Q.k, I.dg.data, g.Wo, g.Ho); I.cg.getContext('2d').putImageData(I.dg, 0, 0);
  I.fina = false; I.pend = performance.now() + IMAGEN.espera;
}
/* la imagen fina, cuando el Sol lleva un momento quieto */
function afinar() {
  const f = IMAGEN.fina;
  C.imagen(I.mf, S.sol, f.W, f.H, I.xf); C.pinta(I.xf, f.W, f.H, Q.k, I.df.data, f.Wo, f.Ho); I.cf.getContext('2d').putImageData(I.df, 0, 0);
  I.fina = true; I.pend = 0; S.dirty = true;
}
function derivar() { if (S.vista === 'rayo') derivarRayo(); else derivarCielo(); }
/* Mientras se lleva un control (el dedo o el ratón apretados, una tecla que se repite) la interfaz solo se aprieta, para que no
   baile bajo el dedo. Al soltarlo, y con cada cambio que no es un arrastre (una opción, un interruptor, una pulsación), se mide de
   cero: así la misma escena se ve igual se llegue a ella como se llegue, y no más apretada por venir de otra con la lectura más
   larga. */
let cogido = false, porMedir = false;
function medirDeCero() { if (!S.listo) return; if (cogido) { porMedir = true; return; } porMedir = false; measure(); }
const soltar = () => { cogido = false; if (porMedir) medirDeCero(); };
addEventListener('pointerdown', () => { cogido = true; }, true); addEventListener('keydown', e => { if (e.repeat) cogido = true; }, true);
for (const ev of ['pointerup', 'pointercancel', 'keyup']) addEventListener(ev, soltar, true);
addEventListener('blur', soltar);      /* el de la ventana, que es el que no burbujea hasta aquí desde un control: al cambiar de pestaña con algo cogido */
function recalc() { if (S.listo) quitarPista(); derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en cielo-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y
   en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (cielo-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la
   acompañan en la lista de su sala. Al cambiar de tamaño, de vista o de parada se empieza de cero, y también al soltar
   un control (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se afloja,
   para que la interfaz no baile mientras se mueve un control. El aprieto se decide con la lectura entera y después se le quitan las frases que no
   quepan en las líneas que le deje. En la disposición baja la cartela del recorrido no va encima del dibujo sino a su
   lado, en una columna que llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del
   dibujo salen de los de la cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { rayo: [300, 280, 250, 180], cielo: [250, 250, 215, 160] };
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO); escribir(entera()); }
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
  /* la pista, al pie de la gráfica: junto al mando del que habla y sin tapar las dos cifras. Si la gráfica es baja, sobre los nanómetros */
  if (hint && L.g) { hint.style.left = Math.round(L.g.x + L.g.w / 2) + 'px'; hint.style.bottom = Math.round(S.H - (L.g.h >= 195 ? L.g.y + L.g.h - 38 : G.bot)) + 'px'; }
  for (const k of Object.keys(CH)) { const c = CH[k].find(b => b.getAttribute('aria-pressed') === 'true'); if (c) aLaVista(c); }
  S.dirty = true;
}
/* Reparte el hueco. Sala 1: el rayo (s), una franja arriba; debajo, la gráfica (g) y el ojo (o), una junto al otro
   si la pantalla es ancha y uno encima del otro si es alta; si no hay sitio para los dos, solo la gráfica, salvo en
   las paradas del recorrido que hablan del ojo. Sala 2: la media bóveda (c), el doble de ancha que de alta, con la
   franja de lo que queda bajo el horizonte; y las tres lecturas (p), a su lado si hay ancho y debajo si no. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top;
  if (S.vista === 'rayo') {
    const hs = Math.round(clamp(h * .17, 48, 84)), foco = S.paso >= 0 && RECORRIDO[S.paso].foco === 'ojo';
    L.s = h >= 210 ? { x: G.xL, y: G.top, w, h: hs } : null;
    const y0 = G.top + (L.s ? hs + 12 : 0), hh = G.bot - y0;
    if (w >= 700 && hh >= 150) {
      const wo = Math.round(clamp(w * .36, 270, 430)), alto = Math.min(hh, 470), y = y0 + (hh - alto) / 2;
      L.g = { x: G.xL, y, w: w - wo - 30, h: alto }; L.o = { x: G.xR - wo, y, w: wo, h: alto };
    } else if (hh >= 330) {
      const ho = Math.round(clamp(hh * .42, 150, 230));
      L.g = { x: G.xL, y: y0, w, h: hh - ho - 14 }; L.o = { x: G.xL, y: G.bot - ho, w, h: ho };
    } else { L.g = foco ? null : { x: G.xL, y: y0, w, h: hh }; L.o = foco ? { x: G.xL, y: y0, w, h: hh } : null; }
    return;
  }
  /* el alto de la bóveda es el que deje el hueco; su ancho, el de 180° de horizonte si caben y, si no, los que quepan,
     hasta ACIMUT.min a cada lado del Sol: en una pantalla estrecha y alta se ve la parte central, más grande */
  const k = 1 + SUELO / 90, lado = w >= 620 ? Math.round(clamp(w * .2, 200, 240)) : 0, filas = !lado && h >= 190 ? 72 : 0, esc = w >= 480 ? 32 : 0;
  const wd = w - esc - (lado ? lado + 22 : 0), hi = Math.floor(Math.min((h - filas) / k, wd * 45 / ACIMUT.min)), az = clamp(wd * 45 / hi, ACIMUT.min, ACIMUT.max), wi = Math.floor(hi * az / 45);
  const total = esc + wi + (lado ? lado + 22 : 0), x0 = Math.round(G.xL + (w - total) / 2) + esc, y0 = Math.round(G.top + (h - filas - hi * k) / 2);
  L.c = { x: x0, y: y0, w: wi, h: hi, hs: hi * SUELO / 90, az, esc };
  L.p = lado ? { x: x0 + wi + 22, y: y0, w: lado, h: hi * k, lado: true } : filas ? { x: x0, y: y0 + hi * k + 10, w: G.xR - x0, h: filas - 10, lado: false } : null;
}

/* ---------- dibujo ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
const ancho = s => ctx.measureText(s).width;
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function caja(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
function disco(x, y, r, col, aro, gro) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (col) { ctx.fillStyle = col; ctx.fill(); } if (aro) { ctx.strokeStyle = aro; ctx.lineWidth = gro || 1.5; ctx.stroke(); } }
/* una muestra de color: un cuadrado con las esquinas romas y un filo, para que se vea también sobre fondo oscuro */
function muestra(x, y, lado, col) { caja(x, y, lado, lado, 3); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.stroke(); }
/* de varias maneras de decir lo mismo, de la más larga a la más corta, la primera que cabe en w; si ninguna, nada */
const cabe = (lista, w) => lista.find(s => ancho(s) <= w) || '';

/* Sala 1, el rayo: el Sol a un lado y, hasta el otro, el aire que cruza su luz. El grosor del rayo es el brillo que
   le queda y su color, el de la luz que sigue recta en cada punto. El resplandor que lo envuelve es la luz que el
   aire desvía allí: su color es el suyo, y se apaga a medida que el rayo se queda sin ella. Las marcas de debajo
   cuentan el aire cruzado, en veces el que tenemos encima. */
function dibRayo() {
  const o = L.s; if (!o) return;
  const r = Q.r, B = Q.B, n = ESPECTRO.tramos, pie = 17, rs = clamp((o.h - pie) * .2, 6, 12);
  const xS = o.x + rs + 1, x0 = xS + rs + 10, x1 = o.x + o.w - 2 * rs - 14, len = x1 - x0, yc = o.y + (o.h - pie) / 2;
  const tb = clamp((o.h - pie) * .46, 12, 34), gl = ((o.h - pie) - tb) / 2;
  const rec = new Float64Array(B.n), des = new Float64Array(B.n), al = v => Math.round(v * dpr) / dpr;    /* cada tramo acaba en un píxel entero: sin costuras */
  let Y0 = 0, D0 = 0;
  ctx.setLineDash([]);
  for (let i = 0; i < n; i++) {
    const mm = S.m * (i + .5) / n;
    for (let b = 0; b < B.n; b++) { const t = r.tau[b] / S.m; rec[b] = B.E[b] * Math.exp(-t * mm); des[b] = rec[b] * t; }
    const xr = C.xyz(B, rec), xd = C.xyz(B, des); if (!i) { Y0 = xr[1]; D0 = xd[1]; }
    const x = al(x0 + len * i / n), w = al(x0 + len * (i + 1) / n) - x, th = Math.max(1.2, tb * xr[1] / Y0), a = .8 * xd[1] / D0, cd = C.muestra(xd);
    const g = ctx.createLinearGradient(0, yc - tb / 2 - gl, 0, yc + tb / 2 + gl), col = t => `rgba(${Math.round(cd[0] * 255)},${Math.round(cd[1] * 255)},${Math.round(cd[2] * 255)},${t})`;
    g.addColorStop(0, col(0)); g.addColorStop(.5, col(a)); g.addColorStop(1, col(0));
    ctx.fillStyle = g; ctx.fillRect(x, yc - tb / 2 - gl, w, tb + 2 * gl);
    ctx.fillStyle = css(C.muestra(xr)); ctx.fillRect(x, yc - th / 2, w, th);
  }
  disco(xS, yc, rs, Q.cE.rgb);
  disco(x1 + rs + 12, yc, rs, Q.cR.rgb, 'rgba(255,255,255,.4)', 1.2);
  ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.2; linea(x1 + 2, yc, x1 + 9, yc); linea(x1 + 6, yc - 3, x1 + 9, yc); linea(x1 + 6, yc + 3, x1 + 9, yc);
  /* debajo: a un lado, el Sol; al otro, cuánto aire lleva cruzado la luz al llegar; y entre los dos, una marca por
     cada vez el aire del cenit, mientras no se amontonen, con cifra en las que quepan */
  const yb = o.y + o.h - pie + 3, yt = o.y + o.h - 2, sep = len / S.m, cada = sep >= 7 ? 1 : sep * 5 >= 7 ? 5 : 10;
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1;
  for (let k = cada; k <= S.m + 1e-9; k += cada) { const x = Math.round(x0 + len * k / S.m) + .5; linea(x, yb, x, yb + 4); }
  fuente(10.5); rotulo(T.ui['cv.sol'], o.x, yt, TENUE);
  let ini = Math.max(o.x + ancho(T.ui['cv.sol']) + 8, x0 - 2);
  fuente(10.5, 600); const veces = F.fmtTimes(S.m), total = cabe([S.m > 1 ? T.f.cvAires(veces) : T.ui['cv.encima'], veces], x1 + 4 - ini);
  if (total) rotulo(total, x1 + 4, yt, TINTA, 'right');
  const tope = x1 + 4 - ancho(total) - 12;
  fuente(10.5);
  for (const k of [1, 2, 5, 10, 20, 30]) { if (k > S.m - .5) break; const t = F.num(String(k)), w = ancho(t), x = x0 + len * k / S.m - w / 2; if (x >= ini && x + w <= tope) { rotulo(t, x, yt, TENUE); ini = x + w + 6; } }
}

/* Sala 1, la gráfica: la luz del rayo, color a color. La línea blanca es lo que entra en el aire. La zona de abajo
   es lo que sigue recto, pintada del color con que se ve el Sol; la de arriba, lo que el aire ha desviado, pintada
   del color con que se ve el cielo. Dos líneas finas marcan el azul y el rojo que se comparan, y al lado de cada una va
   la cifra de la lectura: qué parte sigue recta, dicha como allí si caben las dos y, si no, más corta. Debajo, una
   tira con el color de cada longitud de onda. */
function dibEspectro() {
  const o = L.g; if (!o) return;
  const r = Q.r, B = Q.B, n = B.n;
  fuente(11.5);
  const largas = [T.ui['cv.desviado'], T.ui['cv.recto']], cortas = [T.ui['cv.desviado.corto'], T.ui['cv.recto.corto']];
  const wl = l => l.reduce((a, s) => a + 20 + ancho(s), 0) + 18, ley = wl(largas) <= o.w ? largas : cortas, dos = wl(ley) > o.w;
  const mt = dos ? 40 : 24, mb = o.h >= 150 ? 30 : 12, px = o.x + 1, py = o.y + mt, pw = o.w - 2, ph = o.h - mt - mb;
  if (ph < 30) return;
  const eMax = Math.max(...r.entra) * 1.08, X = nm => px + pw * (nm - ESPECTRO.desde) / (ESPECTRO.hasta - ESPECTRO.desde), Y = e => py + ph * (1 - e / eMax);
  const camino = (v, ida) => { const pts = [[X(ESPECTRO.desde), Y(v[0])]]; for (let i = 0; i < n; i++) pts.push([X(B.lam[i]), Y(v[i])]); pts.push([X(ESPECTRO.hasta), Y(v[n - 1])]); if (!ida) pts.reverse(); for (const p of pts) ctx.lineTo(p[0], p[1]); };
  ctx.setLineDash([]); ctx.lineJoin = 'round';
  /* leyenda */
  { let x = o.x, y = o.y + 9; [Q.cD.rgb, Q.cR.rgb].forEach((col, i) => { muestra(x, y - 6, 12, col); rotulo(ley[i], x + 18, y + .5, TINTA, 'left', 'middle'); if (dos) { y += 17; } else x += 20 + ancho(ley[i]) + 18; }); }
  /* las dos zonas */
  ctx.beginPath(); ctx.moveTo(X(ESPECTRO.desde), Y(0)); camino(r.recto, true); ctx.lineTo(X(ESPECTRO.hasta), Y(0)); ctx.closePath(); ctx.fillStyle = Q.cR.rgb; ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(ESPECTRO.desde), Y(r.recto[0])); camino(r.recto, true); camino(r.entra, false); ctx.closePath(); ctx.fillStyle = Q.cD.rgb; ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(ESPECTRO.desde), Y(r.recto[0])); camino(r.recto, true); ctx.strokeStyle = 'rgba(5,8,26,.55)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X(ESPECTRO.desde), Y(r.entra[0])); camino(r.entra, true); ctx.strokeStyle = '#eef0ff'; ctx.lineWidth = 1.6; ctx.stroke();
  /* los dos colores que se comparan y qué parte de cada uno sigue recta */
  fuente(11, 600);
  const par = [[COLOR.azul, Q.pa], [COLOR.rojo, Q.pr]].map(([nm, p]) => {
    const x = Math.round(X(nm)) + .5, s = parteRecta(p), t = T.tonos[tonoDe(nm)];
    const cajas = [T.f.cvSigue(s, t), T.f.cvParte(s, t), s].map(s => { const w = ancho(s) + 10; return { s, w, x: x + w + 6 <= px + pw ? x + 5 : x - w - 5 }; });
    ctx.strokeStyle = 'rgba(5,8,26,.6)'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); linea(x, Y(r.entra[clamp(Math.floor((nm - TABLAS.desde) / TABLAS.paso), 0, n - 1)]), x, Y(0)); ctx.setLineDash([]);
    return cajas;
  });
  /* los dos igual de largos; cada uno, por debajo de la raya de lo que sigue recto en todo su ancho */
  const largo = ph >= 70 ? par[0].findIndex((a, k) => a.x >= px && a.x + a.w + 8 <= par[1][k].x) : -1;
  if (largo >= 0) for (const { s, w, x } of par.map(l => l[largo])) {
    const raya = Math.max(...r.recto.reduce((l, v, i) => X(B.lam[i]) >= x - 3 && X(B.lam[i]) <= x + w + 3 ? [...l, Y(v)] : l, [py])), y = clamp(raya + 13, py + 12, py + ph - 11);
    caja(x, y - 9, w, 18, 6); ctx.fillStyle = 'rgba(5,8,26,.82)'; ctx.fill(); rotulo(s, x + 5, y + .5, TINTA, 'left', 'middle');
  }
  fuente(11); { const s = T.ui['cv.entra'], i = r.entra.indexOf(Math.max(...r.entra)), x = clamp(X(B.lam[i]) + 8, px, px + pw - ancho(s)); if (py - 2 > o.y + (dos ? 34 : 18) || x > o.x + wl(ley)) rotulo(s, x, Y(r.entra[i]) - 5, TINTA); }
  /* el eje: una tira con el color de cada banda y unas cifras */
  ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; linea(px, py + ph + .5, px + pw, py + ph + .5);
  if (mb >= 30) {
    const wb = pw * TABLAS.paso / (ESPECTRO.hasta - ESPECTRO.desde);
    for (let i = 0; i < n; i++) { ctx.fillStyle = ARCO[i]; ctx.fillRect(X(B.lam[i]) - wb / 2, py + ph + 4, wb + .6, 6); }
    fuente(10.5); let fin = -1e9;
    for (const nm of ESPECTRO.marcas) { const s = F.fmtNm(nm), w = ancho(s), x = X(nm) - w / 2; if (x < fin + 10 || x < px || x + w > px + pw) continue; rotulo(s, x, py + ph + 25, TENUE); fin = x + w; }
  }
}

/* Sala 1, el ojo: la sensibilidad de sus tres conos a cada longitud de onda, con la luz desviada al fondo; al lado,
   lo que responde cada cono a esa luz (el mayor llena la barra; con una luz blanca los tres darían lo mismo); y,
   debajo, el color puro que, mezclado con blanco, les hace responder igual. */
function dibOjo() {
  const o = L.o; if (!o) return;
  const r = Q.r, B = Q.B, n = B.n, c = Q.cD, hay = conTono(c);
  ctx.setLineDash([]); ctx.lineJoin = 'round';
  fuente(11.5); rotulo(cabe([T.ui['cv.conos'], T.ui['cv.conos.corto']], o.w), o.x, o.y + 10, TENUE);
  /* la equivalencia, abajo: en una línea si cabe, y si no en dos */
  fuente(12, 600);
  const sp = hay ? T.f.puro(T.tonos[c.tono], F.fmtNm(c.lam)) : '', sb = T.ui['cv.blanco'], sq = hay ? T.f.parte(F.pct(c.parte)) : '';
  fuente(11.5); const si = hay ? T.ui['cv.igual'] : cabe([T.ui['cv.soloblanco'], sb], o.w - 20), wi = ancho(si);
  fuente(12, 600); const wm = hay ? 18 + ancho(sp) + 14 + ancho('+') + 14 + 18 + ancho(sb) : 0;
  fuente(11); const wq = hay ? ancho(' · ' + sq) : 0;
  const una = hay && wi + 12 + wm <= o.w, hb = !hay ? 22 : una ? 24 : 42, yb = o.y + o.h - hb;
  { let x = o.x, y = yb + 12;
    if (!hay) { muestra(x, y - 6, 12, Q.cD.rgb); fuente(11.5); rotulo(si, x + 18, y + .5, TINTA, 'left', 'middle'); }
    else {
      fuente(11.5); rotulo(si, x, y + .5, TENUE, 'left', 'middle'); if (una) x += wi + 12; else y += 19;
      muestra(x, y - 6, 12, c.puro); fuente(12, 600); rotulo(sp, x + 18, y + .5, TINTA, 'left', 'middle'); x += 18 + ancho(sp);
      if (x + wq + 14 + ancho('+') + 14 + 18 + ancho(sb) <= o.x + o.w) { fuente(11); rotulo(' · ' + sq, x, y + .5, TENUE, 'left', 'middle'); x += wq; fuente(12, 600); }
      rotulo('+', x + 14, y + .5, TENUE, 'left', 'middle'); x += 14 + ancho('+') + 14;
      muestra(x, y - 6, 12, Q.cE.rgb); rotulo(sb, x + 18, y + .5, TINTA, 'left', 'middle');
    } }
  /* las curvas y las barras */
  const y0 = o.y + 22, hh = yb - 10 - y0; if (hh < 44) return;
  const wbar = o.w >= 250 ? Math.round(clamp(o.w * .3, 78, 120)) : 0, px = o.x + 1, pw = o.w - 2 - (wbar ? wbar + 16 : 0), mb = hh >= 90 ? 16 : 2, py = y0, ph = hh - mb;
  const X = nm => px + pw * (nm - ESPECTRO.desde) / (ESPECTRO.hasta - ESPECTRO.desde), dMax = Math.max(...r.desviado);
  ctx.beginPath(); ctx.moveTo(X(ESPECTRO.desde), py + ph);
  const letras = ph >= 70, alto = letras ? 1 - 15 / ph : .96;       /* las curvas dejan sitio encima para su letra, si lo hay */
  for (let i = 0; i < n; i++) ctx.lineTo(X(B.lam[i]), py + ph * (1 - alto * r.desviado[i] / dMax));
  ctx.lineTo(X(ESPECTRO.hasta), py + ph * (1 - alto * r.desviado[n - 1] / dMax)); ctx.lineTo(X(ESPECTRO.hasta), py + ph); ctx.closePath();
  ctx.globalAlpha = .3; ctx.fillStyle = Q.cD.rgb; ctx.fill(); ctx.globalAlpha = 1;
  [['L', B.l, 'left'], ['M', B.m, 'right'], ['S', B.s, 'center']].forEach(([id, v, lado]) => {
    const mx = Math.max(...v); ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = X(B.lam[i]), y = py + ph * (1 - alto * v[i] / mx); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.strokeStyle = CONO[id]; ctx.lineWidth = 1.8; ctx.stroke();
    /* la letra, sobre el máximo; las de M y L, que casi coinciden, una a cada lado */
    if (letras) { fuente(11, 700); rotulo(id, X(B.lam[v.indexOf(mx)]) + (lado === 'left' ? 2 : lado === 'right' ? -2 : 0), py + 10, CONO[id], lado); }
  });
  ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 1; linea(px, py + ph + .5, px + pw, py + ph + .5);
  if (mb >= 16) { fuente(10.5); let fin = -1e9; for (const nm of ESPECTRO.marcas) { const s = F.fmtNm(nm), w = ancho(s), x = X(nm) - w / 2; if (x < fin + 10 || x < px || x + w > px + pw) continue; rotulo(s, x, py + ph + 14, TENUE); fin = x + w; } }
  if (wbar) {
    const bx = o.x + o.w - wbar, bw = Math.floor((wbar - 16) / 3), by = py + ph;
    ['L', 'M', 'S'].forEach((id, i) => {
      const x = bx + i * (bw + 8), h = Math.max(2, (ph - 4) * Q.conos[i]);
      caja(x, py + 4, bw, ph - 4, 4); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fill();
      caja(x, by - h, bw, h, 4); ctx.fillStyle = CONO[id]; ctx.fill();
      if (mb >= 16) { fuente(10.5, 600); rotulo(cabe([T.f.cono(id), id], bw + 6), x + bw / 2, by + 14, CONO[id], 'center'); }
    });
  }
}

/* Sala 2, el cielo: la imagen calculada, estirada hasta su hueco; debajo, la franja de lo que queda bajo el
   horizonte; el Sol, a su altura, con un aro para arrastrarlo (el disco va ampliado: a su tamaño sería un punto), y
   las tres lecturas. */
function dibCielo() {
  const o = L.c; if (!o || !I.cg) return;
  const xs = o.x + o.w / 2, ys = o.y + o.h * (1 - S.sol / 90), rd = Math.max(DISCO.minimo, o.h / 90 * DISCO.diametro / 2);
  const im = I.fina ? I.cf : I.cg, parte = o.az / ACIMUT.max;                     /* de la imagen, la parte central que se enseña */
  ctx.setLineDash([]);
  ctx.save(); caja(o.x, o.y, o.w, o.h + o.hs, 10); ctx.clip();
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, im.width * (1 - parte) / 2, 0, im.width * parte, im.height, o.x, o.y, o.w, o.h);
  if (Q.dis && S.sol >= 0) disco(xs, ys, rd, Q.dis.rgb);
  ctx.fillStyle = SUELO_COL; ctx.fillRect(o.x, o.y + o.h, o.w, o.hs + 1);
  if (Q.dis && S.sol < 0) disco(xs, ys, rd, Q.dis.rgb);
  ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1; linea(o.x, Math.round(o.y + o.h) + .5, o.x + o.w, Math.round(o.y + o.h) + .5);
  /* en la franja del suelo, a un lado, que el cielo sale de un modelo; al otro, que el Sol va ampliado. Por el medio se pone él */
  if (o.hs >= 13) {
    fuente(10.5); const w = o.w / 2 - 36, y = o.y + o.h + o.hs / 2 + .5;
    rotulo(cabe([T.ui['cv.modelo'], T.ui['cv.modelo.corto']], w), o.x + 10, y, TENUE, 'left', 'middle');
    rotulo(cabe([T.ui['cv.ampliado'], T.ui['cv.ampliado.corto']], w), o.x + o.w - 10, y, TENUE, 'right', 'middle');
  }
  ctx.restore();
  caja(o.x + .5, o.y + .5, o.w - 1, o.h + o.hs - 1, 10); ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.stroke();
  /* el aro: lo que se arrastra */
  disco(xs, ys, 13, null, 'rgba(5,8,26,.55)', 3.4); disco(xs, ys, 13, null, 'rgba(255,255,255,.92)', 1.6);
  /* la escala de alturas, a un lado, si queda margen */
  if (o.esc) { fuente(10.5); for (const e of [90, 60, 30, 0]) rotulo(F.fmtDeg(e), o.x - 8, clamp(o.y + o.h * (1 - e / 90), o.y + 6, o.y + o.h), TENUE, 'right', 'middle'); }
  dibLecturas(ys);
}
/* un color, con su pureza si cabe en w y, si no, sin ella */
const sinPureza = (s, w) => cabe([s, s.split(', ')[0]], w);
/* el aire que cruza una luz, en veces el del cenit de donde se mira */
const aireCruzado = x => { const s = F.fmtTimes(x); return s === F.fmtTimes(1) ? T.ui['cv.cenit'] : T.f.cvAire(s); };
/* las tres lecturas: con ancho, a un lado y cada una a la altura de su punto (el cenit arriba, el horizonte abajo y
   el Sol donde esté); si no, en tres filas debajo. De cada una, lo que quepa. */
function dibLecturas(ys) {
  const p = L.p, o = L.c; if (!p) return;
  const negro = !(Q.cen.cd > 0);
  const F3 = [
    { id: 'cenit', c: Q.cen, a: F.fmtLum(Q.cen.cd), b: negro ? T.ui['cv.negro'] : corto(Q.cen), d: '' },
    { id: 'disco', c: Q.dis, a: '', b: Q.dis ? corto(Q.dis) : T.ui['cv.bajo'], d: Q.dis && !negro ? aireCruzado(Q.dis.veces) : '' },
    { id: 'horizonte', c: Q.hor, a: F.fmtLum(Q.hor.cd), b: negro ? T.ui['cv.negro'] : corto(Q.hor), d: negro ? '' : aireCruzado(Q.veces) },
  ];
  const sw = f => f.c && f.c.Y > 0 ? f.c.rgb : '#000';
  if (!p.lado) {
    const alto = p.h / 3;
    F3.forEach((f, i) => {
      const y = p.y + alto * i + alto / 2; let x = p.x;
      muestra(x, y - 6, 12, sw(f)); x += 18; fuente(12, 600); rotulo(T.puntos[f.id], x, y + .5, TINTA, 'left', 'middle'); x += ancho(T.puntos[f.id]) + 10;
      fuente(12); for (const f1 of [f.a, f.b, f.d]) { if (!f1) continue; const s = sinPureza(f1, p.x + p.w - x); if (!s) break; rotulo(s, x, y + .5, f1 === f.a ? TINTA : TENUE, 'left', 'middle'); x += ancho(s) + 10; }
    });
    return;
  }
  const lineas = p.h >= 170 ? 3 : p.h >= 118 ? 2 : 1, alto = lineas * 16 + 6;
  const yy = [p.y, 0, o.y + o.h - alto + 4]; yy[1] = clamp(ys - alto / 2, yy[0] + alto + 4, yy[2] - alto - 4);
  if (yy[2] - yy[0] < 2 * alto + 8) yy[1] = -1;                       /* no caben los tres: el Sol se queda sin fila */
  F3.forEach((f, i) => {
    const y = yy[i]; if (y < 0) return;
    muestra(p.x, y + 2, 12, sw(f)); fuente(12.5, 600); rotulo(T.puntos[f.id], p.x + 19, y + 8.5, TINTA, 'left', 'middle');
    let x = p.x + 19 + ancho(T.puntos[f.id]) + 10; fuente(12.5); if (f.a && x + ancho(f.a) <= p.x + p.w) rotulo(f.a, x, y + 8.5, TINTA, 'left', 'middle');
    fuente(11.5); let k = 1;
    for (const s of [f.b, f.d]) { if (!s || k >= lineas) continue; rotulo(sinPureza(s, p.w - 19), p.x + 19, y + 8.5 + 16 * k, TENUE, 'left', 'middle'); k++; }
  });
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'rayo') { dibRayo(); dibEspectro(); dibOjo(); } else dibCielo();
}

/* ---------- interfaz: controles y lectura ---------- */
const rMasa = $('#r-masa'), rSol = $('#r-sol'), rAire = $('#r-aire'), lecturaEl = $('#lectura'), masEl = $('#lec-mas');
let CH = { alturas: [], soles: [], lugares: [] };
function montarControles() {
  $('#alturas').insertAdjacentHTML('beforeend', ALTS.map(a => `<button type="button" class="chipb" data-v="${a.e}" aria-pressed="false">${esc(F.fmtDeg(a.e))}</button>`).join(''));
  $('#soles').innerHTML = SOLES.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.soles[o.id])}</button>`).join('');
  $('#lugares').innerHTML = LUGS.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.lugares[o.id])}</button>`).join('');
  for (const k of Object.keys(CH)) CH[k] = $$('#' + k + ' .chipb');
  rMasa.min = 0; rMasa.max = MASA.pasos;
  rSol.min = SOL.min; rSol.max = SOL.max; rSol.step = SOL.paso;
  rAire.min = AIRE.min; rAire.max = AIRE.max; rAire.step = AIRE.paso;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rMasa.value = aMando(S.m); rSol.value = S.sol; rAire.value = S.f; }
/* en las filas de fichas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
function marcar(lista, v) { for (const c of lista) { const on = c.dataset.v === v; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); } }

/* La lectura, frase a frase y de más a menos necesaria: lo que sale, lo que se ha puesto y con qué supuestos, y lo
   demás. breve: el titular, con las mismas cifras y menos palabras. */
function lectura() {
  if (S.vista === 'rayo') {
    const pa = parteRecta(Q.pa), recto = [pa, F.fmtNm(COLOR.azul), parteRecta(Q.pr), F.fmtNm(COLOR.rojo)], s = [S.gris ? T.f.lecGris(pa) : T.f.lecRecto(...recto)];
    breve = S.gris ? '' : T.f.lecRectoCorto(...recto);
    if (S.plano) s.push(T.ui['lec.plano']);
    s.push(Q.alt >= 90 ? T.ui['lec.cenit'] : Q.alt <= 0 ? T.f.lecRayoBajo(F.fmtTimes(S.m)) : T.f.lecRayo(F.fmtDeg(Q.alt, Q.alt < 10 && !Number.isInteger(Q.alt) ? 1 : 0), F.fmtTimes(S.m)));
    s.push(conTono(Q.cD) ? T.f.lecTono(T.tonos[Q.cD.tono], F.fmtNm(Q.cD.lam), F.pct(Q.cD.parte)) : Q.cD.tono && Q.cD.pureza >= PUREZA.blanco / 10 ? T.ui['lec.casiblanco'] : T.ui['lec.blanco']);
    return s;
  }
  const negro = !(Q.cen.cd > 0), cenit = c => (S.ozono ? T.f.lecCenit : T.f.lecCenitSin)(F.fmtLum(Q.cen.cd), c), s = [negro ? T.ui['lec.negro'] : cenit(nombre(Q.cen))];
  breve = negro ? '' : cenit(corto(Q.cen));
  s.push(S.sol > 0 ? T.f.lecSol(grados(S.sol)) : S.sol < 0 ? T.f.lecSolBajo(grados(-S.sol)) : T.ui['lec.puesta']);
  if (S.f <= 0) s.push(T.ui['lec.sinaire']); else if (S.f < 1) s.push(T.f.lecLugar(F.fmtLen(I.mL.z0 * 1000), parteAire(S.f))); else if (S.f > 1) s.push(T.f.lecMasAire(F.fmtTimes(S.f)));
  if (!negro) s.push(T.f.lecHorizonte(F.fmtLum(Q.hor.cd), nombre(Q.hor)), T.f.lecHacia(F.fmtTimes(Q.veces)));
  if (Q.dis) s.push(T.f.lecDisco(nombre(Q.dis)));
  return s;
}
/* Lo que dice el dibujo y la lectura no: en la sala 1, de qué color queda lo que sigue recto y lo que responde cada cono; en la 2, que el
   cielo sale de un modelo, el aire que cruza la luz del Sol y que su disco va ampliado */
function soloDibujo() {
  if (S.vista === 'rayo') return [T.f.masRecto(nombre(Q.cR)), T.f.masConos(...Q.conos.map(x => F.pct(x)))];
  const l = [T.ui['lec.modelo']]; if (!Q.dis) return l;
  return l.concat(S.f > 0 ? T.f.masDisco(aireCruzado(Q.dis.veces)) : [], T.ui['lec.ampliado']);
}
/* La primera frase es el titular: lo principal de la escena, con su cifra y, si la cambia, con el supuesto que se ha puesto. En el móvil, el
   de la sala 2 es el breve, que llama al color como la lista del dibujo y deja sitio a las demás. Donde la lectura tiene tope de alto (las
   pantallas bajas y los pasos de aprieto), no se corta a media frase: detrás del titular van, por orden, las frases que caben enteras; y si
   no cabe ni el titular, el breve. Para quien usa un lector de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o
   porque solo lo dice el dibujo, va detrás de ella en un párrafo que no se ve (#lec-mas), sin repetir nada. */
let frases = [''], dibujadas = [], breve = '';
const entera = () => breve && S.vista === 'cielo' && (S.mob || S.low) ? [breve, ...frases.slice(1)] : frases;
const escribir = l => { txt($('#lec-t'), l[0]); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  const [titular, ...detalle] = entera(); let l = [titular, ...detalle]; escribir(l);
  if (sobra()) {
    l = [titular]; escribir(l); if (breve && sobra()) l = [breve];
    for (const f of detalle) { escribir(l.concat(f)); if (!sobra()) l = l.concat(f); }
    escribir(l);
  }
  const vale = l[0] === titular && lecturaEl.getClientRects().length > 0, mas = (vale ? detalle.filter(f => !l.includes(f)) : frases).concat(dibujadas).join(' ');
  if (vale) lecturaEl.removeAttribute('aria-hidden'); else lecturaEl.setAttribute('aria-hidden', 'true');
  masEl.hidden = !mas; txt(masEl, mas);
}
/* Lo que se oye es lo que se ve. La región viva se vacía en cuanto algo cambia, dice la lectura entera cuando el cambio se asienta y se
   vacía a los cinco segundos, para que no quede en la página un segundo pie escondido. Al abrir no dice nada: la lectura ya está ahí. */
function decir(s) {
  if (s === S.dicho) return; const voz = $('#live'); S.dicho = s; clearTimeout(S.voz); txt(voz, '');
  if (s && S.listo) S.voz = setTimeout(() => { txt(voz, s); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}

function pintar() {
  if (S.vista === 'rayo') {
    const s = F.fmtTimes(S.m);
    txt($('#o-masa'), T.f.mando(s, F.fmtCount(S.m))); rMasa.setAttribute('aria-valuetext', s);
    const a = ALTS.find(o => o.m === S.m); marcar(CH.alturas, a ? String(a.e) : '');
    $('#b-gris').setAttribute('aria-pressed', S.gris); $('#b-plano').setAttribute('aria-pressed', S.plano);
  } else {
    const ss = grados(S.sol), sa = parteAire(S.f);
    txt($('#o-sol'), ss); rSol.setAttribute('aria-valuetext', ss);
    txt($('#o-aire'), sa); rAire.setAttribute('aria-valuetext', sa);
    const so = SOLES.find(o => o.e === S.sol); marcar(CH.soles, so ? so.id : ''); marcar(CH.lugares, Q.lug ? Q.lug.id : '');
    $('#b-ozono').setAttribute('aria-pressed', S.ozono);
  }
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.className = v === 'cielo' ? 'mano' : ''; stage.setAttribute('aria-label', v === 'cielo' ? T.ui['escena.cielo'] : T.ui['escena.rayo']);
  derivar(); pintar(); measure(); recalc();
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y lo que haga falta de ella. Es un paseo: al abrirlo se aparta lo que había en las dos (S.mio), que vuelve al
   cerrarlo o al terminarlo, y mientras dura no se guarda nada para otra visita. */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, m: S.m, gris: S.gris, plano: S.plano, sol: S.sol, f: S.f, ozono: S.ozono }; }
  S.paso = i;
  if (p.vista === 'rayo') { S.m = ALTDE[String(p.alt)].m; S.gris = !!p.gris; S.plano = !!p.plano; }
  else { S.sol = p.sol; S.ozono = p.ozono !== false; S.f = p.lugar ? LUGDE[p.lugar].f : AIRE.inicial; }
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  sincronizar(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });      /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 }); sincronizar();
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
/* a otra sala desde las pestañas o el teclado: si está abierto el recorrido, se acaba */
function irSala(v) { cerrarRecorrido(true); setVista(v); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. Va en el hash (#cielo&sol=-4&ozono=0), con lo de la sala que
   se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las dos (todo): así, al volver o al
   recargar no se pierde nada. Sala 1: alt, la altura del Sol con marca, o m, el aire que cruza el rayo, si no la tiene; gris y plano. Sala
   2: sol; aire, el lugar con marca o la parte del aire; ozono. */
const mil = x => String(Math.round(x * 1000) / 1000);
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v, a = ALTS.find(o => o.m === S.m), l = LUGS.find(o => o.f === S.f);
  if (en('rayo')) {
    if (!a) p.push('m=' + mil(S.m)); else if (a !== ALTS[0]) p.push('alt=' + a.e);
    if (S.gris) p.push('gris=1'); if (S.plano) p.push('plano=1');
  }
  if (en('cielo')) {
    if (S.sol !== SOL.inicial) p.push('sol=' + S.sol);
    if (!l) p.push('aire=' + mil(S.f)); else if (l.f !== AIRE.inicial) p.push('aire=' + l.id);
    if (!S.ozono) p.push('ozono=0');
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
/* un valor del enlace, llevado al paso de su mando */
const alPaso = (x, m) => Math.round(Math.round(clamp(x, m.min, m.max) / m.paso) * m.paso * 1e6) / 1e6;
/* la parte del aire: la de un lugar con marca si el mando cae en su sitio */
function aireDe(x) { const f = alPaso(x, AIRE), l = LUGS.find(o => alPaso(o.f, AIRE) === f); return l ? l.f : f; }
/* Lo que trae un enlace se lleva a lo que se puede enseñar: una cantidad que se sale va al extremo; una altura del Sol sin marca, al aire que
   cruza entonces su luz; lo que no existe, y lo de la otra sala, no cuenta. todo: viene de la memoria o del historial, con lo de las dos. */
const num = s => /^-?\d{1,6}(\.\d{1,9})?$/.test(s || '') ? +s : null;
function aplicar(o, todo) {
  const de = v => todo === true || o.vista === v ? o : Object.create(null), r = de('rayo'), c = de('cielo'), [alt, m, sol, aire] = [r.alt, r.m, c.sol, c.aire].map(num);
  S.vista = o.vista; S.gris = r.gris === '1'; S.plano = r.plano === '1'; S.ozono = c.ozono !== '0';
  S.m = r.alt in ALTDE ? ALTDE[r.alt].m : alt !== null ? masaDe(C.masaRefractada(clamp(alt, 0, 90))) : m !== null ? masaDe(m) : ALTS[0].m;
  S.sol = sol !== null ? alPaso(sol, SOL) : SOL.inicial;
  S.f = c.aire in LUGDE ? LUGDE[c.aire].f : aire !== null ? aireDe(aire) : AIRE.inicial;
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
function guardar() {
  S.guardar = 0; const s = estado(), todo = estado(true); if (s === S.hash && todo === S.todo) return; escribirHash(s, todo);
  try { if (!S.mio) localStorage.setItem(CLAVE, todo); } catch (e) {}
}
function escribirHash(s, todo) { S.hash = s; S.todo = todo; try { history.replaceState(todo, '', '#' + s); } catch (e) {} }
/* la dirección dice lo que se ve: si el enlace pedía otra cosa, o el historial guardaba otra, se corrige en el acto, sin guardar nada para
   otra visita */
function corregirHash(pide) { const s = estado(), todo = estado(true), h = history.state; S.hash = s; S.todo = todo; if (pide !== s || h && h !== todo) escribirHash(s, todo); }
/* lo que esta entrada del historial guardó de las dos salas, si se recarga o se vuelve a ella; quien llega por un enlace no trae nada */
const deAntes = () => leer(typeof history.state === 'string' ? history.state : '');
/* un enlace que llega con la página abierta: se cierra lo que hubiera delante y se abre lo que pide; el de una sala que no existe deja lo que
   se veía */
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), suyo = deAntes(), o = suyo || leer(s); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); aplicar(o, !!suyo); sincronizar(); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Nada se mueve solo: se redibuja cuando algo cambia. En la sala 2, mientras se arrastra el Sol se pinta el cielo
   grueso, y cuando lleva un momento quieto, el fino. */
function frame(t) {
  if (I.pend && t > I.pend && S.vista === 'cielo' && !document.hidden) afinar();
  if (S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
function ponM(m) { S.m = masaDe(m); sincronizar(); recalc(); }
function ponSol(e) { S.sol = alPaso(e, SOL); sincronizar(); recalc(); }
function ponAire(f) { S.f = aireDe(f); sincronizar(); recalc(); }
function conmutar(k) { S[k] = !S[k]; recalc(); }
/* La altura del Sol que señala el puntero sobre el cielo: la de su fila, también bajo el horizonte. Con el ratón vale
   también un poco por fuera, por arriba y por abajo, para poder dejar el Sol en un extremo. Con el dedo, no: junto al
   borde hay controles, y el toque que se queda corto de uno de ellos no es para el Sol */
const MARGEN = 12;
function solEn(e, dentro) {
  const o = L.c, x = e.clientX, y = e.clientY; if (!o) return null;
  const mg = e.pointerType === 'touch' ? 0 : MARGEN;
  if (!dentro && !(x >= o.x && x <= o.x + o.w && y >= o.y - mg && y <= o.y + o.h + o.hs + mg)) return null;
  return 90 * (1 - (y - o.y) / o.h);
}
let arr = null, atendido = 0;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || S.vista !== 'cielo') return;
  const s = solEn(e); if (s === null) return;
  stage.setPointerCapture(e.pointerId); arr = e.pointerId; stage.classList.add('tira'); ponSol(s);
});
stage.addEventListener('pointermove', e => { if (arr !== null && e.pointerId === arr) { const s = solEn(e, true); if (s !== null) ponSol(s); } });
function finArr(e) {
  if (arr === null || e.pointerId !== arr) return;
  arr = null; stage.classList.remove('tira'); if (I.pend) I.pend = performance.now();
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede no estar ya
   el dibujo: el pie crece cuando la lectura se alarga, y ese click caería en el mando o en la ficha que quedara bajo
   el dedo. El visor ya ha atendido el toque (el Sol va con el dedo desde que se posa), así que anula lo que el
   navegador iba a mandar detrás («preventDefault» en el «touchend»). Por si un navegador no hace caso, el click que
   llegue sin otro toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);

/* el control principal de cada sala (flechas arriba y abajo) y el secundario (izquierda y derecha): en la sala 1, el
   aire que cruza el rayo y la altura con marca de al lado; en la sala 2, la altura del Sol y el lugar de al lado */
function principal(d, mucho) {
  if (S.vista === 'rayo') ponM(deMando(clamp(aMando(S.m) + d * MASA.tecla * (mucho ? 5 : 1), 0, MASA.pasos)));
  else ponSol(S.sol + d * SOL.tecla * (mucho ? 5 : 1));
}
function secundario(d) {
  if (S.vista === 'rayo') { const o = d > 0 ? ALTS.find(q => q.m > S.m + 1e-9) : ALTS.filter(q => q.m < S.m - 1e-9).pop(); if (o) ponM(o.m); return; }
  const o = d > 0 ? LUGS.find(q => q.f > S.f + 1e-9) : LUGS.filter(q => q.f < S.f - 1e-9).pop(); if (o) ponAire(o.f);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'rayo', 2: 'cielo' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') secundario(k === 'ArrowRight' ? 1 : -1);
  else if (k === 'a' && S.vista === 'rayo') conmutar('gris');
  else if (k === 's' && S.vista === 'rayo') conmutar('plano');
  else if (k === 'o' && S.vista === 'cielo') conmutar('ozono');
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
rMasa.addEventListener('input', () => { S.m = masaDe(deMando(+rMasa.value)); recalc(); });
rSol.addEventListener('input', () => { S.sol = alPaso(+rSol.value, SOL); recalc(); });
rAire.addEventListener('input', () => { S.f = aireDe(+rAire.value); recalc(); });
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
alPulsar('#alturas', v => { if (v in ALTDE) ponM(ALTDE[v].m); });
alPulsar('#supuestos', v => { if (SUPUESTOS.includes(v)) conmutar(v); });
alPulsar('#soles', v => { if (v in SOLDE) ponSol(SOLDE[v].e); });
alPulsar('#lugares', v => { if (v in LUGDE) { S.f = LUGDE[v].f; sincronizar(); recalc(); } });
$('#b-ozono').addEventListener('click', () => conmutar('ozono'));
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Es para quien llega por primera vez, y habla del mando de la escena de partida: con un enlace, o si se vuelve a donde se dejó, no sale; y se
   va con el primer cambio. Ya: se quita sin fundido, que si no se vería irse. */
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
/* las letras: al llegar las de la página y, otra vez, con cada una que llegue después: un peso que solo usa el dibujo se pide al escribir con
   él, y si no se volviera a medir y a pintar se quedaría la letra del sistema */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => measure());
(function start() {
  montarControles(); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || estado(true) !== partida) quitarPista(true);
  sincronizar(); setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
