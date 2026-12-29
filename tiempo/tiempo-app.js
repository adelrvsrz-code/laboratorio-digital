(function () {
'use strict';
const TAU = Math.PI * 2, L10 = Math.log10, ANO_S = 31557600;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Una fecha se
   escribe con la precisión con la que la publica su fuente: la que da en millones de años, con sus decimales (dec) y en el
   escalón de cada idioma (k, y sus palabras, u: «4 100 millones de años», «4.10 billion years»); la que da en años,
   redondeada a su paso. Un margen y un tramo de tiempo, con la unidad más legible (fmtTime, que cuenta en segundos). */
const F = BASEFMT(T.lang), prose = F.prose;
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
const dos = n => String(n).padStart(2, '0');
const cifra = (e, t) => F.num(e.ma != null ? (t / e.k).toFixed(e.dec) : String(Math.round(t / e.paso) * e.paso));
const tramo = anos => F.fmtTime(anos * ANO_S);
const redondo = (x, n) => Number(x.toPrecision(n));
/* un tramo que no es de ninguna fuente sino de una regla de tres (lo que vale un día del año comprimido, lo que abarca
   una tira): con tres cifras, que es con las que lo dicen los textos */
const tramo3 = anos => tramo(redondo(anos, 3));
/* un margen como parte de la fecha, con dos cifras que digan algo: «0,0035 %», «11 %» */
function parte(x) { const p = x * 100; return F.pct(x, p >= 9.5 ? 0 : Math.max(1, 1 - Math.floor(L10(p)))); }
const hace = (e, t) => T.f.hace(cifra(e, t), e.u);
/* lo que hace del suceso que sirve de principio en la sala 2. Comprimir pide una sola cifra, y si la fuente da un
   intervalo (o una edad mínima) se toma su centro, que no es una fecha de nadie: se dice con un «unos» */
const principio = o => o.centro && !o.min ? cifra(o, o.t) : T.f.unos(cifra(o, o.t));
const fechaDe = e => e.fecha.length === 3 ? T.f.fechaLarga(e.fecha[2], T.meses[e.fecha[1] - 1], e.fecha[0]) : String(e.fecha[0]);
/* cuándo fue un suceso, con todo lo que se sabe de su fecha. Un margen que no es simétrico se dice con sus dos
   extremos (la comparación deja pasar el último decimal de la suma y la resta). El de una cifra redonda no es de la
   fuente sino de su redondeo, y se dice así. Va en dos partes, la fecha y su duda, que la lectura separa: la fecha, en
   el titular, y la duda, en el detalle. Si la duda se puede decir en menos palabras, la tercera parte es esa. */
function partesDe(e) {
  if (e.fecha) return [T.f.conFecha(hace(e, e.t), fechaDe(e))];
  if (e.min) return [T.f.minimo(hace(e, e.joven))];
  if (!e.centro) return [T.f.entre(cifra(e, e.viejo), cifra(e, e.joven), e.u)];
  const mas = e.viejo - e.t, menos = e.t - e.joven, m = (mas + menos) / 2;
  if (Math.abs(mas - menos) > 1e-9 * e.t) return [hace(e, e.t), T.f.entre(cifra(e, e.viejo), cifra(e, e.joven), e.u)];
  if (e.red) return [hace(e, e.t), T.f.redondeo(tramo(m)), T.ui['lec.redonda']];
  return m > 0 ? [hace(e, e.t), T.f.margen(tramo(m), parte(m / e.t)), T.f.margenCorto(tramo(m))] : [hace(e, e.t)];
}
const cuando = e => partesDe(e).slice(0, 2).join(', ');
/* lo mismo en corto, para el rótulo de la línea y el buscador */
function corto(e) {
  if (e.fecha) return String(e.fecha[0]);
  if (e.min) return T.f.minimo(T.f.cvUno(cifra(e, e.joven), e.u));
  if (!e.centro) return T.f.cvEntre(cifra(e, e.viejo), cifra(e, e.joven), e.u);
  return T.f.cvUno(cifra(e, e.t), e.u);
}

/* ---------- datos ---------- */
/* «Hace» se cuenta desde hoy: el día en que se abre la página, o el del catálogo si el reloj del equipo va atrasado. */
const AHORA = (() => { const d = new Date(); return Math.max(TMP.anoDecimal(HOY), TMP.anoDecimal([d.getFullYear(), d.getMonth() + 1, d.getDate()])); })();
const TINTE = Object.fromEntries(REINOS.map(r => [r.id, r.tinte]));
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', FONDO = '#05081a';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'tiempo:estado';
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* los sucesos, del más antiguo al más reciente, con lo que hace de cada uno, cómo se escribe (k, u y dec) y su sitio en
   la línea (en log₁₀ de años): lv y lj, los extremos de su barra; lt, adonde apunta su guía: el valor central o, si la
   fuente no da uno, el medio de la barra */
const EV = SUCESOS.map(s => Object.assign({}, s, TMP.aAnos(s, AHORA))).sort((a, b) => b.t - a.t);
EV.forEach((e, i) => {
  e.i = i; e.lv = L10(e.viejo); e.lj = L10(e.joven); e.lt = e.centro ? L10(e.t) : (e.lv + e.lj) / 2;
  [e.k, e.u] = F.scaleOf(e.t, 'y'); if (e.ma != null) e.dec = F.decimalsIn(TMP.enMa(e), e.k / 1e6, e.dec); if (e.paso == null) e.paso = 1;
});
/* por id; sin prototipo, para que un enlace con s=constructor o o=toString no pase por suceso */
const DE = Object.assign(Object.create(null), Object.fromEntries(EV.map(e => [e.id, e])));
const reinoDe = t => [...REINOS].reverse().find(r => t <= r.desde) || REINOS[0];
const PER = PERIODOS.map(p => { const de = p.ma ? p.ma[0] * 1e6 : DE[p.de].t, a = p.ma ? p.ma[1] * 1e6 : p.a ? DE[p.a].t : 0; return { id: p.id, de, a, tinte: reinoDe(de).tinte }; });
const UNI = { ano: T.ui['unidad.ano'], dia: T.ui['unidad.dia'], hora: T.ui['unidad.hora'] };
const TODO = TMP.limitar(0, 99, EJE);                          /* la línea entera */

/* ---------- estado ---------- */
/* Sala 1: c y z, el centro de lo que se ve y las décadas que abarca (en log₁₀ de años). Sala 2: o, el suceso que
   hace de principio; u, la unidad en la que cabe todo; n0, la primera tira a la vista. sel: el suceso elegido. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  c: TODO.c, z: TODO.z, sel: null, o: ORIGENES[0], u: UNIDADES[0], n0: 0, asoma: false,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, dicho: '', voz: 0,   /* mio: lo del visitante mientras dura el recorrido */
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
const A = { on: false, c0: 0, z0: 0, c1: 0, z1: 0, t0: 0 };     /* el viaje de una vista de la línea a otra */
/* lo que se deduce del estado en la sala 2: T0, los años que hace del principio; niv, las tiras; n, las que caben */
const Q = { T0: 1, niv: [], n: 1 };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { d: null };                               /* dónde va el dibujo */
let HIT = [];                                        /* dónde está en pantalla cada suceso, para tocarlo */

/* ---------- modelo ---------- */
function derivar() {
  if (!DE[S.o]) S.o = ORIGENES[0];
  Q.T0 = DE[S.o].t; Q.niv = TMP.niveles(S.u);
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); if (S.listo) quitarPista(); guardarLuego(); medirDeCero(); }
/* lo que falta para el final, en segundos comprimidos, cuando ocurre algo de hace t años */
const resto = t => TMP.comprimir(t, Q.T0, Q.niv[0].L);
/* lleva la línea a otra vista; con `suave`, pasando por las intermedias */
function irA(c, z, suave) {
  const v = TMP.limitar(c, z, EJE);
  if (suave && !reduced && S.vista === 'linea' && S.listo) { A.c0 = S.c; A.z0 = S.z; A.c1 = v.c; A.z1 = v.z; A.t0 = performance.now(); A.on = true; }
  else { S.c = v.c; S.z = v.z; A.on = false; }
  recalc();
}
/* adonde va la línea: si está de viaje, su destino; si no, donde está. Lo que se pide con un botón o una tecla se
   cuenta desde ahí y no desde el punto por el que se pasa: así varias pulsaciones seguidas suman */
const destino = () => A.on ? { c: A.c1, z: A.z1 } : { c: S.c, z: S.z };
const verSuceso = (e, z) => irA(e.lt, Math.max(z || Math.min(destino().z, EJE.ir), (e.lv - e.lj) * 2.5), true);

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en tiempo-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y
   en filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira
   algo más (tiempo-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la
   acompañan en la lista de su sala. Al cambiar de tamaño, de vista o de parada se empieza de cero, y también tras
   cada cambio (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se
   afloja, para que la interfaz no baile. En la disposición baja la cartela del recorrido no va encima del dibujo
   sino a su derecha, en una columna que llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { linea: [230, 215, 200, 170], ano: [240, 225, 205, 170] };
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) root.classList.remove(...APRIETO);
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= MINIMO[S.vista][i]) return true; root.classList.add(c); });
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
  L.d = { x: G.xL, y: G.top, w: G.xR - G.xL, h: G.bot - G.top };
  if (hint) hint.style.top = Math.max(G.top + 4, G.bot - 34 - hint.offsetHeight) + 'px';      /* sobre la regla: los rótulos se reparten desde arriba y ahí abajo es donde menos hay */
  ajustarLectura();
  S.dirty = true;
}

