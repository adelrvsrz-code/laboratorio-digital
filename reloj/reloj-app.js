(function () {
'use strict';
const TAU = Math.PI * 2, DEG = Math.PI / 180, DIA = 86400;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Lo que se
   desajusta un reloj en un día va en microsegundos con un decimal; lo que sale del modelo de la sala 2, con dos
   cifras, porque de él vale el orden de magnitud. */
const F = BASEFMT(T.lang), prose = F.prose;
const largo = m => F.fmtLen(m);
const unos = m => F.fmtLen(Number(m.toPrecision(2)));
const alDia = x => F.fmtMicro(Math.abs(x) * DIA, 1);            /* «38,6 microsegundos» */
const conSigno = x => F.fmtMicro(x * DIA, 1, true, true);       /* «+38,6 µs» */
const lapso = s => F.fmtTime(s);

/* ---------- datos ---------- */
const TINTE = { relojes: '#ffd166', posicion: '#5ee0ff' };       /* acento de cada sala */
const MAL = '#ff9a6a', SUBE = '#5fb3ff', TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', FONDO = '#05081a', MAR = '#14306b';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'reloj:estado';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* radio (m) y altura (km) de cada órbita con nombre */
const radioDe = o => o.h != null ? FIS.RE + o.h * 1e3 : o.cruce ? FIS.CRUCE : FIS.radioDe(FIS.DIA_SID * o.dias / o.vueltas);
const ORB = ORBITAS.map(o => ({ id: o.id, a: radioDe(o), h: (radioDe(o) - FIS.RE) / 1e3 }));
const ALT = Object.fromEntries(ORB.map(o => [o.id, o.h]));
const A_SIS = ORB.find(o => o.id === SISTEMA).a, NETO_SIS = FIS.ritmo(A_SIS).neto;       /* la sala 2 es la de GPS */
const SATS = SATELITES.map(o => ({ fi: o.fi * DEG, s: o.s }));
const SEG = Object.fromEntries(TIEMPOS.map(o => [o.id, o.s]));
const DEC = Math.log(TIEMPO.max / TIEMPO.min);
/* El mando del tiempo es logarítmico, y en el sitio de un tiempo con nombre da ese, exacto */
const aMando = t => Math.round(TIEMPO.pasos * Math.log(t / TIEMPO.min) / DEC);
const deMando = u => (TIEMPOS.find(o => aMando(o.s) === u) || { s: TIEMPO.min * Math.exp(DEC * u / TIEMPO.pasos) }).s;
/* el menor de lista·10^k que no baja de x, y el mayor que no pasa de x */
function bonito(x, lista, abajo) {
  const k = Math.floor(Math.log10(x)), c = [];
  for (const e of [k - 1, k, k + 1]) for (const m of lista) c.push(m * 10 ** e);
  c.sort((a, b) => a - b);
  return abajo ? c.filter(v => v <= x * (1 + 1e-9)).pop() : c.find(v => v >= x * (1 - 1e-9));
}

/* ---------- estado ---------- */
/* Sala 1: h, altura de la órbita en km sobre el ecuador; pausa, si los relojes están parados. Sala 2: t, segundos que
   llevan los relojes de los satélites sin corregir; rx, qué reloj lleva el receptor. mio, lo que había al abrir el recorrido;
   hash y todo, lo que dice la dirección y lo que se guarda con ella; dicho, lo último que se ha dicho en voz alta, o está por
   decir. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'relojes',
  h: ALT[ALTURA.inicial], pausa: false,
  t: SEG[TIEMPO.inicial], rx: RECEPTORES[0],
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* los relojes del dibujo de la sala 1: T, segundos que ha marcado el de tierra desde que se pusieron en hora; d, lo que
   le lleva el de órbita; ang, por dónde va el satélite; gir, cuánto ha girado la Tierra; antes, el instante del
   fotograma anterior */
const R = { T: 0, d: 0, ang: 1.1, gir: 2.2, antes: 0 };
/* lo que se deduce del estado. Sala 1: a, radio de la órbita; v, per, su velocidad y su periodo; r, el ritmo del reloj
   (grav, vel, neto); orb, la órbita con nombre, si es una. Sala 2: dt, lo que van adelantados los relojes de los
   satélites; m, lo que mide el receptor; fix, lo que calcula; err, a qué distancia de la verdad; lupa, los metros
   que abarca la ampliación hacia arriba */
const D = { a: 1, v: 1, per: 1, r: { grav: 0, vel: 0, neto: 0 }, orb: null, dt: 0, m: null, fix: null, err: 0, lupa: 1 };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { o: null, g: null, rel: null, c: null, l: null };      /* dónde va cada cosa del dibujo */

/* ---------- modelo ---------- */
function derivar() {
  D.a = FIS.RE + S.h * 1e3; D.v = FIS.velocidad(D.a); D.per = FIS.periodo(D.a); D.r = FIS.ritmo(D.a);
  D.orb = (ORB.find(o => Math.abs(o.h - S.h) < 1e-6) || {}).id || null;
  D.dt = NETO_SIS * S.t; D.m = FIS.medir(A_SIS, SATS, D.dt);
  D.fix = FIS.fijar(D.m.sats, D.m.rhos, S.rx === 'real', D.m.P);
  D.err = Math.hypot(D.fix.p[0] - D.m.P[0], D.fix.p[1] - D.m.P[1]);
  /* con un reloj perfecto, los arcos se cruzan hasta a dos veces c·dt del receptor: que quepan */
  D.lupa = bonito(Math.max(LUPA.min, LUPA.holgura * (S.rx === 'real' ? D.err : Math.max(D.err, 2.1 * FIS.C * D.dt))), [1, 1.5, 2, 3, 5, 7.5]);
  if (reduced) { R.T = DIA; R.d = D.r.neto * DIA; }               /* sin movimiento: lo que marcan al cabo de un día */
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en reloj-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (reloj-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan. Al
   cambiar de tamaño, de vista o de parada se empieza de cero, y también tras cada cambio (medirDeCero); si solo ha
   cambiado el alto del pie, que es la lectura (apretar === true), no se afloja, para que la interfaz no baile
   mientras se mueve un control.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una columna que
   llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = [['ap1', 200], ['ap2', 175], ['ap3', 150], ['ap4', 150]];
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO.map(a => a[0])); escribir(frases); }
  for (const [c, min] of APRIETO) { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= min) break; root.classList.add(c); }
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
  if (hint) hint.style.top = Math.max(G.top + 4, (G.top + G.bot) / 2 - 18) + 'px';
  if (apretar !== true) elegidasALaVista();      /* la fila de fichas puede haberse estrechado */
  S.dirty = true;
}
/* Reparte el hueco. Sala 1: la órbita a escala (o), los dos relojes (rel) y la gráfica (g); si la pantalla es ancha, la
   órbita a la izquierda con los relojes encima y la gráfica a la derecha; si no, relojes y órbita arriba, uno junto a
   otro, y la gráfica debajo. Sala 2: el corte (c) y la lupa (l), de lado o uno encima de otro. */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, ancho = w >= 560 && w >= h * 1.25;
  if (S.vista === 'relojes') {
    if (ancho) {
      /* los relojes, en dos filas si caben con su nota detrás; si no, cada uno en dos renglones, que piden más alto */
      const hueco = clamp(w * .04, 18, 52), queda = alto => Math.max(60, Math.min(h - alto, w * .38, 440)), filas = filasRel() <= queda(58) + hueco - 10;
      const hr = h < 210 ? 0 : filas ? 58 : 76, lado = queda(hr), y0 = G.top + (h - hr - lado) / 2, gx = G.xL + lado + hueco, gh = Math.min(h, 420);
      L.rel = hr ? { x: G.xL, y: y0, w: gx - 10 - G.xL, h: hr, filas } : null;      /* más ancho que la órbita: hasta la gráfica */
      L.o = { x: G.xL, y: y0 + hr, w: lado, h: lado };
      L.g = { x: gx, y: G.top + (h - gh) / 2, w: G.xR - gx, h: gh };
    } else {
      const lado = h >= 250 ? Math.round(clamp(h * .42, 92, Math.min(w * .5, 280))) : 0;
      L.o = lado ? { x: G.xR - lado, y: G.top, w: lado, h: lado } : null;
      L.rel = lado ? { x: G.xL, y: G.top + 4, w: w - lado - 10, h: lado - 4, filas: false } : null;
      L.g = { x: G.xL, y: G.top + (lado ? lado + 10 : 0), w, h: h - (lado ? lado + 10 : 0) };
    }
    return;
  }
  if (ancho) {
    const cw = clamp(w * .3, 140, 340), ch = Math.min(cw / 1.35, h);
    L.c = { x: G.xL, y: G.top + (h - ch) / 2, w: cw, h: ch };
    const lx = G.xL + cw + clamp(w * .03, 14, 40);
    L.l = { x: lx, y: G.top, w: G.xR - lx, h };
  } else {
    const ch = h >= 300 ? Math.round(clamp(h * .25, 70, 150)) : 0;
    L.c = ch ? { x: G.xL, y: G.top, w, h: ch } : null;
    L.l = { x: G.xL, y: G.top + (ch ? ch + 10 : 0), w, h: h - (ch ? ch + 10 : 0) };
  }
}

