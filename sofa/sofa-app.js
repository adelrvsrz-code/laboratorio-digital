/* Lógica de «Sin moverte del sofá». Sin texto: lo que se lee está en sofa-textos.<idioma>.js; las cuentas, en sofa-fis.js, y
   los datos y lo que la exposición elige enseñar, en sofa-data.js. El dibujo va en un único lienzo; los mandos son DOM.
   Lo que va entre «<cuentas>» y «</cuentas>» no toca el documento: sofa-check.js lo ejecuta tal cual, con todas las escenas
   de los mandos, para leer lo que la página dice de cada una. */
(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;
/* El día de hoy, de 1 a 365, en la hora del visitante: es la fecha de partida. Se mira una vez, al abrir */
const HOY = (() => { const d = new Date(); return SOFA.diaDe(d.getMonth() + 1, d.getDate()); })();

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos.
   Una velocidad va en km/s: con los decimales de su fuente la que es una medida (369,82); con uno, la de la órbita, que la
   cuenta acierta en centésimas; sin ninguno, las que llevan un margen de varios km/s o dependen de la hora; y con dos, la
   del giro, que es menos de medio km/s. Respecto al eje va además en km/h, que es como se suele decir.
   Una parte del peso va en tanto por ciento: sin decimales desde el 10 %, con uno desde el 1 % y con dos por debajo. No
   se dice «100 %» sin serlo (es «más del 99 %») ni «0 %» quedando algo. Lo que es mucho menos se dice en veces, con dos
   cifras. */
/* <cuentas> */
const F = BASEFMT(T.lang), prose = F.prose;
const pre = (x, n) => Number(x.toPrecision(n));
const entero = x => F.fixed(x, 0);
const kmh = v => F.withUnit(entero(v * 3.6), 'km/h');                 /* de m/s */
const kms = (v, d) => F.withUnit(F.fixed(v, d), 'km/s');
const hm = s => F.fmtHM(s);
const fechaTxt = dia => { const [m, d] = SOFA.fechaDe(dia); return T.f.fecha(entero(d), T.meses[m - 1]); };
const mesDe = dia => T.meses[SOFA.fechaDe(dia)[0] - 1];
/* una parte del peso: [la cifra, si es «más de»] */
function tanto(f) {
  if (f >= 1 - 1e-9) return [F.pct(1, 0), false];
  const p = f * 100; if (p >= 99.5) return [F.pct(.99, 0), true];
  return [F.pct(f, p >= 9.95 ? 0 : p >= .995 ? 1 : 2), false];
}
const parte = f => { const [c, mas] = tanto(f); return mas ? T.f.masDelPct(c) : T.f.elPct(c); };
const parteSola = f => { const [c, mas] = tanto(f); return mas ? T.f.masDelPct(c) : c; };
const veces = x => F.withWord(pre(x, 2), T.ui['u.veces']);                /* «19 millones de veces», «1 000 veces» */
/* dos cantidades que se dicen juntas, con su palabra una sola vez: «39 000» y «45 000 millones de veces» */
function rango(a, b) { const k = F.scaleOf(b, 'km')[0]; return [F.auto(pre(a / k, 2)), veces(b)]; }
/* lo que se recorre en un minuto, o en lo que lleve abierta la página: en kilómetros, y con su palabra desde el millón */
const camino = km => km >= 999500 ? F.withWord(pre(km, 3), 'km') : F.withUnit(km < 99.95 && km > 0 ? F.fixed(km, 1) : F.auto(pre(Math.round(km), 3)), 'km');
const corrido = km => km >= 999500 ? F.withWord(pre(km, 3), 'km') : F.withUnit(entero(km), 'km');
/* </cuentas> */

/* ---------- datos ---------- */
const TINTE = { flechas: '#ff9a6a', noto: '#7ee8a2' };       /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', LINEA = 'rgba(255,255,255,.09)', BLANCO = '#ffffff';
/* El fondo de la página, que cambia con el tema del sistema. De ese color van la placa de un rótulo y el cerco de una
   marca: así solo se nota lo que tapan. */
let FONDO = '#05081a';
const leeFondo = () => { FONDO = getComputedStyle(document.documentElement).getPropertyValue('--void').trim() || FONDO; };
leeFondo();
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'sofa:estado';
/* Los lugares, que son los de «La misma Luna» más los dos de aquí; las vueltas del mando de la sala 2, en segundos (la
   primera, la de verdad; la última, la que deja sin peso en el ecuador); lo que cambia cada referencia a lo largo del año, y
   las flechas grandes, que no cambian. */
/* <cuentas> */
const LUGARES = VECINAS.lugares.map(l => ({ id: l.id, lat: l.lat, n: l.n, en: T.f.en(l.n) })).concat(LUGARES_MAS.map(l => ({ id: l.id, lat: l.lat, n: T.lugares[l.id].n, en: T.lugares[l.id].en })));
const LUGAR = Object.create(null); for (const l of LUGARES) LUGAR[l.id] = l;
const REF = Object.create(null); REFS.forEach((r, i) => { REF[r.id] = r; });
const TREAL = SOFA.vuelta(TIERRA), TSIN = SOFA.vueltaSinPeso(TIERRA), TV = VUELTAS.map((m, i) => m === null ? (i ? TSIN : TREAL) : m * 60), VMAX = TV.length - 1;
const CON_FECHA = ['sol', 'galaxia', 'fondo'], ANOS = Object.create(null); for (const r of CON_FECHA) ANOS[r] = SOFA.alAno(r, GRANDES, ORBITA, GALACTICA);
const BIG = SOFA.grandes(GRANDES), CONTRA = SOFA.contra(GRANDES), VGAL = SOFA.modulo(BIG.gf);
/* la casilla del mando más cercana a una vuelta de tantos minutos, y los minutos con que una casilla va en un enlace */
function casillaV(min) { let k = 0; TV.forEach((t, i) => { if (Math.abs(Math.log(t / 60 / min)) < Math.abs(Math.log(TV[k] / 60 / min))) k = i; }); return k; }
const claveV = k => String(Math.round(TV[k] / 60));
const vDe = v => v === 'real' ? 0 : v === 'sinpeso' ? VMAX : casillaV(v);
/* el día de una fecha señalada, con la referencia que haya: hoy, o el de la velocidad mayor o menor del año */
const diaDe = (cual, r) => cual === 'hoy' ? HOY : ANOS[r] ? ANOS[r][cual][1] : null;
/* </cuentas> */

/* ---------- estado ---------- */
/* Sala 1: r, respecto a qué; dia, el día del año. Sala 2: v, la casilla de la vuelta. En las dos, lugar. mio, lo que había
   al abrir el recorrido; hash y todo, lo que dice la dirección y lo que se guarda con ella; dicho, lo último que se ha
   dicho en voz alta, o está por decir. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  r: INICIAL.r, dia: HOY, lugar: INICIAL.lugar, v: INICIAL.v,
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* Lo que se deduce del estado. lugar, el del catálogo; giro, su velocidad, en m/s. Sala 1: ref, la referencia; flechas, las
   de la cadena, de la mayor a la menor (id; len, su módulo en km/s; p, sus dos componentes en el plano del dibujo, o null la
   del giro, que no tiene dirección sin hora; cifra, margen y z, lo que se lee de ella); vel, la velocidad respecto a la
   referencia: en m/s con el eje y en km/s con las demás; fecha, si la fecha cambia algo. Sala 2: T, la vuelta, en segundos;
   real, si es la de verdad; f, la parte del peso que quita el giro; tirones, lo de cada fila de la regla (f, la parte del
   peso; dicho, lo que se lee) */
/* <cuentas> */
const D = { lugar: null, giro: 0, ref: null, flechas: [], vel: 0, fecha: false, T: 0, real: true, f: 0, tirones: [] };
const PLANOS = Object.create(null);
const planoDe = r => PLANOS[r] || (PLANOS[r] = SOFA.plano(r, GRANDES, ORBITA, GALACTICA));
function derivar() {
  const lu = D.lugar = LUGAR[S.lugar], g = D.giro = SOFA.giro(lu.lat, TIERRA), ref = D.ref = REF[S.r], r = S.r;
  D.fecha = CON_FECHA.includes(r);
  const cad = SOFA.cadena(r, S.dia, GRANDES, ORBITA, GALACTICA), pl = planoDe(r);
  D.flechas = cad.map(q => {
    const len = SOFA.modulo(q.v), o = { id: q.id, len, p: SOFA.proyecta(q.v, pl), z: REFS.find(x => x.flecha === q.id).zf, margen: '' };
    if (q.id === 'orbita') o.cifra = kms(len, 1); else { o.cifra = kms(q.id === 'sol' ? GRANDES.sol[1] : len, 0); o.margen = entero(GRANDES.margen); }
    return o;
  });
  if (r !== 'suelo' && g > 0) D.flechas.push({ id: 'giro', len: g / 1e3, p: null, z: REF.eje.zf, margen: '', cifra: r === 'eje' ? kmh(g) : kms(g / 1e3, 2) });
  D.vel = r === 'suelo' ? 0 : r === 'eje' ? g : SOFA.modulo(cad.reduce((s, q) => SOFA.suma(s, q.v), [0, 0, 0]));
  /* sala 2 */
  const Tv = D.T = TV[S.v], real = D.real = S.v === 0, peso = SOFA.gravedad(lu.lat, TIERRA), f = D.f = SOFA.partePeso(lu.lat, TIERRA, Tv);
  const orb = SOFA.tiraSol(ORBITA) / peso, mar = SOFA.mareaSol(ORBITA, TIERRA) / peso, gal = a => SOFA.porMillon(a, ANO) / peso;
  D.orb = orb; D.mar = mar; D.gal = [gal(GAIA.a), gal(GAIA.a + GAIA.margen), gal(GAIA.a - GAIA.margen)];
  const zg = T.nivel[real ? 'calc' : 'mod'], [ga, gb] = rango(1 / D.gal[1], 1 / D.gal[2]);
  D.tirones = [
    { id: 'giro', f, dicho: f > 0 ? T.f.cvPct(parteSola(f), zg) : T.f.cvPct(F.pct(0, 0), zg) },
    { id: 'orbita', f: orb, dicho: T.f.cvPct(parteSola(orb), T.nivel.calc) },
    { id: 'marea', f: mar, dicho: T.f.cvMenos(veces(1 / mar), T.nivel.calc) },
    { id: 'galaxia', f: D.gal[0], dicho: T.f.cvEntre(ga, gb, T.nivel.med) },
  ];
}
/* la cifra de la sala 1, como va en grande en el dibujo y en el titular, y su margen, si lo lleva */
function cifra() {
  const r = S.r;
  return r === 'suelo' ? [kmh(0), ''] : r === 'eje' ? [kmh(D.giro), ''] : r === 'sol' ? [kms(D.vel, 1), ''] : r === 'galaxia' ? [kms(D.vel, 0), entero(GRANDES.margen)] : [kms(D.vel, 0), ''];
}
/* lo que se recorre en un minuto respecto a la referencia, en km */
const porMinuto = () => (S.r === 'eje' ? D.giro / 1e3 : D.vel) * 60;
/* </cuentas> */
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { f: null, n: null };                      /* dónde va cada cosa del dibujo de cada sala */

/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en sofa-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo
   más (sofa-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan: los
   primeros, en columna; los segundos, en las otras dos. La lectura tiene el alto fijo en cada paso, así que mover un mando
   no cambia el tamaño del dibujo.
   En la disposición baja la cartela del recorrido no va encima del dibujo sino a su lado, en una columna que
   llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = [['ap1', 300, 200], ['ap2', 270, 175], ['ap3', 236, 150], ['ap4', 150, 150]];
let dpr = 1;
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO.map(a => a[0])); salidas(); escribir(frases); }
  for (const [c, col, min] of APRIETO) { if (dock.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom >= (S.mob ? col : min)) break; root.classList.add(c); }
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
  /* la pista habla de los mandos: va al pie del dibujo y no tapa las flechas */
  if (hint) { const o = L.f; hint.style.top = Math.max(G.top + 4, G.bot - 42) + 'px'; hint.dataset.evita = [G.xL, o.y0, G.xR, Math.max(o.y0 + 20, G.bot - 50)].map(Math.round).join(); }
  if (apretar !== true) elegidasALaVista();      /* la fila de fichas puede haberse estrechado */
  S.dirty = true;
}
/* Reparte el hueco.
   Sala 1: una cabecera (cab) con el rótulo de la cifra, la cifra en grande con su nivel al lado y, si cabe, el contador; y
   debajo, de y0 a bot, las flechas, con su lupa y su lista cuando hacen falta (dibFlechas las reparte).
   Sala 2: un título (tit), las filas de la regla, una por tirón, de alto `fila`, y debajo sus marcas (pie). */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, est = S.W < 560;
  {
    const pxC = est ? 11.5 : 12.5, pxN = clamp(h * .09, 19, est ? 24 : 30), pxZ = est ? 11 : 12, dos = est || w < 520, cab = pxC + pxN + 14 + (dos ? pxC + 6 : 0);
    const y0 = G.top + cab, alto = Math.max(30, G.bot - y0);
    L.f = { est, pxC, pxN, pxZ, dos, cab, y0, alto, pxR: est ? 11.5 : 12.5, caja: [G.xL, y0, G.xR, G.bot] };
  }
  {
    const px = est ? 11.5 : 12.5, tit = h >= 190 ? px + 10 : 0, pie = h >= 150 ? px + 10 : 0, y0 = G.top + tit, alto = Math.max(40, G.bot - pie - y0), fila = alto / TIRONES.length;
    L.n = { est, px, tit, pie, y0, alto, fila, x0: G.xL + 10, x1: G.xR - 10 };
  }
}