/* ---------- dibujo ---------- */
const fuente = (px, peso, fam) => { ctx.font = `${peso || 500} ${px}px ${fam || FT}`; };
function rotulo(s, x, y, col, al, base) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = base || 'alphabetic'; ctx.fillText(s, x, y); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function punto(x, y, r, col, aro) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  if (aro) { ctx.strokeStyle = aro; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function caja(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }
/* el ancho de un texto con una fuente, medido una sola vez (hasta que llegan las tipografías de verdad) */
let ANCHOS = new Map();
function ancho(s, px, peso) { const k = px + '|' + peso + '|' + s; let w = ANCHOS.get(k); if (w === undefined) { fuente(px, peso); w = ctx.measureText(s).width; ANCHOS.set(k, w); } return w; }
/* Los sucesos en el orden en que se rotulan: por preferencia y, a igualdad, el más antiguo. El orden no depende de
   cuál está elegido: si dependiera, al elegir uno los rótulos cambiarían de carril y un segundo toque en el mismo
   punto ya no caería en él. Solo cuando el elegido se queda sin rótulo se reparte otra vez con él por delante. */
const porPreferencia = (a, b) => a.e.prio - b.e.prio || a.e.i - b.e.i;
function repartir(cosas, carriles, hueco) {
  const donde = TMP.colocar(cosas, carriles, hueco), i = S.sel ? cosas.findIndex(c => c.id === S.sel) : -1;
  return i < 0 || donde[S.sel] >= 0 ? donde : TMP.colocar([cosas[i]].concat(cosas.slice(0, i), cosas.slice(i + 1)), carriles, hueco);
}

/* Sala 1, la línea. El eje es el logaritmo de los años que hace: lo antiguo a la izquierda, y cada marca de la regla
   queda diez veces más atrás que la siguiente. Los fondos de color son los reinos. Cada suceso es una barra que va
   del extremo más antiguo de su fecha al más reciente, con su nombre encima; si su margen no llega a tres píxeles es
   un trazo. Los rótulos se reparten en carriles por orden de preferencia (TMP.colocar) y el que no cabe se queda en
   un punto sobre la regla. Una edad mínima se desvanece hacia lo antiguo. */
function dibLinea() {
  const o = L.d, w = o.w, Lg = S.c + S.z / 2, X = l => o.x + (Lg - l) / S.z * w, px = w / S.z;
  const yR = o.y + o.h - 24, y0 = o.y + 26, prieto = S.mob || o.h < 230;
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  /* los reinos */
  REINOS.forEach((r, i) => {
    const x0 = Math.max(o.x, X(L10(r.desde))), x1 = Math.min(o.x + w, i + 1 < REINOS.length ? X(L10(REINOS[i + 1].desde)) : 1e9);
    if (x1 <= x0) return;
    ctx.fillStyle = hexA(r.tinte, .06); ctx.fillRect(x0, o.y, x1 - x0, yR - o.y);
    if (x0 > o.x + 1) { ctx.strokeStyle = hexA(r.tinte, .28); ctx.lineWidth = 1; linea(Math.round(x0) + .5, o.y, Math.round(x0) + .5, yR); }
    fuente(13, 700, FD); const s = T.reinos[r.id];
    if (x1 - x0 >= ctx.measureText(s).width + 18) rotulo(s, x0 + 9, o.y + 16, hexA(r.tinte, .95));
  });
  /* la regla: una marca por década y, entre ellas, las de 2 a 9; las cifras, cada tantas décadas como haga falta
     para que no se pisen, y si hay sitio también en el 2 y en el 5 */
  fuente(11);
  const e0 = Math.floor(Lg - S.z) - 1, e1 = Math.ceil(Lg);
  const wMax = Math.max(...[e0 + 1, e1 - 1, Math.round(S.c)].map(e => ctx.measureText(F.withWord(10 ** clamp(e, 0, 10), 'y')).width)) + 16;
  const cada = Math.max(1, Math.ceil(wMax / px)), cifras = [];
  ctx.lineWidth = 1;
  for (let e = e0; e <= e1; e++) for (let m = 1; m <= 9; m++) {
    const x = X(e + L10(m)); if (x < o.x - 1 || x > o.x + w + 1) continue;
    const xr = Math.round(x) + .5;
    if (m === 1) { ctx.strokeStyle = 'rgba(255,255,255,.07)'; linea(xr, y0 - 4, xr, yR); }
    ctx.strokeStyle = m === 1 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.16)'; linea(xr, yR, xr, yR + (m === 1 ? 6 : 3));
    const cifraAqui = m === 1 ? ((e % cada) + cada) % cada === 0 : cada === 1 && ((m === 2 || m === 5) && px * .3 > wMax || m === 3 && px * .17 > wMax);
    if (cifraAqui && e >= 0) { const s = F.withWord(m * 10 ** e, 'y'), ws = ctx.measureText(s).width, x0 = clamp(x - ws / 2, o.x, o.x + w - ws); cifras.push({ s, x0, x1: x0 + ws, corre: Math.abs(x0 + ws / 2 - x) }); }
  }
  /* a la de un extremo la corre el borde: si así llega a la de al lado, no se escribe */
  cifras.sort((a, b) => a.corre - b.corre).forEach((c, i, l) => { c.va = !l.slice(0, i).some(q => q.va && c.x0 < q.x1 + 6 && q.x0 < c.x1 + 6); if (c.va) rotulo(c.s, c.x0, yR + 19, TENUE); });
  ctx.strokeStyle = 'rgba(255,255,255,.3)'; linea(o.x, yR + .5, o.x + w, yR + .5);
  /* una vida humana, para comparar */
  { const x = X(L10(VIDA)); if (x > o.x + 4 && x < o.x + w - 4) {
      ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(238,240,255,.3)'; linea(Math.round(x) + .5, y0 + 4, Math.round(x) + .5, yR); ctx.setLineDash([]);
      fuente(10.5); const s = T.ui['cv.vida'], ws = ctx.measureText(s).width; rotulo(s, x + 5 + ws > o.x + w ? x - 5 - ws : x + 5, yR - 6, 'rgba(238,240,255,.6)'); } }
  /* los sucesos a la vista, y sus carriles */
  const alto = prieto ? 31 : 36, carriles = Math.max(1, Math.floor((yR - 8 - y0) / alto));
  const vis = EV.filter(e => TMP.aLaVista(e, S)).map(e => {
    const xa = X(e.lv), xb = Math.max(X(e.lj), xa + 3), n = T.sucesos[e.id].n, sub = prieto ? '' : corto(e);
    const wn = ancho(n, 12.5, 600), wl = wn + (sub ? 9 + ancho(sub, 11.5, 400) : 0), lx = clamp(xa, o.x + 7, Math.max(o.x + 7, o.x + w - wl - 7));   /* 7 px: lo que sobresale la caja del suceso elegido */
    return { e, id: e.id, xa, xb, n, sub, wn, wl, lx, a: Math.min(xa, lx) - 3, b: Math.max(xb, lx + wl) + 3 };
  }).sort(porPreferencia);
  const donde = repartir(vis, carriles, 7);
  /* con la línea prieta los rótulos van sin fecha; el del suceso elegido la lleva si le cabe sin moverse de su sitio */
  { const v = prieto && S.sel ? vis.find(u => u.id === S.sel) : null, k = v ? donde[v.id] : -1;
    if (k >= 0) {
      const sub = corto(v.e), wl = v.wn + 9 + ancho(sub, 11.5, 400), b = Math.max(v.xb, v.lx + wl) + 3;
      if (v.lx + wl + 7 <= o.x + w && !vis.some(u => u !== v && donde[u.id] === k && u.a < b + 7 && u.b > v.a - 7)) { v.sub = sub; v.wl = wl; v.b = b; }
    } }
  HIT = [];
  ctx.save(); ctx.beginPath(); ctx.rect(o.x, o.y, w, o.h); ctx.clip();
  for (const v of vis) {                                        /* primero las guías y los puntos de la regla */
    const k = donde[v.id], col = TINTE[v.e.reino], xt = X(v.e.lt), sel = v.id === S.sel;
    if (k >= 0) { ctx.strokeStyle = hexA(col, sel ? .5 : .16); ctx.lineWidth = 1; linea(Math.round(xt) + .5, y0 + k * alto + 27, Math.round(xt) + .5, yR - 3); }
    punto(xt, yR + .5, k >= 0 ? 2.5 : 3.2, k >= 0 ? col : hexA(col, .85), FONDO);
    HIT.push({ id: v.id, e: v.e, xa: xt, xb: xt, x0: xt - 9, y0: yR - 10, x1: xt + 9, y1: yR + 12 });
  }
  for (const v of vis) {
    const k = donde[v.id]; if (k < 0) continue;
    const e = v.e, col = TINTE[e.reino], y = y0 + k * alto, sel = v.id === S.sel, bw = v.xb - v.xa;
    if (sel) { caja(v.a - 3, y - 2, v.b - v.a + 6, alto - 3, 8); ctx.fillStyle = hexA(col, .12); ctx.fill(); ctx.strokeStyle = hexA(col, .7); ctx.lineWidth = 1.2; ctx.stroke(); }
    if (e.min) { const cola = Math.min(70, Math.max(24, bw)), g = ctx.createLinearGradient(v.xa - cola, 0, v.xa, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, .5)); ctx.fillStyle = g; ctx.fillRect(v.xa - cola, y + 18, cola, 8); }
    if (bw <= 3.5) { ctx.fillStyle = col; ctx.fillRect(v.xa, y + 16, 2.4, 12); }
    else {
      caja(v.xa, y + 18, bw, 8, 4); ctx.fillStyle = hexA(col, .5); ctx.fill(); ctx.strokeStyle = hexA(col, .95); ctx.lineWidth = 1; ctx.stroke();
      if (e.centro && bw > 9) { ctx.fillStyle = '#eef0ff'; ctx.fillRect(X(L10(e.t)) - 1, y + 16, 2, 12); }
    }
    fuente(12.5, 600); rotulo(v.n, v.lx, y + 12, sel ? '#fff' : TINTA);
    if (v.sub) { fuente(11.5, 400); rotulo(v.sub, v.lx + v.wn + 9, y + 12, TENUE); }
    HIT.push({ id: v.id, rot: true, x0: v.a, y0: y - 2, x1: v.b, y1: y + alto - 3 });
  }
  ctx.restore();
}