/* ---------- dibujo ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
const anchoDe = (px, peso, s) => { fuente(px, peso); return ctx.measureText(s).width; };
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function circulo(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
function punto(x, y, r, col, aro) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (aro) { ctx.strokeStyle = aro; ctx.lineWidth = 1.8; ctx.stroke(); }
}

/* Sala 1, los dos relojes: lo que ha marcado el de tierra desde que se pusieron en hora y lo que marca el de órbita,
   que es lo mismo más (o menos) lo que le lleva. Una fila cada uno si cabe; si no, el rótulo encima de la cifra, y si
   ni así cabe la del reloj en órbita, de ella solo la diferencia. Cada uno lleva una nota en pequeño con lo que hace falta
   para leerlo: el de tierra, a qué paso va el dibujo, o que está en pausa; el de órbita, que la diferencia es lo acumulado,
   no lo de cada día, que es lo que da la gráfica. Con movimiento reducido no corre nada: es lo que marcan al cabo de un día. */
const rotuloRel = () => Math.max(anchoDe(12.5, 500, T.ui['cv.tierra']), anchoDe(12.5, 500, T.ui['cv.orbita'])) + 14;
/* las cifras más anchas a las que llega el reloj en órbita en el día d, con ceros, que son los más anchos de su letra: la nota va
   detrás de ese sitio, y así no baila con cada cifra */