/* ---------- dibujo ---------- */
let reloj = 0, puestos = [], T0 = 0;         /* el instante del fotograma, los rótulos que ya lleva escritos y cuándo se abrió la página */
const fuente = (px, peso, display) => { ctx.font = `${peso || 500} ${px}px ${display ? FD : FT}`; };
const ancho = s => ctx.measureText(s).width;
function punto(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
/* Un rótulo se escribe solo si cabe entero en su zona (z: x0, y0, x1, y1; si no se dice, el hueco del dibujo) y no pisa
   a otro; devuelve si lo ha escrito. prueba: solo lo mira, y con reserva le guarda el sitio para mirar los siguientes.
   fondo: con el dibujo tapado por debajo */
function escribe(s, x, y, o) {
  o = o || {}; const px = o.px || 12; fuente(px, o.peso, o.display);
  const w = ancho(s), x0 = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x, c = [x0 - 2, y - px * .86, x0 + w + 2, y + px * .28];
  const z = o.zona || [G.xL, G.top, G.xR, G.bot];
  if (!s || c[0] < z[0] - .5 || c[2] > z[2] + .5 || c[1] < z[1] - .5 || c[3] > z[3] + .5) return false;
  if (puestos.some(q => c[0] < q[2] && q[0] < c[2] && c[1] < q[3] && q[1] < c[3])) return false;
  if (o.prueba) { if (o.reserva) puestos.push(c); return true; }
  if (o.fondo) { ctx.globalAlpha = .82; ctx.fillStyle = FONDO; ctx.fillRect(x0 - 3, y - px + 1, w + 6, px + 4); ctx.globalAlpha = 1; }
  ctx.fillStyle = o.col || TINTA; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x0, y);
  puestos.push(c); return true;
}
/* dos renglones, o ninguno: un nombre sin su cifra, o una cifra sin su nivel, no se escribe */
function escribeDos(a, b, x, y, alto, o, o2) {
  if (!escribe(a, x, y, { ...o, prueba: true }) || !escribe(b, x, y + alto, { ...o2, prueba: true })) return false;
  escribe(a, x, y, o); return escribe(b, x, y + alto, o2);
}
/* Una frase en dos renglones que quepan en `w`, lo más parejos que se pueda: se parte por un espacio corriente que no toque
   una cifra (los de dentro de un número y los de su unidad no son corrientes). Con la tipografía ya puesta. */
