(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mezcla = (a, b, f) => a + (b - a) * f;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement, body = document.body;
const calma = matchMedia('(prefers-reduced-motion: reduce)');
/* Las tipografías no traen el dos de «CO₂»: todo texto que va al documento lo lleva como subíndice. txt escribe solo si el
   texto ha cambiado */
const rico = s => esc(s).replace(/₂/g, '<sub>2</sub>');
const escrito = new WeakMap();
const txt = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.innerHTML = rico(s); } };

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. */
const F = BASEFMT(T.lang), prose = F.prose;
const ent = x => F.fixed(x, 0), anos = n => F.withWord(n, 'y'), mayus = s => s[0].toUpperCase() + s.slice(1);
/* cuántas células, a partir de billones, con las cifras que da el censo (tres; en los totales, dos) */
const cuantas = (n, cifras = 3) => F.fmtCount(Number((n * 1e12).toPrecision(cifras)));
/* un peso, a partir de kilos: con un decimal o, por debajo del kilo, en gramos con dos cifras */
const peso = kg => kg >= 1 ? F.withUnit(F.sig(Math.round(kg * 10) / 10, 3), 'kg') : F.withUnit(ent(Number((kg * 1000).toPrecision(2))), 'g'), kilos = kg => F.withUnit(ent(kg), 'kg');
/* una parte de cien: con un decimal si no llega a diez; la que ni así se ve, como menor que la primera que se ve */
const porc = x => x >= 9.95 ? F.pct(x / 100) : x >= .05 ? F.pct(x / 100, 1) : '< ' + F.pct(.001, 1);
/* qué parte sigue ahí, entera; ni «100 %» si falta alguna ni «0 %» si queda alguna */
const sigue = f => f > 0 && f < .005 ? '< ' + F.pct(.01) : f < 1 && f >= .995 ? '> ' + F.pct(.99) : F.pct(f);

/* ---------- datos ---------- */
/* cada parte tiene el color de su grupo; lo apagado es lo que se ha renovado */
const COL = {
  rojos: '#ff7d6e', sangre: '#ffc2b0', musculo: '#e884ea', grasa: '#ffd166', cerebro: '#5ee0ff', organos: '#b794f6', corazon: '#ff5c8a', otras: '#8394dc',
  liquido: '#2f4a86', solido: '#e6eaff', bacterias: '#7ee8a2', apagado: '#1d2750',
};
const TINTE = { censo: COL.rojos, queda: COL.cerebro };                               /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.95)', TENUE = 'rgba(160,169,210,.98)', REJA = 'rgba(255,255,255,.1)', RAYA = 'rgba(255,255,255,.42)', AMBAR = '#ffd166';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'cuerpo:estado';
/* los catálogos, sin prototipo, para validar lo que trae un enlace */
const porId = l => { const o = Object.create(null); for (const x of l) o[x.id] = x; return o; };
const PARTE = porId(PARTES), MODO = porId(MODOS.map(id => ({ id }))), MOMENTO = porId(TIEMPOS), FICHA = porId(Object.keys(CERTEZA).map(id => ({ id })));
/* los totales, contados y pesados: de todas, de las que tienen núcleo y de las que no */
const suma = (l, k) => l.reduce((s, p) => s + p[k], 0), total = l => ({ contar: suma(l, 'n'), pesar: suma(l, 'kg') });
const TODO = total(PARTES), CON = total(PARTES.filter(p => p.nucleo !== false)), SIN = total(PARTES.filter(p => p.nucleo === false));
const colDe = id => COL[id] || (PARTE[id] ? COL[PARTE[id].g] : id === 'fuera' ? '#5b7bd0' : '#fff'), hueca = id => id in PARTE && !PARTE[id].v;

/* El eje del tiempo de la sala 2: de los días que hace a la fracción del ancho, y al revés. La infancia tiene su sitio, al
   principio, y hoy el suyo, al final */
const LOG = Math.log10(EJE.max);
const aEje = d => d === Infinity ? EJE.nino : d < 1 ? 1 - (1 - EJE.hasta) * d : EJE.hasta - (EJE.hasta - EJE.desde) * Math.log10(d) / LOG;
const deEje = u => u >= EJE.hasta ? (1 - u) / (1 - EJE.hasta) : 10 ** ((EJE.hasta - u) / (EJE.hasta - EJE.desde) * LOG);
const PASOS = TIEMPOS.map(t => aEje(t.d)), ULTIMO = TIEMPOS.length - 1;
/* hasta dónde se puede mirar atrás con esa edad, en días, y el primer momento del mando que cabe (el 0 es la infancia) */
const limite = edad => Math.max(1, edad - EDAD.crece) * CUE.ANO, primero = edad => TIEMPOS.findIndex(t => t.d <= limite(edad) + .5);
const cercano = u => { const p = primero(S.edad); let m = 0; for (let i = p; i <= ULTIMO; i++) if (Math.abs(PASOS[i] - u) < Math.abs(PASOS[m] - u)) m = i; return m; };
/* el momento al que corresponde un punto del eje: Infinity en la infancia; entre ella y lo más lejos que se puede mirar no hay
   nada, así que cada mitad va con su lado */
const diasEn = u => { const lejos = aEje(limite(S.edad)); return u < (EJE.nino + lejos) / 2 ? Infinity : Math.min(limite(S.edad), deEje(Math.max(u, lejos))); };
/* qué parte de las células de una clase sigue ahí desde hace d días; null si nadie lo ha medido */
function quedan(p, modo, d, i = 1) {
  if (d === 0) return 1; if (d === Infinity) return modo === 'pesar' && 'ninokg' in p ? p.ninokg : p.nino;
  return CUE.queda(CUE.dura(p, modo), d, i);
}
/* el cuerpo entero: de cada cien, las que siguen (con las duraciones cortas, centrales y largas) y las que no se han medido */
const entero = (modo, d) => d === 0 ? { q: [100, 100, 100], sin: 0 } : d === Infinity ? CUE.infancia(PARTES, modo) : CUE.cuerpo(PARTES, modo, d);
/* la misma cuenta como se lee: de cada cien o, si son muy pocas, de cada mil */
function cuenta(c) { const base = c.q[1] < 1.5 ? 1000 : 100, r = x => Math.round(x * base / 100); return { base, n: r(c.q[1]), a: r(c.q[0]), b: r(c.q[2]), sin: r(c.sin) }; }
/* lo que cambia esa cifra de un estudio a otro, de más largo a más corto. Si con todos sale la misma, se dice eso, y no «entre 83 y 83»;
   y donde no cabe, nada */
const margenes = c => c.a === c.b ? [T.ui['cv.mismo'], T.ui['cv.mismo.c'], ''] : [T.f.cvEstudios(ent(c.a), ent(c.b)), T.f.cvEstudiosC(ent(c.a), ent(c.b))];
/* de la que más dura a la que menos, contadas y pesadas: por cuánto de cada una va quedando a lo largo de la regla. Detrás, las
   que nadie ha medido, como vienen */
const DURAN = Object.create(null);
for (const m of MODOS) {
  const regla = TIEMPOS.filter(t => t.d <= limite(INICIAL.edad)), queda = p => { const v = CUE.dura(p, m); return v ? regla.reduce((s, t) => s + CUE.queda(v, t.d, 1), 0) : -1; };
  DURAN[m] = PARTES.map(p => [queda(p), p.id]).sort((a, b) => b[0] - a[0]).map(q => q[1]);
}
const nombre = i => { const t = TIEMPOS[i].id; return t === 'infancia' || t === 'hoy' ? T.ui[t] : F.withWord(parseInt(t, 10), t.endsWith('a') ? 'y' : 'd'); };
const cuando = i => i === 0 || i === ULTIMO ? nombre(i) : T.f.hace(nombre(i));

/* los granos: su sitio, en centímetros, y qué tramo de la lista es de cada parte. Dentro de cada una van de los que más duran a
   los que menos, así que los que siguen son los primeros */
function suelta(g) {
  const b = atob(g.p), n = b.length / 3, E = GRANOS.escala, X = new Float32Array(n), Y = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = b.charCodeAt(3 * i), q = b.charCodeAt(3 * i + 1), r = b.charCodeAt(3 * i + 2); X[i] = E.x0 + (p << 4 | q >> 4) / 4095 * E.w; Y[i] = E.y0 + ((q & 15) << 8 | r) / 4095 * E.h; }
  return { X, Y, n, paso: g.paso };
}
const CUERPO = {};
for (const modo of MODOS) {
  const c = CUERPO[modo] = suelta(GRANOS[modo]), ids = PARTES.map(p => p.id).concat(modo === 'pesar' ? ['liquido', 'solido'] : []); let k = 0;
  c.tramos = ids.map((id, i) => { const n = GRANOS[modo].n[i], t = { id, p: PARTE[id], desde: k, n, col: COL[id] || COL[PARTE[id].g] }; k += n; return t; });
  c.de = c.tramos.flatMap(t => Array(t.n).fill(t.id));                                /* de quién es cada grano */
}
const BICHOS = suelta(GRANOS.bacterias);
const granosDe = (id, modo) => { const t = CUERPO[modo].tramos.find(t => t.id === id); return t ? t.n : 0; };
const SUELO = 170, SILUETA = new Path2D(); { const c = GRANOS.contorno; for (let i = 0; i < c.length; i += 2) if (i) SILUETA.lineTo(c[i], c[i + 1]); else SILUETA.moveTo(c[0], c[1]); SILUETA.closePath(); }
/* Con los mismos granos, las bacterias dan para un cuerpo más grande: a igual hueco por grano, la altura va con la raíz de
   cuántos son. MAS y MENOS, lo mismo con el margen de la cuenta */
const ESCALA = Math.sqrt(BICHOS.n / CUERPO.contar.n), MAS = ESCALA * Math.sqrt(1 + BACTERIAS.err), MENOS = ESCALA * Math.sqrt(1 - BACTERIAS.err);
/* y pesadas caben en ocho granos: cabeza, cuerpo, brazos y piernas, en pasos de la rejilla desde el suelo */
const OCHO = [[0, -5.2], [0, -4.1], [-1, -3.4], [1, -3.4], [0, -3], [0, -2], [-.62, -1], [.62, -1]];
/* dónde está en el dibujo lo que queda de la infancia y lo que no son células, en centímetros */
const SITIO = { neuronas: [[0, 6]], cristalino: [[-3.1, 11], [3.1, 11]], esmalte: [[0, 17.6]], corazon: [[2.8, 48.5]], tendon: [[-10.4, 157.5], [10.4, 157.5]] };
const DEL_NINO = ['neuronas', 'cristalino', 'esmalte', 'corazon', 'tendon'];

/* ---------- estado ---------- */
/* i: el momento de la sala 2, por su puesto en TIEMPOS. ficha: la que está abierta; encima: la parte que señala el ratón o el
   foco en la lista; guia, la que enseña el recorrido; prueba, si el recorrido enseña la del carbono 14. raton: qué hay debajo
   del puntero. corre: si el tiempo pasa solo. mio: lo que había al abrir el recorrido, que vuelve al cerrarlo. dicho: lo último
   que se ha dicho en voz alta, o está por decir */