/* Sala 2, las tiras. Todo lo que va del principio a hoy, en una regla uniforme. La primera tira es la unidad entera
   (un año, un día o una hora); cada una de las siguientes amplía el último trozo de la anterior, y un abanico las
   une. En cada tira, lo que falta para el final va de su largo, a la izquierda, a cero, a la derecha. Cada suceso se
   marca en todas las tiras en las que cae y se rotula en la más fina que lo contiene de las que están a la vista.
   Sobre cada tira, las duraciones. Si no caben todas las tiras, n0 dice cuál es la primera. */
function dibAno() {
  const o = L.d, niv = Q.niv, total = niv[0].L, w = o.w, prieto = S.mob || S.low;
  /* una tira necesita su cabecera (cab), un carril de rótulos y cuatro píxeles de aire; con sitio, dos carriles y más aire */
  const cab = 66, carril = 18, n = clamp(Math.floor(o.h / (prieto ? cab + carril + 4 : 112)), 1, niv.length); Q.n = n;
  const sel = S.sel ? DE[S.sel] : null;
  if (S.asoma) {                                               /* que la tira del suceso elegido quede a la vista */
    S.asoma = false; const dj = sel && sel.t <= Q.T0 ? TMP.nivelDe(resto(sel.t), niv) : -1;
    if (dj >= 0) S.n0 = dj < S.n0 ? dj : dj > S.n0 + n - 1 ? dj - n + 1 : S.n0;
  }
  const n0 = S.n0 = clamp(S.n0, 0, niv.length - n), bh = Math.min(o.h / n, 200);
  const carriles = Math.max(1, Math.floor((bh - cab - 4) / carril));
  ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  HIT = [];
  const dentro = EV.filter(e => e.t <= Q.T0 * (1 + 1e-12)).map(e => ({ e, rv: Math.min(resto(e.viejo), total), rj: resto(e.joven), rt: resto(e.t) }));
  for (const d of dentro) d.tira = clamp(TMP.nivelDe(d.rt, niv), n0, n0 + n - 1);
  for (let j = 0; j < n; j++) {
    const nv = niv[n0 + j], yb = o.y + j * bh, ys = yb + 36, hs = 12, X = r => o.x + w * (1 - r / nv.L);
    /* el abanico hacia la tira siguiente */
    if (j < n - 1) {
      const xt = Math.min(X(niv[n0 + j + 1].L), o.x + w - 2);
      ctx.beginPath(); ctx.moveTo(xt, ys + hs); ctx.lineTo(o.x + w, ys + hs); ctx.lineTo(o.x + w, yb + bh + 36); ctx.lineTo(o.x, yb + bh + 36); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,.03)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.1)'; ctx.lineWidth = 1; linea(xt, ys + hs, o.x, yb + bh + 36);
    }
    /* título, y el tiempo de verdad que abarca */
    fuente(13, 700, FD); const tit = n0 + j === 0 ? T.niveles.todo[nv.id] : T.niveles.ultimo[nv.id]; rotulo(tit, o.x, yb + 13, TINTA);
    { const xt = o.x + ctx.measureText(tit).width + 12; fuente(11.5); const s = T.f.abarca(n0 + j ? tramo3(Q.T0 * nv.L / total) : T.f.cvUno(principio(DE[S.o]), DE[S.o].u));   /* la primera, lo que hace del principio, con su cifra */ if (xt + ctx.measureText(s).width <= o.x + w) rotulo(s, o.x + w, yb + 13, TENUE, 'right'); }
    /* la tira y su regla */
    caja(o.x, ys, w, hs, 4); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
    fuente(10.5); ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1;
    const marca = (r, s, medio) => {
      const x = X(r), xr = Math.round(x) + .5; if (!medio) linea(xr, ys + hs, xr, ys + hs + 4);
      if (s) { const ws = ctx.measureText(s).width, xc = medio != null ? X(medio) : x; rotulo(s, clamp(xc - ws / 2, o.x, o.x + w - ws), ys + hs + 15, TENUE); }
    };
    if (nv.id === 'ano') { let dias = 0; TMP.MESES.forEach((dm, m) => { const r = nv.L - dias * TMP.DIA; dias += dm; marca(r, T.meses[m].slice(0, w / 12 >= 30 ? 3 : 1), r - dm * TMP.DIA / 2); const xr = Math.round(X(r)) + .5; linea(xr, ys + hs, xr, ys + hs + 4); }); }
    else {
      /* el paso de la regla es el más fino con el que sus rótulos no se pisan */
      const [n, pasos, rot] = nv.id === 'dia' ? [24, [2, 3, 6, 12], h => F.withUnit(h, 'h')] : nv.id === 's' ? [10, [1, 2, 5], d => F.withUnit(F.num((d / 10).toFixed(1)), 's')] : [60, [5, 10, 15, 30], m => F.withUnit(m, nv.id === 'hora' ? 'min' : 's')];
      const k = pasos.find(p => w * p / n >= ctx.measureText(rot(n)).width * 1.5 + 8) || n;   /* el último rótulo no sobresale: se corre medio ancho */
      for (let i = 0; i <= n; i += k) marca(nv.L - i * nv.L / n, rot(i));
    }
    /* las duraciones */
    fuente(10.5, 500);
    const puestos = [];
    for (const p of PER) {
      const ra = Math.min(resto(Math.min(p.de, Q.T0)), nv.L), rb = resto(p.a); if (p.a >= Q.T0 || rb >= nv.L) continue;
      const xa = X(ra), xb = X(rb); if (xb - xa < 3) continue;
      ctx.fillStyle = hexA(p.tinte, .95); ctx.fillRect(xa, ys - 6, xb - xa, 3);
      const s = T.periodos[p.id], ws = ctx.measureText(s).width; if (xb - xa < ws + 6) continue;
      /* el rótulo, centrado en su tramo; si ahí pisa a otro, a un lado */
      const va = Math.max(xa, o.x), vb = Math.min(xb, o.x + w), sitio = [(va + vb) / 2 - ws / 2, vb - ws - 4, va + 4].find(x => puestos.every(q => x + ws + 8 < q[0] || x > q[1] + 8));
      if (sitio == null) continue;
      puestos.push([sitio, sitio + ws]); rotulo(s, sitio, ys - 10, hexA(p.tinte, .95));
    }
    /* los sucesos de esta tira: su marca y, si es la suya, su rótulo */
    const aqui = dentro.filter(d => d.rj <= nv.L), rot = [];
    for (const d of aqui) {
      const e = d.e, col = TINTE[e.reino], xa = X(Math.min(d.rv, nv.L)), xb = Math.max(X(d.rj), xa + 2), es = e.id === S.sel;
      if (e.min) { const x0 = Math.max(o.x, xa - Math.min(70, Math.max(24, xb - xa))); if (xa > x0) { const g = ctx.createLinearGradient(x0, 0, xa, 0); g.addColorStop(0, hexA(col, 0)); g.addColorStop(1, hexA(col, .6)); ctx.fillStyle = g; ctx.fillRect(x0, ys - 2, xa - x0, hs + 4); } }   /* una edad mínima se desvanece hacia lo antiguo, como en la línea */
      ctx.fillStyle = xb - xa > 3.5 ? hexA(col, .6) : col; ctx.fillRect(xa, ys - 2, xb - xa, hs + 4);
      if (e.centro && xb - xa > 9) { ctx.fillStyle = '#eef0ff'; ctx.fillRect(X(d.rt) - 1, ys - 2, 2, hs + 4); }
      if (es) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.strokeRect(xa - 2, ys - 4, xb - xa + 4, hs + 8); }
      HIT.push({ id: e.id, e, xa, xb, x0: xa - 6, y0: ys - 8, x1: xb + 6, y1: ys + hs + 8 });
      /* el rótulo se mide siempre con el mismo peso: el del suceso elegido va en negrita, pero no por eso cambia de carril */
      if (d.tira === n0 + j && d.rt <= nv.L * (1 + 1e-9)) { const s = T.sucesos[e.id].n, ws = ancho(s, 12, 500), xt = X(d.rt), lx = clamp(xt - 6, o.x, o.x + w - ws); rot.push({ e, id: e.id, s, ws, xt, lx, a: lx - 2, b: lx + ws + 2 }); }
    }
    rot.sort(porPreferencia);
    const donde = repartir(rot, carriles, 8);
    for (const r of rot) {
      const k = donde[r.id]; if (k < 0) continue;
      const y = yb + cab + k * carril, es = r.id === S.sel, col = TINTE[r.e.reino], xg = clamp(r.xt, r.lx + 3, r.lx + r.ws - 3);
      ctx.strokeStyle = hexA(col, es ? .9 : .45); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(r.xt, ys + hs + 3); ctx.lineTo(r.xt, ys + hs + 6); ctx.lineTo(xg, y - 1); ctx.stroke();
      /* en negrita ocupa unos píxeles más: junto al borde se corre lo justo para no salirse del dibujo */
      const xl = es ? Math.max(o.x, Math.min(r.lx, o.x + w - ancho(r.s, 12, 700))) : r.lx;
      fuente(12, es ? 700 : 500); rotulo(r.s, xl, y + 12, es ? '#fff' : TINTA);
      HIT.push({ id: r.id, rot: true, x0: r.a, y0: y - 1, x1: r.b, y1: y + 16 });
    }
  }
  if (botonesTiras() ) pintarTiras();
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'linea') dibLinea(); else dibAno();
}