function enDos(s, w) {
  let mejor = null;
  for (let i = 1; i < s.length - 1; i++) {
    if (s[i] !== ' ' || /\d/.test(s[i - 1]) || /\d/.test(s[i + 1])) continue;
    const a = s.slice(0, i), b = s.slice(i + 1), wa = ancho(a), wb = ancho(b), d = Math.abs(wa - wb);
    if (wa <= w && wb <= w && (!mejor || d < mejor[2])) mejor = [a, b, d];
  }
  return mejor;
}
/* una flecha de (x0, y0) a (x1, y1); la punta no pasa de la mitad de su largo */
function flecha(x0, y0, x1, y1, col, gr) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy); if (l < .5) return;
  const ux = dx / l, uy = dy / l, p = Math.min(5 + gr * 2.6, l * .5), a = p * .42;
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = gr; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - ux * p * .8, y1 - uy * p * .8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - ux * p + uy * a, y1 - uy * p - ux * a); ctx.lineTo(x1 - ux * p - uy * a, y1 - uy * p + ux * a); ctx.closePath(); ctx.fill();
}
/* el sofá, de ancho a y centrado en (x, y): respaldo, asiento, brazos y patas */
function sofa(x, y, a, col) {
  const h = a * .56, r = a * .07;
  ctx.fillStyle = col; ctx.globalAlpha = .55;
  ctx.beginPath(); ctx.roundRect(x - a * .4, y - h * .5, a * .8, h * .62, r); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.roundRect(x - a * .36, y - h * .02, a * .72, h * .34, r * .8); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x - a * .5, y - h * .22, a * .17, h * .56, r); ctx.fill();
  ctx.beginPath(); ctx.roundRect(x + a * .33, y - h * .22, a * .17, h * .56, r); ctx.fill();
  ctx.fillRect(x - a * .4, y + h * .34, a * .06, h * .14); ctx.fillRect(x + a * .34, y + h * .34, a * .06, h * .14);
}
const colorDe = id => REFS.find(r => r.flecha === id).tinte;
/* La órbita, vista en el plano de cada referencia: por dónde pasa la punta de su flecha a lo largo del año */
const HUELLAS = Object.create(null);
function huella(r) {
  if (HUELLAS[r]) return HUELLAS[r];
  const pl = planoDe(r), l = []; for (let d = 1; d <= 365; d += 4) l.push(SOFA.proyecta(SOFA.orbita(d, ORBITA, GALACTICA), pl));
  return HUELLAS[r] = l;
}

/* La cabecera de la sala 1: de qué es la cifra, la cifra en grande con su nivel al lado (y su margen, si lo lleva), y el
   contador: lo que se lleva recorrido desde que se abrió la página o, con el movimiento reducido, lo de un minuto. La
   cifra y su nivel van siempre; el contador, si cabe. */
function cabecera() {
  const o = L.f, r = S.r, tx = T.refs[r], xL = G.xL + 2, xR = G.xR - 2, [c, m] = cifra(), yC = G.top + o.pxC, yN = yC + o.pxN + 3;
  const grande = prose(r === 'fondo' ? T.f.cvUnos(c) : c), nivel = prose(T.f.cvNivel(T.nivel[D.ref.z], m));
  fuente(o.pxC); escribe(ancho(tx.cab) <= xR - xL ? tx.cab : tx.cabC, xL, yC, { px: o.pxC, col: TENUE });
  /* la cifra se achica lo que haga falta para que su nivel quepa a su lado: el nivel no se quita */
  fuente(o.pxZ); const wZ = ancho(nivel); let pxN = o.pxN; fuente(pxN, 800, true); let wG = ancho(grande);
  if (wG + 9 + wZ > xR - xL) { pxN = Math.max(13, Math.floor(pxN * (xR - xL - 9 - wZ) / wG)); fuente(pxN, 800, true); wG = ancho(grande); }
  escribe(grande, xL, yN, { px: pxN, peso: 800, display: true });
  escribe(nivel, xL + wG + 9, yN, { px: o.pxZ, col: TENUE });
  /* el contador */
  const seg = Math.max(0, (reloj - T0) / 1000), km = reduced ? porMinuto() : porMinuto() / 60 * seg, dist = prose(reduced ? camino(km) : corrido(km));
  const rot = reduced ? T.ui['cv.minuto'] : T.ui['cv.desde'];
  if (o.dos) { const y = yN + o.pxC + 7; for (const k of [rot, reduced ? rot : T.ui['cv.desde.c']]) if (escribe(k + ': ' + dist, xL, y, { px: o.pxC, col: TENUE })) break; }
  else { fuente(o.pxN * .72, 700, true); const wd = ancho(dist); if (escribe(rot, xR, yC, { px: o.pxC, col: TENUE, al: 'right', prueba: true }) && xR - wd > xL + wG + 9 + 150) { escribe(rot, xR, yC, { px: o.pxC, col: TENUE, al: 'right' }); escribe(dist, xR, yN, { px: o.pxN * .72, peso: 700, display: true, al: 'right' }); } }
}

/* Sala 1: del sofá salen, una tras otra, las flechas de la cadena, de la mayor a la menor y a escala, y otra, blanca, con
   la suma. Con el fondo o la galaxia, la mayor va a lo largo del lado más largo del hueco y la escala no cambia con la
   fecha; con el Sol o el eje, la flecha sale del centro y gira. Lo que mide menos de DIBUJO.chica píxeles se enseña en una
   lupa, que dice cuánto aumenta. La flecha del giro no tiene dirección sin hora: se dibuja con el círculo que recorre su
   punta en un día.
   Cada flecha lleva su nombre, su cifra y su nivel: junto a ella si el hueco es grande y, si es pequeño, en una lista con
   su color (al lado si el hueco es muy apaisado, y si no, debajo), para que nada pise el dibujo. */