const S = {
  W: 1, H: 1, mob: false, low: false, ancha: false, vista: 'censo', modo: INICIAL.modo, nucleo: INICIAL.nucleo, i: 0, edad: INICIAL.edad,
  ficha: null, encima: null, guia: null, prueba: null, raton: null,
  corre: false, espera: 0, paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '', cajas: [0, 0], remide: 0,
};
/* lo que se dibuja, que va detrás de lo que dice el estado hasta alcanzarlo: el momento (u, fracción del eje), la sala (q, 0 es
   el censo y 1 lo que queda), si se apagan las que no tienen núcleo (nu), por dónde va la raya que cambia de contar a pesar
   (m) y dónde está el cuerpo (yo) */
const V = { u: 0, q: 0, nu: 0, m: 1, yo: { x: 0, y: 0, k: 1 }, ya: true };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { t: false, yo: { x: 0, y: 0, k: 1 }, bi: null };                           /* dónde va cada cosa: lo pone disponer() */

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en cuerpo-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en filas;
   y en filas, si además es ancha, con la lista de las partes a un lado. Si aun así el dibujo se queda sin alto, la interfaz se
   aprieta por pasos: cada clase de APRIETO retira algo más (cuerpo-styles.css dice qué) y se aplica cuando al dibujo le quedan
   menos píxeles de los que la acompañan en la lista de su sala. Al cambiar de tamaño, de sala o de parada se empieza de cero,
   y también al soltar un control o al parar el tiempo (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura
   (apretar === true), no se afloja, para que la interfaz no baile mientras pasa el tiempo. El aprieto se decide con la lectura entera y después se le quitan las frases que no quepan. En la
   disposición baja la cartela del recorrido va al lado del dibujo, en una columna que llega hasta el pie (--pie). */
const cv = $('#scene'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela'), partesEl = $('#partes');
let ctx = cv.getContext('2d'), dpr = 1;
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { censo: [400, 360, 310, 250], queda: [400, 360, 310, 250] }, ANCHA = 980;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low; S.ancha = S.W >= ANCHA && !S.low;
  root.classList.toggle('low', S.low); root.classList.toggle('ancha', S.ancha);
  if (apretar !== true) { root.classList.remove(...APRIETO); txt(lecturaEl, frases.join(' ')); }
  APRIETO.some((c, i) => { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= MINIMO[S.vista][i]) return true; root.classList.add(c); });
  ajustarLectura();      /* siempre: el paso que se acaba de añadir puede dejarle menos renglones */
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), mas = S.mob ? 0 : 6, lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [Math.round(top), Math.round(bot)];
  root.style.setProperty('--arr', Math.round(top + 8) + 'px'); root.style.setProperty('--pie', Math.round(S.H - bot + 8) + 'px');
  G.top = top + 8; G.bot = Math.max(G.top + 60, bot - (S.mob ? 6 : 10)); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = (S.ancha ? partesEl.getBoundingClientRect().left - 18 : lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0)) - mas;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  const quieto = V.q === (S.vista === 'queda' ? 1 : 0), antes = L.t; disponer(); if (quieto || antes !== L.t) Object.assign(V.yo, L.yo);      /* de pie o tumbado, sin paso intermedio */
  if (hint) hint.style.top = Math.round(G.bot - 24 - hint.offsetHeight) + 'px', hint.style.left = Math.round((G.xL + G.xR) / 2) + 'px';
  for (const k of Object.keys(CH)) { const c = CH[k].find(b => b.getAttribute('aria-pressed') === 'true'); if (c) aLaVista(c); }
  S.dirty = true;
}

/* ---------- letra ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; }, titulo = px => { ctx.font = `700 ${px}px ${FD}`; };
const ancho = s => ctx.measureText(s).width;
function rotulo(s, x, y, col, al) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
/* lo mismo, encima de algo: con un borde oscuro que lo separa */
function rotuloSobre(s, x, y, col, al) { ctx.textAlign = al || 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,8,26,.85)'; ctx.strokeText(s, x, y); rotulo(s, x, y, col, al); }
/* de varias maneras de decir lo mismo, de la más larga a la más corta, la primera que cabe en w; si ninguna, nada */
const cabe = (lista, w) => [].concat(lista).find(s => ancho(s) <= w) || '';
/* un texto en varios renglones de w como mucho */
const renglones = (s, w) => { const l = ['']; for (const p of s.split(' ')) { const u = l.length - 1, q = l[u] ? l[u] + ' ' + p : p; if (l[u] && ancho(q) > w) l.push(p); else l[u] = q; } return l; };

/* ---------- granos ---------- */
/* Un sello por color, tamaño y clase: el grano ya dibujado, que después solo se copia. Los sitios no se redondean al píxel: con
   granos de dos o tres píxeles se verían rayas */
const SELLOS = new Map();
function sello(col, r, hueco) {
  const R = Math.max(.7, Math.round(r * dpr * 4) / 4), clave = col + '|' + R + (hueco ? 'h' : ''); let s = SELLOS.get(clave); if (s) return s;
  if (SELLOS.size > 300) SELLOS.clear();
  const n = Math.ceil(R * 2) + 2, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), gr = Math.max(1, R * .34);
  g.beginPath(); g.arc(n / 2, n / 2, hueco ? R - gr / 2 : R, 0, TAU); if (hueco) { g.strokeStyle = col; g.lineWidth = gr; g.stroke(); } else { g.fillStyle = col; g.fill(); }
  s = { c, m: n / 2 }; SELLOS.set(clave, s); return s;
}
/* b: dónde está un cuerpo: x, y, el punto del suelo entre los pies; k, píxeles por centímetro. De pie o, en la disposición
   baja, tumbado con la cabeza hacia el principio. enX y enY pasan de sus centímetros a la pantalla */
const enX = (b, X, Y) => L.t ? b.x + (Y - SUELO) * b.k : b.x + X * b.k, enY = (b, X, Y) => L.t ? b.y - X * b.k : b.y + (Y - SUELO) * b.k;
/* dibuja desde el grano a hasta el b con un sello */
function granos(c, b, s, a, z) {
  const k = b.k * dpr, x0 = b.x * dpr - s.m, y0 = b.y * dpr - s.m;
  if (L.t) for (let i = a; i < z; i++) ctx.drawImage(s.c, x0 + (c.Y[i] - SUELO) * k, y0 - c.X[i] * k);
  else for (let i = a; i < z; i++) ctx.drawImage(s.c, x0 + c.X[i] * k, y0 + (c.Y[i] - SUELO) * k);
}
function silueta(b, relleno, borde, grosor = 1, guion) {
  ctx.save(); ctx.translate(b.x, b.y); if (L.t) ctx.rotate(-Math.PI / 2); ctx.scale(b.k, b.k); ctx.translate(0, -SUELO);
  if (relleno) { ctx.fillStyle = relleno; ctx.fill(SILUETA); }
  if (borde) { ctx.strokeStyle = borde; ctx.lineWidth = grosor / b.k; if (guion) ctx.setLineDash(guion.map(x => x / b.k)); ctx.stroke(SILUETA); }
  ctx.restore();
}
/* Tu cuerpo, contado o pesado. En el censo, todos los granos encendidos, menos los que no tienen núcleo si se han apagado; en la
   otra sala, los que siguen ahí desde el momento que se mira. Al pasar de una sala a otra (V.q) se van apagando. */