/* ---------- interfaz: controles y lectura ---------- */
const lecturaEl = $('#lectura'), lec = $('#lec'), lecT = $('#lec-t'), lecD = $('#lec-d'), acciones = $('#acciones'), pie = $('#pie');
let tirasVistas = '';
/* si ha cambiado lo que hay que decir en los botones de las tiras */
function botonesTiras() { const s = S.n0 + '/' + Q.n + '/' + Q.niv.length; if (s === tirasVistas) return false; tirasVistas = s; return true; }
function pintarTiras() {
  $('#tiras').hidden = Q.n >= Q.niv.length;
  $('#b-lejos').disabled = S.n0 <= 0; $('#b-cerca').disabled = S.n0 >= Q.niv.length - Q.n;
}
/* una opción con su color (--c): el de su punto y, cuando es la elegida, el de su relleno */
const opcion = (v, tinte, nombre) => `<button type="button" class="chipb" data-v="${v}" style="--c:${tinte}" aria-pressed="false"><i></i>${esc(nombre)}</button>`;
function montarControles() {
  $('#reinos').innerHTML = REINOS.map(r => opcion(r.id, r.tinte, T.reinos[r.id])).join('');
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(t.n)}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
}
const seg = (sel, v) => { for (const b of $$(sel + ' button')) b.setAttribute('aria-pressed', b.dataset.v === v); };
/* los botones se rehacen solo si cambian: si no, el que se acaba de pulsar perdería el foco del teclado */
let origenes = '';
function pintarOrigenes() {
  const ids = ORIGENES.includes(S.o) ? ORIGENES : ORIGENES.concat(S.o).sort((a, b) => DE[a].i - DE[b].i), s = ids.join();
  if (s !== origenes) { origenes = s; $('#origenes').innerHTML = ids.map(id => opcion(id, TINTE[DE[id].reino], T.sucesos[id].n)).join(''); }
  seg('#origenes', S.o);
}