function dibFlechas() {
  const o = L.f, r = S.r, A = D.flechas, xL = G.xL, xR = G.xR, y0 = o.y0, bot = G.bot, lh = o.pxR + 5;
  cabecera();
  if (!A.length) {      /* respecto al suelo y, en un polo, respecto al eje: no hay ninguna flecha que dibujar */
    const a = clamp(Math.min(xR - xL, o.alto) * .34, 44, 150), cx = (xL + xR) / 2, cy = y0 + o.alto * .46;
    sofa(cx, cy, a, 'rgba(238,240,255,.85)'); ctx.fillStyle = LINEA; ctx.fillRect(cx - a * .9, cy + a * .28 + 2, a * 1.8, 1.5);
    escribe(T.ui['cv.quieto'], cx, Math.min(bot - 3, cy + a * .28 + 22), { px: o.pxR + 1, col: TENUE, al: 'center' });
    o.caja = [cx - a, cy - a * .4, cx + a, cy + a * .5]; return;
  }
  const dicho = q => prose(T.f.cvFlecha(q.cifra, q.margen, T.nivel[q.z])), linea = (q, corto) => T.f.cvChica(T.flechas[q.id][corto ? 'c' : 'n'], dicho(q));
  /* la lista, si el hueco es pequeño: se le aparta su sitio, al lado o debajo, donde el dibujo quede mayor (más abajo) */
  const lista = o.est || o.alto < 240, R0 = [xL + 4, y0 + 4, xR - 4, bot - 4], sitios = [];
  if (lista) {
    fuente(o.pxR, 600); const w = R0[2] - R0[0], h = R0[3] - R0[1], largo = Math.max(...A.map(q => ancho(linea(q)))), corto = Math.max(...A.map(q => ancho(linea(q, true))));
    if (corto <= w * .52) { const usa = largo <= w * .52 ? 0 : 1, wl = usa ? corto : largo; sitios.push({ R: [R0[0], R0[1], R0[2] - wl - 12, R0[3]], lis: { x: R0[2] - wl, y: R0[1] + Math.max(0, (h - lh * A.length) / 2) + o.pxR, usa } }); }
    if (h - lh * A.length - 4 >= 44 || !sitios.length) sitios.push({ R: [R0[0], R0[1], R0[2], R0[3] - lh * A.length - 4], lis: { x: R0[0], y: R0[3] - lh * A.length + o.pxR, usa: largo <= w ? 0 : 1 } });
  } else sitios.push({ R: R0, lis: null });
  /* los vectores, en el plano y ya girados: con las flechas grandes, la primera a lo largo del lado más largo */
  const grandes = A.filter(q => q.p && q.id !== 'orbita'), orb = A.find(q => q.id === 'orbita'), giro = A.find(q => q.id === 'giro');
  const a0 = grandes.length ? Math.atan2(grandes[0].p[1], grandes[0].p[0]) : 0, c0 = Math.cos(a0), s0 = Math.sin(a0);
  const gira = p => [p[0] * c0 + p[1] * s0, -p[0] * s0 + p[1] * c0];
  const maxDe = q => q.id === 'orbita' ? ORBITA.nasa.max : q.len;
  /* la escala: primero sin lupa; si alguna flecha queda chica, con el sitio de la lupa quitado. No depende de la fecha:
     al mover su mando, el dibujo no cambia de tamaño ni de sitio */
  const plan = ({ R, lis }) => {
    const rw = R[2] - R[0], rh = R[3] - R[1], ancha = rw >= rh * 1.3, rl = clamp(Math.min(ancha ? rh - lh - 8 : rw * .5, ancha ? rw * .32 : rh * .36) / 2, 24, 96);
    let lupa = false, sinLupa = false, kl = 1, s = 1, caja, cx, cy, alta, foco = null, chicas = [], pie = 0, colL = rl * 2;
    for (let vez = 0; vez < 2; vez++) {
      pie = lupa ? lh * (1 + (lista ? 0 : chicas.length)) + 4 : 0;
      /* la lupa, al lado, ocupa una columna tan ancha como el más largo de sus rótulos (hasta un tercio del hueco) */
      if (lupa && ancha && !lista) { fuente(o.pxR); colL = clamp(Math.max(...chicas.map(q => Math.min(ancho(linea(q)), Math.max(rw * .34, ancho(linea(q, true)))))), rl * 2, rw * .4); }
      caja = !lupa ? R.slice() : ancha ? [R[0], R[1], R[2] - colL - 14, R[3]] : [R[0], R[1], R[2], R[3] - rl * 2 - pie - 8];
      const bw = Math.max(40, caja[2] - caja[0]), bh = Math.max(30, caja[3] - caja[1]); alta = bh > bw * 1.15; cx = (caja[0] + caja[2]) / 2; cy = (caja[1] + caja[3]) / 2;
      if (grandes.length) {
        /* la caja de los puntos de la cadena, con sitio para la órbita en la punta */
        let x = 0, y = 0, x0 = 0, x1 = 0, ya = 0, yb = 0; const pad = ORBITA.nasa.max + 1;
        for (const q of grandes) { const g = gira(q.p); x += g[0]; y += g[1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); ya = Math.min(ya, y); yb = Math.max(yb, y); }
        x0 = Math.min(x0, x - pad); x1 = Math.max(x1, x + pad); ya = Math.min(ya, y - pad); yb = Math.max(yb, y + pad);
        const mx = lista ? 16 : 30, my = lista ? 10 : 40, [ex, ey] = alta ? [yb - ya, x1 - x0] : [x1 - x0, yb - ya];
        s = Math.max(.02, Math.min((bw - 2 * mx) / ex, (bh - 2 * my) / ey)); foco = [(x0 + x1) / 2, (ya + yb) / 2];
      } else { s = Math.max(.02, (Math.min(bw, bh) / 2 - (lista ? 8 : 26)) / maxDe(A[0])); foco = [0, 0]; }
      if (lupa) { /* una lupa que no llega a doblar el tamaño no ayuda: se vuelve a la primera cuenta, sin ella */
        const mayor = chicas.reduce((p, q) => maxDe(q) > maxDe(p) ? q : p); kl = pre(Math.min(rl * .62, DIBUJO.lupa) / (maxDe(mayor) * s), 2);
        if (kl < 2) { lupa = false; chicas = []; vez = -1; sinLupa = true; continue; }
        break;
      }
      chicas = sinLupa ? [] : A.filter(q => maxDe(q) * s < DIBUJO.chica);
      if (!chicas.length) break; lupa = true;
    }
    return { R, lis, rw, rh, ancha, rl, lupa, kl, s, caja, cx, cy, alta, foco, chicas, pie, colL };
  };
  const { R, lis, rh, ancha, rl, lupa, kl, s, caja, cx, cy, alta, foco, chicas, pie, colL } = sitios.map(plan).reduce((a, b) => b.s > a.s * 1.02 ? b : a);
  /* del plano a la pantalla: en un hueco alto, la primera flecha va a lo largo de él */
  const aPant = p => { const dx = p[0] - foco[0], dy = p[1] - foco[1]; return alta ? [cx - dy * s, cy - dx * s] : [cx + dx * s, cy - dy * s]; };
  /* los puntos de la cadena; la del giro sale de la punta de la última, en una dirección fija respecto a ella */
  const P = [[0, 0]]; for (const q of A) if (q.p) { const g = gira(q.p), u = P[P.length - 1]; P.push([u[0] + g[0], u[1] + g[1]]); }
  const fin = P[P.length - 1], ult = A.filter(q => q.p).pop(), dir = ult ? gira(ult.p) : [1, .0001], dl = Math.hypot(dir[0], dir[1]) || 1, ca = Math.cos(.95), sa = Math.sin(.95);
  const gdir = [(dir[0] * ca - dir[1] * sa) / dl, (dir[0] * sa + dir[1] * ca) / dl], pg = giro ? [fin[0] + gdir[0] * giro.len, fin[1] + gdir[1] * giro.len] : null;
  const segs = []; let i = 0; for (const q of A) { if (q.p) { segs.push({ q, a: P[i], b: P[i + 1] }); i++; } else segs.push({ q, a: fin, b: pg }); }
  const suma = grandes.length ? [P[0], fin] : null;
  /* lo que se pinta, con una transformación: la de la pantalla o la de la lupa */
  const pinta = (tr, k, enLupa) => {
    /* por dónde pasa la punta de la órbita en el año, y la del giro en el día */
    const so = segs.find(g => g.q.id === 'orbita');
    if (so && ORBITA.nasa.max * s * k >= 10) {
      ctx.strokeStyle = colorDe('orbita'); ctx.globalAlpha = .4; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath();
      huella(r).forEach((h, j) => { const g = gira(h), t = tr([so.a[0] + g[0], so.a[1] + g[1]]); if (j) ctx.lineTo(t[0], t[1]); else ctx.moveTo(t[0], t[1]); });
      ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    if (giro && giro.len * s * k >= 10) {
      const t = tr(fin); ctx.strokeStyle = colorDe('giro'); ctx.globalAlpha = .4; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.arc(t[0], t[1], giro.len * s * k, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    for (const g of segs) { const l = g.q.len * s * k, ta = tr(g.a), tb = tr(g.b); if (l < DIBUJO.nada) continue; flecha(ta[0], ta[1], tb[0], tb[1], colorDe(g.q.id), l < 40 ? 2.2 : 3); }
    if (suma) { const ta = tr(suma[0]), tb = tr(suma[1]); flecha(ta[0], ta[1], tb[0], tb[1], DIBUJO.tu, 2.2); }
  };
  ctx.save(); ctx.beginPath(); ctx.rect(xL, y0, xR - xL, bot - y0); ctx.clip();
  pinta(aPant, 1, false);
  const pS = aPant(P[0]); sofa(pS[0], pS[1], clamp(o.alto * .12, 20, 44), 'rgba(238,240,255,.9)');
  ctx.restore();
  o.caja = R.slice();
  /* la lupa: centrada donde empieza la mayor de las chicas */
  if (lupa) {
    const mayor = chicas.reduce((p, q) => maxDe(q) > maxDe(p) ? q : p), sg = segs.find(g => g.q === mayor), k = kl;
    const lcx = ancha ? R[2] - colL / 2 - 2 : (R[0] + R[2]) / 2, lcy = ancha ? R[1] + rl + 2 + Math.max(0, (rh - rl * 2 - pie - 4) / 2) : R[3] - pie - rl - 2;
    const c = aPant(sg.a), enLupa = p => { const t = aPant(p); return [lcx + (t[0] - c[0]) * k, lcy + (t[1] - c[1]) * k]; };
    /* de dónde es: un aro en el dibujo y un hilo hasta la lupa */
    const dx = lcx - c[0], dy = lcy - c[1], dd = Math.hypot(dx, dy) || 1;
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c[0], c[1], 7, 0, TAU); ctx.stroke();
    if (dd > rl + 9) { ctx.beginPath(); ctx.moveTo(c[0] + dx / dd * 7, c[1] + dy / dd * 7); ctx.lineTo(lcx - dx / dd * rl, lcy - dy / dd * rl); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); ctx.arc(lcx, lcy, rl, 0, TAU); ctx.fillStyle = FONDO; ctx.fill(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.fillRect(lcx - rl, lcy - rl, rl * 2, rl * 2);
    pinta(enLupa, k, true); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lcx, lcy, rl, 0, TAU); ctx.stroke();
    let y = lcy + rl + o.pxR + 4; const zl = [xL, G.top, xR, bot + 1];
    const centra = t => { fuente(o.pxR); const w = ancho(t); return clamp(lcx - w / 2, xL + 2, Math.max(xL + 2, xR - 2 - w)); };
    { const t = prose(T.f.cvLupa(F.auto(k))); escribe(t, centra(t), y, { px: o.pxR, col: TENUE, zona: zl }); }
    if (!lista) for (const q of chicas) { y += lh; for (const t of [linea(q), linea(q, true)]) if (escribe(t, centra(t), y, { px: o.pxR, col: colorDe(q.id), zona: zl })) break; }
  }
  const zona = [xL, y0, xR, bot + 1];
  if (lista) A.forEach((q, j) => escribe(linea(q, lis.usa), lis.x, lis.y + j * lh, { px: o.pxR, peso: 600, col: colorDe(q.id), zona }));
  else {
    /* junto a la mitad de su flecha, por el lado de fuera de la cadena si cabe, y si no por el de dentro; con el nombre largo o con el corto */
    const H = o.pxR * 2 + 5, zf = [caja[0], y0, caja[2], caja[3]], cen = P.reduce((c, p) => { const t = aPant(p); return [c[0] + t[0] / P.length, c[1] + t[1] / P.length]; }, [0, 0]);
    /* por dónde pasan las flechas, para que un rótulo no caiga encima de otra que no es la suya si tiene otro sitio */
    const paso = []; for (const g of segs.concat(suma ? [{ q: null, a: suma[0], b: suma[1] }] : [])) {
      if (g.q && g.q.len * s < DIBUJO.nada) continue; const ta = aPant(g.a), tb = aPant(g.b), n = Math.max(1, Math.ceil(Math.hypot(tb[0] - ta[0], tb[1] - ta[1]) / 8));
      for (let j = 0; j <= n; j++) { const x = ta[0] + (tb[0] - ta[0]) * j / n, y = ta[1] + (tb[1] - ta[1]) * j / n; paso.push({ g, c: [x - 3, y - 3, x + 3, y + 3] }); }
    }
    for (const g of segs) {
      const q = g.q; if (chicas.includes(q)) continue;
      const ta = aPant(g.a), tb = aPant(g.b), mx = (ta[0] + tb[0]) / 2, my = (ta[1] + tb[1]) / 2, dx = tb[0] - ta[0], dy = tb[1] - ta[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      const d = dicho(q), col = colorDe(q.id), tx = T.flechas[q.id], fuera = P.length > 2 ? (nx * (mx - cen[0]) + ny * (my - cen[1]) >= 0 ? 1 : -1) : (ny > 0 ? -1 : 1); let ok = false;
      for (const libre of [true, false]) for (const n of [tx.n, tx.c]) { if (ok) break;
        fuente(o.pxR, 600); const wn = ancho(n); fuente(o.pxR); const w = Math.max(wn, ancho(d));
        for (const sg of [fuera, -fuera]) {
          const k = 9 + Math.abs(nx) * w / 2 + Math.abs(ny) * H / 2, px = mx + nx * sg * k, py = my + ny * sg * k - H / 2 + o.pxR * .9;
          const x = clamp(px, zf[0] + w / 2 + 2, Math.max(zf[0] + w / 2 + 2, zf[2] - w / 2 - 2)), o1 = { px: o.pxR, peso: 600, col, al: 'center', zona: zf, fondo: true }, o2 = { px: o.pxR, col: TENUE, al: 'center', zona: zf, fondo: true };
          if (libre) { const antes = puestos; puestos = puestos.concat(paso.filter(u => u.g !== g).map(u => u.c)); const cabe = escribe(n, x, py, { ...o1, prueba: true }) && escribe(d, x, py + o.pxR + 3, { ...o2, prueba: true }); puestos = antes; if (!cabe) continue; }
          if (escribeDos(n, d, x, py, o.pxR + 3, o1, o2)) { ok = true; break; }
        }
      }
    }
  }
  if (suma) { const ta = aPant(suma[0]), tb = aPant(suma[1]), dx = tb[0] - ta[0], dy = tb[1] - ta[1], l = Math.hypot(dx, dy) || 1; for (const sg of [-1, 1]) if (escribe(T.ui['cv.tu'], (ta[0] + tb[0]) / 2 + dy / l * sg * 13, (ta[1] + tb[1]) / 2 - dx / l * sg * 13 + 4, { px: o.pxR + 1, peso: 700, al: 'center', zona })) break; }
  /* qué quiere decir la línea de puntos */
  const vuelta = orb && !chicas.includes(orb) && !grandes.length ? T.ui['cv.ano'] : giro && !chicas.includes(giro) && r === 'eje' ? T.ui['cv.dia'] : '';
  if (vuelta && !lista) escribe(vuelta, cx, caja[3] - 2, { px: o.pxR, col: TENUE, al: 'center', zona });
}

/* Sala 2: una regla de potencias de diez, de una parte de cada billón al peso entero, y en ella un punto por cada cosa
   que tira de ti: el giro, el Sol, su marea y la galaxia. Cada fila lleva su nombre, lo que tira y su nivel. */
function dibNoto() {
  const o = L.n, { x0, x1, px } = o, n = REGLA.desde, X = f => x0 + (Math.log10(clamp(f, 10 ** -n, 1)) + n) / n * (x1 - x0), zona = [G.xL, G.top, G.xR, G.bot + 1];
  if (o.tit) { fuente(px); escribe(ancho(T.ui['cv.regla']) <= x1 - x0 ? T.ui['cv.regla'] : T.ui['cv.regla.c'], x0, G.top + px, { px, col: TENUE }); }
  /* las marcas: el peso entero, y cada mil veces menos */
  const yb = o.y0 + o.alto;
  for (let k = 0; k <= n; k += REGLA.cada) { const x = X(10 ** -k); ctx.fillStyle = k ? LINEA : 'rgba(255,255,255,.3)'; ctx.fillRect(x - .5, o.y0, 1, o.alto); }
  if (o.pie) {
    escribe(T.ui['cv.peso'], x1, yb + px + 4, { px, col: TINTA, al: 'right', zona });
    for (const k of [n, REGLA.cada, n - REGLA.cada, REGLA.cada * 2]) if (k > 0 && k <= n) { const x = X(10 ** -k), s = prose(T.f.cvVeces(veces(10 ** k))); fuente(px); const w = ancho(s); escribe(s, clamp(x - w / 2, x0, x1 - w), yb + px + 4, { px, col: TENUE, zona }); }
  }
  TIRONES.forEach((t, i) => {
    const q = D.tirones[i], yt = o.y0 + i * o.fila, tx = T.tirones[t.id];
    /* la raya de la fila; si su rótulo va a ir en dos renglones, lo más abajo que cabe, para dejarles sitio */
    fuente(px, 600); const enUno = [tx.n, tx.c].some(nm => ancho(prose(T.f.cvTiron(nm, q.dicho))) <= x1 - x0 - 4), yl = yt + (enUno ? Math.min(o.fila - 6, Math.max(o.fila * .5 + 8, px + 14)) : o.fila - 5);
    ctx.fillStyle = LINEA; ctx.fillRect(x0, yl, x1 - x0, 1);
    /* el rótulo, de más largo a más corto; si no cabe en un renglón, en dos: la cifra y su nivel no se quitan */
    { const op = { px, peso: 600, col: t.tinte, zona, fondo: true }; let ya = false;
      for (const nm of [tx.n, tx.c]) if ((ya = escribe(prose(T.f.cvTiron(nm, q.dicho)), x0 + 2, yl - 9, op))) break;
      if (!ya && o.fila >= px * 2 + 19) {
        for (const nm of [tx.n, tx.c]) if ((ya = escribeDos(nm, prose(q.dicho), x0 + 2, yl - 12 - px, px + 3, op, op))) break;
        /* y si la cifra sola tampoco cabe en un renglón, la frase entera partida en dos, sin separar un número de lo suyo */
        if (!ya) { const dos = enDos(prose(T.f.cvTiron(tx.c, q.dicho)), x1 - x0 - 4); if (dos) escribeDos(dos[0], dos[1], x0 + 2, yl - 12 - px, px + 3, op, op); }
      } }
    if (q.f > 0) {
      const x = X(q.f);
      if (t.id === 'galaxia') { ctx.fillStyle = t.tinte; ctx.fillRect(X(D.gal[2]), yl - 1, Math.max(2, X(D.gal[1]) - X(D.gal[2])), 3); }
      punto(x, yl, 7.5, FONDO); punto(x, yl, 5.5, t.tinte);
    }
  });
  o.caja = [x0, o.y0, x1, yb];
}
function draw() {
  ctx.clearRect(0, 0, S.W, S.H); puestos = [];
  if (S.vista === 'flechas') dibFlechas(); else dibNoto();
}

/* ---------- interfaz: controles y lectura ---------- */
const rDia = $('#r-dia'), rV = $('#r-v'), oDia = $('#o-dia'), oV = $('#o-v'), sLugar = $('#s-lugar'), nLugar = $('#n-lugar'), lugarEl = $('#lugar'), lecturaEl = $('#lectura');
let RF = [], DS = [], EJ = [];
function montarControles() {
  $('#refs').innerHTML = REFS.map(r => `<button type="button" data-v="${r.id}" aria-pressed="false" title="${esc(T.refs[r.id].n)}">${esc(T.refs[r.id].c)}</button>`).join('');
  $('#dias').innerHTML = DIAS.map(d => `<button type="button" class="chipb" data-v="${d}" aria-pressed="false">${esc(T.dias[d])}</button>`).join('');
  $('#vueltas').innerHTML = EJEMPLOS.map(e => `<button type="button" class="chipb" data-v="${e.id}" aria-pressed="false">${esc(T.vueltas[e.id])}</button>`).join('');
  sLugar.innerHTML = LUGARES.map(l => `<option value="${l.id}">${esc(l.n)}</option>`).join('');
  RF = $$('#refs button'); DS = $$('#dias .chipb'); EJ = $$('#vueltas .chipb');
  rDia.min = 1; rDia.max = 365; rDia.step = 1; rV.min = 0; rV.max = VMAX; rV.step = 1;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${esc(prose(t.n))}</h3><span class="cz"><b>${esc(z[0])}</b>${esc(z[1])}</span><p>${esc(prose(t.d))}</p></article>`; }).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores y los enlaces a otras exposiciones llevan un enlace */
}
/* Los rótulos que cambian junto a un mando (la fecha, la vuelta y el lugar) ocupan siempre el ancho del más largo: si no,
   el mando cambiaría de tamaño bajo el dedo. Se miden con la letra de cada uno, y otra vez cuando llega la tipografía. */
let medidas = '';
function salidas() {
  const letra = el => { const c = getComputedStyle(el); return `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; };
  const cual = [letra(oDia), letra(oV), letra(nLugar), document.fonts ? document.fonts.status : ''].join(); if (cual === medidas) return; medidas = cual;
  /* se mide en la página y no en el lienzo, que no sabe de cifras de ancho fijo: un renglón por rótulo en una caja que no se ve y se quita enseguida, colgada del cuerpo de la página porque la sala del rótulo puede estar cerrada */
  const mide = (el, l) => {
    const c = getComputedStyle(el), caja = document.createElement('span');
    caja.setAttribute('aria-hidden', 'true'); caja.style.cssText = 'position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none';
    for (const k of ['fontFamily', 'fontSize', 'fontWeight', 'fontVariantNumeric', 'fontFeatureSettings', 'letterSpacing']) caja.style[k] = c[k];
    for (const s of l) { const r = document.createElement('span'); r.style.display = 'block'; r.textContent = s; caja.appendChild(r); }
    document.body.appendChild(caja); const w = caja.getBoundingClientRect().width; caja.remove(); el.style.minWidth = Math.ceil(w + 1) + 'px';
  };
  const dias = []; for (let d = 1; d <= 365; d++) dias.push(fechaTxt(d));
  mide(oDia, dias); mide(oV, TV.map(hm)); mide(nLugar, LUGARES.map(l => l.n));
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rDia.value = S.dia; rV.value = S.v; sLugar.value = S.lugar; }
/* en la fila de fichas, que en el móvil se desplaza de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
const elegidasALaVista = () => { for (const c of DS.concat(EJ)) if (c.getAttribute('aria-pressed') === 'true') aLaVista(c); };

/* La lectura, frase a frase y de más a menos necesaria. La primera es el titular, con la cifra de la escena y su nivel de
   certeza. En `breve` queda lo que se dice donde no cabe ni el titular, con la misma cifra y el mismo nivel. */
/* <cuentas> */
let breve = [];
function lectura() {
  const s = [], lu = D.lugar, N = T.nivel;
  if (S.vista === 'flechas') {
    const r = S.r, [c, m] = cifra(), z = N[D.ref.z], a = ANOS[r], g = D.giro / 1e3;
    if (r === 'suelo') { breve = [T.f.titSueloB(c, z)]; s.push(T.f.titSuelo(c, z), T.ui['lec.suelo'], T.ui['lec.suelo.mas']); }
    else if (r === 'eje') {
      breve = [T.f.titEjeB(c, z)]; s.push(T.f.titEje(c, lu.en, z));
      if (D.giro > 0) s.push(T.f.ejeVuelta(kms(g, 2), hm(TREAL))); else s.push(T.ui['lec.polo']);
      s.push(T.f.ejeExtremos(kmh(SOFA.giro(0, TIERRA)), kmh(0)), T.ui['lec.eje.sabe']);
    } else if (r === 'sol') {
      breve = [T.f.titSolB(c, z)]; s.push(T.f.titSol(c, z), T.f.solAno(F.fixed(a.min[0], 1), kms(a.max[0], 1), mesDe(a.min[1]), mesDe(a.max[1]), F.fixed(ORBITA.nasa.media, 2), N.ref));
      if (D.giro > 0) s.push(T.f.solHora(kms(g, 2)));
      s.push(T.f.solSabe(F.fixed(SOFA.aberracion(ORBITA.nasa.media, C), 1)));
    } else if (r === 'galaxia') {
      breve = [T.f.titGalaxiaB(c, m, z)]; s.push(T.f.titGalaxia(c, m, z));
      s.push(T.f.galSol(kms(GRANDES.sol[1], 0), entero(GRANDES.margen), N.med, entero(a.min[0]), kms(a.max[0], 0), mesDe(a.min[1]), mesDe(a.max[1])), T.f.galSabe(entero(CENTRO.regiones), F.fixed(CENTRO.mov, 3)));
    } else {
      breve = [T.f.titFondoB(c, z)]; s.push(T.f.titFondo(c, z));
      s.push(T.f.fonSol(kms(GRANDES.fondo[0], 2), F.fixed(GRANDES.fondoMargen[0], 2), N.med, entero(a.min[0]), kms(a.max[0], 0), mesDe(a.min[1]), mesDe(a.max[1])));
      s.push(T.f.fonSuma(kms(VGAL, 0), entero(GRANDES.margen), N.calc, entero(GRANDES.sol[1]), entero(CONTRA.contra), entero(CONTRA.traves)), T.f.fonSabe(F.pct(GRANDES.beta[0], 2)));
    }
    breve = breve.map(prose); return s.map(prose);
  }
  const f = D.f, h = hm(D.T), sin = f >= 1 - 1e-9;
  if (D.real) {
    if (f > 0) { breve = [T.f.titPesoB(parte(f), N.calc)]; s.push(T.f.titPeso(parte(f), lu.en, N.calc)); } else { breve = [T.f.titPoloB(N.calc)]; s.push(T.f.titPolo(lu.en, N.calc)); }
    const [ga, gb] = rango(1 / D.gal[1], 1 / D.gal[2]);
    s.push(T.ui['lec.noto'], T.f.notoOrbita(parte(D.orb), veces(1 / D.mar)), T.f.notoGalaxia(kms(GAIA.a, 2), F.fixed(GAIA.margen, 2), N.med, ga, gb));
  } else {
    if (sin) { breve = [T.f.titSinPesoB(h, N.mod)]; s.push(T.f.titSinPeso(h, N.mod), T.ui['lec.satelite']); }
    else if (f > 0) { breve = [T.f.titModB(h, parte(f), N.mod)]; s.push(T.f.titMod(h, parte(f), lu.en, N.mod)); }
    else { breve = [T.f.titModPoloB(h, N.mod)]; s.push(T.f.titModPolo(h, lu.en, N.mod)); }
    s.push(T.ui['lec.modelo']); if (!sin && f > 0 && lu.lat !== 0) s.push(T.ui['lec.lado']);
  }
  breve = breve.map(prose); return s.map(prose);
}
/* Lo que está en el dibujo y no en la lectura ni en los controles, para quien no lo ve. Sala 1: las flechas, con su cifra
   y su nivel; qué es la blanca; en qué plano se dibujan, y lo que se recorre en un minuto. Sala 2: lo de cada fila de la
   regla. Es lo mismo en todas las pantallas, aunque en alguna no quepa su rótulo. */
function soloDibujo() {
  if (S.vista === 'flechas') {
    const r = S.r, A = D.flechas, l = [];
    if (A.length) l.push(T.f.masFlechas(A.map(q => T.f.masFlecha(T.flechas[q.id].de, q.cifra, q.margen, T.nivel[q.z]))));
    if (A.filter(q => q.p).length > 1) l.push(T.ui['mas.suma'], T.ui['mas.plano']);
    if (A.some(q => q.id === 'orbita') && r === 'sol') l.push(T.ui['mas.orbita']);
    if (A.some(q => q.id === 'giro')) l.push(T.ui['mas.giro']);
    l.push(T.f.masMinuto(camino(porMinuto()), T.refs[r].al));
    return l.map(prose);
  }
  return [T.f.masTirones(TIRONES.map((t, i) => T.f.masTiron(T.tirones[t.id].n, D.tirones[i].dicho))), T.ui['mas.regla']].map(prose);
}
/* </cuentas> */
/* La lectura tiene el alto fijo y no se corta a media frase: detrás del titular van, por orden, las frases que caben
   enteras; si no cabe ni el titular, la breve, y si tampoco, nada: lo que diría está en el dibujo. Para quien usa un lector
   de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o porque solo lo dice el dibujo, va detrás de
   ella en un párrafo que no se ve (#lec-mas), sin repetir nada; y si el recorrido la retira, va ahí entera. */
let frases = [''], dibujadas = [];
const masEl = $('#lec-mas'), escribir = l => { txt($('#lec-t'), l[0] || ''); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  let l = frases; escribir(l);
  if (sobra()) {
    l = [frases[0]];
    for (const f of frases.slice(1)) { escribir(l.concat(f)); if (!sobra()) l = l.concat(f); }
    escribir(l);
    if (sobra()) { l = []; for (const b of breve.concat('')) { escribir([b]); if (!sobra()) break; } }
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

/* Lo apagado se lee y dice por qué: con el suelo o el eje, la fecha no cambia nada, y su mando y sus fichas se apagan con
   esa explicación de título y de descripción (#n-dia). */
function apagar(el, si) {
  el.disabled = si; if (si) { el.title = T.ui['m.dia.no']; el.setAttribute('aria-describedby', 'n-dia'); } else { el.removeAttribute('title'); el.removeAttribute('aria-describedby'); }
}
function pintar() {
  if (S.vista === 'flechas') {
    const f = fechaTxt(S.dia), sin = !D.fecha; document.body.dataset.fecha = sin ? '0' : '1';
    txt(oDia, f); rDia.setAttribute('aria-valuetext', f); apagar(rDia, sin); $('#c-dia').classList.toggle('no', sin);
    for (const b of RF) b.setAttribute('aria-pressed', b.dataset.v === S.r);
    let ya = false;
    for (const c of DS) { const d = diaDe(c.dataset.v, S.r), on = !sin && !ya && d === S.dia; if (on) ya = true; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); apagar(c, sin); }
  } else {
    const v = hm(D.T);
    txt(oV, v); rV.setAttribute('aria-valuetext', v);
    for (const c of EJ) { const on = vDe(EJEMPLOS.find(e => e.id === c.dataset.v).v) === S.v; if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); }
  }
  txt(nLugar, D.lugar.n);
  stage.classList.toggle('mano', S.vista === 'noto' || D.fecha);
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.setAttribute('aria-label', v === 'flechas' ? T.ui['escena.flechas'] : T.ui['escena.noto']);
  const fila = $('#f-' + v); if (lugarEl.parentNode !== fila) fila.appendChild(lugarEl);      /* el lugar vale en las dos salas: va con los mandos de la que se ve */
  if (v !== VISTAS[0]) quitarPista();
  sincronizar(); derivar(); pintar(); measure(); recalc();
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y todo lo de ella. Es un paseo: al abrirlo se aparta lo que había en las dos salas (S.mio), que
   vuelve al cerrarlo o al terminarlo; mientras dura no se guarda nada. */
const SUYO = ['r', 'dia', 'lugar', 'v'];
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista }; for (const k of SUYO) S.mio[k] = S[k]; }
  S.paso = i;
  for (const k of SUYO) if (k in p) S[k] = k === 'v' ? vDe(p.v) : p[k];
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); setVista(p.vista); if (nuevo) $('#c-next').focus({ preventScroll: true });           /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 });
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
/* a otra sala desde las pestañas o el teclado: si está abierto el recorrido, se acaba */
function irSala(v) { cerrarRecorrido(true); setVista(v); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash (#flechas&r=galaxia&dia=153),
   con lo de la sala que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las
   dos (todo): así, al volver o al recargar no se pierde nada. En la sala 1: r, respecto a qué, y dia, el día del año, de 1 a
   365; sin dia, la fecha es la de hoy, como en «La misma Luna» el instante es ahora si no se dice otro. En la 2: v, los
   minutos que tarda la Tierra en dar una vuelta, que van a la casilla más cercana del mando. En las dos, lugar.
   Este bloque no toca el documento: sofa-check.js lo ejecuta tal cual para comprobar que un enlace va y vuelve. */
/* <enlace> */
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v;
  if (en('flechas')) { if (S.r !== INICIAL.r) p.push('r=' + S.r); if (S.dia !== HOY) p.push('dia=' + S.dia); }
  if (en('noto')) { if (S.v !== INICIAL.v) p.push('v=' + claveV(S.v)); }
  if (S.lugar !== INICIAL.lugar) p.push('lugar=' + S.lugar);
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Un número de un enlace va a la casilla más cercana de su mando; lo que se sale, al extremo, y lo que no es un número, lo
   que no está en el catálogo y lo de la otra sala, no cuenta. todo: viene de la memoria o del historial, con lo de las dos */
const num = s => /^\d+(\.\d+)?$/.test(s || '') ? +s : null;
function aplicar(o, todo) {
  const de = v => todo === true || o.vista === v, dia = de('flechas') ? num(o.dia) : null, v = de('noto') ? num(o.v) : null;
  S.vista = o.vista;
  S.r = de('flechas') && o.r in REF ? o.r : INICIAL.r;
  S.dia = dia === null ? HOY : clamp(Math.round(dia), 1, 365);
  S.v = v === null ? INICIAL.v : v > 0 ? casillaV(v) : VMAX;
  S.lugar = o.lugar in LUGAR ? o.lugar : INICIAL.lugar;
}
/* </enlace> */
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
  if (o) { for (const d of $$('dialog[open]')) d.close(); cerrarRecorrido(true); quitarPista(); aplicar(o, !!suyo); setVista(S.vista); }
  corregirHash(s);
});
/* el enlace de idioma toma el hash de la página al pulsarlo: que esté al día */
for (const ev of ['pointerdown', 'focusin']) document.addEventListener(ev, e => { if (S.guardar && e.target.closest && e.target.closest('.idioma')) guardar(); }, true);