const cifrasRel = d => (T.f.transcurrido(d ? String(d).replace(/\d/g, '9') : '0', '99') + ' ' + F.fmtMicro(d < 1 ? 99.9e-6 : d < 21 ? 999.9e-6 : 9999.9e-6, 1, true, true)).replace(/9/g, '0');
const pasoRel = () => { const s = F.fmtTimeSym(SIM.dia); return [T.f.cvPaso(s), T.f.cvPasoC(s)]; };
/* lo que ocupan en dos filas durante las tres primeras semanas del dibujo, con la nota más corta */
const filasRel = () => rotuloRel() + anchoDe(19, 700, cifrasRel(20)) + 10 + Math.max(...[pasoRel()[1], T.ui['cv.pausa'], T.ui['cv.acumulados']].map(s => anchoDe(11.5, 500, s)));
function dibRelojes() {
  const o = L.rel; if (!o) return;
  const tint = TINTE.relojes, d = Math.floor(R.T / DIA + 1e-9), h = Math.floor((R.T - d * DIA) / 3600 + 1e-9);
  const tierra = reduced ? lapso(R.T) : T.f.transcurrido(F.num(String(d)), String(h));
  const dif = Math.abs(R.d) < .05e-6 ? '' : F.fmtMicro(R.d, 1, true, true);
  const a1 = T.ui['cv.tierra'], a2 = T.ui['cv.orbita'], paso = reduced ? [] : S.pausa ? [T.ui['cv.pausa']] : pasoRel();
  /* el de órbita: la hora del de tierra en blanco y la diferencia en color */
  const orbita = (x, y, px, todo) => {
    fuente(px, 700);
    if (todo) { rotulo(tierra, x, y, TINTA); if (dif) rotulo(dif, x + ctx.measureText(tierra + ' ').width, y, tint); }
    else rotulo(dif || tierra, x, y, dif ? tint : TINTA);
  };
  /* la nota: de varias maneras de decirlo, de más larga a más corta, la primera que cabe a la derecha de x; si ninguna, nada */
  const nota = (l, x, y, col) => { const q = l.find(s => x + ctx.measureText(s).width <= o.x + o.w); if (q) rotulo(q, x, y, col); };
  if (o.filas) {
    const wl = rotuloRel(), x = o.x + wl + anchoDe(19, 700, cifrasRel(d)) + 10, y1 = o.y + o.h / 2 - 7, y2 = y1 + 27;
    fuente(12.5); rotulo(a1, o.x, y1, TENUE); rotulo(a2, o.x, y2, TENUE);
    fuente(19, 700); rotulo(tierra, o.x + wl, y1, TINTA); orbita(o.x + wl, y2, 19, true);
    fuente(11.5); nota(paso, x, y1, TENUE); if (dif && !reduced) nota([T.ui['cv.acumulados']], x, y2, tint);
  } else {
    const alto = clamp((o.h - 6) / 4, 19, 25), px = clamp(alto - 2, 17, 20), y = o.y + 13, y2 = y + alto * 2.1;
    fuente(12); rotulo(a1, o.x, y, TENUE); rotulo(a2, o.x, y2, TENUE);
    nota(paso.map(s => ' · ' + s), o.x + ctx.measureText(a1).width, y, TENUE);
    if (!reduced) nota([' · ' + T.ui['cv.acumulado']], o.x + ctx.measureText(a2).width, y2, tint);
    fuente(px, 700); rotulo(tierra, o.x, y + alto, TINTA); orbita(o.x, y + alto * 3.1, px, anchoDe(px, 700, tierra + ' +888,8 µs') <= o.w);
  }
}
/* Sala 1, la órbita: la Tierra desde encima del polo y la órbita del satélite, a escala. El punto blanco es el reloj
   de tierra, que da una vuelta por día sidéreo; el de color, el del satélite. Los anillos tenues son las órbitas
   con nombre. */
function dibOrbita() {
  const o = L.o; if (!o) return;
  const tint = TINTE.relojes, cx = o.x + o.w / 2, cy = o.y + o.h / 2, k = (o.w / 2 - 9) / (FIS.RE + ALTURA.max * 1e3);
  const rT = FIS.RE * k, rS = D.a * k, giro = R.gir;
  L.ok = k; L.ocx = cx; L.ocy = cy;
  ctx.setLineDash([]); ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,.075)'; for (const q of ORB) circulo(cx, cy, q.a * k);
  ctx.beginPath(); ctx.arc(cx, cy, rT, 0, TAU); ctx.fillStyle = MAR; ctx.fill(); ctx.strokeStyle = 'rgba(150,185,255,.6)'; ctx.stroke();
  ctx.strokeStyle = hexA(tint, .6); ctx.lineWidth = 1.3; circulo(cx, cy, rS);
  const gx = cx + rT * Math.cos(giro), gy = cy - rT * Math.sin(giro);
  punto(gx, gy, Math.max(2.2, Math.min(3.4, rT * .16)), '#eef0ff', FONDO);
  const sx = cx + rS * Math.cos(R.ang), sy = cy - rS * Math.sin(R.ang);
  punto(sx, sy, 5, tint, FONDO);
  fuente(10.5); if (o.w >= 120) rotulo(T.ui['cv.escala'], o.x + o.w - 2, o.y + o.h - 3, hexA('#99a2cc', .8), 'right');
}
/* Sala 1, la gráfica: lo que adelanta (hacia arriba) o atrasa el reloj en órbita cada día, frente a la altura. En
   azul, la parte de la gravedad; en naranja, la de la velocidad; en blanco, la suma. La línea vertical es la órbita
   elegida, con su nombre o su altura encima y sus tres cifras al lado. Los rótulos se colocan por orden de
   importancia y el que no cabe sin pisar a otro no se escribe. */