function figura(modo, b) {
  const c = CUERPO[modo], r = c.paso * b.k * .42, d = diasEn(V.u), foco = S.ficha || S.encima || S.guia;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const no = sello(COL.apagado, r);
  for (const t of c.tramos) {
    const brillo = !foco || !enDibujo(foco) || foco === t.id || (foco === 'fuera' && !t.p) ? 1 : .2, si = sello(t.col, r), fin = t.desde + t.n;
    ctx.globalAlpha = brillo;
    if (!t.p) {                                      /* lo que no es célula: en la otra sala no cuenta y se queda en puntos */
      if (V.q < 1) { ctx.globalAlpha = brillo * (1 - V.q); granos(c, b, si, t.desde, fin); }
      if (V.q > 0) { ctx.globalAlpha = brillo * V.q * .8; granos(c, b, sello(t.col, r * .36), t.desde, fin); }
      continue;
    }
    if (V.q === 0) {
      const apaga = t.p.nucleo === false ? V.nu : 0;
      if (apaga > 0) granos(c, b, no, t.desde, fin);
      if (apaga < 1) { ctx.globalAlpha = brillo * (1 - apaga); granos(c, b, si, t.desde, fin); }
      continue;
    }
    const f = quedan(t.p, modo, d);
    if (f === null) { granos(c, b, no, t.desde, fin); granos(c, b, V.q > .5 ? sello(t.col, r, true) : si, t.desde, fin); continue; }
    /* el último encendido lo está a medias: así, al pasar el tiempo, cada uno se enciende poco a poco */
    const luz = t.n * mezcla(1, f, V.q), n = Math.floor(luz + 1e-6), m = Math.min(n, t.n);
    granos(c, b, si, t.desde, t.desde + m); granos(c, b, no, t.desde + m, fin);
    if (m < t.n && luz - n > .02) { ctx.globalAlpha = brillo * (luz - n); granos(c, b, si, t.desde + m, t.desde + m + 1); }
  }
  ctx.restore();
}
const enDibujo = id => id in PARTE || id === 'fuera';
/* las bacterias: contadas, su cuerpo entre los dos contornos de su margen; pesadas, ocho granos del tamaño de los tuyos */
function figuraBacterias(modo, b) {
  const foco = S.ficha || S.encima || S.guia, brillo = foco && enDibujo(foco) ? .22 : 1, k = L.bi.k;
  ctx.save(); ctx.globalAlpha *= brillo; const a = ctx.globalAlpha;
  if (modo === 'contar') {
    for (const e of [MAS, MENOS]) silueta({ x: b.x, y: b.y, k: k * e }, null, 'rgba(126,232,162,.75)', 1.2, [2, 4]);
    ctx.setTransform(1, 0, 0, 1, 0, 0); granos(BICHOS, { x: b.x, y: b.y, k: k * ESCALA }, sello(COL.bacterias, BICHOS.paso * k * ESCALA * .42), 0, BICHOS.n);
  } else {
    silueta({ x: b.x, y: b.y, k: k * ESCALA }, null, 'rgba(126,232,162,.28)', 1, [2, 5]);
    const p = CUERPO.pesar.paso * k; ctx.globalAlpha = a; ctx.fillStyle = COL.bacterias;
    for (const [x, y] of OCHO) { ctx.beginPath(); ctx.arc(b.x + (L.t ? y : x) * p, b.y + (L.t ? -x : y) * p, p * .46, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}
/* La raya que cambia de contar a pesar: recorre el dibujo entero, de la cabeza a los pies, y deja lo nuevo detrás de ella. */
function conRaya(dib) {
  if (V.m >= 1) { dib(S.modo); return; }
  const otro = S.modo === 'contar' ? 'pesar' : 'contar', e = V.m * V.m * (3 - 2 * V.m), p = L.t ? mezcla(G.xL - 6, G.xR + 6, e) : mezcla(G.top - 6, G.bot + 6, e);
  for (const [modo, a, z] of [[S.modo, -9, p], [otro, p, 9999]]) { ctx.save(); ctx.beginPath(); if (L.t) ctx.rect(a, 0, z - a, S.H); else ctx.rect(0, a, S.W, z - a); ctx.clip(); dib(modo); ctx.restore(); }
  trazo(L.t ? [[p, G.top], [p, G.bot]] : [[G.xL, p], [G.xR, p]]); ctx.strokeStyle = 'rgba(238,240,255,.85)'; ctx.lineWidth = 2; ctx.stroke();
}

/* ---------- sala 1: el censo ---------- */
/* Dos cuerpos sobre el mismo suelo, cada uno con su cifra encima. El tamaño sale del alto y del ancho que hay, contando el
   contorno de fuera de las bacterias. En la disposición baja van tumbados, uno detrás de otro, salvo que de pie quepan bastante
   más grandes. */
function disponerCenso(x, y, w, h) {
  const alto = SUELO * MAS, anch = 64 * MAS, cab = h > 400 ? 76 : h > 330 ? 58 : 44, pie = 22, util = h - cab - pie, hueco = 26, sep = clamp(w * .06, 8, 80);
  const echado = Math.min((w - hueco) / (SUELO + alto), util / anch, 4.4), derecho = Math.min(util / alto, (w - sep) / (64 + anch), 4.4);
  L.t = S.low && derecho < 1.25 * echado; const k = L.t ? echado : derecho;
  if (L.t) {
    const x0 = x + (w - hueco - (SUELO + alto) * k) / 2, ye = y + cab + util / 2;
    L.yo = { x: x0 + SUELO * k, y: ye, k }; L.bi = { x: x0 + (SUELO + alto) * k + hueco, y: ye, k };
    L.rot = [{ x: x0 + SUELO * k / 2, y: ye - 32 * k - 10, w: SUELO * k + hueco / 2 }, { x: L.bi.x - alto * k / 2, y: ye - 32 * MAS * k - 8, w: alto * k }];
  } else {
    const ys = y + (h - cab - alto * k - pie) / 2 + cab + alto * k, entre = Math.max(32 * k + sep + anch * k / 2, Math.min(w / 2, 250)), c = x + w / 2 - (anch / 2 - 32) * k / 2;
    L.yo = { x: c - entre / 2, y: ys, k }; L.bi = { x: c + entre / 2, y: ys, k };
    L.rot = [{ x: L.yo.x, y: ys - SUELO * k - 10, w: Math.min(entre - 10, 2 * (L.yo.x - x) + 12) }, { x: L.bi.x, y: ys - alto * k - 8, w: Math.min(entre + 40, 2 * (x + w - L.bi.x) + 12) }];
  }
  L.pie = { x: x + w / 2, y: L.t ? y + h - 4 : L.yo.y + 18 };
}
/* la cifra de un cuerpo: grande, y debajo lo que es, de más largo a más corto según el sitio. y: la línea de abajo */
function cifraCuerpo(o, grande, lineas) {
  const px = clamp(o.w * .115, 19, 30); titulo(px); const g = cabe([grande], o.w + 20) || grande, l = lineas.map(([s, peso]) => { fuente(13, peso); return [cabe(s, o.w), peso]; }).filter(q => q[0]);
  let y = o.y - 17 * (l.length - 1); if (y - 20 - px * .8 < G.top - 6 && l.length > 1) { l.pop(); y += 17; }
  titulo(px); rotulo(g, o.x, y - 19, TINTA, 'center'); l.forEach(([s, peso], i) => { fuente(13, peso); rotulo(s, o.x, y + 17 * i, i ? TENUE : TINTA, 'center'); });
}
/* Cada cifra va con lo que se sabe de ella: su margen, en el primer renglón, que es el que queda si falta alto; y lo que da otra
   cuenta, que en las que no traen margen es lo único que dice cuánto pueden cambiar */
const tocan = () => { const r = BACTERIAS.n / (S.nucleo ? CON : TODO).contar; return r < 9.5 ? F.fixed(r, 1) : ent(r); };
function rotulosCenso(modo) {
  const pesar = modo === 'pesar', nucleo = S.nucleo, [a, b] = L.rot, m = F.pct(BACTERIAS.err), r = tocan(), otra = q => [T.f.cvOtra(q), T.f.cvOtraC(q)];
  if (pesar) {
    const kg = kilos(nucleo ? CON.pesar : HOMBRE.kg);
    cifraCuerpo(a, peso(HOMBRE.peso), nucleo ? [[[T.f.cvTuNucleo(kg), T.f.cvTuNucleoC(kg), T.f.cvTuNucleoCC(kg)], 600]] : [[[T.f.cvTu(kg), T.f.cvTuC(kg)], 600], [otra(kilos(OTRA.kg)), 500]]);
    cifraCuerpo({ x: b.x, y: L.t ? b.y : L.bi.y - CUERPO.pesar.paso * L.bi.k * 6.4 - 8, w: b.w }, T.f.cvUnos(peso(BACTERIAS.kg)), [[[T.ui['cv.mismas']], 600]]);
  } else {
    if (nucleo) cifraCuerpo(a, cuantas(CON.contar, 2), [[[T.ui['cv.nucleo'], T.ui['cv.nucleo.c'], T.ui['cv.nucleo.m']], 600], [otra(cuantas(OTRA.con, 2)), 500]]);
    else cifraCuerpo(a, cuantas(TODO.contar, 2), [[[T.f.cvTuyas(F.pct(HOMBRE.err)), T.f.cvTuyasC(F.pct(HOMBRE.err))], 600], [otra(cuantas(OTRA.n, 2)), 500]]);
    cifraCuerpo(b, cuantas(BACTERIAS.n, 2), [[[T.f.cvBacterias(m), T.f.cvBacteriasC(m), T.f.cvBacteriasCC(m)], 600], [nucleo ? [T.f.cvPorNucleo(r), T.f.cvPorNucleoC(r)] : [T.f.cvPorCelula(r), T.f.cvPorCelulaC(r)], 500]]);
  }
  const g = pesar ? T.f.cvGranoKg(peso(GRANO.kg)) : T.f.cvGrano(cuantas(GRANO.n)), margen = pesar ? [] : [T.f.cvMargen(m), T.f.cvMargenC(m)];
  fuente(12.5); const q = cabe(margen, (G.xR - G.xL) - ancho(g) - 36);
  rotulo(q ? g + '   ·   ' + q : g, L.pie.x, L.pie.y, TENUE, 'center');
  if (!pesar && !q && !L.t) { const k = L.bi.k * MAS; rotulo(T.f.cvMargenCC(m), L.bi.x + 11 * k, L.bi.y - 156 * k, COL.bacterias); }          /* si la leyenda no cabe, junto a la cabeza del contorno */
}

/* ---------- sala 2: qué queda ---------- */
/* El cuerpo a un lado y, en el resto, la cifra (L.num) y la gráfica (L.graf): cuánto había ya en cada momento. Tumbado, la cifra va debajo de él y
   la gráfica ocupa todo el alto. */
function disponerQueda(x, y, w, h) {
  if (L.t) {
    const wc = w * .46, k = Math.min(wc / (SUELO + 4), (h - 92) / 64, 3.4); L.yo = { x: x + SUELO * k + 2, y: y + 32 * k, k };
    L.num = { x, y: y + 64 * k + 6, w: wc, h: h - 64 * k - 6 }; L.graf = { x: x + wc + 22, y, w: w - wc - 22, h };
  } else {
    const k = Math.min((h - 10) / 172, w * (S.mob ? .345 : .32) / 64, 4.4), yc = y + (h - 172 * k) / 2; L.yo = { x: x + 32 * k, y: yc + 171 * k, k };
    const sep = S.mob ? 14 : clamp(w * .05, 24, 64), xr = x + 64 * k + sep, wr = x + w - xr, hn = S.mob ? 96 : 104, alto = Math.min(h, hn + 430), yr = y + (h - alto) / 2;
    L.num = { x: xr, y: yr, w: wr, h: hn }; L.graf = { x: xr, y: yr + hn, w: wr, h: alto - hn };
  }
  if (L.graf.h < 84) { L.graf = null; if (!L.t) L.num.y = y + Math.max(0, (h - L.num.h) / 2); }          /* si no hay alto para la gráfica, la cifra sola */
}
const nuevasHoy = () => cuantas(CUE.nuevas(PARTES.filter(p => p.id !== 'plaquetas')), 2);
/* La cifra: cuántas de cada cien ya estaban; lo que cambia entre estudios; y las que nadie ha medido. De hoy, donde estarían
   todas, se dice cuántas se hacen. Si falta sitio, lo último que se quita es de qué son: 50 de cada 100 kilos no son 50 de
   cada 100 células */
function cifraQueda(modo) {
  const o = L.num, d = diasEn(V.u), c = cuenta(entero(modo, d)), pesar = modo === 'pesar', h = cuando(cercano(V.u)), f = (a, b) => pesar ? T.f[b] : T.f[a];
  const grande = d === 0 ? nuevasHoy() : T.f.decada(ent(c.n), F.num(c.base)), l = [];
  if (d === 0) l.push([[T.f.cvHoy()], 600, TINTA], [[T.f.cvHoySin()], 500, TENUE]);
  else {
    l.push([d === Infinity ? [f('cvNino', 'cvNinoKg')(), f('cvNinoC', 'cvNinoKgC')()] : [f('cvYa', 'cvYaKg')(h), f('cvYaC', 'cvYaKgC')(h), T.f.cvYaCC(h)], 600, TINTA]);
    if (d !== Infinity) l.push([margenes(c), 500, TENUE]);
    if (c.sin) l.push([[f('cvSin', 'cvSinKg')(ent(c.sin)), T.f.cvSinC(ent(c.sin))], 500, TENUE, true]);
  }
  let px = clamp(o.w * .1, 20, 32); titulo(px); const w = ancho(grande); if (w > o.w) { px *= o.w / w; titulo(px); }
  let y = o.y + px * .82; rotulo(grande, o.x, y, TINTA); y += 5;
  for (const [s, peso, col, hueco] of l) {
    y += 18; const m = hueco ? 15 : 0; fuente(13, peso); rotulo(cabe(s, o.w - m), o.x + m, y, col);
    if (hueco) { ctx.beginPath(); ctx.arc(o.x + 5, y - 4.5, 4, 0, TAU); ctx.strokeStyle = COL.otras; ctx.lineWidth = 2; ctx.stroke(); }
  }
}

/* ---------- gráficas ---------- */
/* o: { x0, x1, y1, y0 }, sus bordes; de 0 a 100 */
const GX = (o, u) => o.x0 + (o.x1 - o.x0) * u, GY = (o, v) => o.y0 - (o.y0 - o.y1) * v / 100;
function trazo(P) { ctx.beginPath(); P.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); }
const banda = (A, B) => { trazo(A.concat(B.slice().reverse())); ctx.closePath(); };
function rayas(x0, y1, x1, y0, col, paso = 6) {
  const h = y0 - y1; ctx.save(); ctx.clip(); ctx.beginPath(); for (let x = x0 - h; x < x1; x += paso) { ctx.moveTo(x, y0); ctx.lineTo(x + h, y1); }
  ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore();
}
function reja(o, valores, tit) {
  fuente(12); ctx.lineWidth = 1; if (tit) rotulo(cabe(tit, o.x1 - o.x0 + 30), o.x0, o.y1 - 9, TENUE);
  for (const v of valores) { const y = Math.round(GY(o, v)) + .5; trazo([[o.x0, y], [o.x1, y]]); ctx.strokeStyle = v ? REJA : RAYA; ctx.stroke(); rotulo(F.pct(v / 100), o.x0 - 7, y + 4, TENUE, 'right'); }
}
/* las marcas del eje de abajo: [x, texto], por orden de preferencia. Cada una se escribe si no pisa a las ya puestas */
function marcas(o, lista, xL, xR) {
  const puestas = []; fuente(12);
  for (const [x, s] of lista) {
    ctx.beginPath(); ctx.moveTo(x, o.y0); ctx.lineTo(x, o.y0 + 5); ctx.strokeStyle = RAYA; ctx.lineWidth = 1; ctx.stroke();
    const w = ancho(s) / 2, c = clamp(x, xL + w, xR - w); if (puestas.some(q => Math.abs(q[0] - c) < q[1] + w + 8)) continue;
    rotulo(s, c, o.y0 + 18, TENUE, 'center'); puestas.push([c, w]);
  }
}
const punto = (x, y, col, r) => { ctx.beginPath(); ctx.arc(x, y, r || 5, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#05081a'; ctx.lineWidth = 2; ctx.stroke(); };
function cursor(o, x) { ctx.beginPath(); ctx.moveTo(x, o.y1 - 5); ctx.lineTo(x, o.y0); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; ctx.stroke(); }
/* los momentos que lleva escritos el eje, por orden de preferencia, en el sitio que les da x() */
const HITOS_EJE = ['hoy', 'infancia', '1a', '10a', '30d', '1d', '50a', '7d', '20a', '120d', '30a', '5a', '2a'];
const marcasTiempo = x => HITOS_EJE.map(id => TIEMPOS.findIndex(t => t.id === id)).filter(i => i <= 0 || i >= primero(S.edad)).map(i => [x(PASOS[i]), i ? nombre(i) : T.ui['infancia.c']]);

/* Cuánto había ya en cada momento, por colores y apilado; una serie por modo y edad, que se calcula la primera vez */
const PILA = ['cerebro', 'corazon', 'musculo', 'grasa', 'organos', 'sangre', 'rojos'], SERIES = new Map();
function serie(modo) {
  const clave = modo + S.edad, ya = SERIES.get(clave); if (ya) return ya; if (SERIES.size > 60) SERIES.clear();
  const u0 = aEje(limite(S.edad)), s = [];
  for (let i = 0; i <= 120; i++) {
    const u = mezcla(u0, 1, i / 120), d = i === 120 ? 0 : deEje(u), g = PILA.map(() => 0), c = CUE.cuerpo(PARTES, modo, d);
    for (const p of PARTES) { const v = CUE.dura(p, modo); if (v) g[PILA.indexOf(p.g)] += 100 * CUE.tanto(p, modo) / TODO[modo] * CUE.queda(v, d, 1); }
    s.push({ u, g, q: c.q, sin: c.sin });
  }
  SERIES.set(clave, s); return s;
}
const marco = (o, izq = 40) => ({ x0: o.x + izq, x1: o.x + o.w - 12, y1: o.y + 22, y0: o.y + o.h - 24 });
function dibTiempo(modo) {
  const o = marco(L.graf), X = u => GX(o, u), Y = v => GY(o, v), s = serie(modo), otro = modo === 'contar' ? 'pesar' : 'contar', x0 = X(s[0].u), alta = o.y0 - o.y1, xn = X(EJE.nino), a0 = ctx.globalAlpha;
  reja(o, alta < 110 ? [0, 50, 100] : [0, 25, 50, 75, 100], T.ui['cv.eje']);
  /* los años en que aún se crecía: ahí la cuenta no vale */
  const xa = xn + 15; if (x0 - xa > 4) {
    ctx.beginPath(); ctx.rect(xa, o.y1, x0 - xa, alta); rayas(xa, o.y1, x0, o.y0, 'rgba(255,255,255,.07)', 7);
    fuente(12); const c = T.ui['cv.crecias']; if (ancho(c) + 12 < x0 - xa) rotuloSobre(c, (xa + x0) / 2, (o.y1 + o.y0) / 2 + 4, TENUE, 'center');
  }
  /* lo que ya estaba, por colores, de lo que más dura a lo que menos */
  const suelo = s.map(() => 0), borde = () => s.map((p, j) => [X(p.u), Y(suelo[j])]);
  const bordes = PILA.map((g, i) => { const de = borde(); s.forEach((p, j) => { suelo[j] += p.g[i]; }); return { g, de, a: borde() }; });
  for (const b of bordes) { banda(b.a, b.de); ctx.fillStyle = COL[b.g]; ctx.globalAlpha = a0 * .82; ctx.fill(); } ctx.globalAlpha = a0;
  /* lo que nadie ha medido, rayado y colgando de arriba */
  const ys = Y(100 - s[0].sin); ctx.beginPath(); ctx.rect(x0, o.y1, o.x1 - x0, ys - o.y1); rayas(x0, o.y1, o.x1, ys, 'rgba(131,148,220,.75)', 5);
  /* de la duración más corta a la más larga de los estudios, y la línea con la central */
  banda(s.map(p => [X(p.u), Y(p.q[2])]), s.map(p => [X(p.u), Y(p.q[0])])); ctx.fillStyle = 'rgba(238,240,255,.2)'; ctx.fill();
  const linea = s.map(p => [X(p.u), Y(p.q[1])]); trazo(linea); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  /* la misma pregunta hecha de la otra manera */
  const so = serie(otro), discon = so.map(p => [X(p.u), Y(p.q[1])]); trazo(discon); ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(238,240,255,.6)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]);
  /* la infancia, en su columna: lo que se ha medido y, rayado, lo que no */
  const n = CUE.infancia(PARTES, modo), xi = xn - 7, yn = Math.min(Y(n.q[1]), o.y0 - 2);
  ctx.beginPath(); ctx.rect(xi, Y(100), 14, Y(100 - n.sin) - Y(100)); rayas(xi, Y(100), xi + 14, Y(100 - n.sin), 'rgba(131,148,220,.75)', 5);
  ctx.fillStyle = COL.cerebro; ctx.fillRect(xi, yn, 14, o.y0 - yn); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.strokeRect(xi + .5, o.y1 + .5, 13, alta - 1);
  /* los nombres: cada uno, donde cabe entero sin salirse ni pisar el cursor ni otro nombre y, a ser posible, sin que lo cruce la
     línea de puntos. sitios: [x, y, alineación], por orden de preferencia */
  const xc = X(V.u), cajas = [[xc - 4, o.y1, xc + 4, o.y0]];
  const pon = (t, sitios, col, sobre) => {
    const w = ancho(t), caja = ([x, y, al]) => { const a = al === 'right' ? x - w : al === 'left' ? x : x - w / 2; return [a, y - 11, a + w, y + 3]; };
    const pisa = (c, b) => c[0] < b[2] + 4 && c[2] > b[0] - 4 && c[1] < b[3] + 1 && c[3] > b[1] - 1, cruza = (c, p) => p[0] > c[0] - 6 && p[0] < c[2] + 6 && p[1] > c[1] - 3 && p[1] < c[3] + 3;
    const libres = sitios.filter(q => { const c = caja(q); return c[0] >= x0 + 2 && c[2] <= o.x1 - 2 && c[1] >= o.y1 && c[3] <= o.y0 && !cajas.some(b => pisa(c, b)); });
    const limpio = libres.find(q => !(sobre ? discon : discon.concat(linea)).some(p => cruza(caja(q), p))), q = limpio || (sobre ? libres[0] : null);
    if (!q) return false; cajas.push(caja(q)); rotuloSobre(t, q[0], q[1], col, q[2] || 'center'); return true;
  };
  fuente(12.5, 600);
  for (const b of bordes) {
    const t = T.ui['cv.g.' + b.g]; if (!t) continue; const w = ancho(t) + 8, l = [];
    for (let i = 0; i < s.length; i += 2) {
      let j = i; while (j < s.length && b.a[j][0] - b.a[i][0] < w) j++; if (j >= s.length) break;
      const te = Math.max(...b.a.slice(i, j + 1).map(p => p[1])), su = Math.min(...b.de.slice(i, j + 1).map(p => p[1]));
      if (su - te > 15) l.push([su - te, (b.a[i][0] + b.a[j][0]) / 2, (su + te) / 2 + 4]);
    }
    /* donde es casi todo lo grueso que llega a ser, de en medio hacia los lados */
    const g = Math.max(...l.map(q => q[0])), gordas = l.filter(q => q[0] > .8 * g), m = gordas.reduce((x, q) => x + q[1], 0) / gordas.length;
    pon(t, gordas.sort((p, q) => Math.abs(p[1] - m) - Math.abs(q[1] - m)).map(q => [q[1], q[2]]), TINTA, true);
  }
  { const k = otro === 'pesar' ? [18, 30, 45, 60] : [70, 80, 88, 60]; pon(T.ui['cv.' + otro], k.flatMap(i => [[discon[i][0], discon[i][1] - 8], [discon[i][0] - 6, discon[i][1] + 18]]), TENUE, true); }
  const alto = ys - o.y1, hueco = [24, 14, 34, 44, 8].flatMap(i => { const a = Y(100 - s[i].sin), b = Y(s[i].q[2]); return b - a > 26 ? [.5, .28, .72].map(f => [X(s[i].u), mezcla(a, b, f) + 4]) : []; });
  fuente(12.5, 500);
  for (const t of [T.ui['cv.renovadas'], T.ui['cv.renovadas.c']]) if (pon(t, hueco, TENUE)) break;
  if (alto > 15) pon(T.ui['cv.sinmedir'], [[o.x1 - 8, o.y1 + alto / 2 + 4.5, 'right'], [x0 + 8, o.y1 + alto / 2 + 4.5, 'left']], TINTA, true);
  marcas(o, marcasTiempo(X), L.graf.x, L.graf.x + L.graf.w + 6);
  cursor(o, xc); const d = diasEn(V.u); punto(xc, Y(entero(modo, d).q[1]), '#fff');
}
/* Lo que queda de la infancia. La cuenta no llega ahí, así que en vez de la gráfica van, uno a uno, los restos que se han
   fechado: de pie, cada uno con una raya hasta su sitio en el cuerpo. Donde sobra ancho va además cómo se sabe: la prueba de las
   neuronas o, si se señala el tendón o el músculo, la suya. */
const ANCHO_NINO = 236, conPrueba = () => !L.t && L.graf.w >= 640;
function filasNino() { const o = L.graf, n = DEL_NINO.length, paso = Math.min(58, (o.h - 8) / n), y0 = o.y + (L.t ? 4 : 10); return DEL_NINO.map((id, i) => ({ id, y: y0 + i * paso, alto: paso })); }
function dibNino() {
  const o = L.graf, x = o.x + (L.t ? 0 : 16), w = Math.min(o.x + o.w - x - 12, conPrueba() ? ANCHO_NINO : 1e9), foco = S.ficha || S.encima || S.guia || (S.raton && S.raton.id), a0 = ctx.globalAlpha;
  for (const { id, y, alto } of filasNino()) {
    const b = y + 14; ctx.globalAlpha = a0 * (foco && foco !== id ? .5 : 1);
    if (!L.t) {
      const [X, Y] = SITIO[id][SITIO[id].length - 1], a = enX(V.yo, X, Y), c = enY(V.yo, X, Y), xc = o.x - (S.mob ? 5 : 12);
      trazo([[a, c], [xc, c + (b - 5 - c) * .92], [x - 7, b - 5]]); ctx.strokeStyle = 'rgba(238,240,255,.5)'; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, b - 5, 4.5, 0, TAU); ctx.fillStyle = colDe(id); ctx.fill();
    const [n, ...que] = T.nino[id]; fuente(13.5, 600); const N = renglones(n, w);
    if (N.length > 1) N.forEach((s, j) => rotulo(s, x + 12, b - 7 + 15 * j, TINTA)); else rotulo(n, x + 12, b, TINTA);
    if (N.length === 1 && alto >= 34) { fuente(12.5); const l = que.map(s => renglones(s, w)).find(l => l.length <= (alto >= 50 ? 2 : 1)) || []; l.forEach((s, j) => rotulo(s, x + 12, b + 16 * (j + 1), TENUE)); }
  }
  ctx.globalAlpha = a0;
  if (!conPrueba()) return;
  const id = PRUEBA_DE[foco] || 'neuronas', xp = x + ANCHO_NINO + 48, wp = Math.min(o.x + o.w - xp, 460), p = { x: xp, w: wp };
  fuente(13.5, 600); rotulo(T.ui['cv.prueba'], xp, o.y + 24, TINTA); fuente(12.5);
  const l = renglones(prose(textoPrueba(id)), wp); l.forEach((s, i) => rotulo(s, xp, o.y + 43 + 17 * i, TENUE));
  p.y = o.y + 43 + 17 * l.length + 4; p.h = Math.min(o.y + o.h - p.y, 270); if (p.h > 120) dibPrueba(p, id);
}
/* lo que enseña una prueba, en palabras */
function textoPrueba(id) {
  const P = PRUEBAS[id], [a, b] = P.lee, ano = x => String(Math.floor(x));
  return id === 'neuronas' ? T.f.prNeuronas(ano(P.nace), ano(a.ano)) : T.f.prTendon(ano(P.nace), ano(P.toma), ano(a.o), ano(a.ano), ano(b.ano));
}
/* La fecha que da el carbono 14: la curva del aire (BOMBA, media de cada año) y, sobre ella, lo que se midió en la muestra. Donde
   la curva pasa por ese valor está el año. c: el sitio; id: cuál (PRUEBAS) */
function dibPrueba(c, id) {
  const P = PRUEBAS[id], rayas = id === 'neuronas' ? [] : [[P.nace, T.ui['cv.nace']], [P.toma, T.ui['cv.toma']]];      /* las neuronas son del año en que nació: bastan ellas */
  const o = { x0: c.x + 4, x1: c.x + c.w - 6, y1: c.y + (rayas.length ? 40 : 24), y0: c.y + c.h - 24 }, A0 = 1950, A1 = 2016, MX = 850;
  const cero = o.y0 - 18, X = a => o.x0 + (o.x1 - o.x0) * (a - A0) / (A1 - A0), Y = v => cero - (cero - o.y1) * v / MX, linea = BOMBA.v.map((v, i) => [X(BOMBA.desde + i + .5), Y(v)]);
  const enEje = a => clamp(X(a), o.x0 + 14, o.x1 - 14);
  fuente(12); rotulo(T.ui['cv.carbono'], o.x0, c.y + 11, TENUE);
  for (const v of [0, 500]) { const y = Math.round(Y(v)) + .5; trazo([[o.x0, y], [o.x1, y]]); ctx.strokeStyle = v ? REJA : RAYA; ctx.lineWidth = 1; ctx.stroke(); }
  banda(linea, [[linea[0][0], cero], [linea[linea.length - 1][0], cero]]); ctx.fillStyle = 'rgba(255,209,102,.13)'; ctx.fill();
  trazo(linea); ctx.strokeStyle = AMBAR; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.stroke();
  for (const [a, s] of rayas) {
    trazo([[X(a), o.y1 - 2], [X(a), cero]]); ctx.setLineDash([2, 4]); ctx.strokeStyle = 'rgba(238,240,255,.65)'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]);
    rotulo(s, clamp(X(a), o.x0 + ancho(s) / 2, o.x1 - ancho(s) / 2), o.y1 - 7, TENUE, 'center');
  }
  rotuloSobre(T.ui['cv.mitadmas'], o.x0, Y(500) - 5, TENUE); rotulo(T.ui['cv.normal'], o.x0, cero + 14, TENUE);
  const puestos = [];
  for (const l of P.lee) {
    const col = colDe(l.id), y = Y(l.c14), son = [l.ano].concat(l.o || []), ult = X(Math.max(...son)), n = T.fichas[l.id].n;
    trazo([[o.x1, y], [X(Math.min(...son)), y]]); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    for (const a of son) {
      trazo([[X(a), y], [X(a), o.y0]]); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke(); punto(X(a), y, col, 4.5);
      fuente(12, 600); rotulo(String(Math.floor(a)), enEje(a), o.y0 + 17, TINTA, 'center'); puestos.push(enEje(a));
    }
    fuente(12.5, 600); rotuloSobre(cabe([n, n.split(' ').slice(-3).join(' ')], o.x1 - ult - 12), o.x1, y - 6, TINTA, 'right');
  }
  fuente(12); for (const a of [1950, 2010, 1980, 1990, 1960, 1970, 2000]) if (!puestos.some(q => Math.abs(q - enEje(a)) < 34)) { puestos.push(enEje(a)); rotulo(String(a), enEje(a), o.y0 + 17, TENUE, 'center'); }
}
/* La curva de una parte, en su ficha: cuántas de las de hoy ya estaban en cada momento, con lo que cambia entre estudios */
function dibCurva(c, p) {
  const o = { x0: c.x + 4, x1: c.x + c.w - 6, y1: c.y + 8, y0: c.y + c.h - 24 }, X = u => GX(o, u), Y = v => GY(o, 100 * v), u0 = aEje(limite(S.edad)), col = COL[p.g], v = CUE.dura(p, S.modo);
  for (const y of [0, .5, 1]) { const q = Math.round(Y(y)) + .5; ctx.beginPath(); ctx.moveTo(o.x0, q); ctx.lineTo(o.x1, q); ctx.strokeStyle = y ? REJA : RAYA; ctx.lineWidth = 1; ctx.stroke(); }
  const U = Array.from({ length: 81 }, (_, i) => mezcla(u0, 1, i / 80)), q = i => U.map((u, j) => [X(u), Y(j === 80 ? 1 : CUE.queda(v, deEje(u), i))]);
  banda(q(2), q(0)); ctx.fillStyle = col; ctx.globalAlpha = .28; ctx.fill(); ctx.globalAlpha = 1; trazo(q(1)); ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
  const n = quedan(p, S.modo, Infinity); if (n !== null) punto(X(EJE.nino), Y(n), col, 4.5);
  if (S.vista === 'queda') { const x = X(PASOS[S.i]); ctx.beginPath(); ctx.moveTo(x, o.y1 - 4); ctx.lineTo(x, o.y0); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.2; ctx.stroke(); }
  marcas(o, marcasTiempo(X), c.x, c.x + c.w);
  fuente(12); for (const y of [1, .5]) rotulo(F.pct(y), o.x0, Y(y) + 13, TENUE);   /* debajo de su raya: encima de la del 50 % cae el punto del corazón */
}