/* ---------- bucle ---------- */
/* En la sala 1 corre el contador: con movimiento, se vuelve a dibujar unas ocho veces por segundo, que es lo que tarda en
   cambiar su última cifra a la vista; sin él, solo cuando algo cambia, y el contador dice lo de un minuto. En la sala 2
   nada se mueve solo. */
let pintado = 0;
function frame(t) {
  reloj = t; if (!T0) T0 = t;
  const vivo = !reduced && !document.hidden;
  if (S.dirty || vivo && S.vista === 'flechas' && t - pintado > 120) { draw(); S.dirty = false; pintado = t; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
function ponDia(d) { d = clamp(Math.round(d), 1, 365); if (d === S.dia) return; S.dia = d; quitarPista(); sincronizar(); recalc(); }
function ponV(v) { v = clamp(Math.round(v), 0, VMAX); if (v === S.v) return; S.v = v; quitarPista(); sincronizar(); recalc(); }
function ponRef(id) { if (id === S.r || !(id in REF)) return; S.r = id; quitarPista(); recalc(); }
function ponLugar(id) { if (id === S.lugar || !(id in LUGAR)) { sincronizar(); return; } S.lugar = id; quitarPista(); sincronizar(); recalc(); }
const otraRef = d => { const i = REFS.findIndex(r => r.id === S.r); ponRef(REFS[clamp(i + d, 0, REFS.length - 1)].id); };
const ponSenalado = cual => { const d = diaDe(cual, S.r); if (d !== null && D.fecha) ponDia(d); };
const ponEjemplo = id => { const e = EJEMPLOS.find(q => q.id === id); if (e) ponV(vDe(e.v)); };
/* El dibujo entero es un mando: arrastrar de lado cambia la fecha en la sala 1 (el ancho del dibujo es el año entero) y lo
   que tarda la vuelta en la 2. Con el suelo o el eje la fecha no cambia nada, y arrastrar tampoco. Un dedo que tiembla menos
   de 4 px no arrastra. */
let arr = null;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const f = S.vista === 'flechas'; if (f && !D.fecha) return;
  arr = { id: e.pointerId, x: e.clientX, movido: false, f, v: f ? S.dia : S.v, porPx: (f ? 364 : VMAX) / Math.max(160, G.xR - G.xL) };
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
});
stage.addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.id) return;
  if (!arr.movido && Math.abs(e.clientX - arr.x) < 4) return;
  arr.movido = true; stage.classList.add('tira');
  const v = arr.v + (e.clientX - arr.x) * arr.porPx; if (arr.f) ponDia(v); else ponV(v);
});
function finArr(e) { if (!arr || e.pointerId !== arr.id) return; arr = null; stage.classList.remove('tira'); }
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

