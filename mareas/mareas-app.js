(function () {
'use strict';
const TAU = Math.PI * 2, RAD = Math.PI / 180, MIN = 60000, HORA = 3600000, DIA = 86400000, PASO = 10 * MIN;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const { cos, sin, atan2, abs, round, floor, hypot, PI } = Math;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mezcla = (a, b, f) => a + (b - a) * f, suave = f => f * f * (3 - 2 * f);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement, body = document.body;
const calma = matchMedia('(prefers-reduced-motion: reduce)');
/* txt y htm escriben solo si lo que hay que poner ha cambiado: con el mar en marcha se pasa por aquí en cada fotograma */
const escrito = new WeakMap();
const txt = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.textContent = s; } }, htm = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.innerHTML = s; } };

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. */
const F = BASEFMT(T.lang), prose = F.prose, U = (s, u) => F.withUnit(s, u);
const ent = x => F.fixed(x, 0), m1 = x => U(F.fixed(x, 1), 'm'), m2 = x => U(F.fixed(x, 2), 'm'), m0 = x => U(ent(x), 'm'), km = x => U(ent(x), 'km');
/* con su signo; a cero, sin él */
const signo = (x, d) => (round(x * 10 ** d) > 0 ? '+' : '') + F.fixed(x, d), altura = z => U(signo(z, 2), 'm');
/* un rato, en horas y minutos; los minutos, de cinco en cinco si se pide */
const rato = (ms, de = 1) => { const m = round(abs(ms) / MIN / de) * de, h = floor(m / 60), q = m % 60; return [h ? U(ent(h), 'h') : '', q || !h ? U(ent(q), 'min') : ''].filter(Boolean).join(' '); };

/* ---------- la hora de cada sitio ---------- */
/* Las cuentas van en ms de época, UTC. Para escribir la hora de un puerto se le suma lo que su huso va por delante, y lo que
   sale se lee como si fuera UTC: así el navegador solo tiene que decir ese adelanto, que se guarda de hora en hora */
const INTL = new Map();
function intl(o, loc = T.locale) { const k = loc + JSON.stringify(o); let f = INTL.get(k); if (!f) INTL.set(k, f = new Intl.DateTimeFormat(loc, o)); return f; }
const DESF = new Map();
function desfase(ms, tz) {
  const h = floor(ms / HORA), k = tz + h; let d = DESF.get(k); if (d !== undefined) return d;
  try { const p = Object.create(null); for (const q of intl({ timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }, 'en-US').formatToParts(h * HORA)) p[q.type] = +q.value; d = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - h * HORA; } catch (e) { d = 0; }
  if (DESF.size > 20000) DESF.clear(); DESF.set(k, d); return d;
}
const local = (ms, tz) => ms + desfase(ms, tz);
/* el instante en que un huso marca una hora local dada; si ese día cambia la hora, la de después */
const desdeLocal = (l, tz) => { const u = l - desfase(l, tz); return l - desfase(u, tz); };
const medianoche = (ms, tz) => desdeLocal(floor(local(ms, tz) / DIA) * DIA, tz);
const escribe = (l, o) => intl({ timeZone: 'UTC', ...o }).format(l).replace(/[.,]/g, '');
const reloj = (ms, tz) => { const m = floor(local(ms, tz) / MIN) % 1440; return floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
const dia = (ms, tz) => escribe(local(ms, tz), { day: 'numeric', month: 'short' }), diaSem = (ms, tz) => escribe(local(ms, tz), { weekday: 'short', day: 'numeric' });
const fecha = (ms, tz) => escribe(local(ms, tz), { weekday: 'short', day: 'numeric', month: 'short' }), ano = (ms, tz) => new Date(local(ms, tz)).getUTCFullYear(), mes = (ms, tz, corto) => escribe(local(ms, tz), { month: corto ? 'short' : 'long', year: 'numeric' });

/* ---------- datos ---------- */
const COL = { cian: '#5ee0ff', naranja: '#ff9a6a', ambar: '#ffd166', verde: '#7ee8a2', luna: '#e4e8ff' };
const TINTE = { caer: COL.naranja, 'luna-y-sol': COL.ambar, mar: COL.cian };         /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.96)', TENUE = 'rgba(160,169,210,.98)', REJA = 'rgba(255,255,255,.1)', RAYA = 'rgba(238,240,255,.4)', FONDO = '#05081a', OTRA = 'rgba(160,169,210,.8)', SUELO = '#343c61', COSTA = 'rgba(151,161,208,.5)', AGUA = '#173a5e';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'mareas:estado', T0 = Date.UTC(ANOS[0], 0, 2), T1 = Date.UTC(ANOS[1], 11, 30);
/* los catálogos, sin prototipo, para validar lo que trae un enlace */
const porId = l => { const o = Object.create(null); for (const x of l) o[x.id] = x; return o; };
const PUERTO = porId(PUERTOS), FICHA = porId(FICHAS);
/* Las ondas de un puerto, y lo que hace falta para dibujarlo; se despliegan la primera vez que se piden */
const HECHOS = new Map();
function puerto(id) {
  let q = HECHOS.get(id); if (q) return q;
  const d = MEDIDOS[id] || ATLAS[id], o = {}; let suma = 0; for (const w of d.o.split(' ')) { const [n, a, g] = w.split(','); o[n] = [a / 1000, g / 10]; suma += a / 1000; }
  q = { id, lat: d.lat, lon: d.lon, tz: PUERTO[id].tz, d, o, z: MAREA.puerto(o), v: ASTRO.vecOf(d.lat, d.lon), tope: TOPES.find(t => t >= suma) || TOPES[TOPES.length - 1], atlas: !MEDIDOS[id], una: MAREA.forma(o) >= 1.5 };
  HECHOS.set(id, q); return q;
}
const nombre = id => T.puertos[id][0], sitio = id => T.puertos[id][1], completo = id => T.puertos[id].filter(Boolean).join(T.ui['coma']);
/* las curvas de un puerto: la suya y la que tendría en el mar del dibujo */
const suya = q => q.z, delDibujo = q => ms => MAREA.dibujo(q.v, ms);

/* ---------- estado ---------- */
/* Sala 1. caer: la manera de mirarla; h: los minutos que lleva cayendo; d: a cuántos km está la Luna. Salas 2 y 3, que comparten
   el puerto y la hora. p: el puerto; t: el instante; vivo: si es el de ahora mismo, que corre solo; mar: la manera de mirar el
   mapa. juega: si anda solo; llego: la caída ha llegado sola al final, y desde entonces nadie ha tocado nada */
const redondo = ms => clamp(round(ms / PASO) * PASO, T0, T1), ahora = () => redondo(Date.now());
/* Lo que anda da sus cifras a pasos, y el mismo paso en el dibujo, en el pie y en la ficha: si no, en cada sitio se leería una cosa. El tiempo que
   lleva cayendo, como lo da su mando, de cinco en cinco minutos: mientras cae, el siguiente. Y el mes que corre, las del mediodía de cada día */
const enPasos = h => Math.ceil(h / CAIDA.paso) * CAIDA.paso, alDia = t => S.juega && S.vista === 'luna-y-sol' ? medianoche(t, P().tz) + DIA / 2 : t;
const S = {
  W: 1, H: 1, mob: false, low: false, ancha: false, vista: 'caer',
  caer: INICIAL.caer, h: INICIAL.h, d: INICIAL.d, p: INICIAL.p, t: ahora(), vivo: true, mar: INICIAL.mar,
  juega: false, llego: false, ficha: null, raton: null, paso: -1, mio: null, dirty: true, guardar: 0, solo: false, listo: false, hash: null, voz: 0, dicho: '', debe: false, cajas: [0, 0], remide: 0,
};
/* Lo que se dibuja, que va detrás de lo que dice el estado hasta alcanzarlo. clava: 1 con la Tierra clavada y 0 suelta; cam: 0 si se
   mira desde fuera y 1 si se mira desde la Tierra; h y d, como arriba; t: el instante; real: 0, el mar del dibujo, y 1, el de verdad */
const V = { clava: 1, cam: 1, h: S.h, d: S.d, t: S.t, real: 1, ya: true };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = {};                                        /* dónde va cada cosa: lo pone disponer() */
const P = () => puerto(S.p);

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en mareas-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en filas; y en
   filas, si además es ancha, con las cifras junto a la curva. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por
   pasos: cada clase de APRIETO retira algo más (mareas-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de
   los que la acompañan en la lista de su sala, o en BAJO si es la baja; del segundo en adelante, solo si no basta con quitarle a la
   lectura sus últimas frases. Al cambiar de tamaño, de sala, de manera de mirar o de parada se empieza de cero, y también tras cada
   cambio (medirDeCero); si solo ha cambiado el alto del pie, que es la lectura (apretar === true), no se afloja, para que la
   interfaz no baile. La cartela del recorrido, en la disposición baja, va al lado del dibujo, en una columna que llega hasta el pie
   (--pie). */
const cv = $('#scene'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela'), titEl = $('#tit');
let ctx = cv.getContext('2d'), dpr = 1;
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { caer: [330, 290, 250, 210], 'luna-y-sol': [430, 390, 350, 300], mar: [420, 380, 340, 300] }, BAJO = [250, 225, 200, 170], ANCHA = 980;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low; S.ancha = S.W >= ANCHA && !S.low;
  root.classList.toggle('low', S.low); root.classList.toggle('ancha', S.ancha);
  if (apretar !== true) { root.classList.remove(...APRIETO); lecturaEl.style.minHeight = ''; altoLectura = 0; txt(lecturaEl, frases.join(' ')); }
  APRIETO.some((c, i) => { if (hueco() >= minimo(i)) return true; if (i) { ajustarLectura(); if (hueco() >= minimo(i)) return true; } root.classList.add(c); });
  ajustarLectura();
  const top = arriba.getBoundingClientRect().bottom, bot = dock.getBoundingClientRect().top;
  const cs = getComputedStyle(arriba), mas = S.mob ? 0 : 6, lado = S.low && S.W >= 560 && S.paso >= 0;
  S.cajas = [round(top), round(bot)]; root.style.setProperty('--pie', round(S.H - bot + 8) + 'px');
  G.top = top + 8; G.bot = Math.max(G.top + 60, bot - (S.mob ? 6 : 10)); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = (lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0)) - mas;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = round(S.W * dpr), ch = round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  letras++; medido = lecturaDe = ''; disponer(); ponerPista(); S.dirty = true;
}
/* el alto que le queda al dibujo, y el que debe tener con i pasos ya dados; con todos, el que haya */
const hueco = () => dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom, minimo = i => (S.low ? BAJO : MINIMO[S.vista])[i] || 0;
/* cada vez que se mide puede haber llegado una tipografía: lo que se guarda ya dibujado con ella se vuelve a hacer */
let letras = 0;
/* si ese borde ya no está donde se midió */
const movido = (el, lado, i) => round(el.getBoundingClientRect()[lado]) !== S.cajas[i];

/* ---------- letra y trazos ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; }, titulo = px => { ctx.font = `700 ${px}px ${FD}`; };
const ancho = s => ctx.measureText(s).width;
function rotulo(s, x, y, col, al) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
/* lo mismo, encima de algo: con un borde oscuro que lo separa */
function rotuloSobre(s, x, y, col, al) { ctx.textAlign = al || 'left'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,8,26,.88)'; ctx.strokeText(s, x, y); rotulo(s, x, y, col, al); }
/* de varias maneras de decir lo mismo, de la más larga a la más corta, la primera que cabe en w; si ninguna, nada */
const cabe = (lista, w) => [].concat(lista).map(prose).find(s => ancho(s) <= w) || '';
/* un texto en varios renglones de w como mucho */
const renglones = (s, w) => { const l = ['']; for (const p of prose(s).split(' ')) { const u = l.length - 1, q = l[u] ? l[u] + ' ' + p : p; if (l[u] && ancho(q) > w) l.push(p); else l[u] = q; } return l; };
const linea = (x1, y1, x2, y2, col, g = 1, guion) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = g; ctx.setLineDash(guion || []); ctx.stroke(); ctx.setLineDash([]); };
const disco = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };
const aro = (x, y, r, col, g = 1.4, guion) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = col; ctx.lineWidth = g; ctx.setLineDash(guion || []); ctx.stroke(); ctx.setLineDash([]); };
/* Una cifra grande y, debajo, lo que es. Devuelve lo que ocupa de alto */
function cifra(s, x, y, w, col, px, lineas) {
  titulo(px); const a = ancho(s); if (a > w) titulo(px * w / a); rotulo(s, x, y, col); let b = y;
  fuente(S.low ? 12.5 : 13.5); for (const r of renglones(lineas, w)) { b += 18; rotulo(r, x, b, TENUE); } return b - y;
}
/* la escala de un dibujo: una barra y cuánto mide */
function barra(x, y, px, s) { linea(x, y, x + px, y, TINTA, 1.6); for (const q of [x, x + px]) linea(q, y - 4, q, y + 4, TINTA, 1.6); fuente(12.5); rotulo(s, x + px + 8, y + 4.5, TENUE); }

/* ---------- la Tierra, el mar, la Luna y el Sol ---------- */
/* La Tierra, vista desde encima del polo norte. giro: a qué ángulo de la pantalla queda el meridiano de Greenwich. Cada punto de una
   costa va a cos(lat) del centro; lo que cae al otro lado se lleva al borde */