/* lo que no son células y sigue ahí: ojos, dientes y talones, con un punto blanco */
function restos() {
  const foco = S.ficha || S.encima || S.guia; ctx.save();
  for (const { id } of MATERIA) for (const [X, Y] of SITIO[id] || []) {
    const x = enX(V.yo, X, Y), y = enY(V.yo, X, Y), on = foco === id; ctx.globalAlpha = V.q * (foco && !on ? .35 : 1);
    if (on) { ctx.beginPath(); ctx.arc(x, y, 9, 0, TAU); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y, clamp(V.yo.k * .95, 2, 3.4), 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#05081a'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}
/* junto al ratón, el nombre de lo que hay debajo */
function globo() {
  const r = S.raton; if (!r || !r.id || arr) return; const s = T.fichas[r.id].n; fuente(13, 600);
  const w = ancho(s) + 34, x = clamp(r.x + 14, G.xL, G.xR - w), y = clamp(r.y - 34, G.top, G.bot - 28);
  ctx.beginPath(); ctx.roundRect(x, y, w, 26, 13); ctx.fillStyle = 'rgba(13,18,46,.95)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 14, y + 13, 4.5, 0, TAU);
  if (hueca(r.id)) { ctx.strokeStyle = colDe(r.id); ctx.lineWidth = 2.4; ctx.stroke(); } else { ctx.fillStyle = colDe(r.id); ctx.fill(); }
  rotulo(s, x + 24, y + 17.5, TINTA);
}
function disponer() {
  const x = G.xL, y = G.top, w = G.xR - G.xL, h = G.bot - G.top;
  if (S.vista === 'censo') disponerCenso(x, y, w, h); else { L.t = S.low; disponerQueda(x, y, w, h); }
}
/* todo lo que cambia entre contar y pesar, dibujado de una de las dos maneras */
function escena(modo) {
  figura(modo, V.yo);
  const censo = clamp(1 - 2 * V.q, 0, 1); if (censo && L.bi) { ctx.save(); ctx.globalAlpha = censo; figuraBacterias(modo, L.bi); ctx.restore(); }
  ctx.save();
  if (S.vista === 'censo') { ctx.globalAlpha = censo; rotulosCenso(modo); } else {
    restos(); ctx.globalAlpha = clamp(1.6 * V.q - .6, 0, 1); cifraQueda(modo); const o = L.graf;
    if (o) { if (S.prueba) dibPrueba({ x: o.x, y: o.y + 6, w: o.w, h: Math.min(o.h - 6, 330) }, S.prueba); else if (diasEn(V.u) === Infinity) dibNino(); else dibTiempo(modo); }
  }
  ctx.restore();
}
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S.W, S.H);
  silueta(V.yo, 'rgba(255,255,255,.025)', 'rgba(255,255,255,.2)'); conRaya(escena); globo();
}

/* ---------- interfaz: controles, lista y lectura ---------- */
const rT = $('#r-t'), rE = $('#r-e'), bPlay = $('#b-play'), lecturaEl = $('#lectura'), masEl = $('#lec-mas');
let CH = { fechas: [], modos: [] };
function montarControles() {
  const ficha = (v, s, clase) => `<button type="button"${clase ? ` class="${clase}"` : ''} data-v="${v}" aria-pressed="false">${rico(prose(s))}</button>`;
  $('#modos').innerHTML = MODOS.map(m => ficha(m, T.modos[m])).join('');
  $('#fechas').innerHTML = FECHAS.map(id => { const i = TIEMPOS.findIndex(t => t.id === id); return ficha(id, i ? nombre(i) : T.ui['infancia.c'], 'chipb'); }).join('');
  for (const k of Object.keys(CH)) CH[k] = $$('#' + k + ' button');
  rE.min = EDAD.min; rE.max = EDAD.max;
  $('#notas').innerHTML = NOTAS.map(o => {
    const t = T.notas[o.id], z = T.cert[o.z];
    return `<article class="nota"><h3>${rico(prose(t.n))}</h3><span class="cz"><b>${rico(z[0])}</b>${rico(z[1])}</span><p>${rico(prose(t.d))}</p></article>`;
  }).join('');
  /* los textos que ya venían en la plantilla: las cifras que no se parten y el dos de «CO₂». Se mira texto a texto, sin tocar
     las etiquetas */
  const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, n => n.parentNode.closest('script,style,sub') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT), todos = [];
  while (w.nextNode()) todos.push(w.currentNode);
  for (const n of todos) {
    const s = prose(n.nodeValue);
    if (s.includes('₂')) { const e = document.createElement('span'); e.innerHTML = rico(s); n.replaceWith(...e.childNodes); } else if (s !== n.nodeValue) n.nodeValue = s;
  }
}
/* en las filas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
function marcar(lista, v) { for (const c of lista) { const on = c.dataset.v === String(v); if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); } }

/* La lista de las partes. En el censo, de la que más hay a la que menos, o de la que más pesa; en la otra sala, de la que más
   dura a la que menos, y detrás lo que no son células. Se monta cuando cambia el orden; si no, solo se ponen al día las cifras. */