function dibGrafica() {
  const o = L.g, tint = TINTE.relojes, ml = 40, mb = o.h >= 150 ? 22 : 6, mt = 20;
  const px = o.x + ml, py = o.y + mt, pw = o.w - ml - 8, ph = o.h - mt - mb;
  const X = h => px + pw * h / ALTURA.max, Y = u => py + ph * (GRAFICA.yMax - u) / (GRAFICA.yMax - GRAFICA.yMin);
  const us = x => x * DIA * 1e6, en = h => FIS.ritmo(FIS.RE + Math.max(0, h) * 1e3), hDe = x => (x - px) / pw * ALTURA.max;
  const yDe = (x, k) => Y(us(en(hDe(x))[k]));                      /* por dónde pasa cada curva en ese punto del eje */
  L.gx = px; L.gw = pw;
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 1;
  /* los rótulos ya puestos: cajas [x0, y0, x1, y1], y lo que dice cada uno, que se escribe al final */
  const cajas = [], escritos = [];
  const libre = (x0, y0, x1, y1) => !cajas.some(c => x0 < c[2] + 6 && x1 > c[0] - 6 && y0 < c[3] + 2 && y1 > c[1] - 2);
  /* pone s con la esquina izquierda de su línea de base en (x0, yb) si no pisa nada y cabe en la gráfica */
  const pon = (s, x0, yb, col, dentro) => {
    const w = ctx.measureText(s).width, c = [x0, yb - 10, x0 + w, yb + 3];
    if (dentro !== false && (c[0] < px + 1 || c[2] > px + pw || c[1] < py - 2 || c[3] > py + ph)) return false;
    if (!libre(...c)) return false;
    cajas.push(c); escritos.push([ctx.font, s, x0, yb, col]); return true;
  };
  /* rejilla y ejes */
  fuente(10.5);
  for (const v of GRAFICA.marcasY) {
    const y = Math.round(Y(v)) + .5;
    ctx.strokeStyle = v ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.3)'; linea(px, y, px + pw, y);
    rotulo((v > 0 ? '+' : '') + F.fixed(v, 0), px - 7, y, TENUE, 'right', 'middle');
  }
  const xTit = o.x + ctx.measureText(T.ui['cv.aldia']).width + 12;       /* donde acaba el título del eje */
  rotulo(T.ui['cv.aldia'], o.x, o.y + 9, TENUE);
  if (mb > 10) {
    let fin = px - 20;
    for (const v of GRAFICA.marcasX) {
      const x = Math.round(X(v)) + .5, s = v ? largo(v * 1e3) : '0', w = ctx.measureText(s).width, x0 = v ? x - w / 2 : x;
      ctx.strokeStyle = 'rgba(255,255,255,.16)'; linea(x, py + ph, x, py + ph + 4);
      if (x0 < fin + 10 || x0 + w > px + pw + 8) continue;               /* si no cabe junto a la anterior, se queda sin cifra */
      rotulo(s, x0, py + ph + 16, TENUE); fin = x0 + w;
    }
    const s = T.ui['cv.km']; if (fin + 14 + ctx.measureText(s).width <= px + pw) rotulo(s, px + pw, py + ph + 16, hexA('#99a2cc', .8), 'right');
  }
  /* lo que marcaría de más un reloj quieto muy lejos de la Tierra: el techo */
  const yL = Math.round(Y(us(FIS.LEJOS))) + .5;
  ctx.setLineDash([3, 4]); ctx.strokeStyle = hexA(SUBE, .45); linea(px, yL, px + pw, yL); ctx.setLineDash([]);
  /* las tres curvas */
  const n = Math.max(40, Math.round(pw / 3));
  const curva = (k, col, gro) => {
    ctx.strokeStyle = col; ctx.lineWidth = gro; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const h = ALTURA.max * i / n, y = Y(us(en(h)[k])); if (i) ctx.lineTo(X(h), y); else ctx.moveTo(X(h), y); }
    ctx.stroke();
  };
  curva('grav', hexA(SUBE, .95), 1.6); curva('vel', hexA(MAL, .95), 1.6); curva('neto', '#eef0ff', 2.4);
  /* la órbita elegida: una línea, un punto en cada curva y, al lado que quepan, sus cifras, separadas para que no se pisen */
  const xm = X(S.h), r = D.r;
  ctx.strokeStyle = hexA(tint, .55); ctx.lineWidth = 1.2; linea(xm, py, xm, py + ph);
  const marcas = [['grav', SUBE, 12, 500], ['neto', '#eef0ff', 13, 700], ['vel', MAL, 12, 500]].map(([k, col, tam, peso]) => ({ y: Y(us(r[k])), col, tam, peso, s: conSigno(r[k]), w: 0 }));
  const orden = [0, 1, 2].sort((a, b) => marcas[a].y - marcas[b].y), yr = marcas.map(m => m.y);
  for (let j = 1; j < 3; j++) if (yr[orden[j]] - yr[orden[j - 1]] < 20) yr[orden[j]] = yr[orden[j - 1]] + 20;
  yr[orden[2]] = Math.min(yr[orden[2]], py + ph - 10);
  for (let j = 1; j >= 0; j--) yr[orden[j]] = Math.min(yr[orden[j]], yr[orden[j + 1]] - 20);
  /* los rótulos que hacen sitio a esas cifras: encima de la línea, el nombre de la órbita o su altura; el del techo; y qué es cada
     curva, las tres a la misma altura del eje. Sobre una curva que sube, el rótulo de encima se apoya en su extremo derecho y el de
     debajo, en el izquierdo. Devuelve si han cabido los de las curvas */
  const rotular = () => {
    fuente(11.5, 600);
    { const s = D.orb ? T.f.mayus(T.orbitas[D.orb]) : largo(S.h * 1e3), w = ctx.measureText(s).width; pon(s, clamp(xm - w / 2, Math.max(px, xTit), px + pw - w), py - 6, tint, false); }
    fuente(10.5); if (pw >= 250) { const s = T.ui['cv.lejos']; pon(s, px + pw - 2 - ctx.measureText(s).width, yL - 5, hexA('#99a2cc', .85), false); }
    if (pw < 230 || ph < 120) return false;
    fuente(11);
    const nom = [T.ui['cv.altura'], T.ui['cv.total'], T.ui['cv.velocidad']], ws = nom.map(s => ctx.measureText(s).width);
    for (const q of [.8, .31, .56]) {
      const xr = X(ALTURA.max * q), x0 = ws.map(w => xr - w);
      const yb = [yDe(xr, 'grav') - 6, 0, yDe(x0[2], 'vel') + 14];
      yb[1] = yDe(xr, 'neto') - 16 >= yDe(x0[1], 'grav') + 5 ? yDe(xr, 'neto') - 6 : yDe(x0[1], 'neto') + 14;
      if (!nom.every((s, i) => x0[i] > px + 2 && yb[i] + 3 < py + ph && libre(x0[i], yb[i] - 10, xr, yb[i] + 3))) continue;
      [hexA(SUBE, .95), TINTA, hexA(MAL, .95)].forEach((col, i) => pon(nom[i], x0[i], yb[i], col));
      return true;
    }
    return false;
  };
  /* la cifra de la suma dice además que es lo de cada día, salvo que sea eso lo que no deja sitio a los nombres de las curvas */
  const suma = marcas[1].s, larga = pw >= 230 ? T.f.cvAlDia(suma) : suma; let der = true;
  for (const s of [larga, suma, larga]) {
    cajas.length = escritos.length = 0; marcas[1].s = s; for (const m of marcas) { fuente(m.tam, m.peso); m.w = ctx.measureText(m.s).width; }
    der = xm + 15 + Math.max(...marcas.map(m => m.w)) + 5 <= px + pw;
    marcas.forEach((m, i) => cajas.push(der ? [xm - 6, yr[i] - 9, xm + 15 + m.w + 5, yr[i] + 9] : [xm - 15 - m.w - 5, yr[i] - 9, xm + 6, yr[i] + 9]));
    if (rotular()) break;
  }
  /* las órbitas con nombre: un punto sobre la suma y, donde cabe, su nombre: debajo de la curva blanca; la que está
     en el equilibrio, bajo el eje; la que atrasa, debajo de la naranja */
  fuente(10.5);
  for (const id of GRAFICA.rotulos) {
    const q = ORB.find(x => x.id === id), x = X(q.h), u = us(en(q.h).neto), y = Y(u), sel = id === D.orb;
    if (!sel) punto(x, y, 2.6, hexA('#99a2cc', .95), FONDO);
    if (sel || ph < 150 || Math.abs(x - xm) < 34) continue;          /* ni la elegida ni las que tiene pegadas */
    const s = T.orbitas[id], w = ctx.measureText(s).width, x0 = clamp(x - w / 2, px + 2, px + pw - w - 2);
    if (u > 8) pon(s, x0, yDe(x0, 'neto') + 15, hexA('#99a2cc', .9));
    else if (u < -8) pon(s, x0, yDe(x0, 'vel') + 15, hexA('#99a2cc', .9));
    else pon(s, x + 8, y + 15, hexA('#99a2cc', .9));
  }
  for (const [f, ...r] of escritos) { ctx.font = f; rotulo(...r); }
  /* las cifras de la órbita elegida, cada una en su pastilla para que la curva no la cruce */
  marcas.forEach((m, i) => {
    const x0 = der ? xm + 10 : xm - 10 - m.w - 10, alto = 18;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0, yr[i] - alto / 2, m.w + 10, alto, 6); else ctx.rect(x0, yr[i] - alto / 2, m.w + 10, alto);
    ctx.fillStyle = 'rgba(5,8,26,.86)'; ctx.fill(); ctx.strokeStyle = hexA(m.col, .3); ctx.lineWidth = 1; ctx.stroke();
    if (Math.abs(yr[i] - m.y) > 3) { ctx.strokeStyle = hexA(m.col, .5); linea(xm, m.y, der ? x0 : x0 + m.w + 10, yr[i]); }
    punto(xm, m.y, i === 1 ? 5 : 3.6, m.col, FONDO);
    fuente(m.tam, m.peso); rotulo(m.s, x0 + 5, yr[i] + .5, m.col, 'left', 'middle');
  });
}