const COSTAS = MAPA.costas(LAND), NORTE = COSTAS.filter(r => r.some((v, i) => !(i % 2) && v > 0)).map(r => r.map((v, i) => i % 2 ? v * RAD : v > 0 ? cos(v * RAD) : 1));
function planeta(x, y, r, giro, noche) {
  disco(x, y, r, '#0d1a38'); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ctx.beginPath(); for (const c of NORTE) { for (let i = 0; i < c.length; i += 2) { const a = giro + c[i + 1], X = x + r * c[i] * cos(a), Y = y - r * c[i] * sin(a); if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.closePath(); }
  ctx.fillStyle = SUELO; ctx.fill('evenodd'); ctx.strokeStyle = COSTA; ctx.lineWidth = .7; ctx.stroke();
  if (noche !== undefined) { ctx.beginPath(); ctx.arc(x, y, r + 1, -noche - PI / 2, -noche + PI / 2); ctx.closePath(); ctx.fillStyle = 'rgba(3,5,18,.5)'; ctx.fill(); }
  ctx.restore(); aro(x, y, r, 'rgba(151,161,208,.55)', 1);
}
/* El mar que la rodea. Q: los puntos de su superficie, contados desde el centro, en píxeles; r1: a qué distancia está su nivel medio.
   Lo que pasa de ahí, cian; lo que falta, naranja */
function corona(x, y, r1, Q) {
  const n = Q.length, si = Q.map(([a, b]) => hypot(a, b) >= r1); ctx.beginPath(); Q.forEach(([a, b], i) => i ? ctx.lineTo(x + a, y + b) : ctx.moveTo(x + a, y + b)); ctx.closePath(); ctx.fillStyle = AGUA; ctx.fill();
  const borde = ([a, b]) => { const h = hypot(a, b) || 1; return [x + a / h * r1, y + b / h * r1]; };
  let i0 = 0; while (i0 < n && si[i0] === si[(i0 + n - 1) % n]) i0++; if (i0 === n) i0 = 0;
  for (let i = i0; i < i0 + n;) {
    let j = i; while (j < i0 + n && si[j % n] === si[i % n]) j++; const l = []; for (let k = i - 1; k <= j; k++) l.push(Q[(k + n) % n]);
    ctx.beginPath(); l.forEach((q, k) => { const s = hypot(...q) >= r1 === si[i % n] ? [x + q[0], y + q[1]] : borde(q); if (k) ctx.lineTo(...s); else ctx.moveTo(...s); }); for (let k = l.length - 1; k >= 0; k--) ctx.lineTo(...borde(l[k])); ctx.closePath();
    ctx.fillStyle = si[i % n] ? 'rgba(94,224,255,.72)' : 'rgba(255,154,106,.62)'; ctx.fill(); i = j;
  }
  aro(x, y, r1, 'rgba(238,240,255,.5)', 1, [2, 4]);
}
/* la Luna, con sus mares; lo que no llega a verse de lejos no se dibuja */
function luna(x, y, r, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; disco(x, y, r, '#d5d9e6'); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(122,130,158,.55)';
  for (const [u, v, w, h] of [[-.38, -.28, .34, .3], [.2, -.36, .26, .22], [.42, -.02, .2, .26], [-.5, .22, .22, .34], [-.02, .1, .2, .14]]) { ctx.beginPath(); ctx.ellipse(x + u * r, y + v * r, w * r, h * r, .4, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function sol(x, y, r) { const g = ctx.createRadialGradient(x, y, r * .8, x, y, r * 2.4); g.addColorStop(0, 'rgba(255,209,102,.42)'); g.addColorStop(1, 'rgba(255,209,102,0)'); disco(x, y, r * 2.4, g); disco(x, y, r, COL.ambar); }
/* la Luna en miniatura con su fase. e: sus grados desde el Sol; sur: vista desde el otro hemisferio */
function fase(x, y, r, e, sur) {
  disco(x, y, r, '#39426b'); const c = cos(e * RAD), der = (e < 180) !== !!sur; ctx.beginPath(); ctx.arc(x, y, r, -PI / 2, PI / 2, !der); ctx.ellipse(x, y, abs(c) * r, r, 0, PI / 2, -PI / 2, c > 0 === der); ctx.closePath(); ctx.fillStyle = '#e4e8ff'; ctx.fill(); aro(x, y, r, 'rgba(238,240,255,.6)', .9);
}

/* ---------- sala 1: caer ---------- */
/* Lo que cae cada gota sale de MAREA.cae, y se dibuja a la misma escala en todas. Desde fuera, la Tierra y su mar van hacia la Luna;
   desde la Tierra, que cae con ellos, solo se ve lo que unas gotas les sacan a otras. Los tamaños de la Tierra y de la Luna van a
   escala entre sí; lo que las separa, no. Lo que cae cada cosa se escribe a su lado o, donde falta ancho, en una fila debajo del
   dibujo, que así puede ser más grande */
const GOTAS = 72, NIVEL_MAR = 1.35, LUNA_R = .2727, FILA = 44, cuerpo = () => S.mob || S.low ? 18 : 22;
function disponerCaer(x, y, w, h) {
  const W = Math.min(w, 1180), x0 = x + (w - W) / 2, fila = W < 640 && (h > 200 || W < 420), alto = h - 24 - (fila ? FILA : 0), R = Math.min(alto / (fila ? 2.8 : 3.1), W * (fila ? .2 : .15), 165), r = .62 * R, rl = clamp(R * LUNA_R, 9, 44), cy = y + alto / 2 + 2 + (fila ? Math.max(0, alto / 2 - R * NIVEL_MAR - 6) * .7 : 0);
  const corre = W * (fila ? .05 : .07), xl = x0 + W - rl - (fila ? 4 : 30), cerca = xl - corre - rl, cae = (a, b) => MAREA.cae(a * MAREA.RT, b * MAREA.RT, LEJOS.min, CAIDA.max / 60), k = (1.03 - NIVEL_MAR) * R / cae(0, 1)[1];
  /* Junto al agua va su cifra. La de detrás ha de caber antes del borde, también al empezar a caer, cuando tiene dos cifras; la de delante, antes
     de la Luna, también al final de la caída y con la Luna en lo más cerca que llega. Mirando desde la Tierra, `delante` es lo que piden las dos */
  fuente(cuerpo(), 700); const mide = s => ancho(prose(s)) + 10, a0 = x0 + r * NIVEL_MAR + (fila ? 6 : mide(m0(44))), D = cerca - (fila ? 10 : mide(m0(cae(1, 0)[0])) + 12) - r * (NIVEL_MAR + .3) - a0;
  const delante = Math.max(...[[cae(1, 0)[0] - cae(0, 0)[0], corta], [MAREA.clavada(LEJOS.min), m1]].map(([m, f]) => R * NIVEL_MAR + k * m + mide(T.f.cvMas(f(m)))));
  /* mirada desde ella misma, la Tierra queda casi en medio. En un móvil bajo se aparta un poco, y el nombre de la Luna pasa a debajo de ella, si con eso cabe el titular */
  for (const [donde, bajo] of fila ? [[.47], [.47, 1], [.44, 1], [.41, 1], [.47]] : [[.47]]) {
    L.caer = { x: x0, w: W, y, h, cy, a0, xl, corre, rl, bajo, cam: [{ R: r, x: a0, k: D / cae(0, 0)[0] }, { R, x: Math.min(x0 + (W - 2 * rl) * donde, fila ? Infinity : cerca - 12 - delante), k }], fila: fila && y + alto + 20, base: y + h - 12 };
    if ((L.caer.tit = sitioTitular(L.caer))) break;
  }
}
/* Lo que hay que llevarse de la sala, en grande: una marea al día con la Tierra clavada y dos al soltarla, en el mismo sitio, para que lo que
   cambie sea la cifra. Va al empezar, con lo que la matiza debajo si cabe; en columna, si no, en dos renglones por encima de la Luna; y, si
   tampoco, al pie, enfrente de la escala. Se cuenta con todo lo que se mueve la Tierra al caer y el mar al estirarse, para que no aparezca y
   desaparezca al llevar un mando. Si no cabe en ninguno de los tres, no se escribe: lo dice la lectura */
function sitioTitular(o) {
  const [A, B] = o.cam, n = [T.ui['cv.marea'], T.ui['cv.mareas']], de = [T.f.cvMarea(m0(2 * MAREA.clavada(LEJOS.min))), T.ui['cv.mareas.de']], mas = l => Math.max(...l.map(s => ancho(prose(s)))), fin = o.x + o.w;
  const ra = A.R * NIVEL_MAR + 6, rb = B.R * NIVEL_MAR + 6, techo = o.fila ? o.cy - ra : Math.max(o.cy - ra - 26, o.y + 13) - cuerpo();
  fuente(12.5); const escala = Math.max(...[[500, A.k], [50, B.k]].map(([m, k]) => m * k + ancho(prose(T.f.cvEscala(m0(m)))))) + 10; o.libre = o.x + escala + 14;          /* desde dónde está libre el renglón de la escala */
  /* un renglón es libre si no pisa el mar mirado desde la Tierra (redondo o estirado hacia los lados hasta donde llega) ni por donde cae mirado
     desde fuera, que sube más que la Luna y su rótulo. Con el rótulo debajo, también lo es el hueco que hay encima de la Luna, adonde la Tierra no llega */
  const libre = (x1, y1, x2, y2) => [0, .25, .5, .75, 1].every(s => ((clamp(B.x, x1, x2) - B.x) / (rb + .7 * s * B.R)) ** 2 + ((clamp(o.cy, y1, y2) - o.cy) / (rb - .3 * s * B.R)) ** 2 > 1) && (y2 < techo || y1 > o.cy + ra || o.bajo && x1 > o.xl - o.corre - o.rl - 4 && y2 < o.cy - o.rl - 6);
  for (const [px, con] of [[32, 1], [28, 1], [24, 1], [28, 0], [24, 0]]) {
    titulo(px); const a = mas(n), y2 = o.y + px; let b = 0; if (con) { fuente(13.5); b = mas(de); }
    if (Math.max(a, b) < o.w - 2 && libre(o.x, o.y, o.x + 2 + a, y2) && (!con || libre(o.x, y2, o.x + 2 + b, y2 + 22))) return { x: o.x + 2, y: o.y + .85 * px, px, con };
  }
  if (o.fila) for (const px of [21, 19, 17]) {
    titulo(px); if (n.every(s => partido(s).every((r, i) => libre(fin - ancho(r), o.y + 1.12 * i * px, fin, o.y + 1.12 * (i + 1) * px)))) return { x: fin, y: o.y + .85 * px, px, dos: true, al: 'right' };
  }
  for (const px of [22, 20, 18]) { titulo(px); const a = mas(n); if (fin - a > o.libre && libre(fin - a, o.base + 5 - px, fin, o.base + 5)) return { x: fin - 2, y: o.base + 4, px, al: 'right', izq: fin - a }; }
  return null;
}
const partido = s => { const i = s.lastIndexOf(' '); return [s.slice(0, i), s.slice(i + 1)]; };
function titularCaer(o, c) {
  const t = o.tit; if (!t) return;
  for (const [s, de, a] of [[T.ui['cv.marea'], T.f.cvMarea(m0(2 * MAREA.clavada(V.d))), c * c], [T.ui['cv.mareas'], T.ui['cv.mareas.de'], (1 - c) ** 2 * clamp(V.h / 20, 0, 1)]]) {
    if (a < .01) continue; ctx.save(); ctx.globalAlpha = a; titulo(t.px); (t.dos ? partido(s) : [s]).forEach((r, i) => rotulo(r, t.x, t.y + 1.12 * i * t.px, TINTA, t.al));
    if (t.con) { fuente(13.5); rotulo(prose(de), t.x, t.y + 22, TENUE); } ctx.restore();
  }
}
function dibCaer() {
  const o = L.caer, f = suave(V.cam), c = suave(V.clava), [A, B] = o.cam, R = mezcla(A.R, B.R, f), k = mezcla(A.k, B.k, f), h = V.h / 60, cae = (a, b) => MAREA.cae(a * MAREA.RT, b * MAREA.RT, V.d, h), centro = cae(0, 0)[0], todo = centro * (1 - c), R1 = R * NIVEL_MAR;
  const cx = mezcla(A.x, B.x, f) + todo * A.k * (1 - f), y = o.cy, alto = MAREA.clavada(V.d), xl = o.xl - o.corre * (LEJOS.max - V.d) / (LEJOS.max - LEJOS.min);
  /* cada gota: lo que cae de más o de menos que la Tierra, o lo que sube el mar si está clavada */
  const Q = Array.from({ length: GOTAS }, (_, i) => { const a = i / GOTAS * TAU, u = cos(a), v = sin(a), q = cae(u, v), z = alto * u * c * k; return [R1 * u + (q[0] - centro) * (1 - c) * k + z * u, -(R1 * v + q[1] * (1 - c) * k + z * v)]; });
  /* desde fuera, de dónde salió cada una */
  if (f < 1 && todo) {
    ctx.save(); ctx.globalAlpha = 1 - f; aro(A.x, y, A.R * NIVEL_MAR, 'rgba(238,240,255,.4)', 1.2, [3, 5]); ctx.beginPath(); for (let i = 0; i < GOTAS; i += 3) { const a = i / GOTAS * TAU; ctx.moveTo(A.x + A.R * NIVEL_MAR * cos(a), y - A.R * NIVEL_MAR * sin(a)); ctx.lineTo(cx + Q[i][0], y + Q[i][1]); } ctx.strokeStyle = 'rgba(94,224,255,.2)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
  corona(cx, y, R1, Q); planeta(cx, y, R, 6 * RAD); const g = clamp(R * .03, 1.5, 3.6); for (const [a, b] of Q) disco(cx + a, y + b, g, hypot(a, b) >= R1 ? '#d6f7ff' : '#ffd9c4');
  luna(xl, y, o.rl); fuente(S.mob ? 12.5 : 13.5, 600); const fin = o.x + o.w, n = cabe([T.f.cvLuna(km(V.d)), T.ui['cv.luna']], fin - cx - Math.max(R1, Q[0][0]) - 12), a = ancho(n); rotuloSobre(n, Math.min(xl + a / 2, fin) - a, o.bajo ? y + o.rl + 20 : y - o.rl - 12, TINTA);
  if (c) { ctx.save(); ctx.globalAlpha = c; clavo(cx, y, R); ctx.restore(); }
  cifrasCaer(o, cx, y, R1, Q, f, c); titularCaer(o, c);
  /* la barra que dice a qué escala van los metros */
  const m = f < .5 ? 500 : 50; barra(o.x + 2, o.base, m * k, cabe([T.f.cvEscala(m0(m)), m0(m)], o.w - m * k - 20));
}
/* lo que clava la Tierra: una chincheta en su centro. Blanca, como la opción elegida: en el dibujo, el naranja solo dice agua por debajo de su nivel */
function clavo(x, y, R) { const r = clamp(R * .12, 6, 17); disco(x, y, r + 2, FONDO); disco(x, y, r, '#b4bce0'); disco(x - r * .1, y - r * .1, r * .66, '#f4f6ff'); }
/* clavada, lo que sube y baja el mar; desde fuera, lo que ha caído cada cosa, y desde la Tierra, lo que se separan de ella */
function cifrasCaer(o, cx, y, R1, Q, f, c) {
  const cae = a => MAREA.cae(a * MAREA.RT, 0, V.d, enPasos(V.h) / 60)[0], clavada = c > .5, desde = S.caer === 'tierra', m = MAREA.clavada(V.d); if (!clavada && !V.h) return;
  const l = clavada || desde ? [[T.f.cvMenos(clavada ? m1(m) : corta(cae(0) - cae(-1))), T.ui['cv.detras'], -1], [T.f.cvMas(clavada ? m1(m) : corta(cae(1) - cae(0))), T.ui['cv.delante'], 1]] : [[m0(cae(-1)), T.ui['cv.detras'], -1], [m0(cae(0)), T.ui['cv.tierra'], 0], [m0(cae(1)), T.ui['cv.delante'], 1]];
  ctx.save(); ctx.globalAlpha = clavada ? c : (1 - c) * abs(2 * f - 1);
  for (const [s, que, lado] of l) {
    const sep = Math.max(R1, 88), [x, yy, al] = o.fila ? [clamp(cx, o.x + sep + 30, o.x + o.w - sep - 30) + lado * sep, o.fila, 'center'] : lado ? [cx + lado * (Math.max(abs(Q[lado > 0 ? 0 : GOTAS / 2][0]), R1) + 10), y + 2, lado > 0 ? 'left' : 'right'] : [cx, Math.max(y - R1 - 32, o.y + 13), 'center'];
    fuente(cuerpo(), 700); rotuloSobre(prose(s), x, yy, TINTA, al); fuente(13, 500); rotuloSobre(prose(que), x, yy + 17, TENUE, al);
  }
  ctx.restore();
}
/* los metros que una gota le saca a otra: con un decimal hasta diez */
const corta = x => x < 10 ? m1(x) : m0(x);

/* ---------- lo que se dice de un puerto a una hora ---------- */
/* Las pleamares, las bajamares y los pasos de la Luna alrededor de un día, y las del mes: se buscan una vez y se guardan */
const guarda = new Map();
const guardado = (k, f) => { if (!guarda.has(k)) { if (guarda.size > 240) guarda.clear(); guarda.set(k, f()); } return guarda.get(k); };
const cual = modo => modo === 'dibujo' ? delDibujo : suya;
function tramo(q, t, modo) { const d = floor(t / DIA); return guardado(['tramo', q.id, modo, d].join(), () => MAREA.extremos(cual(modo)(q), (d - 2) * DIA, (d + 3) * DIA)); }
function pasos(q, t) { const d = floor(t / DIA); return guardado(['pasos', q.id, d].join(), () => MAREA.pasos(q.lon, (d - 2) * DIA, (d + 3) * DIA)); }
const cercano = (l, t) => l.reduce((m, e) => m && abs(m[0] - t) <= abs(e[0] - t) ? m : e, null);
/* z: la altura; sube: si va para arriba; alta: la pleamar más cercana; paso: el paso de la Luna más cercano a ella, y va: cuánto le
   saca, en ms */
function marea(q, t, modo) {
  const f = cual(modo)(q), E = tramo(q, t, modo), z = f(t), alta = cercano(E.filter(e => e[2] > 0), t), paso = alta && cercano(pasos(q, t), alta[0]);
  return { z, sube: f(t + 5 * MIN) > f(t - 5 * MIN), alta, paso, va: alta && paso ? alta[0] - paso[0] : null };
}
/* la marea de un día, de medianoche a medianoche en ese puerto */
const delDia = (q, t) => { const a = medianoche(t, q.tz); return MAREA.mayor(tramo(q, a + DIA / 2, 'real'), a, medianoche(a + 1.2 * DIA, q.tz)); };
/* el mes del calendario de un puerto, con sus fases de la Luna y la marea de cada día */
function elMes(q, t) {
  const l = new Date(local(t, q.tz)), y = l.getUTCFullYear(), m = l.getUTCMonth();
  return guardado(['mes', q.id, y, m].join(), () => {
    const a = desdeLocal(Date.UTC(y, m, 1), q.tz), b = desdeLocal(Date.UTC(y, m + 1, 1), q.tz), n = round((b - a) / DIA), fases = [], dias = [];
    for (let u = a - DIA, i = 0; i < 6; i++) { let s = null; for (const e of [0, 90, 180, 270]) { const v = ASTRO.phaseTime(u, e, 1); if (!s || v < s[0]) s = [v, e]; } if (s[0] >= b) break; if (s[0] >= a) fases.push(s); u = s[0] + DIA; }
    for (let i = 0; i < n; i++) dias.push([a + (i + .5) * DIA, delDia(q, a + (i + .5) * DIA)]);
    const ordena = dias.slice().sort((p, r) => r[1] - p[1]); return { a, b, n, fases, dias, viva: ordena[0], muerta: ordena[n - 1] };
  });
}
/* dónde están la Luna y el Sol: su longitud y su latitud, en grados, y a cuántos grados del Sol va la Luna, hacia el este */
function cielo(t) { const A = MAREA.astros(t), ll = v => [atan2(v[1], v[0]) / RAD, Math.asin(v[2]) / RAD], l = ll(A.luna), s = ll(A.sol); return { A, l, s, e: ((l[0] - s[0]) % 360 + 360) % 360 }; }
/* qué fase es ese día en un puerto, como en un calendario: una de las cuatro, si cae entre sus dos medianoches, o la que va entre dos */
const FASES = ['nueva', 'crece1', 'cuarto1', 'crece2', 'llena', 'mengua1', 'cuarto2', 'mengua2'];
function faseDe(q, t) { const a = medianoche(t, q.tz); return guardado(['fase', q.tz, a].join(), () => { const [antes, luego] = [a, medianoche(a + 1.2 * DIA, q.tz)].map(x => floor(cielo(x).e / 90)); return FASES[2 * luego + (antes === luego ? 1 : 0)]; }); }

/* ---------- el panel de un puerto, que comparten las salas 2 y 3 ---------- */
/* Su título (#tit, que es de la interfaz: el nombre, que abre la lista, y el mes o el día), unas cifras si hay sitio y su curva. Lo
   mínimo que ocupa es ese título, la fila de las lunas, 36 px de curva, las horas o los días y el aviso */
const altoTit = () => S.low ? 40 : 46, altoPanel = () => altoTit() + 20 + 36 + 18 + 17;
function disponerPanel(x, y, w, h) {
  const tit = altoTit(), cifras = S.ancha && h > 340 ? 132 : 0, hc = Math.min(h - tit - cifras, S.ancha ? 280 : 240); L.pan = { x, y, w, h: tit + cifras + hc, cifras, tit };
  const yc = y + tit + cifras; L.cur = { x, w, y: yc + 20, h: hc - 20 - 18 - 17, base: yc + hc - 17 - 18, pie: yc + hc - 3 }; L.cur.ym = L.cur.y + L.cur.h / 2; L.cur.a = L.cur.h / 2 - 2;
}
/* El título cabe siempre entero en un renglón. Si le falta ancho, deja de decir dónde está el puerto; después, el día de la semana o
   el mes con todas sus letras, y por último encoge el nombre. La fecha ocupa siempre lo que la más larga (--fecha): si no, sus
   flechas se moverían al pulsarlas. Se mira al cambiar de puerto, de sala o de medidas */
let tituloDe = '', corto = false;
const textoFecha = (ms, tz) => S.vista === 'mar' ? (corto ? dia : fecha)(ms, tz) : mes(ms, tz, corto);
function ponFecha(c) { corto = c; fuente(S.mob || S.low ? 13 : 14, 600); let m = 0; for (let i = 0; i < 366; i++) m = Math.max(m, ancho(textoFecha(Date.UTC(2028, 0, 1, 12) + i * DIA, 'UTC'))); titEl.style.setProperty('--fecha', Math.ceil(m) + 3 + 'px'); }
function titular() {
  if (!L.pan) return; const n = $('#n-p'), s = $('#n-s'), clave = [S.p, S.vista, floor(L.pan.w), letras].join(), sobra = e => e.scrollWidth > e.clientWidth + 1; txt(n, nombre(S.p)); txt(s, sitio(S.p));
  if (clave !== tituloDe) { tituloDe = clave; n.style.fontSize = ''; s.hidden = false; ponFecha(false); s.hidden = sobra(s) || sobra(n); if (sobra(n)) ponFecha(true); if (sobra(n)) n.style.fontSize = floor(10 * parseFloat(getComputedStyle(n).fontSize) * n.clientWidth / n.scrollWidth) / 10 + 'px'; }
  txt($('#n-t'), textoFecha(S.t, P().tz));
}
function ponTitulo() {
  const p = L.pan; titEl.hidden = !p; if (p) { titEl.style.left = round(p.x) + 'px'; titEl.style.top = round(p.y) + 'px'; titEl.style.width = floor(p.w) + 'px'; titular(); }
}
/* El hueco se reparte entre el dibujo de la sala y el panel: uno junto a otro o uno encima de otro, lo que deje más grande el dibujo.
   prop: cuántas veces más ancho que alto es el dibujo; ley: el alto que necesita además su leyenda; parte: cuánto ancho se lleva como
   mucho; comodo: el alto que se le da al panel cuando va debajo, si no hay que quitárselo. A su lado, el panel necesita ancho para su
   título. Si no hay sitio para los dos, se queda el dibujo */
function reparte(x, y, w, h, prop, ley, parte, comodo) {
  const sep = S.low ? 18 : clamp(w * .035, 18, 40), wp = clamp(w * (1 - parte), S.low ? 270 : 300, 620), wa = Math.min(w - wp - sep, (h - ley) * prop), util = h - ley - 8, hp = clamp(util * .55, altoPanel(), Math.max(comodo, S.H * .2)), wb = Math.min(w, (util - hp) * prop);
  if (wa >= wb && wa > 120) { const lado = Math.max(w - wa - sep, wp), wt = wa + sep + Math.min(lado, 620), x0 = x + (w - wt) / 2, alto = wa / prop + ley, hc = Math.min(h, S.ancha ? 470 : 340); return { dib: { x: x0, y: y + (h - alto) / 2, w: wa, h: wa / prop }, pan: { x: x0 + wa + sep, y: y + Math.max(0, (h - hc) / 2), w: Math.min(lado, 620), h: hc } }; }
  if (wb > 100) { const ha = wb / prop, resto = util - ha, hc = Math.min(resto, 330), aire = (resto - hc) / 2; return { dib: { x: x + (w - wb) / 2, y: y + aire, w: wb, h: ha }, pan: { x, y: y + aire + ha + ley + 8, w, h: hc } }; }
  const wd = Math.min(w, (h - ley) * prop); return { dib: { x: x + (w - wd) / 2, y: y + (h - ley - wd / prop) / 2, w: wd, h: wd / prop }, pan: null };
}
/* las rayas de la altura: cero y unas cuantas a cada lado, con su cifra; si no caben todas, solo la de más arriba y la de más abajo. La
   que caería encima de otra cosa, que va en evita ([desde qué x, a qué altura]), no se escribe. x0: desde dónde se escriben. Devuelve de
   cada una hasta qué x llega, a qué altura va, qué dice y x0, porque se escriben después de la curva (cifrasReja): si no, la curva las
   tacha */
function rejaAltura(o, tope, evita, x0 = o.x + 1) {
  const puestas = [], paso = [.25, .5, 1, 2, 4, 5].find(p => tope / p <= 2.01) || 6, n = floor(tope / paso + 1e-9), cada = paso / tope * o.a >= 22 ? 1 : n; fuente(12);
  for (let i = n; i >= -n; i--) { const z = i * paso, y = o.ym - z / tope * o.a; linea(o.x, y, o.x + o.w, y, i ? REJA : RAYA); if (i && !(i % cada)) { const s = U(signo(z, paso < .5 ? 2 : paso < 1 ? 1 : 0), 'm'), b = i > 0 ? y + 12 : y - 4, x1 = x0 + ancho(s); if (evita.some(([x, v]) => x < x1 + 4 && abs(v - b) < 14) || puestas.some(([, v]) => abs(v - b) < 12)) continue; puestas.push([x1, b, s, x0]); } }
  return puestas;
}
function cifrasReja(l) { fuente(12); for (const [, y, s, x] of l) rotuloSobre(s, x, y, TENUE); }
/* una curva entre dos bordes, como un trazo: f da la altura en cada píxel */
function trazo(o, f, tope, paso = 2) { const p = new Path2D(); for (let x = 0; x <= o.w + paso; x += paso) { const X = Math.min(x, o.w), y = o.ym - clamp(f(X) / tope, -1.05, 1.05) * o.a; if (x) p.lineTo(o.x + X, y); else p.moveTo(o.x + X, y); } return p; }
/* el mar bajo la curva, con los colores del mapa: cian por encima de su nivel medio y naranja por debajo */
function rellena(g, o, p) {
  const q = new Path2D(p); q.lineTo(o.x + o.w, o.ym); q.lineTo(o.x, o.ym); q.closePath();
  for (const [y, h, col] of [[o.ym - o.a - 4, o.a + 4, 'rgba(94,224,255,.34)'], [o.ym, o.a + 4, 'rgba(255,154,106,.32)']]) { g.save(); g.beginPath(); g.rect(o.x, y, o.w, h); g.clip(); g.fillStyle = col; g.fill(q); g.restore(); }
}
/* al pie de una curva: que no sirve para navegar y, si hay sitio, qué es la raya de puntos */
function aviso(o, otra) {
  const n = prose(otra || ''), k = P().atlas ? 'cv.atlas' : 'cv.navega'; fuente(S.mob ? 11.5 : 12); const mio = n ? ancho(n) + 40 : 0, l = [T.ui[k], T.ui[k + '.c']], s = cabe(l, o.w - mio); rotulo(s || cabe([...l, T.ui['cv.navega.c']], o.w), o.x, o.pie, TENUE);
  if (n && s) { const x = o.x + o.w - ancho(n); linea(x - 24, o.pie - 4, x - 6, o.pie - 4, OTRA, 1.4, [3, 4]); rotulo(n, x, o.pie, TENUE); }
}

/* ---------- sala 2: la Luna y el Sol ---------- */
/* tx: desde dónde se escribe en sus esquinas, las que deja libres el corro; aire: cuánto ancho queda en un renglón antes de llegar a
   él. Si a lo que sube el mar por la Luna le falta sitio para decir de quién es, el corro encoge un poco */
const aire = (o, y) => { const d = abs(y - o.px / 3 - o.cy); return o.cx - o.tx - 8 - (d < o.ro ? Math.sqrt(o.ro ** 2 - d ** 2) : 20); };
function disponerCorro(d, tx) {
  const px = S.low ? 12 : S.mob ? 12.5 : 13.5, alto = px + 4.5, o = L.corro = { ...d, tx, px, alto }, todo = Math.min(d.h / 5.35, d.w / 6.1, 96);
  const con = R => { const ro = 2.34 * R; Object.assign(o, { R, ro, rl: R * LUNA_R, rs: R * .36, cx: d.x + d.w - ro - R * .32 - (S.low ? 0 : Math.max(0, (d.w - 6.1 * R) / 2)), cy: d.y + d.h / 2, k: .5 * R / .62 }); };
  fuente(px); const pide = 20 + ancho(prose(T.f.cvDeLuna(enCm(.88)))), falta = () => aire(o, d.y + d.h - 4 - 2 * alto) < pide; con(todo); for (let R = todo; falta() && R > .84 * todo;) con(R *= .97); if (falta()) con(todo);
}
/* la Tierra gira cada día, y al pasar los días deprisa no se vería: se dibuja siempre a la misma hora del reloj, la del estado.
   D es el cielo que se dibuja, y A, e, zl y zs, el de las cifras (alDia) */
function dibCorro() {
  const o = L.corro, D = cielo(V.t), { A, e } = cielo(alDia(V.t)), giro = PI - cielo(S.t).s[0] * RAD, am = PI + D.e * RAD, zl = MAREA.sube('luna', A.dl), zs = MAREA.sube('sol', A.ds), R1 = o.R * NIVEL_MAR;
  const una = (z, a) => b => z * (3 * cos(b - a) ** 2 - 1) / 2, deL = una(MAREA.sube('luna', D.A.dl), am), deS = una(MAREA.sube('sol', D.A.ds), PI), N = 120, punto = f => (_, i) => { const a = i / N * TAU, r = R1 + o.k * f(a); return [r * cos(a), -r * sin(a)]; };
  aro(o.cx, o.cy, o.ro, 'rgba(238,240,255,.2)', 1, [2, 5]); sol(Math.max(o.cx - o.ro - o.rl - o.rs * 1.5, o.x + o.rs * .2), o.cy, o.rs);
  corona(o.cx, o.cy, R1, Array.from({ length: N }, punto(a => deL(a) + deS(a))));
  for (const [f, col] of [[deL, COL.luna], [deS, COL.ambar]]) { ctx.beginPath(); Array.from({ length: N }, punto(f)).forEach(([a, b], i) => i ? ctx.lineTo(o.cx + a, o.cy + b) : ctx.moveTo(o.cx + a, o.cy + b)); ctx.closePath(); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke(); }
  planeta(o.cx, o.cy, o.R, giro, 0);
  /* el puerto, en su sitio si está en el hemisferio que se ve, y si no, en el borde */
  const q = P(), ap = giro + q.lon * RAD, rp = o.R * (q.lat > 0 ? cos(q.lat * RAD) : 1); disco(o.cx + rp * cos(ap), o.cy - rp * sin(ap), 3.4, '#fff'); aro(o.cx + rp * cos(ap), o.cy - rp * sin(ap), 6, '#fff', 1.4);
  o.xl = o.cx + o.ro * cos(am); o.yl = o.cy - o.ro * sin(am); luna(o.xl, o.yl, o.rl); if (cogida()) aro(o.xl, o.yl, o.rl + 5, '#fff', 1.6);
  /* En las esquinas: qué luna es y a cuánto está, y lo que sube y baja el mar por la Luna, por el Sol y por los dos. De cada renglón,
     lo que cabe */
  const { px, alto } = o, di = (y, col, peso, x, ...l) => { fuente(px, peso); rotulo(cabe(l, aire(o, y) + 2 - x), o.tx + x, y, col); };
  di(o.y + px, TINTA, 700, 0, T.fases[faseDe(P(), V.t)]); di(o.y + px + alto, TENUE, 500, 0, T.f.cvLuna(km(round(A.dl / 100) * 100)), km(round(A.dl / 100) * 100));
  [[COL.luna, 'cvDeLuna', 1.5 * zl], [COL.ambar, 'cvDeSol', 1.5 * zs], [COL.cian, 'cvDeAmbos', MAREA.recorrido(A.dl, A.ds, e)]].forEach(([col, f, z], i) => { const y = o.y + o.h - 4 - (2 - i) * alto; if (i < 2) linea(o.tx, y - 4, o.tx + 14, y - 4, col, 2); else { ctx.fillStyle = 'rgba(94,224,255,.72)'; ctx.fillRect(o.tx, y - 9, 14, 10); } di(y, i < 2 ? TENUE : TINTA, i < 2 ? 500 : 700, 20, T.f[f](enCm(z)), enCm(z)); });
}
/* si la Luna está bajo el ratón, o cogida */
const cogida = () => S.raton === 'luna' || !!arr && arr.z.q === 'luna';
/* La curva del mes no cambia mientras corren los días: se dibuja una vez en un lienzo aparte y encima va lo que se mueve */
const hoja = { c: document.createElement('canvas'), clave: '' };
function dibMes() {
  const o = L.cur; if (!o) return; const q = P(), m = elMes(q, V.t), X = ms => o.x + (ms - m.a) / (m.b - m.a) * o.w, clave = [q.id, m.a, o.x, o.y, o.w, o.h, dpr, letras].join();
  if (hoja.clave !== clave) {
    hoja.clave = clave; hoja.c.width = Math.ceil(o.w * dpr) + 2; hoja.c.height = Math.ceil((o.h + 4) * dpr); const g = hoja.c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, -o.x * dpr, (2 - o.y) * dpr);
    const p = trazo(o, x => q.z(m.a + x / o.w * (m.b - m.a)), q.tope, Math.max(.5, 1 / dpr)); rellena(g, o, p); g.strokeStyle = 'rgba(228,232,255,.85)'; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(p);
  }
  /* la marea más grande y la más pequeña del mes, de pleamar a bajamar, sin que las cruce la raya del día ni se pisen */
  const xt = X(V.t), mete = (x, a) => clamp(x, o.x + a, o.x + o.w - a); fuente(12.5, 600);
  const marcas = [[m.viva, TINTA], [m.muerta, TENUE]].map(([[t, z], col]) => { const n = m2(z), a = ancho(n) / 2, x = X(t); return [n, mete(abs(x - xt) < a + 6 ? xt + (x < xt && xt - o.x > 2 * a + 7 || o.x + o.w - xt < 2 * a + 7 ? -1 : 1) * (a + 7) : x, a), Math.min(o.ym + Math.min(o.a, z / 2 / q.tope * o.a) + 15, o.base - 2), col, a]; }), [p1, p2] = marcas;
  if (abs(p1[1] - p2[1]) < p1[4] + p2[4] + 6 && abs(p1[2] - p2[2]) < 14) p2[1] = mete(p1[1] + (p1[4] + p2[4] + 8) * (p2[1] < p1[1] && p1[1] - o.x > p1[4] + 2 * p2[4] + 8 || p1[1] + p1[4] + 2 * p2[4] + 8 > o.x + o.w ? -1 : 1), p2[4]);
  const eje = rejaAltura(o, q.tope, marcas.map(([, x, y, , a]) => [x - a, y]), xt < o.x + 40 ? xt + 6 : undefined); ctx.drawImage(hoja.c, o.x, o.y - 2, hoja.c.width / dpr, hoja.c.height / dpr);          /* los primeros días, sus cifras van al otro lado de la raya */
  for (const [t, e] of m.fases) { const x = clamp(X(t), o.x + 8, o.x + o.w - 8); linea(x, o.y - 2, x, o.base, 'rgba(238,240,255,.28)', 1, [2, 4]); fase(x, o.y - 11, 7, e, q.lat < 0); }
  cifrasReja(eje);
  /* los días */
  fuente(12.5, 700); const hoy = String(new Date(local(V.t, q.tz)).getUTCDate()), ah = ancho(hoy) / 2 + 5, xh = clamp(xt, o.x + ah, o.x + o.w - ah); rotulo(hoy, xh, o.base + 15, TINTA, 'center'); fuente(12);
  for (const d of [1, 5, 10, 15, 20, 25, 30]) { const x = X(m.a + (d - .5) * DIA), s = String(d); if (d <= m.n && abs(x - xh) > ah + ancho(s) / 2 + 2 && x < o.x + o.w - 4) rotulo(s, x, o.base + 15, TENUE, 'center'); }
  linea(xt, o.y - 18, xt, o.base, '#fff', 1.6); disco(xt, o.ym - clamp(q.z(V.t) / q.tope, -1, 1) * o.a, 4.5, '#fff');
  fuente(12.5, 600); for (const [n, x, y, col] of marcas) rotuloSobre(n, x, y, col, 'center');
  aviso(o);
}

/* ---------- sala 3: el mar ---------- */
/* El atlas se despliega una vez, después de pintar la página o al entrar en esta sala. mar: el lienzo de píxeles, a menos resolución
   que la pantalla si hace falta; tierra: la tierra y el borde del mapa; verde: dónde va la pleamar con la Luna. Los dos últimos se
   hacen una vez para cada tamaño */
const mapa = { M: null, mar: document.createElement('canvas'), tierra: document.createElement('canvas'), verde: document.createElement('canvas'), clave: '', ya: '', z: null };
function desplegar() { if (mapa.M) return; const M = mapa.M = MAPA.prepara(MAR); mapa.quietos = MAPA.quietos(M); mapa.parte = MAPA.parte(M); mapa.z = new Float32Array(M.Z.length); mapa.dz = new Float32Array(M.Z.length); }
function disponerMapa(d) {
  const o = L.mapa = { ...d }, en = (lat, lon) => { const [x, y] = MAPA.donde(lat, lon); return [o.x + x * o.w, o.y + y * o.h]; }; o.en = en; o.ley = o.y + o.h + 15;
  /* los puertos que se señalan: el elegido y los que no caen encima de otro */
  o.puertos = PUERTOS.map(({ id }) => { const q = puerto(id); return [...en(q.lat, q.lon), id]; }); const S1 = []; o.vistos = o.puertos.slice().sort((a, b) => (b[2] === S.p) - (a[2] === S.p)).filter(p => { if (S1.some(q => hypot(p[0] - q[0], p[1] - q[1]) < 6.5)) return false; S1.push(p); return true; });
  const clave = [round(o.w * 4), dpr].join(); if (mapa.clave === clave) return; mapa.clave = clave; mapa.ya = ''; mapa.hecho = false;
  const e = Math.min(dpr, 1000 / o.w), w = round(o.w * e), h = round(o.h * e); mapa.Q = MAPA.lienzo(w, h);
  for (const k of ['mar', 'verde']) { mapa[k].width = w; mapa[k].height = h; } mapa.g = mapa.mar.getContext('2d'); mapa.img = mapa.g.createImageData(w, h); mapa.px = new Uint32Array(mapa.img.data.buffer);
  /* la tierra: cada anillo, seguido, y repetido una vuelta antes y otra después; el borde del mapa recorta lo que sobra. Los cortes de
     los datos en el meridiano 180° y en el polo no son costa, y no se trazan */
  const c = mapa.tierra; c.width = Math.ceil(o.w * dpr) + 4; c.height = Math.ceil(o.h * dpr) + 4; const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 2, 2);
  const pt = (lat, l) => { const [x, y] = MAPA.plano(lat, l); return [x * o.w, y * o.h]; }, borde = new Path2D(); for (let i = 0; i <= 180; i += 2) borde.lineTo(...pt(90 - i, -180)); for (let i = 0; i <= 180; i += 2) borde.lineTo(...pt(i - 90, 180)); borde.closePath();
  g.save(); g.clip(borde); const lleno = new Path2D(), raya = new Path2D();
  for (const r of COSTAS) for (const v of [-360, 0, 360]) {
    let dentro = false; for (let i = 1; i < r.length; i += 2) if (abs(r[i] - MAPA.LON0 + v) < 181) { dentro = true; break; } if (!dentro) continue; let corte = true;
    for (let i = 0; i < r.length; i += 2) { const q = pt(r[i], r[i + 1] - MAPA.LON0 + v), k = (i + r.length - 2) % r.length, falso = abs(r[i + 1]) > 179.9 && abs(r[k + 1]) > 179.9 || r[i] < -89 || r[k] < -89; if (i) lleno.lineTo(...q); else lleno.moveTo(...q); if (!i || falso || corte) raya.moveTo(...q); else raya.lineTo(...q); corte = false; }
    lleno.closePath();
  }
  g.fillStyle = SUELO; g.fill(lleno, 'evenodd'); g.strokeStyle = COSTA; g.lineWidth = .7; g.stroke(raya); g.restore(); g.strokeStyle = 'rgba(151,161,208,.55)'; g.lineWidth = 1.2; g.stroke(borde); mapa.borde = borde;
}
/* el mar a la hora V.t: el del dibujo, el de verdad o, al pasar de uno a otro, entre los dos */
function llenarMar() {
  const M = mapa.M, k = [V.t, V.real].join(); if (mapa.ya === k) return; mapa.ya = k; const f = suave(V.real);
  if (f < 1) MAPA.alturasDibujo(M, V.t); if (f > 0 && f < 1) { mapa.z.set(M.Z); mapa.dz.set(M.D); } if (f > 0) MAPA.alturas(M, V.t); if (f > 0 && f < 1) for (let i = 0; i < M.Z.length; i++) { M.Z[i] = mapa.z[i] + (M.Z[i] - mapa.z[i]) * f; M.D[i] = mapa.dz[i] + (M.D[i] - mapa.dz[i]) * f; }
  MAPA.colorea(mapa.Q, M.Z, mapa.px); mapa.g.putImageData(mapa.img, 0, 0);
}
function dibMapa() {
  const o = L.mapa, { l, s } = cielo(V.t), acierto = S.mar === 'acierto';
  if (!mapa.M) { ctx.save(); ctx.translate(o.x, o.y); ctx.fillStyle = '#1a2140'; ctx.fill(mapa.borde); ctx.restore(); }
  else if (acierto) { if (!mapa.hecho) { mapa.hecho = true; const g = mapa.verde.getContext('2d'), img = g.createImageData(mapa.Q.w, mapa.Q.h); MAPA.coincide(mapa.Q, mapa.M, new Uint32Array(img.data.buffer)); g.putImageData(img, 0, 0); } ctx.drawImage(mapa.verde, o.x, o.y, o.w, o.h); }
  else { llenarMar(); ctx.drawImage(mapa.mar, o.x, o.y, o.w, o.h); }
  ctx.drawImage(mapa.tierra, o.x - 2 / dpr, o.y - 2 / dpr, mapa.tierra.width / dpr, mapa.tierra.height / dpr);
  /* dónde es pleamar ahora mismo, y los puntos que casi no se mueven */
  if (mapa.M && !acierto) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.clip(mapa.borde); ctx.translate(-o.x, -o.y); ctx.globalAlpha = abs(2 * V.real - 1); const C = MAPA.crestas(mapa.M, V.real > .5); ctx.beginPath(); for (let i = 0; i < C.length; i += 4) { const a = o.en(C[i], C[i + 1]), b = o.en(C[i + 2], C[i + 3]); if (abs(a[0] - b[0]) > o.w / 3) continue; ctx.moveTo(...a); ctx.lineTo(...b); }
    ctx.strokeStyle = COL.ambar; ctx.lineWidth = S.mob ? 1.3 : 1.7; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
    if (S.mar === 'real' && V.real === 1) for (const [a, b] of mapa.quietos) { const [x, y] = o.en(a, b); aro(x, y, S.mob ? 2.8 : 3.8, '#fff', 1.3); }
  }
  const r = S.mob ? 1.7 : 2.3; for (const [x, y, id] of o.vistos) if (id !== S.p) disco(x, y, r, 'rgba(238,240,255,.8)');
  /* la Luna, donde está justo encima; el lado opuesto; y en el dibujo, el Sol */
  const [xl, yl] = o.en(l[1], l[0]), [xo, yo] = o.en(-l[1], l[0] + 180), rl = S.mob ? 7.5 : 10; o.xl = xl; o.yl = yl; if (S.mar === 'dibujo') { const [x, y] = o.en(s[1], s[0]); sol(x, y, rl * .6); }
  aro(xo, yo, rl, '#fff', 1.6, [3, 3]); aro(xl, yl, rl + 2, FONDO, 2); luna(xl, yl, rl); if (cogida()) aro(xl, yl, rl + 4, '#fff', 1.6);
  /* el puerto elegido y, con el ratón encima, el que se elegiría */
  const q = P(), [x, y] = o.en(q.lat, q.lon); disco(x, y, 3.2, '#fff'); aro(x, y, 7, '#fff', 1.8); const n = S.raton && S.raton in PUERTO ? S.raton : S.p, z = puerto(n), [xn, yn] = o.en(z.lat, z.lon); if (n !== S.p) aro(xn, yn, 6, '#fff', 1.4); fuente(S.mob ? 12.5 : 13.5, 700); const a = ancho(nombre(n)), ln = xn + 12 + a > o.x + o.w ? xn - 12 - a : xn + 12; rotuloSobre(nombre(n), ln, yn + (abs(yn - yl) < 18 && abs(xn - xl) < a + 30 ? 18 : 4.5), '#fff');
  leyenda(o, acierto);
}
/* la leyenda: los colores del mar y la raya de pleamar, o el verde */
function leyenda(o, acierto) {
  let x = o.x; const y = o.ley, w = o.w; fuente(12);
  if (acierto) { ctx.fillStyle = COL.verde; ctx.fillRect(x, y - 9, 12, 12); rotulo(cabe([T.f.cvAcierto(porCien()), T.f.cvAciertoC(porCien())], w - 20), x + 18, y + 1, TENUE); return; }
  const a = U('−1', 'm'), b = U('+1', 'm'), wb = S.mob ? 58 : 96; rotulo(a, x, y + 1, TENUE); x += ancho(a) + 6; const g = ctx.createLinearGradient(x, 0, x + wb, 0); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, `rgb(${MAPA.tono(i / 8 - 1).join()})`); ctx.fillStyle = g; ctx.fillRect(x, y - 7, wb, 8); x += wb + 6; rotulo(b, x, y + 1, TENUE); x += ancho(b) + (S.mob ? 12 : 22);
  /* de las dos señales, cada una con su texto largo o corto: la primera pareja que cabe */
  const p = [T.ui['cv.pleamar'], T.ui['cv.pleamar.c']].map(prose), t = S.mar === 'real' ? [T.ui['cv.quieto'], T.ui['cv.quieto.c']].map(prose) : [''], sitio = o.x + o.w - x, ocupa = ([a, b]) => 21 + ancho(a) + (b ? (S.mob ? 12 : 22) + 13 + ancho(b) : 0), [s, u] = [[p[0], t[0]], [p[1], t[0]], [p[0], t[1]], [p[1], t[1]], [p[0]], [p[1]]].find(l => l[0] && (l.length === 1 || l[1] !== undefined) && ocupa(l) <= sitio) || [];
  if (!s) return; linea(x, y - 3, x + 16, y - 3, COL.ambar, 2.2); rotulo(s, x + 21, y + 1, TENUE); x += 21 + ancho(s) + (S.mob ? 12 : 22); if (u) { aro(x + 4, y - 3, 3.8, '#fff', 1.3); rotulo(u, x + 13, y + 1, TENUE); }
}
const porCien = () => mapa.M ? ent(100 * mapa.parte) : '';
/* La curva del puerto, como en el papel de un mareógrafo: la hora elegida se queda en medio y la curva pasa. Arriba, los pasos de la
   Luna; detrás, la del otro mar */
function dibTira() {
  const o = L.cur; if (!o) return; const q = P(), h = clamp(o.w / 9, 32, 56), pxh = o.w / h, xc = o.x + o.w / 2, t = V.t, X = ms => xc + (ms - t) / HORA * pxh, ms = x => t + (x + o.x - xc) / pxh * HORA, f = suave(V.real), D = delDibujo(q), Y = z => o.ym - clamp(z / q.tope, -1.05, 1.05) * o.a; o.pxh = pxh; o.xc = xc;
  /* la altura de esa hora, en el lado que la curva deja libre: subiendo, antes de la hora, y bajando, después */
  const z = f === 1 ? q.z(t) : f === 0 ? D(t) : mezcla(D(t), q.z(t), f), sube = (f > .5 ? q.z(t + 5 * MIN) > q.z(t - 5 * MIN) : D(t + 5 * MIN) > D(t - 5 * MIN)); fuente(14, 700); const sz = altura(z), wz = ancho(sz), xz = sube ? xc - 9 - wz : xc + 9, yz = clamp(Y(z) - 9, o.y + 12, o.base - 5);
  const eje = rejaAltura(o, q.tope, [[xz, yz]]);
  const esta = trazo(o, x => f === 1 ? q.z(ms(x)) : f === 0 ? D(ms(x)) : mezcla(D(ms(x)), q.z(ms(x)), f), q.tope), otra = trazo(o, x => f > .5 ? D(ms(x)) : q.z(ms(x)), q.tope); rellena(ctx, o, esta);
  ctx.setLineDash([3, 4]); ctx.strokeStyle = OTRA; ctx.lineWidth = 1.2; ctx.stroke(otra); ctx.setLineDash([]); ctx.strokeStyle = '#e4e8ff'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke(esta);
  for (const [u, lado] of pasos(q, t)) { const x = X(u); if (x < o.x + 6 || x > o.x + o.w - 6) continue; linea(x, o.y - 3, x, o.base, 'rgba(238,240,255,.3)', 1, [2, 4]); if (lado > 0) luna(x, o.y - 11, 6.5); else aro(x, o.y - 11, 6, '#fff', 1.2, [2.5, 2.5]); }
  cifrasReja(eje);
  /* las horas: cada seis; a medianoche, el día */
  const M0 = medianoche(t, q.tz), puestos = []; for (let d = -2; d <= 3; d++) { const a = desdeLocal(local(M0, q.tz) + d * DIA, q.tz), x = X(a), s = diaSem(a, q.tz); fuente(12, 600); const w = ancho(s) / 2; if (x > o.x - w * .2 && x < o.x + o.w - 4) { linea(x, o.base - 4, x, o.base + 3, TENUE); const c = clamp(x, o.x + w, o.x + o.w - w); rotulo(s, c, o.base + 15, TINTA, 'center'); puestos.push([c, w]); } }
  fuente(12); for (let d = -2; d <= 3; d++) for (const k of [6, 12, 18]) { const a = desdeLocal(local(M0, q.tz) + d * DIA + k * HORA, q.tz), x = X(a), s = k + ':00', w = ancho(s) / 2; if (x < o.x + w || x > o.x + o.w - w || puestos.some(([c, v]) => abs(c - x) < v + w + 5)) continue; linea(x, o.base - 3, x, o.base + 2, TENUE); rotulo(s, x, o.base + 15, TENUE, 'center'); puestos.push([x, w]); }
  /* a qué hora es cada pleamar */
  const modo = S.mar === 'dibujo' ? 'dibujo' : 'real', E = V.real === (modo === 'dibujo' ? 0 : 1) ? tramo(q, t, modo) : []; fuente(12.5, 600);
  for (const [u, a, que] of E) { const x = X(u), s = reloj(u, q.tz), w = ancho(s) / 2, y = Math.max(Y(a) - 7, o.y + 10); if (que < 0 || x < o.x + w || x > o.x + o.w - w) continue; disco(x, Y(a), 2.6, COL.ambar); if (abs(x - xc) > w + 6 && !(x + w > xz - 6 && x - w < xz + wz + 6 && abs(y - yz) < 15) && !eje.some(([b, v]) => x - w < b + 5 && abs(y - v) < 14)) rotuloSobre(s, x, y, COL.ambar, 'center'); }
  linea(xc, o.y - 18, xc, o.base, '#fff', 1.6); disco(xc, Y(z), 4.5, '#fff'); fuente(14, 700); rotuloSobre(sz, xz, yz, '#fff'); aviso(o, T.modos[S.mar === 'dibujo' ? 'real' : 'dibujo']);
}

/* ---------- la escena ---------- */
function disponer() {
  const x = G.xL, y = G.top, w = G.xR - G.xL, h = G.bot - G.top; L.caer = L.corro = L.mapa = L.pan = L.cur = null;
  if (S.vista === 'caer') disponerCaer(x, y, w, h);
  else {
    const r = S.vista === 'mar' ? reparte(x, y, w, h, MAPA.ASPECTO, 24, .7, 150) : reparte(x, y, w, h, S.low ? 1.5 : 1.14, 0, .46, S.low ? 150 : 185); if (r.pan) disponerPanel(r.pan.x, r.pan.y, r.pan.w, r.pan.h);
    if (S.vista === 'mar') disponerMapa(r.dib); else disponerCorro(r.dib, r.pan && r.pan.x > r.dib.x + r.dib.w ? r.dib.x : x);
  }
  ponTitulo();
}
/* las cifras del panel, cuando hay sitio */
function dibCifras() {
  const p = L.pan; if (!p || !p.cifras) return; const q = P(), w = (p.w - 24) / 2, y = p.y + p.tit + 38, px = 30, caja = (i, s, que) => cifra(s, p.x + i * (w + 24), y, w, TINTA, px, prose(que));
  if (S.vista === 'luna-y-sol') { const c = cielo(alDia(V.t)); caja(0, enCm(MAREA.recorrido(c.A.dl, c.A.ds, c.e)), T.ui['cv.recorrido']); caja(1, m2(delDia(q, S.t)), T.f.cvHoy(nombre(q.id))); return; }
  if (S.mar === 'acierto') { caja(0, porCien() ? T.f.cvDe(porCien()) : '…', T.ui['cv.partes']); caja(1, q.una ? T.ui['cv.una'] : rato(retrasoDe(q), 5), q.una ? T.f.cvUna(nombre(q.id)) : T.f.cvRetraso(nombre(q.id), retrasoDe(q) > 0)); return; }
  const d = marea(q, V.t, S.mar); caja(0, altura(V.real === 0 || V.real === 1 ? d.z : marea(q, V.t, 'real').z), T.f.cvAhora(nombre(q.id), d.sube));
  if (S.mar === 'real' && q.una) caja(1, T.ui['cv.una'], T.f.cvUna(nombre(q.id))); else if (d.va !== null) caja(1, rato(d.va, 5), T.f.cvVa(reloj(d.alta[0], q.tz), d.va > 0));
}
/* cuánto va, de media, la pleamar de un puerto con la Luna, en ms: la de la onda de la Luna, sin el Sol */
const retrasoDe = q => MAREA.retraso(q.o, q.lon) * HORA, enCm = x => U(ent(100 * x), 'cm');
function draw() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'caer') dibCaer(); else if (S.vista === 'luna-y-sol') { dibCorro(); dibMes(); dibCifras(); } else { dibMapa(); dibTira(); dibCifras(); }
}