let enLista = [], montada = '';
function ordenLista() {
  if (S.vista === 'queda') return [['partes.queda', DURAN[S.modo]], ['partes.materia', MATERIA.map(m => m.id)]];
  const detras = p => S.nucleo && p.nucleo === false ? 1 : 0;
  const l = PARTES.slice().sort((a, b) => detras(a) - detras(b) || CUE.tanto(b, S.modo) - CUE.tanto(a, S.modo)).map(p => p.id);
  return [['partes.' + S.modo + (S.nucleo ? '.nucleo' : ''), l], ['partes.ademas', (S.modo === 'pesar' ? ['fuera'] : []).concat('bacterias', 'cuerpos')]];
}
/* la cifra de cada renglón, y qué parte de la barra llena (sin barra, null) */
function valorLista(id) {
  const p = PARTE[id];
  if (S.vista === 'queda') { if (!p) return [T.fichas[id].v, null]; const f = quedan(p, S.modo, TIEMPOS[S.i].d); return f === null ? [T.ui['sinmedir'], null] : [sigue(f), 100 * f]; }
  if (id === 'cuerpos') return ['', null];
  if (id === 'bacterias') return [S.modo === 'pesar' ? peso(BACTERIAS.kg) : cuantas(BACTERIAS.n, 2), null];
  if (id === 'fuera') return [peso(HOMBRE.fuera), null];
  if (S.nucleo && p.nucleo === false) return [T.ui['sinnucleo'], null];
  const parte = 100 * CUE.tanto(p, S.modo) / (S.nucleo ? CON : TODO)[S.modo]; return [S.modo === 'pesar' ? peso(p.kg) : porc(parte), parte];
}
function pintarLista() {
  const o = ordenLista(), clave = JSON.stringify(o);
  if (clave !== montada) {
    const f = document.activeElement, id = f && partesEl.contains(f) ? f.dataset.v : null; montada = clave; enLista = o[0][1].concat(o[1][1]);
    const boton = id => `<button type="button" class="pz${hueca(id) && S.vista === 'queda' ? ' hueco' : ''}" data-v="${id}" aria-haspopup="dialog" style="--c:${colDe(id)}">`
      + `<i></i><span>${rico(T.fichas[id].n)}</span><b></b><u></u></button>`;
    partesEl.innerHTML = o.map(([t, l]) => `<h2>${rico(T.ui[t])}</h2>` + l.map(boton).join('')).join('');
    if (id) { const b = $(`[data-v="${id}"]`, partesEl); if (b) b.focus({ preventScroll: true }); }
    partesEl.scrollLeft = 0; if (!S.ancha) partesEl.scrollTop = 0;
  }
  for (const b of $$('.pz', partesEl)) {
    const [s, p] = valorLista(b.dataset.v); txt($('b', b), s);
    b.classList.toggle('sinbarra', p === null); b.classList.toggle('poco', p !== null && p < .5); b.style.setProperty('--p', (p === null ? 0 : p) + '%');
  }
}
function senalar() { const id = S.ficha || S.encima || S.guia || (S.raton && S.raton.id); for (const b of $$('.pz', partesEl)) b.classList.toggle('viva', b.dataset.v === id); }