/* Sala 2, el corte: la Tierra, la órbita y los tres satélites, a escala. El receptor está en lo alto, y dos líneas
   tenues lo unen con la lupa, que es su ampliación. */
function dibCorte() {
  const o = L.c; if (!o) return;
  const tint = TINTE.posicion, a = A_SIS, k = Math.min(o.w / (1.8 * a), o.h / (1.36 * a)), l = L.l;
  const cx = o.x + o.w / 2, y0 = o.y + (o.h - 1.36 * a * k) / 2 + 1.07 * a * k, X = q => cx + q[0] * k, Y = q => y0 - q[1] * k;
  ctx.setLineDash([]); ctx.lineWidth = 1;
  ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, o.w, o.h); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; circulo(cx, y0, a * k);
  ctx.beginPath(); ctx.arc(cx, y0, FIS.RE * k, 0, TAU); ctx.fillStyle = MAR; ctx.fill(); ctx.strokeStyle = 'rgba(150,185,255,.6)'; ctx.stroke();
  for (const q of D.m.verdad) { ctx.strokeStyle = hexA(tint, .4); linea(X(q), Y(q), X(D.m.P), Y(D.m.P)); }
  for (const q of D.m.verdad) punto(X(q), Y(q), 3.6, tint, FONDO);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.13)';
  if (l.x >= o.x + o.w) { linea(X(D.m.P), Y(D.m.P), l.x, l.y + 12); linea(X(D.m.P), Y(D.m.P), l.x, l.y + l.h - 12); }
  else { linea(X(D.m.P), Y(D.m.P), l.x + 12, l.y); linea(X(D.m.P), Y(D.m.P), l.x + l.w - 12, l.y); }
  punto(X(D.m.P), Y(D.m.P), 2.8, '#eef0ff', FONDO);
  /* el rótulo, donde no pise a la Tierra: en la esquina de abajo si el dibujo deja sitio a su lado */
  fuente(10.5);
  const s = T.ui['cv.corte'], w = ctx.measureText(s).width;
  if (o.h >= 90 && o.x + 2 + w < cx - FIS.RE * k - 6) rotulo(s, o.x + 2, o.y + o.h - 3, hexA('#99a2cc', .8));
}
/* Sala 2, la lupa: los alrededores del receptor, con «arriba» hacia arriba. Cada arco es la distancia medida a un
   satélite, dibujada desde donde el receptor lo cree; con un receptor real, alargada o acortada en lo que él le echa
   la culpa a su reloj. El punto blanco es dónde estás; el aro naranja, dónde te sitúa. */