/* el control principal de cada sala (flechas a los lados: la fecha o la vuelta; con mayúsculas, a saltos) y, en la sala 1,
   la referencia (arriba y abajo) */
const SALTO = { flechas: 30, noto: 3 };
function principal(d, mucho) { const n = d * (mucho ? SALTO[S.vista] : 1); if (S.vista === 'flechas') { if (D.fecha) ponDia(S.dia + n); } else ponV(S.v + n); }
const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'flechas', 2: 'noto' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || tag === 'select') return;      /* la lista de lugares usa sus propias teclas */
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') principal(k === 'ArrowRight' ? 1 : -1, e.shiftKey);
  else if ((k === 'ArrowUp' || k === 'ArrowDown') && S.vista === 'flechas') otraRef(k === 'ArrowDown' ? 1 : -1);
  else if (k === 'd' || k === 'D') { if (S.vista === 'flechas') ponSenalado('hoy'); else ponV(0); }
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
rDia.addEventListener('input', () => ponDia(+rDia.value));
rV.addEventListener('input', () => ponV(+rV.value));
sLugar.addEventListener('change', () => ponLugar(sLugar.value));
$('#refs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponRef(b.dataset.v); });
$('#dias').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponSenalado(b.dataset.v); });
$('#vueltas').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponEjemplo(b.dataset.v); });
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Lo primero que se puede hacer. Solo en la escena de partida de la sala 1: quien llega por un enlace, o vuelve a donde lo
   dejó, ya sabe a qué viene. Se va con el primer cambio, o al rato, y no queda en la página */
let hint = $('#hint');
function quitarPista(ya) {
  if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; }
  h.classList.add('off'); setTimeout(() => h.remove(), 800);
}

/* ---------- arranque ---------- */
addEventListener('resize', measure);
{ const tema = matchMedia('(prefers-color-scheme: dark)'); if (tema.addEventListener) tema.addEventListener('change', () => { leeFondo(); S.dirty = true; }); }
/* la cabecera y el pie cambian de alto sin que cambie la ventana (el aviso de idioma al cerrarlo): cuando pasa, se vuelve
   a medir */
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