/* La lectura, frase a frase y de más a menos necesaria, y en `breve`, de más larga a más corta, lo que se dice donde no cabe ni la
   primera. En el censo, las bacterias empiezan por dónde están, y las dos cifras llevan su margen. */
function lectura() {
  const pesar = S.modo === 'pesar', s = []; breve = [];
  if (S.vista === 'censo') {
    const carne = [PARTE.musculo, PARTE.grasa], bichos = T.f.lecPesar(peso(BACTERIAS.kg), peso(HOMBRE.peso), ent(BACTERIAS.kg / GRANO.kg));
    if (pesar && S.nucleo) { const n = [kilos(CON.pesar), ent(100 * SIN.contar / TODO.contar), peso(SIN.pesar)]; s.push(T.f.lecNucleoKg(...n), bichos); breve = [T.f.lecNucleoKgC(n[0], n[2])]; }
    else if (pesar) {
      s.push(bichos, T.f.lecCarne(porc(100 * suma(carne, 'kg') / TODO.pesar), porc(100 * suma(carne, 'n') / TODO.contar)));
      s.push(T.f.lecFuera(kilos(HOMBRE.fuera)));
    } else if (S.nucleo) { const n = [cuantas(CON.contar, 2), tocan()]; s.push(T.f.lecNucleo(...n)); breve = [T.f.lecNucleoC(...n), T.f.lecNucleoCC(...n)]; }
    else {
      const n = [cuantas(BACTERIAS.n, 2), cuantas(TODO.contar, 2), F.pct(BACTERIAS.err), F.pct(HOMBRE.err)]; breve = [T.f.lecCensoC(...n), T.f.lecCensoCC(...n)];
      s.push(T.f.lecCenso(...n), T.f.lecRojos(ent(100 * PARTE.rojos.n / TODO.contar)), T.ui['lec.menos']);
    }
    return s;
  }
  const d = TIEMPOS[S.i].d, c = cuenta(entero(S.modo, d)), n = [ent(c.n), F.num(c.base)];
  if (d === 0) return [T.f.lecHoy(nuevasHoy())];
  if (d === Infinity) { s.push((pesar ? T.f.lecNinoKg : T.f.lecNino)(...n)); breve = [(pesar ? T.f.lecNinoKgC : T.f.lecNinoC)(...n)]; }
  else { const m = margenes(c); n.push(cuando(S.i)); s.push((pesar ? T.f.lecQuedaKg : T.f.lecQueda)(...n, m[0])); breve = m.map(x => (pesar ? T.f.lecQuedaKgC : T.f.lecQueda)(...n, x)); }
  if (c.sin) s.push((pesar ? T.f.lecSinKg : T.f.lecSin)(ent(c.sin)));
  if (pesar && d !== Infinity) s.push(T.ui['lec.materia']);
  return s;
}
/* Lo que está en el dibujo y no en la lectura ni en la lista: lo que da otra cuenta, cuánto es un grano, los contornos, la misma
   cuenta hecha de la otra manera o, de la infancia, resto a resto y cómo se sabe */
function soloDibujo() {
  const pesar = S.modo === 'pesar', d = TIEMPOS[S.i].d, prueba = id => prose(textoPrueba(id));
  if (S.vista === 'censo') {
    if (pesar) return (S.nucleo ? [] : [T.f.masOtraKg(kilos(HOMBRE.peso), kilos(HOMBRE.kg), kilos(OTRA.kg))]).concat(T.f.masGranoKg(peso(GRANO.kg)));
    const m = F.pct(BACTERIAS.err), otra = S.nucleo ? [T.f.masOtraNucleo(cuantas(OTRA.con, 2)), T.f.masBacterias(cuantas(BACTERIAS.n, 2), m)] : [T.f.masPorCelula(tocan()), T.f.masOtra(cuantas(OTRA.n, 2))];
    return otra.concat(T.f.masGrano(cuantas(GRANO.n)), T.f.masContornos(m));
  }
  if (S.prueba) return [prueba(S.prueba)]; if (d === 0) return [];
  if (d === Infinity) return DEL_NINO.map(id => T.f.masNino(...T.nino[id])).concat(prueba('neuronas'));
  const c = cuenta(entero(pesar ? 'contar' : 'pesar', d)); return [(pesar ? T.f.masContando : T.f.masPesando)(ent(c.n), F.num(c.base), cuando(S.i))];
}
/* Donde la lectura tiene tope de alto (las pantallas bajas y los pasos de aprieto), no se corta a media frase: se le quitan
   frases enteras, las últimas, hasta que cabe; si no cabe ni la primera, se pone una breve; y si tampoco, nada: lo que diría está
   en el dibujo. Para quien usa un lector de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o porque solo
   lo dice el dibujo, va detrás de ella en un párrafo que no se ve (#lec-mas), sin repetir nada. */
let frases = [], dibujadas = [], breve = [];
function ajustarLectura() {
  const sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
  let n = frases.length; txt(lecturaEl, frases.join(' '));
  while (n > 1 && sobra()) txt(lecturaEl, frases.slice(0, --n).join(' '));
  if (sobra()) { n = 0; for (const b of breve.concat('')) { txt(lecturaEl, prose(b)); if (!sobra()) break; } } else if (!lecturaEl.getClientRects().length) n = 0;
  if (n) lecturaEl.removeAttribute('aria-hidden'); else lecturaEl.setAttribute('aria-hidden', 'true');
  const mas = frases.slice(n).concat(dibujadas).join(' '); masEl.hidden = !mas; txt(masEl, mas);
}
/* Lo que se oye es lo que se ve. La región viva se vacía en cuanto algo cambia, dice la lectura entera cuando el cambio se asienta y
   se vacía a los cinco segundos, para que no quede en la página un segundo pie escondido. Al abrir no dice nada, que la lectura ya
   está ahí; y mientras el tiempo pasa solo o se arrastra, tampoco: al pararse, dice dónde se ha quedado. */