function dibLupa() {
  const o = L.l, tint = TINTE.posicion, P = D.m.P, real = S.rx === 'real';
  const lx = o.x + o.w / 2, ly = o.y + o.h * .66, k = Math.max(1e-12, (o.h * .66 - 10) / D.lupa);
  const X = (x, z) => lx + (x - P[0]) * k, Y = (x, z) => ly - (z - P[1]) * k, diag = Math.hypot(o.w, o.h) / k;
  ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(o.x, o.y, o.w, o.h, 12); else ctx.rect(o.x, o.y, o.w, o.h); ctx.clip();
  /* un arco de la circunferencia de centro c y radio r, alrededor del punto más cercano a la lupa */
  const arco = (c, r, cerrar) => {
    const t0 = Math.atan2(P[1] - c[1], P[0] - c[0]), dt = Math.min(Math.PI, 1.2 * diag / r), rho = r * k;
    const n = clamp(Math.ceil(2 * dt * rho / (.7 * Math.sqrt(2 * rho))), 8, 600);      /* tramos que no se noten: flecha de menos de un cuarto de píxel */
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const t = t0 - dt + 2 * dt * i / n, x = c[0] + r * Math.cos(t), z = c[1] + r * Math.sin(t); if (i) ctx.lineTo(X(x, z), Y(x, z)); else ctx.moveTo(X(x, z), Y(x, z)); }
    if (cerrar) { ctx.lineTo(X(c[0], c[1]), Y(c[0], c[1])); ctx.closePath(); }
  };
  ctx.setLineDash([]); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  /* un rótulo sobre un fondo, para que los arcos no lo crucen; (x, y) es el centro de su borde izquierdo, o del derecho */
  const cartel = (s, x, y, col, izq) => {
    const w = ctx.measureText(s).width, x0 = izq ? x - w : x;
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x0 - 5, y - 9, w + 10, 18, 6); else ctx.rect(x0 - 5, y - 9, w + 10, 18);
    ctx.fillStyle = 'rgba(5,8,26,.8)'; ctx.fill(); rotulo(s, x0, y + .5, col, 'left', 'middle');
  };
  /* el suelo */
  arco([0, 0], FIS.RE, true); ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fill();
  arco([0, 0], FIS.RE); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1; ctx.stroke();
  /* hacia dónde queda cada satélite */
  ctx.setLineDash([2, 5]); ctx.strokeStyle = hexA(tint, .3);
  for (const q of D.m.sats) { const d = Math.hypot(q[0] - P[0], q[1] - P[1]), u = [(q[0] - P[0]) / d, (q[1] - P[1]) / d]; linea(lx, ly, lx + u[0] * 3000, ly - u[1] * 3000); }
  ctx.setLineDash([]);
  /* la precisión de un móvil */
  const rm = MOVIL * k, conMovil = rm >= 5 && rm < Math.max(o.w, o.h);
  if (conMovil) { ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(238,240,255,.6)'; ctx.lineWidth = 1.2; circulo(lx, ly, rm); ctx.setLineDash([]); }
  /* los arcos */
  ctx.strokeStyle = tint; ctx.lineWidth = 1.7;
  D.m.sats.forEach((q, i) => { arco(q, D.m.rhos[i] - (real ? D.fix.b * FIS.C : 0)); ctx.stroke(); });
  fuente(11); if (conMovil && rm >= 34 && lx + rm * .72 + 12 + ctx.measureText(T.ui['cv.movil']).width < o.x + o.w - 8 && ly + rm * .72 + 22 < o.y + o.h - 4) cartel(T.ui['cv.movil'], lx + rm * .72 + 12, ly + rm * .72 + 12, TENUE);
  /* dónde estás y dónde te sitúa */
  const fx = X(D.fix.p[0], D.fix.p[1]), fy = Y(D.fix.p[0], D.fix.p[1]), lejos = Math.hypot(fx - lx, fy - ly);
  if (lejos > 9) { ctx.setLineDash([4, 4]); ctx.strokeStyle = hexA(MAL, .8); ctx.lineWidth = 1.3; linea(lx, ly, fx, fy); ctx.setLineDash([]); }
  punto(lx, ly, 4.2, '#eef0ff', FONDO);
  ctx.strokeStyle = MAL; ctx.lineWidth = 2.2; circulo(fx, fy, 8);
  const aqui = T.ui['cv.aqui'], fix = D.err < .01 ? T.ui['cv.bien'] : T.f.cvFix(unos(D.err));
  fuente(11.5); if (lejos > 26) cartel(aqui, lx + 13, ly + 15, TINTA);
  fuente(12.5, 600);
  const izq = fx + 19 + ctx.measureText(fix).width > o.x + o.w - 6;
  cartel(fix, izq ? fx - 17 : fx + 17, lejos > 26 ? fy : fy - 20, MAL, izq);
  ctx.restore();
  /* marco, escala y la hora que da el receptor */
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 1; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(o.x + .5, o.y + .5, o.w - 1, o.h - 1, 12); else ctx.rect(o.x + .5, o.y + .5, o.w - 1, o.h - 1); ctx.stroke();
  const bar = bonito(Math.min(D.lupa * .6, (o.w * .3) / k), [1, 2, 5], true), bw = bar * k, bx = o.x + 12, by = o.y + o.h - 12;
  ctx.strokeStyle = TINTA; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(bx, by - 5); ctx.lineTo(bx, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by - 5); ctx.stroke();
  fuente(11.5, 600); rotulo(largo(bar), bx + bw + 8, by, TINTA);
  fuente(11.5, real ? 600 : 500);
  const hora = real ? T.f.cvHora(lapso(D.dt)) : T.ui['cv.hora.bien'];
  if (ctx.measureText(hora).width < o.w - 28) cartel(hora, o.x + o.w - 13, o.y + 19, real ? MAL : TENUE, true);
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'relojes') { dibOrbita(); dibRelojes(); dibGrafica(); } else { dibCorte(); dibLupa(); }
}