/* la fecha comprimida de un instante al que le faltan r segundos para el final */
function comprimido(r) {
  const p = TMP.partes(r, S.u), hora = fino => (p.h + ':' + dos(p.min)) + (fino ? ':' + dos(p.s) : '');
  return S.u === 'ano' ? T.f.enAno(p.dia, T.meses[p.mes], hora(r < TMP.DIA)) : S.u === 'dia' ? T.f.enDia(hora(r < 3600)) : T.f.enHora(p.min, p.s);
}
/* dónde cae un suceso en la unidad comprimida: null si pasó antes del principio */
function caeEn(e) {
  if (e.id === S.o) return { principio: true };
  if (e.t > Q.T0) return null;
  const total = Q.niv[0].L, rv = Math.min(resto(e.viejo), total), rj = resto(e.joven), rt = resto(e.t);
  /* de una edad mínima solo se sabe el momento más tardío: pudo ser antes */
  if (e.min) return { tope: T.f.tope(comprimido(rj)), faltan: F.fmtTime(rj) };
  /* un momento y lo que falta para el final; el margen de una cifra redonda no es de la fuente y no se dice */
  if (e.centro && !e.min) return { uno: comprimido(rt), faltan: F.fmtTime(rt), margen: e.red ? 0 : (rv - rj) / 2 };
  /* un intervalo: sus dos momentos, salvo que comprimidos se escriban igual */
  const de = comprimido(rv), a = comprimido(rj);
  return de === a ? { uno: de, faltan: F.fmtTime(rt), margen: 0 } : { de, a };
}
/* Lo que dice el pie, en versiones de la más larga a la más corta (las frases de T.f que empiezan por «lec» son
   listas); ajustarLectura pone la más larga que cabe entera. En cada una, un salto de renglón separa el titular, que
   lleva la cifra, del detalle. */
function lectura() {
  const e = S.sel ? DE[S.sel] : null, n = e ? T.sucesos[e.id].n : '';
  if (S.vista === 'linea') {
    const v = destino(), fuera = e && !TMP.aLaVista(e, v);
    if (e && !fuera) { const [fecha, duda = '', breve = duda] = partesDe(e), frase = s => s && mayus(s) + '.'; return T.f.lecSuceso(n, fecha, frase(duda), T.cert[e.z][0], corto(e), frase(breve)); }
    /* Sin suceso elegido, o con uno que se ha quedado fuera, se dice lo que se ve; y, si no se ve ninguno, también. La
       regla sigue un poco más allá del suceso más antiguo, pero antes de él no hay nada que leer: ahí la vista empieza en
       ese suceso, y se dice con su cifra */
    const Lg = v.c + v.z / 2, viejo = 10 ** Lg, a = EV[0], nada = !EV.some(x => TMP.aLaVista(x, v));
    const de = viejo >= a.t ? T.f.cvUno(cifra(a, a.t), a.u) : F.withWord(redondo(viejo, 2), 'y'), hasta = F.withWord(redondo(Math.max(10 ** (Lg - v.z), EJE.min), 2), 'y');
    return fuera ? T.f.lecFuera(n, e.lt > v.c, de, hasta, nada) : nada ? T.f.lecVacia(de, hasta) : T.f.lecVista(de, hasta);
  }
  if (e) {
    const c = caeEn(e);
    if (!c) return T.f.lecAntes(n);
    if (c.principio) return T.f.lecPrincipio(n);
    if (c.tope) return T.f.lecCaeMin(n, c.tope, c.faltan);
    if (c.uno) return (c.margen > 0 ? T.f.lecCaeMargen(n, c.uno, c.faltan, F.fmtTime(c.margen)) : []).concat(T.f.lecCae(n, c.uno, c.faltan));
    return T.f.lecCaeEntre(n, c.de, c.a);
  }
  const o = DE[S.o], no = T.sucesos[o.id].n, ho = T.f.hace(principio(o), o.u), eq = s => tramo3(Q.T0 * s / Q.niv[0].L);
  return S.u === 'ano' ? T.f.lecAno(no, ho, eq(TMP.DIA), eq(3600), eq(1)) : S.u === 'dia' ? T.f.lecDia(no, ho, eq(3600), eq(60), eq(1)) : T.f.lecHora(no, ho, eq(60), eq(1));
}
/* La caja de la lectura tiene un alto fijo en cada disposición (tiempo-styles.css), para que el pie mida lo mismo con
   un suceso elegido que sin él y el dibujo no se mueva al elegir. Dentro va la versión más larga que cabe entera: ni
   más líneas que la caja ni, donde es una sola línea, más ancha. Si no cabe ni la más corta, se queda esa. */
let LEC = [''], lecClave = null;
function ajustarLectura() {
  const clave = LEC.join('\n') + '|' + root.className + '|' + lecturaEl.clientWidth + '|' + lecturaEl.clientHeight;
  if (clave === lecClave) return; lecClave = clave;
  lec.classList.remove('corta');
  for (const s of LEC) { const [t, d = ''] = s.split('\n'); txt(lecT, t); txt(lecD, d); if (lec.offsetHeight <= lecturaEl.clientHeight + 1 && lec.scrollWidth <= lec.clientWidth + 1) return; }
  lec.style.webkitLineClamp = Math.max(1, Math.floor((lecturaEl.clientHeight + 1) / (parseFloat(getComputedStyle(lec).lineHeight) || 19))); lec.classList.add('corta');
}

/* La lectura entera se le dice a quien usa un lector de pantalla cuando el cambio se asienta. La de antes se borra en el
   acto: en la región no puede quedar lo de un suceso que ya se ha soltado. Y a los cinco segundos se vacía, para que no
   quede en la página una segunda lectura escondida. Al abrir la página no se dice nada, que la lectura ya está ahí. */