function decir(s) {
  if (s === S.dicho) return; const voz = $('#live'); S.dicho = s; clearTimeout(S.voz); txt(voz, '');
  if (s && S.listo) S.voz = setTimeout(() => { txt(voz, s); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}
function pintar() {
  body.dataset.modo = S.modo; marcar(CH.modos, S.modo); $('#b-nu').setAttribute('aria-pressed', S.nucleo);
  if (S.vista === 'queda') {
    const p = primero(S.edad), v = S.i === 0 ? 0 : S.i - p + 1; rT.min = 0; rT.max = ULTIMO - p + 1; if (+rT.value !== v) rT.value = v;
    txt($('#o-t'), cuando(S.i)); rT.setAttribute('aria-valuetext', cuando(S.i)); marcar(CH.fechas, TIEMPOS[S.i].id);
    /* hasta dónde se puede mirar con esa edad y por qué: se lee junto a ella, y es la descripción de los dos mandos y de las fechas apagadas */
    const tope = prose(T.f.tope(anos(Math.round(limite(S.edad) / CUE.ANO)))); txt($('#n-e'), tope);
    for (const b of CH.fechas) {
      const { d } = MOMENTO[b.dataset.v]; b.disabled = d !== Infinity && d > limite(S.edad) + .5;
      if (b.disabled) { b.title = tope; b.setAttribute('aria-describedby', 'n-e'); } else { b.removeAttribute('title'); b.removeAttribute('aria-describedby'); }
    }
    if (+rE.value !== S.edad) rE.value = S.edad; txt($('#o-e'), anos(S.edad)); rE.setAttribute('aria-valuetext', T.f.ariaEdad(anos(S.edad)));
  }
  pintarLista(); senalar(); frases = lectura().map(prose); dibujadas = soloDibujo().map(prose); ajustarLectura(); if (S.ficha) pintarFicha();
  decir(S.corre || arr && arr.lleva ? '' : frases.join(' '));
}
/* al cambiar algo: se pone al día la interfaz y se guarda; el dibujo va hacia lo que dice el estado (seguir) */
/* Mientras se lleva un control (el dedo o el ratón apretados, una tecla que se repite, el tiempo que corre) la interfaz solo se aprieta, para que no
   baile bajo el dedo. Al soltarlo, y con cada cambio que no es un arrastre (una opción, un interruptor, una pulsación), se mide de
   cero: así la misma escena se ve igual se llegue a ella como se llegue, y no más apretada por venir de otra con la lectura más
   larga. */
let cogido = false, porMedir = false;
function medirDeCero() { if (!S.listo) return; if (cogido || S.corre) { porMedir = true; return; } porMedir = false; measure(); }
const soltar = () => { cogido = false; if (porMedir) medirDeCero(); };
addEventListener('pointerdown', () => { cogido = true; }, true); addEventListener('keydown', e => { if (e.repeat) cogido = true; }, true);
for (const ev of ['pointerup', 'pointercancel', 'keyup']) addEventListener(ev, soltar, true);
addEventListener('blur', soltar);      /* el de la ventana, que es el que no burbujea hasta aquí desde un control: al cambiar de pestaña con algo cogido */
function recalc() { if (S.listo) quitarPista(); V.ya = false; S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

function setVista(v, salto) {
  parar(); S.vista = v; S.encima = S.raton = null; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]); if (S.paso < 0) S.guia = S.prueba = null;
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v); stage.setAttribute('aria-label', T.ui['escena.' + v]); stage.className = '';
  pintar(); measure(); recalc(); if (salto) seguir(1e9);
}

/* ---------- fichas ---------- */
const dFicha = $('#d-ficha');
/* un lienzo de la ficha: del ancho que tenga, con el alto que se le da; dib dibuja con las mismas funciones que la escena */
function enLienzo(sel, alto, etiqueta, dib) {
  const c = $(sel), w = Math.round(c.parentNode.clientWidth) || 300, d = Math.min(devicePixelRatio || 1, 2), antes = ctx;
  c.style.setProperty('--h', alto + 'px'); c.setAttribute('aria-label', etiqueta); c.width = Math.round(w * d); c.height = Math.round(alto * d);
  ctx = c.getContext('2d'); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, alto);
  try { dib({ x: 0, y: 0, w, h: alto }); } finally { ctx = antes; }
}
const cabecera = (k, mas = '') => `<th scope="col"${mas}>${rico(prose(T.ui['ficha.' + k]))}</th>`;
const tablaCuerpos = () => '<tr>' + ['quien', 'kilos', 'celulas', 'bacterias', 'razon'].map(k => cabecera(k)).join('') + '</tr>' + CUERPOS.map(c =>
  `<tr><td>${rico(T.personas[c.id])}</td><td>${F.withUnit(F.num(c.kg), 'kg')}</td><td>${F.fmtCount(c.n * 1e12)}</td><td>${F.fmtCount(c.b * 1e12)}</td><td>${F.fixed(c.r, 1)}</td></tr>`).join('');
const tablaHuesos = () => '<tr>' + cabecera('hueso') + cabecera('antes', ' colspan="2"') + '</tr>' + HUESOS.map(h =>
  `<tr><td>${rico(T.huesos[h.id])}</td><td class="ba"><u style="--p:${h.v}%"></u></td><td>${F.pct(h.v / 100, 1)}</td></tr>`).join('');
function pintarFicha() {
  const id = S.ficha, t = T.fichas[id], p = PARTE[id], z = T.cert[CERTEZA[id]], d = TIEMPOS[S.i].d, tabla = $('#fi-tabla'), dl = $('#fi-dl');
  $('#fi-tit').innerHTML = `<i${hueca(id) ? ' class="hueco"' : ''} style="--c:${colDe(id)}"></i>${rico(mayus(t.n))}`; $('#fi-cz').innerHTML = `<b>${rico(z[0])}</b>${rico(z[1])}`;
  txt($('#fi-d'), prose(t.d)); txt($('#fi-fuente'), prose(t.f));
  const filas = p ? [
    ['son', T.f.fiSon(cuantas(p.n), porc(100 * p.n / TODO.contar))], ['pesan', T.f.fiPesan(peso(p.kg), porc(100 * p.kg / TODO.pesar))],
    ['granos', T.f.fiGranos(ent(granosDe(id, 'contar')), ent(granosDe(id, 'pesar')))],
  ] : [];
  if (p && S.vista === 'queda' && d > 0) {
    const [a, f, b] = [0, 1, 2].map(i => quedan(p, S.modo, d, i)); if (f === null) filas.push(['siguen', T.f.fiSin()]);
    else filas.push(['siguen', sigue(a) === sigue(b) ? T.f.fiSiguen(sigue(f), cuando(S.i)) : T.f.fiSiguenEntre(sigue(f), cuando(S.i), sigue(a), sigue(b))]);
  }
  dl.hidden = !filas.length; dl.innerHTML = filas.map(([k, v]) => `<dt>${rico(T.ui['ficha.' + k])}</dt><dd>${rico(v)}</dd>`).join('');
  const conCurva = !!(p && CUE.dura(p, S.modo)), pr = PRUEBA_DE[id]; $('#fi-curva').hidden = !conCurva; $('#fi-prueba').hidden = !pr;
  if (pr) { const s = prose(textoPrueba(pr)); txt($('#fi-prueba-t'), s); enLienzo('#cv-prueba', 206, s, o => dibPrueba(o, pr)); }
  if (conCurva) { txt($('#fi-curva-t'), T.ui['ficha.curva']); enLienzo('#cv-curva', 118, T.ui['ficha.curva'], o => dibCurva(o, p)); }
  tabla.hidden = id !== 'cuerpos' && id !== 'huesos';
  if (id === 'cuerpos') tabla.innerHTML = tablaCuerpos(); if (id === 'huesos') tabla.innerHTML = tablaHuesos();
}
function abrirFicha(id) { if (!(id in FICHA)) return; S.ficha = id; quitarPista(); abrir('#d-ficha'); pintarFicha(); dFicha.scrollTop = 0; senalar(); S.dirty = true; }
const vecina = d => { const l = enLista.includes(S.ficha) ? enLista : enLista.concat(S.ficha); abrirFicha(l[(l.indexOf(S.ficha) + d + l.length) % l.length]); };

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala, si se cuenta o se pesa, el momento y la parte que se enseña. Si con la edad elegida no se puede
   mirar tan atrás, se pone la del principio. Es un paseo: al abrirlo se aparta lo que había (S.mio), que vuelve al cerrarlo o al
   terminarlo, y mientras dura no se guarda nada. */