/* ---------- interfaz: controles y lectura ---------- */
const rAltura = $('#r-altura'), rTiempo = $('#r-tiempo'), bPausa = $('#b-pausa'), lecturaEl = $('#lectura');
let CH_ORB = [], CH_T = [];
const seg = (sel, v) => { for (const b of $$(sel + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
function montarControles() {
  $('#orbitas').innerHTML = ORB.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.f.mayus(T.orbitas[o.id]))}</button>`).join('');
  $('#tiempos').innerHTML = TIEMPOS.map(o => `<button type="button" class="chipb" data-v="${o.id}" aria-pressed="false">${esc(T.tiempos[o.id])}</button>`).join('');
  CH_ORB = $$('#orbitas .chipb'); CH_T = $$('#tiempos .chipb');
  rAltura.min = ALTURA.min; rAltura.max = ALTURA.max; rAltura.step = ALTURA.paso;
  rTiempo.min = 0; rTiempo.max = TIEMPO.pasos;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
  root.classList.toggle('quieto', reduced);
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rAltura.value = Math.round(S.h); rTiempo.value = aMando(S.t); }
/* en las filas de fichas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
const elegidasALaVista = () => { for (const c of CH_ORB.concat(CH_T)) if (c.getAttribute('aria-pressed') === 'true') aLaVista(c); };
const tiempoNombre = () => (TIEMPOS.find(o => Math.abs(o.s - S.t) < 1e-6 * o.s) || {}).id;

function lectura() {
  if (S.vista === 'relojes') {
    const r = D.r, n = D.orb ? T.f.mayus(T.orbitas[D.orb]) : '', orbita = T.f.lecOrbita(largo(S.h * 1e3), F.fmtHM(D.per), F.fmtSpeed(D.v));
    if (Math.abs(r.neto * DIA * 1e6) < .05) return [T.f.lecIgual(n), T.f.lecPartesIgual(alDia(r.vel)), orbita];
    return [(r.neto > 0 ? T.f.lecGana : T.f.lecPierde)(alDia(r.neto), n), T.f.lecPartes(alDia(r.vel), alDia(r.grav)), orbita];
  }
  const corta = T.f.lecCorta(lapso(S.t), largo(FIS.C * D.dt));
  if (S.rx !== 'real') return [corta, T.f.lecPerfecto(unos(D.err)), T.f.lecAdelanto(lapso(D.dt))];
  return [D.err < .01 ? T.f.lecRealBien() : T.f.lecReal(unos(D.err)), T.f.lecAchaca(lapso(D.dt)), corta];
}
/* Lo que está en el dibujo y no en la lectura ni en los controles, para quien no lo ve: en la sala 1, a qué paso corre y qué dice la
   curva del resto de las alturas; en la 2, el círculo del móvil y, si la lectura no la da, la hora del receptor. Es lo mismo en
   todas las pantallas, aunque en alguna no quepa su rótulo. */
function soloDibujo() {
  if (S.vista === 'relojes') return [reduced ? T.f.masQuieto() : T.f.masPaso(lapso(SIM.dia)), T.f.masCurva(largo(Math.round(ALT.cruce) * 1e3), alDia(FIS.LEJOS))];
  return [T.f.masMovil(largo(MOVIL))].concat(S.rx === 'real' ? [] : T.f.masHora());
}
/* La primera frase es el titular: lo principal de la escena, con su cifra. Donde la lectura tiene tope de alto (las
   pantallas bajas y los pasos de aprieto), no se corta a media frase: detrás del titular van, por orden, las frases que
   caben enteras. Para quien usa un lector de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o
   porque solo lo dice el dibujo, va detrás de ella en un párrafo que no se ve (#lec-mas), sin repetir nada; y si el
   recorrido la retira, va ahí entera. */
let frases = [''], dibujadas = [];
const masEl = $('#lec-mas'), escribir = l => { txt($('#lec-t'), l[0]); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  let l = frases; escribir(l);
  if (sobra()) {
    l = [frases[0]];
    for (const f of frases.slice(1)) { escribir(l.concat(f)); if (!sobra()) l = l.concat(f); }
    escribir(l);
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
  if (S.vista === 'relojes') {
    const h = largo(S.h * 1e3);
    txt($('#o-altura'), h); rAltura.setAttribute('aria-valuetext', T.f.altura(h));
    for (const c of CH_ORB) { const on = c.dataset.v === D.orb; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  } else {
    const n = tiempoNombre();
    txt($('#o-tiempo'), lapso(S.t)); rTiempo.setAttribute('aria-valuetext', lapso(S.t));
    for (const c of CH_T) { const on = c.dataset.v === n; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
    seg('#s-rx', S.rx);
  }
  bPausa.classList.toggle('parado', S.pausa); bPausa.title = S.pausa ? T.ui['seguir.tip'] : T.ui['pausa.tip'];
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.className = v === 'relojes' ? 'mano' : '';
  if (v !== 'relojes') quitarPista();
  sincronizar(); derivar(); pintar(); measure(); recalc();
}
function enHora() { if (!reduced) { R.T = 0; R.d = 0; } S.dirty = true; }
function pausar(on) { S.pausa = !reduced && on; S.dirty = true; pintar(); medirDeCero(); }

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y lo que haga falta de ella, y los relojes empiezan en hora. Es un paseo: al abrirlo se aparta lo que
   había (S.mio), con los relojes del dibujo y la pausa, que vuelve al cerrarlo o al terminarlo; mientras dura no se guarda nada. */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, h: S.h, t: S.t, rx: S.rx, pausa: S.pausa, reloj: { T: R.T, d: R.d, ang: R.ang, gir: R.gir } }; enHora(); }
  S.paso = i;
  if (p.orb) { if (S.h !== ALT[p.orb]) { S.h = ALT[p.orb]; enHora(); } S.pausa = false; }
  if (p.t) S.t = SEG[p.t];
  if (p.rx) S.rx = p.rx;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, reloj, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 }); Object.assign(R, reloj);
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
/* a otra sala desde las pestañas o el teclado: si está abierto el recorrido, se acaba */
function irSala(v) { cerrarRecorrido(true); setVista(v); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash (#posicion&t=3600&rx=real), con lo de la
   sala que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las dos (todo): así, al
   volver o al recargar no se pierde nada. h: altura de la órbita, en kilómetros enteros, en la sala 1; t: segundos sin corregir, y
   rx: el receptor, en la 2. */
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v;
  if (en('relojes') && S.h !== ALT[ALTURA.inicial]) p.push('h=' + Math.round(S.h));
  if (en('posicion') && S.t !== SEG[TIEMPO.inicial]) p.push('t=' + S.t);
  if (en('posicion') && S.rx !== RECEPTORES[0]) p.push('rx=' + S.rx);
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Las alturas van de kilómetro en kilómetro y los tiempos, de milésima en milésima de segundo, igual en el mando, con el puntero y en un
   enlace. El valor que se lee como el de una órbita o un tiempo con nombre es el suyo, exacto: 20184 es GPS. Lo que se sale va al extremo. */
const exacto = (x, lista, tol) => { for (const v of lista) if (Math.abs(x - v) < tol) return v; return x; };
const alturaDe = h => exacto(Math.round(clamp(h, ALTURA.min, ALTURA.max)), Object.values(ALT), .5);
const tiempoDe = t => { const x = Math.round(clamp(t, TIEMPO.min, TIEMPO.max) * 1e3) / 1e3, n = TIEMPOS.find(o => lapso(o.s) === lapso(x)); return n ? n.s : x; };
/* lo que no existe, y lo de la otra sala, no cuenta. todo: viene de la memoria o del historial, con lo de las dos salas */
const num = s => /^-?\d+(\.\d+)?$/.test(s || '') ? +s : null;
function aplicar(o, todo) {
  const de = v => todo === true || o.vista === v, h = de('relojes') ? num(o.h) : null, t = de('posicion') ? num(o.t) : null;
  S.vista = o.vista; S.h = h === null ? ALT[ALTURA.inicial] : alturaDe(h); S.t = t === null ? SEG[TIEMPO.inicial] : tiempoDe(t);
  S.rx = de('posicion') && RECEPTORES.includes(o.rx) ? o.rx : RECEPTORES[0];
}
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
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); aplicar(o, !!suyo); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia y, en la sala 1, mientras los relojes corren: cada fotograma avanza el tiempo del
   dibujo, suma al reloj de órbita lo que adelanta o atrasa a la altura de ese momento y mueve el satélite. Con
   movimiento reducido no corre nada. */
function frame(t) {
  const paso = Math.min(.1, Math.max(0, (t - R.antes) / 1000)); R.antes = t;
  const vivo = !reduced && !document.hidden && S.vista === 'relojes' && !S.pausa;
  if (vivo) { const ds = paso * DIA / SIM.dia; R.T += ds; R.d += D.r.neto * ds; R.ang = (R.ang + TAU * ds / D.per) % TAU; R.gir = (R.gir + TAU * ds / FIS.DIA_SID) % TAU; }
  if (vivo || S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
function ponerH(h) { S.h = alturaDe(h); quitarPista(); sincronizar(); recalc(); }
function ponerT(t) { S.t = tiempoDe(t); sincronizar(); recalc(); }
/* la altura que señala el puntero: sobre la gráfica, la de su eje; sobre la órbita, la de su distancia al centro.
   Cerca de una órbita con nombre se queda en ella */
function alturaEn(e, zona) {
  const g = L.g, o = L.o, x = e.clientX, y = e.clientY;
  if (!zona) zona = x >= L.gx - 12 && x <= L.gx + L.gw + 12 && y >= g.y && y <= g.y + g.h ? 'g' : o && x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h ? 'o' : null;
  if (!zona) return null;
  const h = zona === 'g' ? (x - L.gx) / L.gw * ALTURA.max : (Math.hypot(x - L.ocx, y - L.ocy) / L.ok - FIS.RE) / 1e3;
  const tol = 5 * (zona === 'g' ? ALTURA.max / L.gw : 1e-3 / L.ok);
  return { zona, h: exacto(Math.round(clamp(h, ALTURA.min, ALTURA.max)), Object.values(ALT), tol) };
}
let arr = null;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || S.vista !== 'relojes') return;
  const q = alturaEn(e); if (!q) return;
  stage.setPointerCapture(e.pointerId); arr = { id: e.pointerId, zona: q.zona }; stage.classList.add('tira'); ponerH(q.h);
});
stage.addEventListener('pointermove', e => { if (arr && e.pointerId === arr.id) ponerH(alturaEn(e, arr.zona).h); });
function finArr(e) { if (arr && e.pointerId === arr.id) { arr = null; stage.classList.remove('tira'); } }
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

/* el control principal de cada sala (flechas arriba y abajo) y el paso a la órbita o al tiempo con nombre de al lado
   (izquierda y derecha) */
function principal(d, mucho) {
  if (S.vista === 'relojes') ponerH((Math.round(S.h / ALTURA.tecla) + d * (mucho ? 10 : 1)) * ALTURA.tecla);
  else ponerT(deMando(clamp(aMando(S.t) + d * (mucho ? 50 : 10), 0, TIEMPO.pasos)));
}
function secundario(d) {
  const rel = S.vista === 'relojes', lista = rel ? ORB.map(o => o.h) : TIEMPOS.map(o => o.s), x = rel ? S.h : S.t, e = rel ? 1e-6 : 1e-6 * x;
  const v = d > 0 ? lista.find(q => q > x + e) : lista.filter(q => q < x - e).pop();
  if (v == null) return;
  if (rel) ponerH(v); else ponerT(v);
}
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'relojes', 2: 'posicion' };
const cambiarRx = () => { S.rx = RECEPTORES[(RECEPTORES.indexOf(S.rx) + 1) % RECEPTORES.length]; recalc(); };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === ' ') { if (S.vista === 'relojes') pausar(!S.pausa); else cambiarRx(); }
  else if (k === '0') enHora();
  else if (k === 'ArrowUp' || k === 'ArrowDown') principal(k === 'ArrowUp' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') secundario(k === 'ArrowRight' ? 1 : -1);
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
bPausa.addEventListener('click', () => pausar(!S.pausa));
rAltura.addEventListener('input', () => ponerH(+rAltura.value));
rTiempo.addEventListener('input', () => ponerT(deMando(+rTiempo.value)));
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
alPulsar('#orbitas', id => ponerH(ALT[id]));
alPulsar('#tiempos', id => ponerT(SEG[id]));
alPulsar('#s-rx', v => { S.rx = v; recalc(); });
$('#b-enhora').addEventListener('click', enHora);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Lo primero que se puede hacer. Solo en la escena de partida, donde hay un satélite que arrastrar: quien llega por un enlace, o vuelve
   a donde lo dejó, ya sabe a qué viene. Se va con el primer cambio, o al rato, y no queda en la página */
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
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a pintar */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles(); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || estado(true) !== partida) quitarPista(true);
  setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