/* ---------- interfaz: controles y lectura ---------- */
const rH = $('#r-h'), rD = $('#r-d'), rT = $('#r-t'), sP = $('#s-p'), lecturaEl = $('#lectura'), bAnda = $('#b-anda');
const CH = { caer: [], mar: [] };
function montarControles() {
  for (const k of Object.keys(CH)) { $('#v-' + k).innerHTML = MODOS[k].map(v => `<button type="button" data-v="${v}" aria-pressed="false">${esc(prose(T.modos[v]))}</button>`).join(''); CH[k] = $$('#v-' + k + ' button'); }
  sP.innerHTML = Object.keys(HUSOS).map(g => `<optgroup label="${esc(T.grupos[g])}">${PUERTOS.filter(p => p.g === g).map(p => [p.id, completo(p.id)]).sort((a, b) => a[1].localeCompare(b[1], T.lang)).map(([id, s]) => `<option value="${id}">${esc(s)}</option>`).join('')}</optgroup>`).join('');
  Object.assign(rH, { min: 0, max: CAIDA.max, step: CAIDA.paso }); Object.assign(rD, { min: LEJOS.min, max: LEJOS.max, step: LEJOS.paso });
  $('#notas').innerHTML = NOTAS.map(o => {
    const t = T.notas[o.id], z = T.cert[o.z];
    return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`;
  }).join('');
  /* los textos que ya venían en la plantilla: las cifras que no se parten. Se mira texto a texto, sin tocar las etiquetas */
  const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, n => n.parentNode.closest('script,style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT);
  while (w.nextNode()) { const n = w.currentNode, s = prose(n.nodeValue); if (s !== n.nodeValue) n.nodeValue = s; }
}
const marcar = (lista, v) => { for (const c of lista) c.setAttribute('aria-pressed', c.dataset.v === v); };

/* La lectura, frase a frase y de más a menos necesaria, y en `breve`, lo que se dice donde no cabe ni la primera */
function lectura() {
  breve = '';
  if (S.vista === 'caer') {
    if (S.caer === 'clavada') { const m = MAREA.clavada(S.d); return [T.f.lecClavada(m0(2 * m)), T.f.lecUna(m1(m))]; }
    const h = enPasos(S.h); if (!h) return [T.ui['lec.quieta']]; const cae = x => MAREA.cae(x * MAREA.RT, 0, S.d, h / 60)[0], c = cae(0);
    return S.caer === 'suelta' ? [T.f.lecSuelta(rato(h * MIN), m0(c), m0(cae(1)), m0(cae(-1))), T.ui['lec.choca']] : [T.f.lecTierra(rato(h * MIN), corta(cae(1) - c), corta(c - cae(-1))), T.ui['lec.dos'], T.ui['lec.metros']];
  }
  const q = P(), n = nombre(S.p);
  if (S.vista === 'luna-y-sol') {
    const c = cielo(alDia(S.t)), m = elMes(q, S.t), k = faseDe(q, S.t), a = MAREA.recorrido(c.A.dl, c.A.ds, c.e), l = 1.5 * MAREA.sube('luna', c.A.dl);
    /* los demás días, lo que hace el Sol se ve comparando: con él y sin él, en los centímetros que se leen */
    const que = ['nueva', 'llena'].includes(k) ? 'juntos' : k.startsWith('cuarto') ? 'cruzados' : ['resta', 'igual', 'suma'][1 + Math.sign(round(100 * a) - round(100 * l))];
    breve = T.f.lecDibujoC(T.fases[k], que, enCm(a)); return [T.f.lecDibujo(T.fases[k], que, enCm(a), enCm(l)), T.f.lecMes(n, m2(m.dias[new Date(local(S.t, q.tz)).getUTCDate() - 1][1]), escribe(local(m.viva[0], q.tz), { day: 'numeric' }), m2(m.viva[1]), escribe(local(m.muerta[0], q.tz), { day: 'numeric' }), m2(m.muerta[1]), q.atlas), T.ui[q.atlas ? 'lec.atlas' : 'lec.navega'], T.ui['lec.tarda']];
  }
  if (S.mar === 'acierto') return [porCien() ? T.f.lecAcierto(porCien()) : '', T.ui['lec.azar'], q.una ? T.f.lecUnaAlDia(n) : T.f.lecRetraso(n, rato(retrasoDe(q), 5), abs(retrasoDe(q)) < 2.5 * MIN ? 0 : retrasoDe(q))].filter(Boolean);
  const d = marea(q, S.t, S.mar), z = [m2(abs(d.z)), Math.sign(round(100 * d.z))], de = S.mar === 'dibujo' ? 'dibujo' : q.atlas ? 'atlas' : 'cuenta', s = [];
  if (!S.juega) { s.push(T.f.lecAltura(n, ...z, d.sube, de)); breve = T.f.lecAlturaC(...z, de); }          /* con el mar andando, la altura la dice la curva */
  if (S.mar === 'dibujo') s.push(T.ui['lec.promete']); else if (q.una) s.push(T.f.lecUnaAlDia(n)); else if (d.va !== null) s.push(T.f.lecVa(reloj(d.alta[0], q.tz), rato(d.va, 5), abs(d.va) < 2.5 * MIN ? 0 : d.va));
  if (S.mar === 'real') s.push(T.ui[q.atlas ? 'lec.atlas' : 'lec.navega']); return s;
}
/* La lectura no se corta a media frase: se le quitan frases enteras, las últimas, hasta que deja sitio al dibujo. La primera solo
   se cambia, por la breve, si no cabe en el tope que ponen las pantallas bajas y los últimos pasos de aprieto; y si tampoco cabe
   la breve, no se pone nada: lo que diría está en el dibujo. La caída no tiene breve: salvo en las pantallas bajas, el tope de los
   pasos cede ante la primera frase, que es lo que pasa al medir de cero con ella puesta. Si no, quien la coge (o la echa a andar)
   desde el principio, donde la lectura es corta, se quedaba en blanco hasta el final.
   Entera se le dice siempre a quien usa un lector de pantalla. Y su alto crece si hace falta, pero no encoge hasta la siguiente
   medida: si no, el dibujo daría saltos al arrastrar un mando. */
let frases = [], breve = '', altoLectura = 0;
function ajustarLectura() {
  const m = minimo(APRIETO.filter(c => root.classList.contains(c)).length), sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
  let n = frases.length; txt(lecturaEl, frases.join(' '));
  while (n > 1 && (sobra() || hueco() < m)) txt(lecturaEl, frases.slice(0, --n).join(' '));
  if (sobra()) { if (breve) txt(lecturaEl, prose(breve)); else if (!S.low) lecturaEl.style.minHeight = lecturaEl.scrollHeight + 'px'; }
  if (sobra()) txt(lecturaEl, '');
  const h = lecturaEl.getBoundingClientRect().height; if (h > altoLectura) { altoLectura = h; lecturaEl.style.minHeight = h + 'px'; }
}
/* La caída y el mes que corre dicen a cada paso cosas de otro largo. Al echarlos a andar, al pasar a otro mes o a otro puerto y cuando la interfaz se
   vuelve a medir (measure), el pie se mide con todo lo que van a decir: medido solo con lo primero, crecía un renglón a medio camino y el dibujo
   daba un salto */
let medido = '';
function medirAntes(q) {
  const { h, t } = S, mide = () => { frases = lectura().map(prose); ajustarLectura(); }, m = S.vista === 'caer' ? null : elMes(q, t), k = m ? q.id + m.a : S.caer; if (k === medido) return; medido = k;
  if (m) for (const [u] of m.dias) { S.t = u; mide(); } else for (S.h = CAIDA.max; S.h > 0; S.h -= CAIDA.paso) mide(); S.h = h; S.t = t;
}
/* un mando y su valor */
const poner = (r, sal, v, s, mas) => { if (+r.value !== v) r.value = v; txt(sal, s); r.setAttribute('aria-valuetext', mas || s); };
/* el mando del tiempo: en la sala 2, el día del mes; en la 3, los minutos del día, de diez en diez */
function mandoDia() { const q = P(), a = medianoche(S.t, q.tz), b = desdeLocal(local(a, q.tz) + DIA, q.tz); return { a, n: round((b - a) / PASO) }; }
function pintar() {
  const q = P(); body.dataset.modo = S.vista === 'caer' ? S.caer : S.mar; body.dataset.vivo = S.vivo;
  if (S.vista === 'caer') { marcar(CH.caer, S.caer); const h = enPasos(S.h); poner(rH, $('#o-h'), h, rato(h * MIN)); poner(rD, $('#o-d'), S.d, km(S.d)); }
  else {
    if (sP.value !== S.p) sP.value = S.p; titular();
    if (S.vista === 'luna-y-sol') { const l = new Date(local(S.t, q.tz)); rT.min = 1; rT.max = new Date(Date.UTC(l.getUTCFullYear(), l.getUTCMonth() + 1, 0)).getUTCDate(); poner(rT, $('#o-t'), l.getUTCDate(), dia(S.t, q.tz), fecha(S.t, q.tz)); }
    else { marcar(CH.mar, S.mar); const d = mandoDia(); rT.min = 0; rT.max = d.n - 1; poner(rT, $('#o-t'), clamp(floor((S.t - d.a) / PASO), 0, d.n - 1), reloj(S.t, q.tz), T.f.vozHora(reloj(S.t, q.tz), fecha(S.t, q.tz))); }
    for (const [b, k] of [['#b-antes', 'antes'], ['#b-luego', 'luego']]) { const s = T.ui[k + (S.vista === 'mar' ? '.dia' : '.mes')]; if ($(b).getAttribute('aria-label') !== s) { $(b).setAttribute('aria-label', s); $(b).title = s; } }
  }
  const a = S.juega ? 'para' : 'anda'; if (bAnda.dataset.que !== a + S.vista) { bAnda.dataset.que = a + S.vista; bAnda.classList.toggle('va', S.juega); bAnda.setAttribute('aria-label', T.ui[S.juega ? 'para' : 'anda.' + S.vista]); bAnda.title = bAnda.getAttribute('aria-label'); }
  if (!arr && !(S.juega && S.vista !== 'caer' && lecturaDe === clavelec())) { lecturaDe = clavelec(); if (S.juega && S.vista !== 'mar') medirAntes(q); frases = lectura().map(prose); ajustarLectura(); } if (S.ficha) pintarFicha();
  decir(S.juega || arr ? '' : frases.join(' '));
}
/* La lectura entera se le dice a quien usa un lector de pantalla cuando el cambio se asienta: con algo en marcha, o cogido, no hay nada que
   decir. Lo de antes se borra en el acto, para que no quede la frase de una sala que ya no se ve, y lo dicho se vacía a los pocos segundos:
   si no, quien recorre la página lo encuentra otra vez al final. Lo que nadie ha pedido (la escena con la que se abre, la hora de ahora mismo,
   que corre) no se anuncia: está en el pie. */
function decir(s) {
  if (s === S.dicho) return; const voz = $('#live'); S.dicho = s; clearTimeout(S.voz); txt(voz, '');
  S.debe = !!s && S.listo && (!S.solo || S.debe); if (!S.debe) return;                  /* debe: queda por decir algo que sí se ha pedido */
  S.voz = setTimeout(() => { S.debe = false; txt(voz, s); S.voz = setTimeout(() => txt(voz, ''), 5000); }, 700);
}
/* mientras el mar anda, la lectura no se reescribe en cada fotograma: solo al cambiar de pleamar, de puerto o de manera de mirar, y no
   dice la altura, que cambia sin parar */
let lecturaDe = ''; const clavelec = () => { if (S.vista === 'caer') return ''; const q = P(); if (S.vista === 'luna-y-sol') return [S.p, S.juega, floor(local(S.t, q.tz) / DIA)].join(); const d = marea(q, S.t, S.mar === 'dibujo' ? 'dibujo' : 'real'); return [S.p, S.mar, S.juega, d.sube, d.alta && d.alta[0]].join(); };
/* al cambiar algo: se pone al día la interfaz y se guarda; el dibujo va hacia lo que dice el estado (seguir) */
/* lo último es volver a medir de cero; con un mando cogido o algo en marcha, al soltarlo o al pararlo (base-apriete.js). Sin que nadie toque nada, el dibujo
   no cambia de tamaño: la hora de ahora mismo, que corre sola, no lo pide, y la caída que llega sola al final deja el pie como iba, con sitio para lo más
   largo que ha dicho, hasta el cambio siguiente */
const medirDeCero = BASEAPRIETE(() => { if (S.listo && !S.llego) measure(); }, () => S.juega);
function recalc() { S.llego = V.ya = false; S.dirty = true; if (S.listo && !S.solo) quitarPista(); pintar(); guardarLuego(); if (!S.solo) medirDeCero(); }
/* lo mismo cuando además cambia qué controles hay */
function rehacer() { pintar(); measure(); recalc(); }
/* deja todo en su sitio, sin animación */
function asentar() { V.clava = S.caer === 'clavada' ? 1 : 0; V.cam = S.caer === 'suelta' ? 0 : 1; V.h = S.h; V.d = S.d; V.t = S.t; V.real = S.mar === 'dibujo' ? 0 : 1; }

/* a otra sala, por su pestaña o con una tecla: el recorrido, si lo hay, se cierra, y en ella está lo que se hubiera dejado */
const irSala = v => { cerrarRecorrido(true); setVista(v); };
function setVista(v, salto) {
  if (v !== S.vista) { parar(); asentar(); } S.vista = v; S.raton = null; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v); rotularEscena(); stage.className = ''; if (salto) asentar(); if (v === 'mar' && S.listo) desplegar(); lecturaDe = ''; rehacer();
}
const rotularEscena = () => stage.setAttribute('aria-label', T.ui['escena.' + S.vista]);

/* ---------- lo que se puede hacer ---------- */
function parar() { if (!S.juega) return; S.juega = false; if (S.vista === 'caer') S.h = enPasos(S.h); else S.t = redondo(S.t); lecturaDe = ''; }
function andar() {
  if (S.juega) { parar(); recalc(); return; } if (S.vista !== 'caer') S.vivo = false;
  if (S.vista === 'caer') { if (S.caer === 'clavada') { ponCaer('suelta'); return; } if (S.h >= CAIDA.max) alPrincipio(); }
  S.juega = true; recalc();
}
/* Sala 1. Al soltarla, cae desde el principio, con el pie ya medido con todo lo que va a decir (medirAntes) */
const alPrincipio = () => { S.h = V.h = 0; };
function ponCaer(v) {
  if (v === S.caer) return; const cae = S.caer === 'clavada', foco = document.activeElement === $('#b-suelta'); S.caer = v;
  if (cae) { S.h = CAIDA.max; S.juega = !calma.matches; } else if (v === 'clavada') S.juega = false; rehacer();
  if (cae && S.juega) { alPrincipio(); pintar(); } if (foco) bAnda.focus({ preventScroll: true });
}
/* Donde estaba el botón de soltarla queda otro mando, según la pantalla: el de parar, el de la caída o «Clavada». Quien pulsa dos veces
   seguidas desharía con la segunda lo que hizo con la primera: lo que se toca de esos mandos nada más soltarla no cuenta */
let soltada = -1e4; const soltar = () => { ponCaer('suelta'); soltada = performance.now(); };
const siNo = f => v => { if (performance.now() - soltada < 600) pintar(); else f(v); };
function ponH(m) { parar(); S.h = clamp(round(m / CAIDA.paso) * CAIDA.paso, 0, CAIDA.max); recalc(); }
function ponD(d) { S.d = clamp(round(d / LEJOS.paso) * LEJOS.paso, LEJOS.min, LEJOS.max); recalc(); }
/* salas 2 y 3 */
function ponPuerto(id) { if (!(id in PUERTO) || id === S.p) return; S.p = id; lecturaDe = ''; if (S.vista !== 'caer') disponer(); recalc(); }
function ponT(t, vivo = false) { parar(); S.t = redondo(t); S.vivo = vivo; recalc(); }
const ponAhora = () => ponT(Date.now(), true);
/* días enteros, a la misma hora del reloj del puerto */
function masDias(n) { const q = P(); ponT(desdeLocal(local(S.t, q.tz) + n * DIA, q.tz)); }
function masMeses(n) { const q = P(), l = new Date(local(S.t, q.tz)), y = l.getUTCFullYear(), m = l.getUTCMonth() + n, d = Math.min(l.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate()); ponT(desdeLocal(Date.UTC(y, m, d) + local(S.t, q.tz) % DIA, q.tz)); }
const salta = n => S.vista === 'mar' ? masDias(n) : masMeses(n);
function ponMar(v) { if (v === S.mar) return; if (v === 'acierto') parar(); S.mar = v; lecturaDe = ''; rehacer(); }          /* y se vuelve a medir: la lectura de cada manera de mirar tiene su largo */
/* el instante más cercano a t en el que la Luna va e grados por delante del Sol */
function conElongacion(t, e) { for (let i = 0; i < 4; i++) t += MAPA.envuelve(e - cielo(t).e) / 12.190749 * DIA; return clamp(t, T0, T1); }
/* y aquel en el que la Luna está encima de un meridiano */
function conLuna(t, lon) { for (let i = 0; i < 4; i++) t -= MAPA.envuelve(lon - cielo(t).l[0]) / 14.4920521 * HORA; return clamp(t, T0, T1); }

/* ---------- fichas ---------- */
const dFicha = $('#d-ficha');
const tablaHTML = (cab, filas) => '<tr>' + cab.map(s => `<th scope="col">${esc(prose(s))}</th>`).join('') + '</tr>' + filas.map(f => '<tr>' + f.map(s => { const [a, b] = [].concat(s); return `<td>${esc(prose(a))}${b ? ` <small>${esc(prose(b))}</small>` : ''}</td>`; }).join('') + '</tr>').join('');
/* la marea más grande de un año, de pleamar a bajamar o al revés: se busca una vez */
const delAno = (q, y) => guardado(['ano', q.id, y].join(), () => { const E = MAREA.extremos(q.z, desdeLocal(Date.UTC(y, 0, 1), q.tz), desdeLocal(Date.UTC(y + 1, 0, 1), q.tz)); let m = [0, 0]; for (let i = 1; i < E.length; i++) { const d = abs(E[i][1] - E[i - 1][1]); if (d > m[0]) m = [d, E[i][2] > 0 ? E[i][0] : E[i - 1][0]]; } return m; });
const tipo = q => { const f = MAREA.forma(q.o); return f < .25 ? 'dos' : f < 1.5 ? 'mixta' : f < 3 ? 'casi' : 'una'; };
function datosFicha(id) {
  if (id === 'puerto') { const q = P(), y = ano(S.t, q.tz), [m, t] = delAno(q, y); return [['tipo', T.tipos[tipo(q)]], ...(q.una ? [] : [['retraso', T.f.retraso(rato(retrasoDe(q), 5), abs(retrasoDe(q)) < 2.5 * MIN ? 0 : retrasoDe(q))]]), ['mayor', T.f.mayor(m2(m), escribe(local(t, q.tz), { day: 'numeric', month: 'long', year: 'numeric' }))], ...(q.atlas ? [['lejos', km(q.d.km)]] : [['anos', T.f.anos(...q.d.a)]])]; }
  if (id === 'dibujo') { const c = cielo(S.vista === 'caer' ? Date.now() : alDia(S.t)); return [['luna', enCm(1.5 * MAREA.sube('luna', c.A.dl))], ['sol', enCm(1.5 * MAREA.sube('sol', c.A.ds))], ['distancia', km(round(c.A.dl / 100) * 100)]]; }
  if (id === 'acierto' && mapa.M) return [['mar', T.f.cvDe(porCien())], ['azar', T.f.cvDe(ent(100 * 2 * MAPA.HORAS / (2 * PI / MAREA.VEL.M2)))], ['tropico', T.f.cvDe(ent(100 * MAPA.parte(mapa.M, la => abs(la) < 30)))]];
  return [];
}
/* lo que cae cada cosa, y lo que se separan, con la Luna a la distancia elegida; y las cuatro ondas mayores de un puerto */
const tablaCaida = () => tablaHTML([T.ui['ta.horas'], T.ui['ta.delante'], T.ui['ta.tierra'], T.ui['ta.detras']], [1, 2, 3].map(h => { const c = x => MAREA.cae(x * MAREA.RT, 0, S.d, h)[0]; return [U(ent(h), 'h'), [m0(c(1)), T.f.cvMas(m1(c(1) - c(0)))], m0(c(0)), [m0(c(-1)), T.f.cvMenos(m1(c(0) - c(-1)))]]; }));
const tablaOndas = q => tablaHTML([T.ui['ta.onda'], T.ui['ta.cada'], T.ui['ta.sube']], ['M2', 'S2', 'K1', 'O1'].filter(k => q.o[k]).map(k => [[T.ondas[k], k], rato(TAU / MAREA.VEL[k] * HORA), U(F.fixed(100 * q.o[k][0], 1), 'cm')]));
function pintarFicha() {
  const id = S.ficha, t = T.fichas[id], q = P(), z = T.cert[id === 'puerto' && q.atlas ? 'mod' : FICHA[id].z], tabla = $('#fi-tabla'), dl = $('#fi-dl'), filas = datosFicha(id), es = id === 'puerto';
  txt($('#fi-tit'), prose(es ? completo(q.id) : t.n)); htm($('#fi-cz'), `<b>${esc(z[0])}</b>${esc(z[1])}`); htm($('#fi-d'), (es ? [T.historias[q.id], q.atlas ? t.atlas : t.d].filter(Boolean) : [].concat(t.d)).map(s => esc(prose(s))).join('<br><br>'));
  txt($('#fi-fuente'), prose(es ? q.atlas ? T.fichas.atlas.f : T.f.midio(QUIEN[q.d.de]) : t.f)); dl.hidden = !filas.length; htm(dl, filas.map(([k, v]) => `<dt>${esc(T.ui['fi.' + k])}</dt><dd>${esc(prose(v))}</dd>`).join(''));
  tabla.hidden = !es && id !== 'caida'; if (es) htm(tabla, tablaOndas(q)); if (id === 'caida') htm(tabla, tablaCaida());
}
function abrirFicha(id) { if (!(id in FICHA)) return; if (id === 'acierto') desplegar(); S.ficha = id; abrir('#d-ficha'); pintarFicha(); dFicha.scrollTop = 0; S.dirty = true; }
const vecina = d => abrirFicha(FICHAS[(FICHAS.indexOf(FICHA[S.ficha]) + d + FICHAS.length) % FICHAS.length].id);
/* la ficha de lo que se está viendo */
const laDeAqui = () => S.vista === 'caer' ? 'caida' : S.vista === 'luna-y-sol' ? 'puerto' : S.mar === 'dibujo' ? 'dibujo' : S.mar === 'acierto' ? 'acierto' : 'puerto';

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y lo que se ve en ella, y lo que no dice vuelve a lo de siempre, para que cada texto hable de lo
   que hay delante. Lo que se estaba viendo se apunta al empezar (S.mio) y vuelve al cerrarlo. Mientras dura, la dirección es la de cada parada,
   que se puede compartir, y lo guardado para otra visita no cambia */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0, misma = S.vista === p.vista, antes = S.caer;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, caer: S.caer, h: S.juega && S.vista === 'caer' ? CAIDA.max : S.h, d: S.d, p: S.p, t: S.t, vivo: S.vivo, mar: S.mar }; }
  parar(); S.paso = i;
  if (p.vista === 'caer') { S.caer = p.v; S.h = p.h === undefined ? INICIAL.h : p.h; S.d = INICIAL.d; } else { S.p = p.p; S.t = Date.parse(p.t + 'Z'); S.vivo = false; if (p.v) S.mar = p.v; }
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), prose(t.n)); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  lecturaDe = ''; setVista(p.vista, !misma || calma.matches); if (abs(V.t - S.t) > 14 * HORA) V.t = S.t;
  if (p.anda && !calma.matches) { if (p.vista === 'caer') { if (antes === 'clavada' || !misma) alPrincipio(); else V.h = S.h; S.juega = S.h < CAIDA.max; } else S.juega = true; recalc(); }
  if (nuevo) $('#c-next').focus({ preventScroll: true });                               /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: lo que lo cierra lleva ya a otro sitio (una pestaña, un enlace). Vuelve lo que hubiera en cada sala, y cuál se ve lo pone quien llama */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'); parar(); Object.assign(S, mio, { mio: null, paso: -1 }); S.t = S.vivo ? ahora() : redondo(S.t);
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false'); if (sigue === true) return;
  setVista(vista, true); corregirHash(location.hash.slice(1)); b.focus({ preventScroll: true });
}
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. Va en el hash (#mar&p=brest&t=2026-12-24T05:00) y,
   igual, en localStorage, sin la hora. En la sala 1: v, la manera de mirarla; h, los minutos que lleva cayendo, y d, a cuántos km
   está la Luna. En las otras dos: p, el puerto, y t, el instante, en hora universal; sin t, la de ahora mismo. En la 3, además, v. En vez de la
   sala se puede pedir una de sus maneras de mirar, que la abre con ella puesta: #suelta es #caer&v=suelta */
const enTexto = ms => new Date(ms).toISOString().slice(0, 16);
function estado(sinHora) {
  const p = [S.vista], pon = (k, v, siempre) => { if (v !== siempre) p.push(k + '=' + v); };
  if (S.vista === 'caer') { pon('v', S.caer, INICIAL.caer); if (S.caer !== 'clavada') pon('h', round(S.h / CAIDA.paso) * CAIDA.paso, INICIAL.h); pon('d', S.d, INICIAL.d); }
  else { pon('p', S.p, INICIAL.p); if (!S.vivo && !sinHora) p.push('t=' + enTexto(redondo(S.t))); if (S.vista === 'mar') pon('v', S.mar, INICIAL.mar); }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [pide, ...resto] = str.split('&'), sala = Object.keys(MODOS).find(k => MODOS[k].includes(pide)), v = sala || pide; if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  if (sala) o.v = pide; return o;
}
function aplicar(o) {
  const num = (s, a, b, paso, no) => /^\d{1,6}$/.test(s || '') && +s >= a && +s <= b ? round(+s / paso) * paso : no;
  S.caer = o.vista === 'caer' && MODOS.caer.includes(o.v) ? o.v : INICIAL.caer; S.h = num(o.h, 0, CAIDA.max, CAIDA.paso, INICIAL.h); S.d = num(o.d, LEJOS.min, LEJOS.max, LEJOS.paso, INICIAL.d);
  S.p = o.p in PUERTO ? o.p : INICIAL.p; S.mar = o.vista === 'mar' && MODOS.mar.includes(o.v) ? o.v : INICIAL.mar;
  /* un día solo vale por su mediodía */
  const m = /^(\d{4}-\d\d-\d\d)(?:T(\d\d:\d\d))?$/.exec(o.t || ''), t = m ? Date.parse(m[1] + 'T' + (m[2] || '12:00') + 'Z') : NaN; S.vivo = !(t >= T0 && t <= T1); S.t = S.vivo ? ahora() : redondo(t); S.vista = o.vista;
}
function guardarLuego() { if (S.listo) S.guardar = performance.now() + 500; }
/* Lo que la página hace por su cuenta (volver a medir al arrancar, la hora de ahora mismo que corre) no es un cambio de quien la
   visita: ni escribe la dirección ni mueve lo que estuviera esperando para guardarse. Sin esto, una primera visita acababa en
   «#caer» medio segundo después de abrirse, sin que nadie tocara nada. Tampoco se le dice a quien no ve la pantalla, ni se lleva la pista */
const sinGuardar = f => { const g = S.guardar; S.solo = true; f(); S.solo = false; S.guardar = g; };
const escribirHash = s => { try { history.replaceState(null, '', '#' + s); } catch (e) {} };
function guardar() {
  S.guardar = 0; const s = estado(); if (s === S.hash) return; S.hash = s; escribirHash(s);
  try { if (!S.mio) localStorage.setItem(CLAVE, estado(true)); } catch (e) {}            /* lo de una parada del recorrido no es de quien lo mira */
}
/* Una dirección a medias, o que no es de aquí, pasa a decir lo que se ve; y lo guardado para otra visita no cambia, que nadie ha tocado nada */
function corregirHash(pide) { S.hash = estado(); if (pide !== S.hash) escribirHash(S.hash); }
/* Mientras algo anda no se guarda cada instante, pero el enlace es ya el de la escena que se ve: se escribe en cuanto cambia algo que no
   sea la hora que corre */
const escena = s => (s || '').replace(/&[ht]=[^&]*/g, '');
const toca = t => !!S.guardar && t > S.guardar && (!S.juega || escena(estado()) !== escena(S.hash));
/* Una dirección nueva cambia la escena por debajo de lo que hubiera abierto: el recorrido y las ventanas hablarían de otra, y se cierran */
addEventListener('hashchange', () => {
  const s = location.hash.slice(1), o = leer(s); if (!s || s === S.hash) return;
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); parar(); aplicar(o); asentar(); setVista(S.vista, true); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* Lo que se dibuja sigue a lo que dice el estado: recorre en cada fotograma una parte del camino que le falta, desde donde esté, así
   que varias pulsaciones seguidas suman. El instante se sigue así solo si el salto es corto: si no, el mar iría y vendría por el
   camino. Con movimiento reducido todo llega de una vez, y el mar solo anda si se le pide.
   ANDA: cuántos minutos de caída, o cuántas horas, pasan en cada segundo */
const ANDA = { caer: 40, 'luna-y-sol': 96, mar: 2.4 }, RESORTE = { clava: 160, cam: 190, h: 60, d: 90, t: 110, real: 170 };
function seguir(dt) {
  const ya = calma.matches && !S.juega; let vivo = false;
  if (S.juega) {
    vivo = true; if (S.vista === 'caer') { S.h = Math.min(CAIDA.max, S.h + ANDA.caer * dt / 1000); V.h = S.h; if (S.h >= CAIDA.max) { S.juega = false; S.llego = true; } }
    else { S.t = V.t = S.t + ANDA[S.vista] * HORA * dt / 1000; if (S.t >= T1) { S.t = V.t = T1; parar(); } } pintar();
    if (!S.juega) guardarLuego();
  }
  const va = (k, a, eps) => { if (V[k] === a) return; const d = a - V[k]; V[k] = ya || abs(d) < eps ? a : V[k] + d * (1 - Math.exp(-dt / RESORTE[k])); vivo = true; };
  va('clava', S.caer === 'clavada' ? 1 : 0, .004); va('cam', S.caer === 'suelta' ? 0 : 1, .004); va('h', S.h, .4); va('d', S.d, 30); va('real', S.mar === 'dibujo' ? 0 : 1, .006);
  if (abs(S.t - V.t) > (S.vista === 'mar' ? 14 * HORA : 40 * DIA)) { V.t = S.t; vivo = true; } va('t', S.t, S.vista === 'mar' ? MIN : HORA / 2);
  return vivo;
}
let previo = 0, minuto = 0;
function frame(t) {
  const dt = clamp(t - previo, 0, 60); previo = t;
  if (S.vivo && !S.juega && t > minuto) { minuto = t + 5000; const n = ahora(); if (n !== S.t) { S.t = n; sinGuardar(recalc); } }          /* la hora de ahora mismo corre */
  if (!V.ya) { V.ya = !seguir(dt); S.dirty = true; }
  if (S.dirty) { if (movido(dock, 'top', 1)) measure(true); S.dirty = false; draw(); }                   /* la lectura puede haber crecido una línea */
  if (toca(t)) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* Qué hay en un punto del dibujo: la Luna, que se arrastra; el mapa, donde se elige un puerto; la curva del día, que se arrastra como
   una cinta, o la del mes, en la que se señala un día. En la sala 1, la caída entera, que va de lado a lado. r: a cuántos píxeles
   se busca la Luna */
function zona(x, y, r) {
  if (S.vista === 'caer') return S.caer !== 'clavada' && y > L.caer.y && y < L.caer.y + L.caer.h ? { q: 'caida' } : null;
  const o = L.corro || L.mapa, c = L.cur, enCurva = c && x > c.x - 8 && x < c.x + c.w + 8 && y > c.y - 20 && y < c.base + 18;
  if (hypot(x - o.xl, y - o.yl) < r) return { q: 'luna' }; if (enCurva) return { q: S.vista === 'mar' ? 'tira' : 'mes' };
  if (S.vista !== 'mar' || x < o.x || x > o.x + o.w || y < o.y || y > o.y + o.h || !MAPA.lugar((x - o.x) / o.w, (y - o.y) / o.h)) return null;
  let m = 1e9, id = null; for (const p of o.puertos) { const d = hypot(p[0] - x, p[1] - y); if (d < m) { m = d; id = p[2]; } } return { q: 'puerto', id, d: m };
}
let arr = null, atendido = 0;
function sinRaton() { if (S.raton) { S.raton = null; S.dirty = true; } }
function llevar(e) {
  const x = e.clientX, y = e.clientY, a = arr, o = L.corro || L.mapa, c = L.cur; if (S.vista !== 'caer') S.vivo = false;
  if (a.z.q === 'caida') S.h = clamp(round((a.h + (x - a.x) / (.6 * L.caer.w) * CAIDA.max) / CAIDA.paso) * CAIDA.paso, 0, CAIDA.max);
  else if (a.z.q === 'mes') { const q = P(), m = elMes(q, a.t), d = clamp(floor((x - c.x) / c.w * m.n), 0, m.n - 1); S.t = redondo(desdeLocal(local(m.a, q.tz) + d * DIA + local(a.t, q.tz) % DIA, q.tz)); }
  else if (a.z.q === 'tira') S.t = clamp(a.t - (x - a.x) / c.pxh * HORA, T0, T1);
  else if (S.vista === 'mar') { const p = MAPA.lugar(clamp((x - o.x) / o.w, .02, .98), .5); if (p) S.t = conLuna(S.t, p[1]); }
  else S.t = conElongacion(S.t, atan2(o.cy - y, x - o.cx) / RAD + 180);
  recalc();
}
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || arr) return; const z = zona(e.clientX, e.clientY, e.pointerType === 'mouse' ? 18 : 28); if (!z) return;
  arr = { id: e.pointerId, x: e.clientX, y: e.clientY, t: S.t, h: S.h, z, va: z.q === 'mes' }; stage.setPointerCapture(e.pointerId); quitarPista(); sinRaton(); if (z.q !== 'puerto') { parar(); arr.t = S.t; arr.h = S.h; } if (arr.va) llevar(e);
});
stage.addEventListener('pointermove', e => {
  if (arr) {
    if (e.pointerId !== arr.id) return; const p = arr.z.q === 'puerto'; if (!arr.va && hypot(e.clientX - arr.x, e.clientY - arr.y) > (p ? 12 : 5)) arr.va = true;
    if (arr.va && !p) llevar(e); return;                                 /* arrastrar por el mapa no es pulsar en él: no elige puerto */
  }
  if (e.pointerType !== 'mouse') return;
  const z = zona(e.clientX, e.clientY, 18), id = !z ? null : z.q === 'luna' ? 'luna' : z.q === 'puerto' && z.d < 26 ? z.id : null; stage.className = !z ? '' : z.q === 'puerto' ? 'pulsa' : z.q === 'luna' ? 'coge' : 'lado';
  if (id !== S.raton) { S.raton = id; S.dirty = true; }
});
stage.addEventListener('pointerleave', sinRaton);
/* donde queda lo que se suelta: la hora, en punto de diez minutos; en la sala 2, la Luna, en un día entero, a la misma hora del reloj */
function soltarla(a) {
  if (a.z.q === 'luna' && S.vista === 'luna-y-sol') { const q = P(); S.t = redondo(desdeLocal(local(a.t, q.tz) + round((S.t - a.t) / DIA) * DIA, q.tz)); } else if (a.z.q !== 'caida') S.t = redondo(S.t);
  recalc();
}
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null;
  if (a.va) { if (a.z.q !== 'puerto') soltarla(a); }
  else if (e.type === 'pointerup') { if (a.z.q === 'puerto') ponPuerto(a.z.id); else if (a.z.q === 'tira') ponT(S.t + (a.x - L.cur.xc) / L.cur.pxh * HORA); }
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body && !dFicha.open) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede haber ya otra cosa. El
   visor ya ha atendido el toque, así que anula lo que el navegador iba a mandar detrás («preventDefault» en el «touchend»). Por si
   un navegador no hace caso, el click que llegue sin otro toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);

const abrir = sel => { const d = $(sel); quitarPista(); if (!d.open) d.showModal(); }, VISTA_TECLA = { 1: 'caer', 2: 'luna-y-sol', 3: 'mar' };
/* lo que mueven las flechas: los minutos de caída, los días del mes o la hora */
const deLado = (d, mucho) => { if (S.vista === 'caer') { if (S.caer !== 'clavada') ponH(S.h + d * CAIDA.paso * (mucho ? 6 : 1)); } else if (S.vista === 'luna-y-sol') masDias(d * (mucho ? 7 : 1)); else ponT(S.t + d * (mucho ? 6 : 1) * PASO); };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;                       /* los atajos son del navegador */
  if (dFicha.open && (k === 'ArrowLeft' || k === 'ArrowRight')) { vecina(k === 'ArrowRight' ? 1 : -1); e.preventDefault(); return; }
  if ($('dialog[open]') || tag === 'select') return;                    /* la lista de puertos usa sus propias teclas */
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  const lado = k === 'ArrowRight' ? 1 : k === 'ArrowLeft' ? -1 : 0, enCaer = S.vista === 'caer';
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (lado) deLado(lado, e.shiftKey);
  else if (k === ' ') andar();
  else if (k === 'd' && S.vista === 'mar') ponMar(S.mar === 'dibujo' ? 'real' : 'dibujo');
  else if (k === 'd' && enCaer) ponCaer(S.caer === 'suelta' ? 'tierra' : 'suelta');
  else if (k === 'a' && S.vista === 'mar') ponMar(S.mar === 'acierto' ? 'real' : 'acierto');
  else if (k === 'n' && !enCaer) ponAhora();
  else if (k === 'p' && !enCaer) sP.focus();
  else if (k === 'r') { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); }
  else if (k === 'i') abrir('#d-notas');
  else if (k === '?' || k === 'h') abrir('#d-help');
  else if (k === 'PageDown' && S.paso >= 0) siguiente();
  else if (k === 'PageUp' && S.paso > 0) irPaso(S.paso - 1);
  else if ((k === 'PageDown' || k === 'PageUp') && !enCaer && S.paso < 0) salta(k === 'PageDown' ? 1 : -1);
  else return;
  e.preventDefault();
});

$('.salas').addEventListener('keydown', e => {              /* pestañas: las flechas cambian de sala */
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const v = VISTAS[(VISTAS.indexOf(S.vista) + (e.key === 'ArrowRight' ? 1 : VISTAS.length - 1)) % VISTAS.length];
  irSala(v); $('#t-' + v).focus();
  e.preventDefault(); e.stopPropagation();
});
for (const v of VISTAS) $('#t-' + v).addEventListener('click', () => irSala(v));
for (const [sel, f] of [['#b-suelta', soltar], ['#b-anda', siNo(andar)], ['#b-ahora', ponAhora], ['#b-antes', () => salta(-1)], ['#b-luego', () => salta(1)], ['#b-datos', () => abrirFicha(laDeAqui())]]) $(sel).addEventListener('click', f);
rH.addEventListener('input', siNo(() => ponH(+rH.value))); rD.addEventListener('input', siNo(() => ponD(+rD.value))); sP.addEventListener('change', () => ponPuerto(sP.value));
rT.addEventListener('input', () => { const q = P(); if (S.vista === 'mar') { const d = mandoDia(); ponT(d.a + +rT.value * PASO); } else masDias(+rT.value - new Date(local(S.t, q.tz)).getUTCDate()); });
/* con el teclado puesto en un mando, mayúsculas y Re Pág y Av Pág dan pasos largos, como fuera de él */
for (const [r, mueve] of [[rH, deLado], [rT, deLado], [rD, (d, m) => ponD(S.d + d * (m ? 5000 : 500))]]) r.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
  if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
  mueve(d, e.shiftKey || e.key.startsWith('Page')); e.preventDefault();
});
function alPulsar(sel, vale, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b && vale.includes(b.dataset.v)) f(b.dataset.v); }); }
alPulsar('#v-caer', MODOS.caer, siNo(ponCaer)); alPulsar('#v-mar', MODOS.mar, ponMar);
$('#fi-prev').addEventListener('click', () => vecina(-1)); $('#fi-next').addEventListener('click', () => vecina(1));
dFicha.addEventListener('close', () => { S.ficha = null; S.dirty = true; });
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista ---------- */
/* Lo primero que se puede hacer, dicho junto al botón con el que se hace. Solo en la escena de partida: quien llega por un enlace, o vuelve
   a donde lo dejó, ya sabe a qué viene. Se va con el primer cambio, o al rato, y no queda en la página */
let hint = $('#hint');
function ponerPista() {
  if (!hint || !L.caer) return; const b = $('#b-suelta').getBoundingClientRect(), st = hint.style, t = L.caer.tit, fin = t && t.izq ? t.izq - 14 : S.W - 12; st.maxWidth = S.mob ? S.W - b.right - 22 + 'px' : ''; const w = hint.offsetWidth, h = hint.offsetHeight;
  /* en columna, al lado del botón, donde su fila está vacía, si cabe en dos renglones; en lo demás, encima, entre la escala y el titular, si cabe */
  const x = S.mob ? b.right + 10 : clamp(b.left + (b.width - w) / 2, L.caer.libre, fin - w), y = S.mob ? b.top + (b.height - h) / 2 : G.bot - h - 4;
  st.left = x + 'px'; st.top = y + 'px'; st.visibility = (S.mob ? h > 50 : x + w > fin) ? 'hidden' : '';
}
function quitarPista(ya) {
  if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; }
  h.classList.add('off'); setTimeout(() => h.remove(), 800);
}

/* ---------- arranque ---------- */
addEventListener('resize', () => { measure(); if (S.ficha) pintarFicha(); });
/* la cabecera y el pie cambian de alto sin que cambie la ventana (la lectura, el aviso de idioma al cerrarlo): cuando pasa,
   se vuelve a medir. No basta con esto: si entre dos fotogramas el pie encoge y vuelve a crecer, aquí no llega nada, y por eso
   se mira también antes de dibujar */
if (window.ResizeObserver) {
  const ro = new ResizeObserver(() => {
    if (S.remide) return;
    S.remide = requestAnimationFrame(() => {
      S.remide = 0;
      if (movido(arriba, 'bottom', 0)) measure(); else if (movido(dock, 'top', 1)) measure(true);
    });
  });
  ro.observe(arriba); ro.observe(dock);
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); });
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a pintar */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles(); const partida = estado(), pide = location.hash.slice(1);
  let o = leer(pide); if (!o) { try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o); if (pide || estado() !== partida) quitarPista(true);
  setVista(S.vista, true); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
  /* el atlas se despliega con la página ya pintada: cuesta un rato, y solo hace falta en la sala 3. La primera frase de «Dónde
     coinciden» lleva una cifra que sale de él y llega ahora: hay que volver a medir */
  requestAnimationFrame(() => setTimeout(() => sinGuardar(() => { desplegar(); mapa.ya = ''; lecturaDe = ''; rehacer(); }), 30));
})();
requestAnimationFrame(frame);
})();