const conRayaNueva = antes => { if (antes !== S.modo) V.m = calma.matches ? 1 : 0; };
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0, antes = S.modo;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, modo: S.modo, nucleo: S.nucleo, i: S.i, edad: S.edad }; }
  S.paso = i;
  S.modo = p.modo; S.nucleo = !!p.nucleo; S.guia = p.foco || null; S.prueba = p.prueba || null;
  if (p.hace) { const m = MOMENTO[p.hace]; if (m.d !== Infinity && m.d > limite(S.edad) + .5) S.edad = INICIAL.edad; S.i = TIEMPOS.indexOf(m); }
  conRayaNueva(antes);
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), prose(t.n)); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, antes = S.modo, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 });      /* lo que señalaba la parada lo quita setVista, que va siempre detrás */
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { conRayaNueva(antes); setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
/* a otra sala desde las pestañas o el teclado: si está abierto el recorrido, se acaba */
function irSala(v) { const antes = S.modo; cerrarRecorrido(true); conRayaNueva(antes); setVista(v); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. Va en el hash (#queda&hace=10a&modo=pesar), con lo de
   la sala que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las dos (todo): así, al
   volver o al recargar no se pierde nada. modo, contar o pesar; nucleo=1, solo las que lo tienen, en la sala 1; hace, el momento (10a,
   80d, infancia, hoy), y edad, los años de quien mira, en la 2. */
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v;
  if (S.modo !== INICIAL.modo) p.push('modo=' + S.modo);
  if (en('censo') && S.nucleo !== INICIAL.nucleo) p.push('nucleo=' + (S.nucleo ? 1 : 0));
  if (en('queda') && TIEMPOS[S.i].id !== INICIAL.hace) p.push('hace=' + TIEMPOS[S.i].id);
  if (en('queda') && S.edad !== INICIAL.edad) p.push('edad=' + S.edad);
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Lo que trae un enlace se lleva a lo que se puede enseñar: una edad que se sale va al extremo; un momento que no está en el mando, al
   más cercano de los que hay con esa edad; lo que no existe, y lo de la otra sala, no cuenta. todo: viene de la memoria o del
   historial, con lo de las dos salas. */
const num = s => /^-?\d{1,6}(\.\d+)?$/.test(s || '') ? +s : null, entre = (s, a, b, no) => num(s) === null ? no : clamp(Math.round(num(s)), a, b);
function momento(id) {
  const p = primero(S.edad), m = /^(\d{1,6})([ad])$/.exec(id || ''); if (id in MOMENTO) { const i = TIEMPOS.indexOf(MOMENTO[id]); return i ? Math.max(i, p) : 0; }
  if (!m) return Math.max(TIEMPOS.indexOf(MOMENTO[INICIAL.hace]), p);
  const u = aEje(m[1] * (m[2] === 'a' ? CUE.ANO : 1)); let i = ULTIMO; for (let j = p; j < ULTIMO; j++) if (Math.abs(PASOS[j] - u) < Math.abs(PASOS[i] - u)) i = j; return i;
}
function aplicar(o, todo) {
  const de = v => todo === true || o.vista === v;
  S.vista = o.vista; S.modo = o.modo in MODO ? o.modo : INICIAL.modo; S.nucleo = de('censo') && o.nucleo === '1' ? true : INICIAL.nucleo;
  S.edad = entre(de('queda') && o.edad, EDAD.min, EDAD.max, INICIAL.edad); S.i = momento(de('queda') ? o.hace : INICIAL.hace);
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
  const s = location.hash.slice(1), suyo = deAntes(), o = suyo || leer(s), antes = S.modo; if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); aplicar(o, !!suyo); conRayaNueva(antes); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Lo que se dibuja sigue a lo que dice el estado: recorre en cada fotograma una parte del camino que le falta. Parte siempre
   de donde está, así que varias pulsaciones seguidas suman. Con movimiento reducido llega de una vez. */
const RESORTE = { eje: 150, sala: 190, luz: 140, sitio: 170 }, BARRIDO = 900;         /* ms en que se recorre algo más de la mitad del camino; y lo que tarda la raya */
function seguir(dt) {
  const f = q => calma.matches || dt > 1e6 ? 1 : 1 - Math.exp(-dt / q); let vivo = false;
  const va = (o, k, a, ms, junto) => { const d = a - o[k]; if (!d) return; const e = f(ms); if (e === 1 || Math.abs(d) < junto) o[k] = a; else o[k] += d * e; vivo = true; };
  if (arr && arr.lleva || S.corre && !calma.matches) vivo = true; else va(V, 'u', PASOS[S.i], RESORTE.eje, 4e-4);       /* mientras se arrastra o pasa el tiempo, V.u lo lleva quien lo mueve */
  va(V, 'q', S.vista === 'queda' ? 1 : 0, RESORTE.sala, .004); va(V, 'nu', S.nucleo ? 1 : 0, RESORTE.luz, .01);
  for (const k of ['x', 'y', 'k']) va(V.yo, k, L.yo[k], RESORTE.sitio, k === 'k' ? .004 : .25);
  if (V.m < 1) { V.m = calma.matches || dt > 1e6 ? 1 : Math.min(1, V.m + dt / BARRIDO); vivo = true; }
  return vivo;
}
/* el tiempo que pasa solo, hacia hoy: a tantos ms por década (RITMO). De la infancia sale tras una pausa y salta los años en que
   se crecía. Con movimiento reducido va de fecha en fecha, parándose en cada una */
function avanzar(dt, ahora) {
  if (calma.matches) {
    if (ahora < S.espera) return; S.espera = ahora + RITMO.parada; const p = primero(S.edad), id = FECHAS.find(f => { const i = TIEMPOS.indexOf(MOMENTO[f]); return i > S.i && i >= p; });
    if (id) S.i = TIEMPOS.indexOf(MOMENTO[id]); else parar(); recalc(); return;
  }
  const lejos = aEje(limite(S.edad)); if (V.u < lejos) { if (ahora < S.espera) return; V.u = lejos; }
  V.u = Math.min(1, V.u + (EJE.hasta - EJE.desde) / LOG / RITMO.decada * dt);
  const i = cercano(V.u); if (i !== S.i) { S.i = i; pintar(); } if (V.u >= 1) parar();
}
function rotularPlay() { const s = S.corre ? 'parar' : 'correr'; bPlay.setAttribute('aria-pressed', S.corre); bPlay.setAttribute('aria-label', T.ui[s]); bPlay.title = T.ui[s + '.tip']; }
function parar() { if (!S.corre) return; S.corre = false; rotularPlay(); recalc(); }
function correr() {
  if (S.vista !== 'queda') return; if (S.corre) { parar(); return; }
  quitarPista(); S.prueba = null; if (S.i === ULTIMO) { S.i = 0; V.u = PASOS[0]; recalc(); }
  S.corre = true; S.espera = performance.now() + (calma.matches ? RITMO.parada : RITMO.primero); rotularPlay();
}
let previo = 0;
function frame(t) {
  const dt = Math.min(60, t - previo); previo = t;
  if (S.corre && !document.hidden) avanzar(dt, t);
  if (!V.ya || S.corre || (arr && arr.lleva)) { V.ya = !seguir(dt); S.dirty = true; }
  if (S.dirty) { S.dirty = false; draw(); }
  if (S.guardar && t > S.guardar && !S.corre) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* i: un puesto en TIEMPOS. Entre la infancia y lo más lejos que se puede mirar no hay ninguno */
function ponI(i, de) { parar(); S.prueba = null; const p = primero(S.edad); i = clamp(i, 0, ULTIMO); if (i > 0 && i < p) i = de > 0 ? p : 0; S.i = i; recalc(); }
const muevele = n => { const p = primero(S.edad), v = (S.i === 0 ? 0 : S.i - p + 1) + n; ponI(v <= 0 ? 0 : v + p - 1); };
function ponEdad(e) { parar(); S.edad = clamp(Math.round(e), EDAD.min, EDAD.max); if (S.i) S.i = Math.max(S.i, primero(S.edad)); recalc(); }
function ponModo(m) { const antes = S.modo; if (m === antes) return; S.modo = m; conRayaNueva(antes); quitarPista(); recalc(); }
function ponNucleo() { S.nucleo = !S.nucleo; quitarPista(); recalc(); }
/* Qué hay en un punto del dibujo: 'graf', la gráfica del tiempo; el id de una ficha; o nada. Un grano se busca hasta a `r`
   píxeles, y gana el más cercano; de las bacterias vale cualquier sitio de su figura */
function dentro(b, x, y, k) {
  const X = L.t ? (b.y - y) / k : (x - b.x) / k, Y = L.t ? (x - b.x) / k + SUELO : (y - b.y) / k + SUELO;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const si = ctx.isPointInPath(SILUETA, X, Y); ctx.restore(); return si;
}
function zona(x, y, r) {
  if (S.vista === 'queda') {
    const o = L.graf; for (const id of ['cristalino', 'esmalte', 'tendon']) for (const [X, Y] of SITIO[id]) if (Math.hypot(enX(V.yo, X, Y) - x, enY(V.yo, X, Y) - y) < Math.max(7, r * .6)) return id;
    if (o && x >= o.x - 6 && x <= o.x + o.w + 8 && y >= o.y - 4 && y <= o.y + o.h + 6) {
      if (S.prueba) return S.prueba; if (S.i) return 'graf';
      if (conPrueba() && x > o.x + ANCHO_NINO + 40) return PRUEBA_DE[S.guia] || 'neuronas';
      const f = filasNino().find(q => y >= q.y - 4 && y < q.y + q.alto - 4); return f ? f.id : '';
    }
  } else if (L.bi && dentro(L.bi, x, y, L.bi.k * ESCALA)) return 'bacterias';
  const c = CUERPO[S.modo], b = V.yo; let m = r * r, id = '';
  for (let i = 0; i < c.n; i++) { const dx = enX(b, c.X[i], c.Y[i]) - x, dy = enY(b, c.X[i], c.Y[i]) - y, d = dx * dx + dy * dy; if (d < m) { m = d; id = c.de[i]; } }
  return id === 'liquido' || id === 'solido' ? 'fuera' : id;
}
/* lleva el momento a donde señala el puntero */
function llevar(x) {
  const o = marco(L.graf), u = clamp((x - o.x0) / (o.x1 - o.x0), 0, 1), i = cercano(u); S.prueba = null;
  V.u = i === 0 ? PASOS[0] : Math.max(u, aEje(limite(S.edad))); if (i !== S.i) { S.i = i; recalc(); } else { V.ya = false; S.dirty = true; }
}
/* En la gráfica, el puntero lleva el tiempo desde que se apoya. En el cuerpo, un toque abre la ficha de lo que haya debajo: se
   atiende al levantar el dedo, si no se ha movido. */
let arr = null, atendido = 0;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || arr) return; const z = zona(e.clientX, e.clientY, e.pointerType === 'mouse' ? 10 : 18); if (!z) return;
  parar(); arr = { id: e.pointerId, x: e.clientX, y: e.clientY, z, lleva: z === 'graf' }; stage.setPointerCapture(e.pointerId); quitarPista(); if (arr.lleva) llevar(e.clientX);
});
stage.addEventListener('pointermove', e => {
  if (arr) { if (e.pointerId === arr.id && arr.lleva) llevar(e.clientX); return; }
  if (e.pointerType !== 'mouse') return;
  const z = zona(e.clientX, e.clientY, 10), id = z && z !== 'graf' ? z : null, ya = S.raton && S.raton.id; stage.className = z === 'graf' ? 'mueve' : z ? 'pulsa' : '';
  S.raton = id ? { x: e.clientX, y: e.clientY, id } : null; if (id || ya) S.dirty = true; if (id !== ya) senalar();
});
stage.addEventListener('pointerleave', () => { if (S.raton) { S.raton = null; S.dirty = true; senalar(); } });
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null;
  if (a.lleva) recalc(); else if (e.type === 'pointerup' && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 12) abrirFicha(a.z);
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body && !dFicha.open) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí ya no está el dibujo, sino
   la ficha que se acaba de abrir: la cerrarían o pulsarían lo que quedara bajo el dedo. El visor ya ha atendido el toque, así que
   anula lo que el navegador iba a mandar detrás («preventDefault» en el «touchend»). Por si un navegador no hace caso, el click
   que llegue sin otro toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);

const rota = (l, v) => l[(l.indexOf(v) + 1) % l.length];
const abrir = sel => { const d = $(sel); if (!d.open) { parar(); d.showModal(); } };
const VISTA_TECLA = { 1: 'censo', 2: 'queda' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (dFicha.open && (k === 'ArrowLeft' || k === 'ArrowRight')) { vecina(k === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
  if ($('dialog[open]')) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  const queda = S.vista === 'queda';
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (queda && (k === 'ArrowLeft' || k === 'ArrowRight')) muevele((k === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 10 : 1));
  else if (queda && (k === 'ArrowUp' || k === 'ArrowDown')) ponEdad(S.edad + (k === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? EDAD.mucho : 1));
  else if (k === ' ' && queda) correr();
  else if (k === 'm') ponModo(rota(MODOS, S.modo));
  else if (k === 'n' && !queda) ponNucleo();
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
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => { quitarPista(); irSala(v); });
rT.addEventListener('input', () => { quitarPista(); const v = +rT.value; ponI(v ? v + primero(S.edad) - 1 : 0); });
rE.addEventListener('input', () => ponEdad(+rE.value));
/* con el teclado puesto en un mando, mayúsculas y Re Pág y Av Pág van de diez en diez, como fuera de él */
for (const [r, mueve, mucho] of [[rT, muevele, 10], [rE, n => ponEdad(S.edad + n), EDAD.mucho]]) r.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
  if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
  mueve(d * (e.shiftKey || e.key.startsWith('Page') ? mucho : 1)); e.preventDefault(); quitarPista();
});
bPlay.addEventListener('click', correr);
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
alPulsar('#modos', v => { if (v in MODO) ponModo(v); });
alPulsar('#fechas', v => { quitarPista(); if (v in MOMENTO) ponI(TIEMPOS.indexOf(MOMENTO[v])); });
alPulsar('#partes', v => abrirFicha(v));
for (const [ev, on] of [['pointerover', 1], ['focusin', 1], ['pointerout', 0], ['focusout', 0]]) partesEl.addEventListener(ev, e => {
  if (e.pointerType === 'touch') return; const b = e.target.closest('.pz'), id = on && b ? b.dataset.v : null; if (id !== S.encima) { S.encima = id; S.dirty = true; senalar(); }
});
$('#b-nu').addEventListener('click', ponNucleo);
$('#b-otros').addEventListener('click', () => abrirFicha('cuerpos'));
$('#fi-prev').addEventListener('click', () => vecina(-1)); $('#fi-next').addEventListener('click', () => vecina(1));
dFicha.addEventListener('close', () => { S.ficha = null; S.dirty = true; senalar(); });
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Lo primero que se puede hacer. Solo en la escena de partida: quien llega por un enlace, o vuelve a donde lo dejó, ya sabe a qué
   viene. Se va con el primer cambio, o al rato, y no queda en la página */
let hint = $('#hint');
function quitarPista(ya) {
  if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; }
  h.classList.add('off'); setTimeout(() => h.remove(), 800);
}

/* ---------- arranque ---------- */
addEventListener('resize', () => { measure(); if (S.ficha) pintarFicha(); });
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, el aviso de idioma al cerrarlo): cuando pasa,
   se vuelve a medir */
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
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a pintar, y la
   ficha abierta también */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); if (S.ficha) pintarFicha(); });
(function start() {
  montarControles(); rotularPlay(); S.i = TIEMPOS.indexOf(MOMENTO[INICIAL.hace]); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || estado(true) !== partida) quitarPista(true);
  setVista(S.vista, true); Object.assign(V.yo, L.yo); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