function decir(frase) {
  if (frase === S.dicho) return;
  const voz = $('#live'); S.dicho = frase; clearTimeout(S.voz); txt(voz, '');
  if (S.listo) S.voz = setTimeout(() => { txt(voz, frase); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}

function pintar() {
  const e = S.sel ? DE[S.sel] : null;
  if (S.vista === 'linea') {
    const v = destino(), r = reinoDe(10 ** v.c), entera = Math.abs(v.z - TODO.z) < 1e-6;   /* con la línea entera a la vista no se está en ningún tramo */
    for (const c of $$('#reinos .chipb')) c.setAttribute('aria-pressed', !entera && c.dataset.v === r.id);
    root.style.setProperty('--tint', e && TMP.aLaVista(e, v) ? TINTE[e.reino] : r.tinte);
    $('#b-todo').disabled = $('#b-menos').disabled = entera; $('#b-mas').disabled = v.z <= EJE.zMin + 1e-9;
  } else {
    pintarOrigenes(); seg('#s-unidad', S.u); pintarTiras();
    root.style.setProperty('--tint', TINTE[DE[S.o].reino]);
  }
  acciones.hidden = !e; pie.classList.toggle('con-sel', !!e);
  $('#b-aqui').disabled = !e || e.id === S.o;
  LEC = lectura().map(mayus); ajustarLectura(); decir(LEC[0].replace('\n', ' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v;
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.className = v === 'linea' ? 'mano' : ''; stage.setAttribute('aria-label', v === 'linea' ? T.ui['escena.linea'] : T.ui['escena.ano']);
  if (v === 'ano') { S.asoma = true; Object.assign(S, destino()); A.on = false; quitarPista(true); }      /* si la línea iba de camino, ya ha llegado */
  derivar(); pintar(); measure(); recalc();
}
/* cambiar de sala a mano cierra el recorrido: su cartela contaría una sala que ya no se ve */
function irASala(v) { if (v !== S.vista) cerrarRecorrido(true); setVista(v); }
/* elige un suceso (o ninguno); con `ver`, lo trae a la vista */
function elegir(id, ver) {
  S.sel = id && DE[id] ? id : null;
  if (S.sel && ver) { if (S.vista === 'linea') return verSuceso(DE[S.sel]); S.asoma = true; }
  recalc();
}
/* el suceso anterior o el siguiente en el tiempo; sin ninguno elegido, el más cercano al centro de lo que se ve */
function vecino(d) {
  let e = S.sel ? EV[DE[S.sel].i + d] : null;
  const v = destino();
  if (!S.sel) e = S.vista === 'linea' ? EV.reduce((m, x) => Math.abs(x.lt - v.c) < Math.abs(m.lt - v.c) ? x : m) : DE[S.o];
  if (!e) return;
  S.sel = e.id;
  if (S.vista === 'ano') { S.asoma = true; return recalc(); }
  const Lg = v.c + v.z / 2;
  if (e.lt > Lg - v.z * .08 || e.lt < Lg - v.z * .92) irA(e.lt, v.z, true); else recalc();
}
function empezarAqui() {
  const id = S.sel; if (!id) return; cerrar(); if (S.vista !== 'ano') cerrarRecorrido(true);      /* que devuelve lo del visitante: lo elegido va detrás */
  S.o = id; S.n0 = 0; S.sel = null; if (S.vista === 'ano') recalc(); else setVista('ano');
}
/* acerca o aleja la línea con un botón o una tecla */
function acercar(f) { const v = TMP.acercar(destino(), f, EV, S.sel, EJE); irA(v.c, v.z, true); }
function ponTira(d) { S.n0 = clamp(S.n0 + d, 0, Math.max(0, Q.niv.length - Q.n)); recalc(); }

/* ---------- ficha y buscador ---------- */
const dFicha = $('#d-ficha'), dBuscar = $('#d-buscar'), q = $('#q'), res = $('#res');
const PRIMOS_BASE = $('#fi-primos').getAttribute('href');                    /* la dirección de «Todos somos primos», que pone el ensamblado */
const ABUELOS_BASE = $('#fi-abuelos').getAttribute('href');                  /* y la de «El árbol que no cabe» */
const CO2_BASE = $('#fi-co2').getAttribute('href');                          /* y la de «Cuánto tarda en irse el CO₂» */
const MIENTRAS_BASE = $('#fi-mientras').getAttribute('href');                /* y la de «Mientras tanto» */
const MIRADA_BASE = $('#fi-mirada').getAttribute('href');                    /* y la de «Qué verían hoy de nosotros» */
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
function cerrar() { for (const d of $$('dialog[open]')) d.close(); }
function pintarFicha() {
  const e = DE[S.sel]; if (!e) return dFicha.close();
  const t = T.sucesos[e.id], z = T.cert[e.z], c = caeEn(e), o = T.sucesos[S.o].n;
  dFicha.style.setProperty('--tint', TINTE[e.reino]);
  txt($('#fi-reino'), T.reinos[e.reino]); txt($('#fi-tit'), t.n);
  $('#fi-cz').innerHTML = `<b>${esc(z[0])}</b>${esc(z[1])}`;
  const nota = e.red ? T.ui['ficha.red'] : e.min ? T.ui['ficha.min'] : !e.centro ? T.ui['ficha.sincentro'] : '';
  $('#fi-cuando').innerHTML = esc(mayus(cuando(e))) + '.' + (nota ? `<small>${esc(nota)}</small>` : '');
  txt($('#fi-como'), prose(t.d));
  $('#fi-fuente-t').hidden = $('#fi-fuente').hidden = !t.f; txt($('#fi-fuente'), t.f || '');
  txt($('#fi-comp'), !c ? T.f.fichaAntes(o) : c.principio ? T.f.lecPrincipio(t.n)[0] : c.tope ? T.f.fichaCompMin(o, UNI[S.u], c.tope, c.faltan)
    : !c.uno ? T.f.fichaCompEntre(o, UNI[S.u], c.de, c.a) : c.margen > 0 ? T.f.fichaCompMargen(o, UNI[S.u], c.uno, c.faltan, F.fmtTime(c.margen)) : T.f.fichaComp(o, UNI[S.u], c.uno, c.faltan));
  $('#fi-prev').disabled = e.i === 0; $('#fi-next').disabled = e.i === EV.length - 1; $('#fi-aqui').disabled = e.id === S.o;
  /* en los de historia escrita, quién había a la vez en otros lugares y el botón a ese año de «Mientras tanto», que da las dos
     cosas al ensamblar (A_LA_VEZ, de mientras-partes.js) */
  const vez = Object.prototype.hasOwnProperty.call(A_LA_VEZ, e.id) ? A_LA_VEZ[e.id] : null;
  $('#fi-vez-t').hidden = $('#fi-vez').hidden = $('#fi-mundo').hidden = !vez;
  if (vez) { txt($('#fi-vez'), vez.d); txt($('#fi-mientras'), prose(T.f.fichaMundo(vez.a, vez.ca))); $('#fi-mientras').href = MIENTRAS_BASE + '#' + vez.y + '&e=' + e.id; }
  /* lo que «Todos somos primos» enseña de ese momento, si hay algo */
  const p = Object.prototype.hasOwnProperty.call(PRIMOS, e.id) ? PRIMOS[e.id] : '';
  $('#fi-otra').hidden = !p; if (p) $('#fi-primos').href = PRIMOS_BASE + '#' + p;
  /* y lo que enseña «El árbol que no cabe»: a cuántas generaciones queda y cuántos puestos tiene ahí un árbol genealógico */
  const g = Object.prototype.hasOwnProperty.call(ABUELOS, e.id) ? ABUELOS[e.id] : 0;
  $('#fi-arbol').hidden = !g; if (g) { txt($('#fi-abuelos'), T.f.fichaArbol(g, F.fmtCount(2 ** g))); $('#fi-abuelos').href = ABUELOS_BASE + '#cuenta&g=' + g; }
  /* y «Cuánto tarda en irse el CO₂»: cuánto quedará del que se suelte hoy dentro de otro tanto. Las tipografías no traen el
     dos de «CO₂»: va como subíndice */
  const c2 = Object.prototype.hasOwnProperty.call(CO2, e.id) ? CO2[e.id] : 0;
  $('#fi-gas').hidden = !c2; if (c2) { $('#fi-co2').innerHTML = '<span>' + esc(T.f.fichaCo2(F.withWord(c2, 'y'))).replace('₂', '<sub>2</sub>') + '</span>'; $('#fi-co2').href = CO2_BASE + '#pulso&t=' + c2; }
  /* y «Qué verían hoy de nosotros»: por dónde va hoy la luz que salió entonces de aquí. Solo en los sucesos que aquella enseña,
     los de desde que hay sistema solar, que da ella al ensamblar (LUZ_HOY, de mirada-partes.js) */
  const luz = LUZ_HOY.includes(e.id);
  $('#fi-luz').hidden = !luz; if (luz) $('#fi-mirada').href = MIRADA_BASE + '#luz&suceso=' + e.id;
}
function abrirFicha() { if (!S.sel) return; pintarFicha(); abrir('#d-ficha'); }
/* lo que se teclea y los nombres, igualados para compararlos: sin tildes, en minúsculas y con las comillas y los apóstrofos
   rectos, que un teclado los escribe de una forma y un teléfono de otra */
const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d\u00ab\u00bb]/g, '"').toLowerCase();
function buscar() {
  const k = llano(q.value.trim()), lista = EV.filter(e => !k || llano(T.sucesos[e.id].n).includes(k));
  res.innerHTML = lista.length ? lista.map(e => `<li><button type="button" data-v="${e.id}"><span>${esc(T.sucesos[e.id].n)}</span><small>${esc(corto(e))}</small></button></li>`).join('') : `<li class="nada">${esc(T.ui['buscar.nada'])}</li>`;
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su escena. Lo que el visitante tenía en las dos salas se guarda aparte mientras dura (S.mio), y vuelve al
   cerrarlo, a mitad o al final */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = Object.assign({ vista: S.vista, sel: S.sel, o: S.o, u: S.u, n0: S.n0 }, destino()); }
  S.paso = i;
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); cerrar(); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
  S.sel = p.sel || null;
  if (p.vista === 'ano') { S.o = p.o; S.u = p.u; S.n0 = 0; setVista('ano'); return; }
  const antes = S.vista === 'linea';
  if (!antes) setVista('linea'); else { measure(); }
  const e = p.sel && DE[p.sel];
  if (e) irA(e.lt, p.z, antes); else irA(TODO.c, TODO.z, antes);
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 }); A.on = false;
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. s: el suceso elegido. Sala 1: c y z, el
   centro y el ancho de lo que se ve. Sala 2: o, el principio; u, la unidad; n, la primera tira. Los identificadores no se
   traducen.
   En el hash va solo lo de la sala que se ve (#ano&s=escritura&o=sapiens): un enlace lleva a una escena, y lo puesto en la
   otra sala se la cambiaría a quien lo abre sin que nada se lo diga. El de las dos salas (todo) va en localStorage y con la
   entrada del historial, que no se comparte: así, al volver o al recargar no se pierde nada. Un enlace con lo de las dos,
   como los de antes, se lee entero; lo que le falta o no vale lo pone la escena de partida, y la dirección pasa a decir lo
   que se ve. */
const mil = x => String(Math.round(x * 1000) / 1000);
function estado(todo) {
  const p = [S.vista], v = destino(), va = sala => todo || sala === S.vista;
  if (S.sel) p.push('s=' + S.sel);
  if (va('linea') && (Math.abs(v.z - TODO.z) > 1e-6 || Math.abs(v.c - TODO.c) > 1e-6)) p.push('c=' + mil(v.c), 'z=' + mil(v.z));
  if (va('ano')) {
    if (S.o !== ORIGENES[0]) p.push('o=' + S.o);
    if (S.u !== UNIDADES[0]) p.push('u=' + S.u);
    if (S.n0) p.push('n=' + S.n0);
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
function aplicar(o) {
  const z = +o.z, c = o.c != null ? +o.c : DE[o.s] ? DE[o.s].lt : NaN, v = o.z != null && isFinite(c) && isFinite(z) ? TMP.limitar(c, z, EJE) : TODO;   /* sin centro, el del suceso elegido */
  S.c = v.c; S.z = v.z; A.on = false;
  S.sel = DE[o.s] ? o.s : null;
  S.o = DE[o.o] ? o.o : ORIGENES[0];
  S.u = UNIDADES.includes(o.u) ? o.u : UNIDADES[0];
  S.n0 = o.n != null && +o.n >= 0 && +o.n < 5 ? Math.round(+o.n) : 0;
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
/* lo que pide la dirección: lo que esta entrada del historial guardó de las dos salas o, si se llega de fuera, su hash */
const deLaDireccion = () => leer(typeof history.state === 'string' ? history.state : '') || leer(location.hash.slice(1));
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = deLaDireccion(); if (!s || s === S.hash) return;
  if (o) { cerrar(); cerrarRecorrido(true); aplicar(o); setVista(S.vista); }      /* un enlace que llega cierra lo que tape lo que trae */
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Se redibuja cuando algo cambia y mientras la línea viaja de una vista a otra. Con movimiento reducido no viaja: salta. */
const suave = s => s * s * (3 - 2 * s);
function frame(t) {
  if (A.on) {
    const s = (t - A.t0) / EJE.ms;
    if (s >= 1) { S.c = A.c1; S.z = A.z1; A.on = false; pintar(); }
    else { const k = suave(Math.max(0, s)); S.c = A.c0 + (A.c1 - A.c0) * k; S.z = A.z0 * (A.z1 / A.z0) ** k; }
    S.dirty = true;
  }
  if (S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* Un dedo o el ratón arrastran la línea; dos dedos la acercan o la alejan sin soltar lo que hay entre ellos; un toque
   sin arrastre elige el suceso que hay debajo, y si ya estaba elegido abre su ficha. El toque se atiende al levantar
   el dedo. */
const dedos = new Map(); let gesto = null, atendido = 0;                      /* atendido: cuándo atendió el visor el último toque */
/* Qué suceso hay en un punto. Si ahí hay un rótulo, el suyo: los rótulos no se pisan, ni entre ellos ni con las marcas.
   Entre marcas, la que quede más cerca; a igualdad, la más estrecha, que es la difícil de tocar, y luego la de más
   preferencia. El suceso elegido lleva ventaja, para que un segundo toque abra su ficha aunque no caiga en el mismo
   píxel: gana si no queda mucho más lejos que la mejor (6 px con el dedo; 2 con el ratón o el lápiz, que apuntan fino)
   y, con el ratón, si además no es más ancho que ella. Así se puede elegir la marca de al lado y, con el ratón, la
   marca fina que cae dentro de la barra del elegido. */
function tocado(x, y, fino) {
  const en = HIT.filter(h => x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1); if (!en.length) return null;
  const rot = en.find(h => h.rot); if (rot) return rot.id;
  const lejos = h => Math.max(h.xa - x, x - h.xb, 0), largo = h => h.xb - h.xa;
  const mejor = en.sort((a, b) => lejos(a) - lejos(b) || largo(a) - largo(b) || a.e.prio - b.e.prio || a.e.i - b.e.i)[0], suyo = en.find(h => h.id === S.sel);
  return suyo && lejos(suyo) - lejos(mejor) <= (fino ? 2 : 6) && (!fino || largo(suyo) - largo(mejor) <= 2) ? suyo.id : mejor.id;
}
function empezarGesto() {
  const p = [...dedos.values()];
  if (p.length === 1) gesto = { x: p[0].x, y: p[0].y, c: S.c, z: S.z, movido: gesto ? gesto.movido : false };
  else if (p.length >= 2) { const mx = (p[0].x + p[1].x) / 2; gesto = { dos: true, d: Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)), z: S.z, a: (mx - L.d.x) / L.d.w, l: S.c + S.z / 2 - (mx - L.d.x) / L.d.w * S.z, movido: true }; }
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
    if (S.vista !== 'linea') return;
    const z = TMP.limitar(S.c, gesto.z * gesto.d / Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)), EJE).z, a = ((p[0].x + p[1].x) / 2 - L.d.x) / L.d.w;
    irA(gesto.l + a * z - z / 2, z);
  } else if (!gesto.dos) {
    const dx = e.clientX - gesto.x;
    if (!gesto.movido && Math.hypot(dx, e.clientY - gesto.y) < 6) return;
    gesto.movido = true;
    if (S.vista === 'linea') { stage.classList.add('tira'); irA(gesto.c + dx / L.d.w * gesto.z, gesto.z); }
  }
});
function finGesto(e) {
  if (!dedos.has(e.pointerId)) return;
  dedos.delete(e.pointerId); stage.classList.remove('tira');
  if (dedos.size) return empezarGesto();
  const g = gesto; gesto = null;
  if (!g || g.movido || e.type === 'pointercancel') return;
  const f = document.activeElement; if (f && f !== body) f.blur();           /* lo que haría el «mousedown» que se anula más abajo */
  const id = tocado(e.clientX, e.clientY, e.pointerType !== 'touch');
  if (id && id === S.sel) abrirFicha(); else elegir(id);
  atendido = performance.now();
}
stage.addEventListener('pointerup', finGesto); stage.addEventListener('pointercancel', finGesto);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede no estar ya
   el visor: está la ficha que el toque acaba de abrir, o el pie, que crece con los botones del suceso recién elegido.
   Ese click cerraría la ficha, si cae fuera de su caja, o pulsaría el botón o el enlace que quedara debajo; el
   mousedown movería el foco y dejaría resaltado lo que hubiera bajo el dedo. El visor ya ha atendido el toque, así
   que anula lo que el navegador iba a mandar detrás («preventDefault» en el «touchend»). Por si un navegador no hace
   caso, el click que llegue sin otro toque de por medio y no caiga en el visor se descarta. Atender el toque en un
   «click» del visor ahorraría todo esto, pero quita la ayuda que el navegador da al dedo que cae junto a un botón. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);
let rueda = 0;
stage.addEventListener('wheel', e => {
  e.preventDefault(); quitarPista();
  if (S.vista === 'linea') { const o = L.d, Lg = S.c + S.z / 2, a = clamp((e.clientX - o.x) / o.w, 0, 1), l = Lg - a * S.z, z = TMP.limitar(S.c, S.z * Math.exp(clamp(e.deltaY, -120, 120) * .0022), EJE).z; irA(l + a * z - z / 2, z); }
  else if (Math.abs(e.deltaY) > 4 && performance.now() - rueda > 260) { rueda = performance.now(); ponTira(e.deltaY > 0 ? 1 : -1); }
}, { passive: false });

const VISTA_TECLA = { 1: 'linea', 2: 'ano' };
addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { if ($('dialog[open]')) cerrar(); else if (S.paso >= 0) cerrarRecorrido(); else elegir(null); return; }
  if (dFicha.open && (k === 'ArrowLeft' || k === 'ArrowRight') && !e.ctrlKey && !e.metaKey && !e.altKey) { vecino(k === 'ArrowRight' ? 1 : -1); pintarFicha(); e.preventDefault(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || tag === 'input') return;
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irASala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') vecino(k === 'ArrowRight' ? 1 : -1);
  else if (k === 'ArrowUp' || k === 'ArrowDown') { if (S.vista === 'linea') acercar(k === 'ArrowUp' ? 1 / 1.5 : 1.5); else ponTira(k === 'ArrowDown' ? 1 : -1); }
  else if (k === '+' || k === '=' || k === '-') { if (S.vista === 'linea') acercar(k === '-' ? 1.5 : 1 / 1.5); }   /* «=» es el «+» sin mayúsculas en muchos teclados */
  else if (k === 'Enter') abrirFicha();
  else if (k === 'o') empezarAqui();
  else if (k === 'u') { if (S.vista !== 'ano') cerrarRecorrido(true); S.u = UNIDADES[(UNIDADES.indexOf(S.u) + 1) % UNIDADES.length]; S.n0 = 0; S.asoma = true; if (S.vista === 'ano') recalc(); else setVista('ano'); }
  else if (k === 't') { if (S.vista === 'linea') irA(TODO.c, TODO.z, true); else irASala('linea'); }
  else if (k === 'b' || k === '/') abrirBuscador();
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
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.v) f(b.dataset.v); }); }
alPulsar('#reinos', id => { const i = REINOS.findIndex(r => r.id === id), a = L10(Math.min(REINOS[i].desde, EJE.max)), b = i + 1 < REINOS.length ? L10(REINOS[i + 1].desde) : L10(EJE.min); irA((a + b) / 2, (a - b) * 1.12, true); });
alPulsar('#origenes', id => { S.o = id; S.n0 = 0; S.asoma = true; recalc(); });
alPulsar('#s-unidad', v => { S.u = v; S.n0 = 0; S.asoma = true; recalc(); });
alPulsar('#res', id => { cerrar(); elegir(id, true); });
function abrirBuscador() { q.value = ''; buscar(); abrir('#d-buscar'); q.focus(); }
q.addEventListener('input', buscar);
q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('button', res); if (b) b.click(); e.preventDefault(); } });
$('#b-todo').addEventListener('click', () => irA(TODO.c, TODO.z, true));
$('#b-mas').addEventListener('click', () => acercar(1 / 1.6));
$('#b-menos').addEventListener('click', () => acercar(1.6));
$('#b-lejos').addEventListener('click', () => ponTira(-1));
$('#b-cerca').addEventListener('click', () => ponTira(1));
$('#b-ficha').addEventListener('click', abrirFicha);
$('#b-aqui').addEventListener('click', empezarAqui);
$('#b-quitar').addEventListener('click', () => elegir(null));
$('#fi-prev').addEventListener('click', () => { vecino(-1); pintarFicha(); });
$('#fi-next').addEventListener('click', () => { vecino(1); pintarFicha(); });
$('#fi-aqui').addEventListener('click', empezarAqui);
$('#fi-ver').addEventListener('click', () => { const id = S.sel; cerrar(); if (S.vista !== 'linea') { cerrarRecorrido(true); S.sel = id; setVista('linea'); } verSuceso(DE[id], EJE.ir); });
$('#b-buscar').addEventListener('click', abrirBuscador);
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
/* Una ventana se cierra al pulsar fuera de ella, y «fuera» se mide con su caja, no con el destino del click: el hueco
   entre dos párrafos y el relleno de la ventana también son la ventana, y soltar fuera una selección de texto que
   empezó dentro no es pulsar fuera. Hace falta que caigan fuera las dos cosas, donde se aprieta y donde se suelta. */
{
  const enCaja = (d, e) => { const r = d.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  let fuera = false;
  for (const d of $$('dialog')) {
    d.addEventListener('pointerdown', e => { fuera = e.target === d && !enCaja(d, e); });
    d.addEventListener('click', e => { if (e.target === d && fuera && !enCaja(d, e)) d.close(); fuera = false; });
  }
}

/* ---------- pista inicial ---------- */
/* La pista dice cómo empezar con la línea entera, así que solo sale en esa escena, sin enlace y sin nada elegido. Se va con el
   primer cambio (recalc) o a los doce segundos y, al salir de la sala, en el acto. */
let hint = $('#hint');
function quitarPista(ya) { if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; } h.classList.add('off'); setTimeout(() => h.remove(), 800); }

/* ---------- arranque ---------- */
addEventListener('resize', measure);
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, los botones del suceso elegido, el
   aviso de idioma al cerrarlo): cuando pasa, se vuelve a medir */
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
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { ANCHOS = new Map(); lecClave = null; measure(); });
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { ANCHOS = new Map(); lecClave = null; ajustarLectura(); S.dirty = true; });
(function start() {
  montarControles();
  const pide = location.hash.slice(1); let o = deLaDireccion();
  if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o); if (pide || estado(true) !== VISTAS[0]) quitarPista(true);
  setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
