(function () {
'use strict';
const TAU = Math.PI * 2;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const root = document.documentElement, body = document.body;
const calma = matchMedia('(prefers-reduced-motion: reduce)');
/* Las tipografías no traen el dos de «CO₂»: todo texto que va al documento lo lleva como subíndice. txt escribe solo si el
   texto ha cambiado */
const rico = s => esc(s).replace(/₂/g, '<sub>2</sub>').replace(/ ± /g, '\u00A0±\u00A0');      /* y una cifra no se separa de su margen */
const escrito = new WeakMap();
const txt = (el, s) => { if (escrito.get(el) !== s) { escrito.set(el, s); el.innerHTML = rico(s); } };

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Las partes van en
   tanto por ciento de lo que se suelta y se escriben enteras: sus márgenes son de varias unidades. */
const F = BASEFMT(T.lang), prose = F.prose;
const ent = x => F.fixed(x, 0), anos = t => F.withWord(t, 'y'), enPpm = p => F.withUnit(ent(p), 'ppm'), pct = x => F.pct(x / 100);
/* lo que se suelta: el depósito, en kilos; lo demás, en toneladas. total, con su palabra; parte, solo la cifra del p % de
   ello; masa, esa cifra con su símbolo, para el dibujo; tramo, de un p % a otro, diciendo la escala una vez */
const enKilos = c => c.kg < 1e4, dosCifras = x => Number(x.toPrecision(2));          /* las partes se saben con dos cifras, no con más */
const total = c => enKilos(c) ? F.withUnit(ent(c.kg), 'kg') : F.withWord(c.kg / 1e3, T.ui['toneladas']);
const parte = (c, p) => enKilos(c) ? ent(c.kg * p / 100) : F.fmtCount(dosCifras(c.kg * p / 1e5));
const masa = (c, p) => enKilos(c) ? F.withUnit(parte(c, p), 'kg') : F.withWord(dosCifras(c.kg * p / 1e5), 't');
const tramo = (c, a, b) => { const x = parte(c, a).split(' '), y = masa(c, b); return T.f.entre(x[1] && y.split(' ')[1] === x[1] ? x[0] : x.join(' '), y); };

/* ---------- datos ---------- */
/* el color dice dónde está un grano: en el aire, en el mar, en la tierra o sin repartir. En la sala 2, si ya estaba, si está
   de más o si es de los tuyos. Verde y azul se confunden con algunas maneras de ver el color: llevan siempre su rótulo */
const COL = { aire: '#ffd166', mar: '#5fb3ff', tierra: '#7ee8a2', fuera: '#99a2cc', tuyos: '#ff9a6a', base: '#4b578f', demas: '#dfe5ff' };
const TINTE = { pulso: COL.aire, molecula: COL.tuyos, mar: COL.mar };                  /* acento de cada sala */
const TINTA = 'rgba(238,240,255,.95)', TENUE = 'rgba(160,169,210,.98)', MARINO = '#0b1636', REJA = 'rgba(255,255,255,.1)', RAYA = 'rgba(255,255,255,.42)';
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'co2:estado', TIEMPO_BASE = $('#a-tiempo').getAttribute('href');
/* los catálogos, sin prototipo, para validar lo que trae un enlace */
const porId = l => { const o = Object.create(null); for (const x of l) o[x.id] = x; return o; };
const CANT = porId(CANTIDADES), AIRE = porId(AIRES), MODO = porId(MODOS.map(id => ({ id })));
/* el eje del tiempo de la sala 1: del año a la fracción del ancho, y al revés */
const DECADAS = Math.log10(EJE.max);
const aEje = t => t <= 1 ? EJE.cero * t : EJE.cero + (1 - EJE.cero) * Math.log10(t) / DECADAS;
const deEje = u => u <= EJE.cero ? u / EJE.cero : 10 ** ((u - EJE.cero) / (1 - EJE.cero) * DECADAS);
const PASOS = TIEMPOS.map(aEje);
const cercano = u => { let m = 0; for (let i = 1; i < PASOS.length; i++) if (Math.abs(PASOS[i] - u) < Math.abs(PASOS[m] - u)) m = i; return m; };

/* Lo que se ve en un momento de la sala 1: hasta los 1 000 años, la media de los modelos y su margen (p); después, lo menos
   y lo más que dan los estudios largos (b); y siempre, el reparto en cien granos (g) */
function momento(t) {
  const largo = t > EJE.cambio, g = CO2.granos(TABLAS, ESTUDIOS, t);
  return { t, largo, p: largo ? null : CO2.pulso(TABLAS, t), b: largo ? CO2.banda(ESTUDIOS, t) : null, g: { aire: g.aire, mar: g.mar, tierra: g.tierra, fuera: [g.fuera, 0] } };
}
const HITO_FECHAS = FECHAS.map(momento);
/* las curvas de la gráfica de la sala 1, como puntos [fracción del ancho, …]: la media con su margen, la de los mismos
   modelos sobre el aire de antes de la industria, y la banda de los estudios largos */
const CURVA = { corta: [], antes: [], larga: [] };
for (const t of [0, ...Array.from({ length: TABLAS.aire.length }, (_, i) => 10 ** ((i + TABLAS.desde) / TABLAS.porDecada))]) {
  const p = CO2.pulso(TABLAS, t); CURVA.corta.push([aEje(t), p.aire, Math.max(0, p.aire - p.aireD), Math.min(100, p.aire + p.aireD)]);
  if (t >= 1) CURVA.antes.push([aEje(t), CO2.antes(TABLAS, t).aire]);
}
for (let i = 0; i <= 40; i++) { const t = EJE.cambio * (EJE.max / EJE.cambio) ** (i / 40), b = CO2.banda(ESTUDIOS, t); CURVA.larga.push([aEje(t), b.min, b.max]); }
/* las cinco respuestas: cuándo (t; o de t a t2, si depende del estudio) y qué queda entonces (v; la molécula no lleva) */
const RESP = (() => {
  const queda = t => CO2.pulso(TABLAS, t).aire, decimos = ESTUDIOS.map(e => CO2.cuando(t => CO2.cola(e, t), 10, EJE.cambio, EJE.max)), fin = CO2.banda(ESTUDIOS, EJE.max);
  const que = {
    molecula: { t: Math.round(INTERCAMBIO.aire / (INTERCAMBIO.tierra + INTERCAMBIO.mar)) },
    mitad: { t: Math.round(CO2.cuando(queda, 50, 1, EJE.cambio)), v: 50 },
    cuarto: { t: EJE.cambio, v: queda(EJE.cambio) },
    decimo: { t: Math.min(...decimos), t2: Math.max(...decimos), v: 10 },
    todo: { t: EJE.max, v: (fin.min + fin.max) / 2 },
  };
  return RESPUESTAS.map(r => Object.assign({ id: r.id, prio: r.prio }, que[r.id])).sort((a, b) => a.prio - b.prio);
})();
/* Sala 2: qué parte del exceso y de los tuyos queda a los y años, y cuántos granos son */
const quedanTuyos = CO2.curva(MOLECULA.tuyos), exceso = y => CO2.pulso(TABLAS, y).aire / 100;
const deMas = y => Math.round(MOLECULA.pulso * exceso(y)), mios = y => Math.round(MOLECULA.pulso * Math.min(1, quedanTuyos(y)));
/* y el margen de los que hay de más, que es el de los modelos en ese momento: con «28 ± 7», van huecos siete, y los que quedan, llenos.
   Los tuyos salen de un solo modelo, que no da margen */
const duda = y => Math.round(MOLECULA.pulso * CO2.pulso(TABLAS, y).aireD / 100), seguros = y => Math.max(0, deMas(y) - duda(y));
/* el carbono 14 que sobraba respecto a antes de las pruebas, con el del año del máximo como 100: [años desde el máximo, %] */
const BOMBA = (() => {
  const b = TABLAS.bomba, m = MOLECULA.bomba, v = a => b.v[a - b.desde], l = [];
  for (let a = m.maximo; a < b.desde + b.v.length; a++) l.push([a - m.maximo, 100 * (v(a) - v(m.antes)) / (v(m.maximo) - v(m.antes))]);
  return l;
})();
/* cuántos granos bajan cada año al mar y a las plantas, y casi los mismos suben */
const BAJAN = (INTERCAMBIO.tierra + INTERCAMBIO.mar) / CO2.PPM;
/* los sitios en que caen los tuyos cuando el aire los ha mezclado: siempre entre los granos que no faltan en ningún momento */
const SITIOS = CO2.baraja(MOLECULA.aire + deMas(MOLECULA.max), MOLECULA.semilla).slice(0, MOLECULA.pulso);
/* Sala 3: la química, y su curva para la gráfica, que se calcula la primera vez que se entra */
const OCEANO = CO2.mar(MAR), DISUELVE = OCEANO.disuelve();
const modelos1000 = [[MAR.ppm, CO2.antes(TABLAS, EJE.cambio)], [MOLECULA.aire, CO2.pulso(TABLAS, EJE.cambio)]].map(([ppm, m]) => ({ ppm, v: m.aire, d: m.aireD }));
let CURVA3 = null;
const curva3 = () => CURVA3 || (CURVA3 = Array.from({ length: 37 }, (_, i) => { const p = MAR.min + (MAR.max - MAR.min) * i / 36; return [p, OCEANO.reacciona(p, MAR.gtc).queda, OCEANO.caliza(p, MAR.gtc).queda]; }));
const queda3 = (modo, p) => modo === 'disolver' ? DISUELVE : OCEANO[modo === 'caliza' ? 'caliza' : 'reacciona'](p, MAR.gtc).queda;
/* el carbonato que le queda al mar antes de soltar nada, en % del que tenía: solo se gasta si reacciona y nadie lo repone */
const carbonato = (modo, p) => modo === 'reaccionar' ? 100 * OCEANO.estado(p).co3 / OCEANO.base.co3 : 100;
/* lo que dan los estudios largos cuando la caliza ya ha hecho lo suyo, en años */
const TRAS_CALIZA = 1e4;

/* ---------- estado ---------- */
/* i: el momento de la sala 1, por su puesto en TIEMPOS; q: cuánto se suelta. y: los años de la sala 2; tuyos y bomba, lo que
   se marca. ppm y modo: el aire de partida y lo que hace el mar en la sala 3. corre: si el tiempo pasa solo. mio: lo que había al
   abrir el recorrido, que vuelve al cerrarlo. dicho: lo último que se ha dicho en voz alta, o está por decir */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: 'pulso',
  i: 0, q: INICIAL.q, y: INICIAL.y, tuyos: INICIAL.tuyos, bomba: INICIAL.bomba, ppm: INICIAL.ppm, modo: INICIAL.modo,
  corre: false, espera: 0, paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '', cajas: [0, 0], remide: 0,
};
/* lo que se dibuja, que va detrás de lo que dice el estado hasta alcanzarlo: el momento (u, fracción del eje), los años de la
   sala 2 y las ppm de la 3 */
const V = { u: 0, y: 0, ppm: 0, ya: true };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { ancha: false };                          /* dónde va cada cosa: lo pone disponer() */
const tDe = u => { const i = cercano(u); return Math.abs(PASOS[i] - u) < 1e-9 ? TIEMPOS[i] : deEje(u); };

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en co2-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en filas.
   Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo más
   (co2-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan en la lista de su
   sala. Al cambiar de tamaño, de sala o de parada se empieza de cero, y también tras cada cambio (medirDeCero); si solo ha
   cambiado el alto del pie, que es la lectura (apretar === true), no se afloja, para que la interfaz no baile mientras pasa
   el tiempo. El aprieto se decide con la lectura entera y después se le quitan las frases que no quepan en las líneas que le
   deje. En la disposición baja la cartela del recorrido no va encima del dibujo sino a su lado, en una columna que llega
   hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la cabecera, que ya
   cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela'), aTiempo = $('#a-tiempo');
const APRIETO = ['ap1', 'ap2', 'ap3', 'ap4'], MINIMO = { pulso: [400, 370, 320, 250], molecula: [400, 370, 320, 250], mar: [400, 370, 320, 250] };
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
  G.top = top + 10; G.bot = Math.max(G.top + 60, bot - (S.mob ? 6 : 10)); G.xL = (parseFloat(cs.paddingLeft) || 0) + mas;
  G.xR = lado ? cartela.getBoundingClientRect().left - 16 : S.W - (parseFloat(cs.paddingRight) || 0) - mas;
  dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4.2e6 / (S.W * S.H)));
  const cw = Math.round(S.W * dpr), ch = Math.round(S.H * dpr);
  if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  disponer(apretar === true || S.paso > 0);
  if (hint && L.graf) { const o = L.graf; hint.style.top = GY(o, L.ancha ? 74 : 92) + 'px'; hint.style.left = (L.ancha ? GX(o, (aEje(EJE.cambio) + 1) / 2) : S.W / 2) + 'px'; }
  for (const k of Object.keys(CH)) { const c = CH[k].find(b => b.getAttribute('aria-pressed') === 'true'); if (c) aLaVista(c); }
  V.ya = false; S.dirty = true;      /* si la rejilla tiene ahora otras columnas, los granos han de ir a sus casillas nuevas */
}

/* ---------- letra ---------- */
const fuente = (px, peso) => { ctx.font = `${peso || 500} ${px}px ${FT}`; };
const ancho = s => ctx.measureText(s).width;
function rotulo(s, x, y, col, al) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); }
/* de varias maneras de decir lo mismo, de la más larga a la más corta, la primera que cabe en w; si ninguna, nada */
const cabe = (lista, w) => [].concat(lista).find(s => ancho(s) <= w) || '';
/* una cifra grande y, detrás, su margen en pequeño; o, si no tiene margen porque sale de una sola cuenta, delante, «unos» (antes).
   al: si x es el centro de la cifra o el borde izquierdo del conjunto. Devuelve dónde acaba */
function cifra(s, mas, x, y, px, al, antes) {
  const menor = Math.max(12.5, px * .42); fuente(menor); const wa = antes ? ancho(antes) + px * .16 : 0;
  ctx.font = `700 ${px}px ${FD}`; const w = ancho(s), x0 = al === 'center' ? x - w / 2 : x + wa; rotulo(s, x0, y, TINTA);
  fuente(menor); if (antes) rotulo(antes, x0 - wa, y - px * .04, TENUE); if (!mas) return x0 + w;
  rotulo(mas, x0 + w + px * .2, y - px * .04, TENUE); return x0 + w + px * .2 + ancho(mas);
}

/* ---------- granos ---------- */
/* Cien granos, cada uno con su sitio. en: por sitio, qué granos hay, en orden; al cambiar el reparto solo se mueven los que
   sobran en un sitio, los últimos que llegaron, hacia los que faltan en otro. x, y: dónde está cada uno, en pasos de la
   rejilla, desde el centro del bloque y desde el horizonte (hacia arriba, negativo). El aire y lo que no se reparte ocupan
   diez columnas; la tierra, tres, y el mar, seis. Con k = 2, un bloque más bajo, el doble de columnas. */
const LUGARES = ['aire', 'mar', 'tierra', 'fuera'], COLUMNAS = { aire: [10, -5], mar: [6, -1], tierra: [3, -5], fuera: [10, -5] }, SEPARA = .45;
const casillaX = (s, i, k) => { const c = COLUMNAS[s]; return c[1] * k + .5 + i % (c[0] * k); };
const casillaY = (s, i, k) => { const f = Math.floor(i / (COLUMNAS[s][0] * k)) + .5 + SEPARA; return s === 'aire' ? -f : f; };
const monton = () => ({ x: new Float32Array(100), y: new Float32Array(100), en: { aire: Array.from({ length: 100 }, (_, i) => i), mar: [], tierra: [], fuera: [] }, k: 0 });
function repartir(m, g) {
  const libres = [];
  for (const s of LUGARES) while (m.en[s].length > g[s][0] + g[s][1]) libres.push(m.en[s].pop());
  for (const s of LUGARES) while (m.en[s].length < g[s][0] + g[s][1]) m.en[s].push(libres.pop());
}
/* acerca cada grano a su casilla; f, qué parte del camino que falta recorre (1, todo). Devuelve si alguno sigue de camino */
function acercar(m, k, f) {
  let vivo = false; if (m.k !== k) { m.k = k; f = 1; }
  for (const s of LUGARES) m.en[s].forEach((n, i) => {
    const dx = casillaX(s, i, k) - m.x[n], dy = casillaY(s, i, k) - m.y[n];
    if (f < 1 && Math.abs(dx) + Math.abs(dy) > .02) { m.x[n] += dx * f; m.y[n] += dy * f; vivo = true; } else { m.x[n] += dx; m.y[n] += dy; }
  });
  return vivo;
}
/* un puñado de granos del mismo color, de una vez: llenos, los seguros; huecos, los que dependen del modelo */
function puntos(P, col, r, hueco) {
  if (!P.length) return;
  const g = Math.max(1, r * .3), R = hueco ? r - g / 2 : r; ctx.beginPath();
  for (let i = 0; i < P.length; i += 2) { ctx.moveTo(P[i] + R, P[i + 1]); ctx.arc(P[i], P[i + 1], R, 0, TAU); }
  if (hueco) { ctx.strokeStyle = col; ctx.lineWidth = g; ctx.stroke(); } else { ctx.fillStyle = col; ctx.fill(); }
}
/* un bloque: los granos de un montón (m) donde estén o, sin montón, cada uno en su casilla. b: { hz, p, k }; g: el reparto;
   agua: el color de lo que no se reparte (en la sala 3 es todo mar) */
function bloque(b, x, g, m, agua) {
  const r = b.p * .375, grupos = Object.create(null);
  for (const s of LUGARES) {
    const n = g[s][0] + g[s][1];
    for (let i = 0; i < n; i++) {
      const px = m ? m.x[m.en[s][i]] : casillaX(s, i, b.k), py = m ? m.y[m.en[s][i]] : casillaY(s, i, b.k);
      const c = (py < 0 ? 'aire' : s === 'aire' ? 'mar' : s) + (i < g[s][0] ? '' : '-');
      (grupos[c] || (grupos[c] = [])).push(x + px * b.p, b.hz + py * b.p);
    }
  }
  for (const c in grupos) { const s = c.replace('-', ''); puntos(grupos[c], s === 'fuera' && agua ? agua : COL[s], r, c !== s); }
}
const filasDe = (s, n, k) => Math.ceil(n / (COLUMNAS[s][0] * k));

/* ---------- gráficas ---------- */
/* Las tres salas comparten la manera de dibujar una gráfica. o: { x0, x1, y1, y0 }, sus bordes; max, lo que vale el de
   arriba. trazo une puntos ya en píxeles; escribe pone un rótulo de una o dos líneas en el primer sitio de la lista en que
   cabe entero sin pisar a los ya puestos (cajas). */
const GX = (o, u) => o.x0 + (o.x1 - o.x0) * u, GY = (o, v) => o.y0 - (o.y0 - o.y1) * v / (o.max || 100);
function trazo(P) { ctx.beginPath(); P.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); }
/* lo mismo, redondeando las esquinas: las tablas traen diez fechas por década, y entre dos no hay ningún quiebro */
function sigue(P) { for (let i = 1; i < P.length - 1; i++) ctx.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); const u = P[P.length - 1]; ctx.lineTo(u[0], u[1]); }
function suave(P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); sigue(P); }
/* una cinta entre dos bordes */
function cinta(A, B) { suave(A); const R = B.slice().reverse(); ctx.lineTo(R[0][0], R[0][1]); sigue(R); ctx.closePath(); }
function reja(o, valores, titulo, cajas) {
  fuente(12); ctx.lineWidth = 1; titulo = cabe(titulo, G.xR - o.x0); rotulo(titulo, o.x0, o.y1 - 11, TENUE); if (cajas) cajas.push([o.x0, o.y1 - 21, o.x0 + ancho(titulo), o.y1 - 9]);
  for (const v of valores) {
    const y = Math.round(GY(o, v)) + .5; ctx.beginPath(); ctx.moveTo(o.x0, y); ctx.lineTo(o.x1, y); ctx.strokeStyle = v ? REJA : RAYA; ctx.stroke();
    rotulo(pct(v), o.x0 - 8, y + 4, TENUE, 'right');
  }
}
/* las marcas del eje de abajo: [x, texto], por orden de preferencia. Cada una se escribe si no pisa a las ya puestas */
function marcas(o, lista) {
  const puestas = []; fuente(12);
  for (const [x, s] of lista) {
    ctx.beginPath(); ctx.moveTo(x, o.y0); ctx.lineTo(x, o.y0 + 5); ctx.strokeStyle = RAYA; ctx.lineWidth = 1; ctx.stroke();
    const w = ancho(s) / 2, c = clamp(x, G.xL + w, G.xR - w); if (puestas.some(q => Math.abs(q[0] - c) < q[1] + w + 6)) continue;
    rotulo(s, c, o.y0 + 18, TENUE, 'center'); puestas.push([c, w]);
  }
}
const choca = (cajas, c) => cajas.some(q => c[0] < q[2] + 6 && c[2] > q[0] - 6 && c[1] < q[3] + 2 && c[3] > q[1] - 2);
/* lineas: [texto, peso, color]; sitios: [x, y de la última línea, alineación]. o acota por los lados y por arriba */
function escribe(o, cajas, lineas, sitios) {
  const px = 12.5, alto = 16, w = Math.max(...lineas.map(l => { fuente(px, l[1]); return ancho(l[0]); }));
  for (const [x, y, al] of sitios) {
    const a = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x, c = [a, y - (lineas.length - 1) * alto - 11, a + w, y + 3];
    if (c[0] < o.x0 - 2 || c[2] > Math.max(o.x1, o.xT || 0) + 2 || c[1] < o.y1 - 12 || c[3] > o.y0 + 1 || choca(cajas, c)) continue;
    cajas.push(c); lineas.forEach((l, i) => {
      const yl = y - (lineas.length - 1 - i) * alto; fuente(px, l[1]); ctx.textAlign = al; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(6,9,27,.82)'; ctx.strokeText(l[0], x, yl); rotulo(l[0], x, yl, l[2], al);
    });
    return true;
  }
  return false;
}
/* una línea ya dibujada, para que ningún rótulo caiga encima */
function ocupa(cajas, P) { for (let i = 1; i < P.length; i++) cajas.push([P[i - 1][0] + 5, Math.min(P[i - 1][1], P[i][1]) - 1, P[i][0] - 5, Math.max(P[i - 1][1], P[i][1]) + 1]); }
const punto = (x, y, col, r) => { ctx.beginPath(); ctx.arc(x, y, r || 5, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#05081a'; ctx.lineWidth = 2; ctx.stroke(); };
/* la línea que marca en la gráfica el momento, o el aire, que se mira */
function cursor(o, x) { ctx.beginPath(); ctx.moveTo(x, o.y1 - 5); ctx.lineTo(x, o.y0); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.5; ctx.stroke(); }

/* La mancha de la sala 1: lo que queda en el aire según pasa el tiempo. La parte ya recorrida va más encendida. */
function mancha() {
  const o = L.graf; if (!o) return; const cajas = [], X = u => GX(o, u), Y = v => GY(o, v), xc = X(V.u), x3 = X(aEje(EJE.cambio)), alta = o.y0 - o.y1;
  reja(o, alta < 90 ? [0, 50, 100] : [0, 25, 50, 75, 100], T.ui['cv.eje']);
  marcas(o, [1, 1e5, 1e3, 100, 10, 1e4, 0].map((t, i) => [X(aEje(t)), !i || (o.x1 - o.x0) / 5 > 96 && t ? anos(t) : F.num(t)]));
  const corta = CURVA.corta.map(p => [X(p[0]), Y(p[1]), Y(p[2]), Y(p[3])]), larga = CURVA.larga.map(p => [X(p[0]), Y(p[1]), Y(p[2])]);
  const de = (P, k) => P.map(p => [p[0], p[k]]);
  for (const [a, b, f] of [[o.x0, xc, 1], [xc, o.x1, .5]]) {
    if (b - a < .5) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(a, o.y1 - 10, b - a, alta + 20); ctx.clip();
    cinta(de(corta, 3), de(corta, 2)); ctx.fillStyle = `rgba(255,209,102,${.32 * f})`; ctx.fill();
    ctx.save(); cinta(de(larga, 2), de(larga, 1)); ctx.fillStyle = `rgba(255,209,102,${.17 * f})`; ctx.fill(); ctx.clip();
    ctx.beginPath(); for (let x = x3 - alta; x < o.x1; x += 7) { ctx.moveTo(x, o.y0); ctx.lineTo(x + alta, o.y1); } ctx.strokeStyle = `rgba(255,209,102,${.6 * f})`; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    suave(CURVA.antes.map(p => [X(p[0]), Y(p[1])])); ctx.setLineDash([2, 4]); ctx.strokeStyle = `rgba(255,209,102,${.4 + .4 * f})`; ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
    suave(corta); ctx.strokeStyle = COL.aire; ctx.globalAlpha = .35 + .65 * f; ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(x3, o.y1); ctx.lineTo(x3, o.y0); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
  cursor(o, xc);
  /* los bordes de la mancha entre dos x, para escribir por encima de ella o por debajo */
  const entre = (a, b) => corta.filter(p => p[0] >= a - 12 && p[0] <= b + 12).map(p => [p[3], p[2]]).concat(larga.filter(p => p[0] >= a - 12 && p[0] <= b + 12).map(p => [p[2], p[1]]));
  const techo = (a, b) => Math.min(o.y0, ...entre(a, b).map(q => q[0])), suelo = (a, b) => Math.max(o.y1, ...entre(a, b).map(q => q[1]));
  /* de quién es cada tramo, a los lados de la raya; si la gráfica es baja, en una línea */
  const dueno = (k, segunda, w) => { fuente(12.5); const t = alta >= 140 && cabe(segunda, w); fuente(12.5, 600); const s = cabe(T.ui[t ? k : k + '.c'], w); return s ? [[s, 600, TINTA]].concat(t ? [[t, 500, TENUE]] : []) : null; };
  const izq = dueno('cv.modelos', T.ui['cv.modelos.2'], x3 - o.x0 - 40), der = dueno('cv.estudios', [T.ui['cv.estudios.2'], T.ui['cv.estudios.2c']], o.x1 - x3 - 8);
  if (izq) escribe(o, cajas, izq, [[x3 - 9, o.y1 + 1 + 15 * izq.length, 'right']]);
  if (der) escribe(o, cajas, der, [[x3 + 9, o.y1 + 1 + 15 * der.length, 'left']]);
  for (const r of RESP) {
    const x = X(aEje(r.t)), [a, b] = T.respuestas[r.id](anos(r.t)), lineas = [[a, 600, TINTA], [b, 500, TENUE]];
    fuente(12.5, 600); const w = Math.max(ancho(a), ancho(b));
    if (r.id === 'molecula') {
      const cabeBajo = [[x, 'center', x - w / 2], [x - 12, 'left', x - 12]].filter(q => q[2] >= o.x0 && suelo(q[2], q[2] + w) < o.y0 - 48).map(q => [q[0], o.y0 - 17, q[1]]);
      if (escribe(o, cajas, lineas, cabeBajo)) { ctx.beginPath(); ctx.moveTo(x - 6, o.y0 - 12); ctx.lineTo(x + 6, o.y0 - 12); ctx.lineTo(x, o.y0 - 1); ctx.closePath(); ctx.fillStyle = COL.tuyos; ctx.fill(); }
      continue;
    }
    const y = Y(r.v), sobre = (q, al) => { const i = al === 'right' ? q - w : al === 'center' ? q - w / 2 : q; return [q, Math.min(techo(i, i + w), y - 6) - 7, al]; };
    const donde = { mitad: () => [sobre(x + 4, 'left'), sobre(x, 'center')], cuarto: () => [sobre(x - 9, 'right'), sobre(x + 9, 'left')], decimo: () => [sobre(X(aEje(Math.sqrt(r.t * r.t2))), 'center'), sobre(x, 'left')], todo: () => [sobre(o.x1, 'right')] };
    /* ninguno cruza la raya de los 1 000 años */
    if (!escribe(o, cajas, lineas, donde[r.id]().filter(q => { const i = q[2] === 'right' ? q[0] - w : q[2] === 'center' ? q[0] - w / 2 : q[0]; return i >= x3 + 3 || i + w <= x3 - 3; }))) continue;
    if (r.t2) { const xb = X(aEje(r.t2)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(xb, y); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); punto(x, y, '#fff', 4); punto(xb, y, '#fff', 4); } else punto(x, y, '#fff', 4.5);
  }
  if (alta >= 130) { fuente(12); const s = T.ui['cv.antes']; escribe(o, cajas, [[s, 500, TENUE]], [[x3 - 9, o.y0 - 8, 'right']]); }
}

/* ---------- sala 1: el pulso ---------- */
/* Reparte el hueco. Ancha: arriba, los bloques de granos, cada uno en su fecha, y debajo la mancha con el mismo eje. Si no,
   un solo bloque, el del momento que se mira, con su cifra al lado, y la mancha junto a él o debajo, según el hueco. El paso
   de la rejilla (p) sale del alto y del ancho que hay; si con diez columnas quedaría muy pequeño, se usan veinte. */
function mejorRejilla(alto, anchoDe, basta, tope = 16) {
  let m = null;
  for (const k of [1, 2]) { const p = Math.min(alto / (20 / k + 2 * SEPARA), anchoDe(k), tope); if (!m || (m.p < basta && p > m.p)) m = { p, k }; }
  return m;
}
const depie = (w, h) => w < 1.2 * h;
/* el hueco, en dos: a, lo que ocupan los granos, y b, la gráfica; uno junto a otro o uno sobre otro. Donde no hay alto para
   los dos (el recorrido en los móviles más pequeños), solo los granos: b no está */
function partir(x, y, w, h, lado, f) {
  if (!lado && h < 185) return [{ x, y, w, h }, null];
  if (lado) { const wa = clamp(w * f, 210, 360); return [{ x, y, w: wa, h }, { x: x + wa + 18, y, w: w - wa - 18, h }]; }
  const hc = clamp(h * .38, 84, 240); return [{ x, y, w, h: h - hc - 14 }, { x, y: y + h - hc, w, h: hc }];
}
let estrecha = false;                                /* si en la sala 1 ancha los granos se quedaban en puntitos */
const enGrafica = (b, max) => b && { x0: b.x + 40, x1: b.x + b.w - 22, y1: b.y + 20, y0: b.y + b.h - 22, max };
/* sigue: solo ha cambiado el alto del pie o la parada del recorrido; si la sala 1 ya iba con un bloque, así se queda, para que
   el dibujo no pase de una disposición a otra con cada lectura */
function disponer(sigue) {
  const x = G.xL, y = G.top, w = G.xR - G.xL, h = G.bot - G.top; if (!sigue) estrecha = false;
  L.ancha = !S.low && w >= 700 && h >= 320 && !(estrecha && S.vista === 'pulso'); L.hito = null; L.uno = null;
  if (S.vista === 'pulso') {
    if (L.ancha) {
      fuente(13, 600); const rot = Math.max(ancho(T.ui['cv.aire']), ancho(T.ui['cv.fuera'])) + 16;
      const zn = clamp(h * .07, 26, 38), cab = zn + 46, eje = 22, hc = clamp(h * .31, 118, 330), fijo = 47;
      const mg = (k, p) => [rot + 5 * k * p, Math.max(5 * k * p, 64)];
      const { p, k } = mejorRejilla(h - cab - eje - hc - fijo, k => { let p = 16; for (let i = 0; i < 6; i++) { const m = mg(k, p); p = .62 * (w - m[0] - m[1]) * (1 - EJE.cero) / DECADAS / (10 * k); } return p; }, 7.5);
      const [mL, mR] = mg(k, p), hz = y + cab + (10 / k + SEPARA) * p, pie = hz + (10 / k + SEPARA) * p + 22;
      L.b = { hz, p, k, pie, zn, y }; L.graf = { x0: x + mL, x1: x + w - mR, xT: x + w, y1: pie + 27, y0: y + h - eje };
      if (p < 5.2) { estrecha = true; L.ancha = false; }                       /* mejor un bloque solo, y más grande */
    }
    if (!L.ancha) {
      const lado = w >= 460 && w > h * 1.25, [a, b] = partir(x, y, w, h, lado, .42), { p, k } = mejorRejilla(a.h, k => a.w * (k === 1 ? .46 : .6) / (10 * k), 7.2);
      L.b = { hz: a.y + (10 / k + SEPARA) * p, p, k }; L.uno = { x: a.x, y: a.y, w: a.w, h: a.h, bw: 10 * k * p }; L.graf = enGrafica(b);
      L.hito = S.mob;
    }
  } else (S.vista === 'molecula' ? disponerMolecula : disponerMar)(x, y, w, h, !L.ancha && w >= 460 && w > h * 1.25);
}
const M1 = monton();
/* lo que se dice de un momento encima de su bloque: la cifra, su margen, cuándo es y cuánto es de lo que se soltó */
function titular(m) {
  const c = CANT[S.q], t = m.t < 1 ? 0 : m.t < 10 ? Math.round(m.t * 2) / 2 : TIEMPOS[cercano(aEje(m.t))];
  const a = m.largo ? Math.round(m.b.min) : 0, b = m.largo ? Math.round(m.b.max) : 0;
  return {
    n: m.largo ? T.f.entre(ent(a), ent(b)) : ent(m.p.aire), mas: m.largo || t === 0 ? '' : T.f.mas(ent(m.p.aireD)),
    cuando: t === 0 ? T.ui['dia0.c'] : T.f.alos(anos(t)), cuanto: m.largo ? tramo(c, m.b.min, m.b.max) : t === 0 ? total(c).replace(T.ui['toneladas'], 't') : T.f.unos(masa(c, m.p.aire)),
  };
}
function dibPulso() {
  const m = momento(tDe(V.u)), b = L.b; repartir(M1, m.g);
  if (L.ancha) {
    const o = L.graf, xv = GX(o, V.u), bw = 10 * b.k * b.p, cab = b.y + b.zn;
    ctx.fillStyle = MARINO; ctx.fillRect(0, b.hz, S.W, b.pie - b.hz); ctx.beginPath(); ctx.moveTo(0, Math.round(b.hz) + .5); ctx.lineTo(S.W, Math.round(b.hz) + .5); ctx.strokeStyle = RAYA; ctx.lineWidth = 1; ctx.stroke();
    const baja = b.pie - b.hz < 62;                      /* con los granos en cinco filas, los tres renglones van más juntos: si no, el último se sale del agua */
    fuente(13, 600); rotulo(T.ui['cv.aire'], G.xL, b.hz - 9, TINTA); rotulo(T.ui['cv.fuera'], G.xL, b.hz + (baja ? 16 : 19), TINTA);
    leyenda(G.xL, b.hz + (baja ? 32 : 40), 0, S.H, baja ? 15 : 17);
    /* el rastro: los bloques de las fechas con ficha. Los de antes del momento que se mira, con su cifra; los de después,
       apenas su silueta. El que quedaría debajo del bloque vivo se va apagando. Donde dos cifras se pisarían, se queda la de la
       fecha más tardía */
    const pon = (x, h, f) => {
      ctx.globalAlpha = f; cifra(h.n, h.mas, x, cab, b.zn, 'center'); fuente(12.5, 500);
      rotulo(h.cuando, x, cab + 21, f === 1 ? TINTA : TENUE, 'center'); if (f === 1) rotulo(h.cuanto, clamp(x, G.xL + ancho(h.cuanto) / 2, G.xR - ancho(h.cuanto) / 2), cab + 37, TENUE, 'center'); ctx.globalAlpha = 1;
    };
    let ln = xv - 59, lc = ln;                           /* de derecha a izquierda, hasta dónde hay sitio para la cifra y para el cuándo de la siguiente */
    for (const h of HITO_FECHAS.slice().reverse()) {
      const x = GX(o, aEje(h.t)), v = clamp((Math.abs(x - xv) - .98 * bw) / (.3 * bw), 0, 1); if (!v) continue;
      const ya = x < xv; ctx.globalAlpha = v * (ya ? .42 : .15); bloque(b, x, h.g); ctx.globalAlpha = 1; if (!ya) continue;
      const t = titular(h); ctx.font = `700 ${b.zn}px ${FD}`; const wn = ancho(t.n) / 2; fuente(Math.max(12.5, b.zn * .42)); const der = wn + (t.mas ? b.zn * .2 + ancho(t.mas) : 0); fuente(12.5, 500); const wc = ancho(t.cuando) / 2;
      if (x + der <= ln && x + wc <= lc) { pon(x, t, v * .62); ln = x - wn - 8; lc = x - wc - 8; }
    }
    bloque(b, xv, m.g, M1); pon(xv, titular(m), 1);
    /* bajo el bloque vivo, dónde están los que han salido del aire */
    const bajo = (s, n) => { const y = b.hz + (SEPARA + filasDe(s, n, b.k)) * b.p + 14; fuente(12.5, 500); return Math.min(y, b.pie - 6); };
    const [nm, nt, nf] = ['mar', 'tierra', 'fuera'].map(s => m.g[s][0] + m.g[s][1]);
    if (nm) rotulo(T.ui['cv.mar'], xv + 2 * b.k * b.p, bajo('mar', nm), TINTA, 'center');
    if (nt) rotulo(T.ui['cv.tierra'], xv - 3.5 * b.k * b.p, bajo('tierra', nt), TINTA, 'center');
    if (nf) { const y = bajo('fuera', 100), s = T.ui['cv.sinrepartir'], w = ancho(s) / 2; rotulo(s, clamp(xv, G.xL + w, G.xR - w), y, TINTA, 'center'); }
    ctx.globalAlpha = 1;
  } else {
    const a = L.uno, h = titular(m), xb = a.x + a.bw / 2 + 4;
    fondoUno(a, b); bloque(b, xb, m.g, M1);
    const x = a.x + a.bw + 22, w = a.x + a.w - x, y1 = a.y + a.h, filas = [];
    const zn = clamp(Math.min(w * .26, a.h * .24), 24, 44); let y = a.y + zn * .8;
    cifra(h.n, h.mas, x, y, zn, 'left'); y += Math.min(23, zn * .7); fuente(13.5, 600); rotulo(cabe(h.cuando, w), x, y, TINTA);
    fuente(12.5); filas.push(cabe([T.ui['cv.decien'], T.ui['cv.aire']], w), cabe(h.cuanto, w));
    for (const s of filas) if (s && y + 17 <= y1) { y += 17; rotulo(s, x, y, TENUE); }
    /* de qué color es cada sitio, y qué quieren decir los huecos */
    y += 6; const nf = m.g.fuera[0];
    const sitios = nf ? [['fuera', cabe([T.ui['cv.sinrepartir'], T.ui['cv.sinrepartir.c']], w - 16)]] : m.t ? [['mar', T.ui['cv.mar']], ['tierra', T.ui['cv.tierra']]] : [];
    let q = x + w + 1; for (const [s, t] of sitios) if (t) { if (q + 14 + ancho(t) > x + w) { if (y + 18 > y1) break; q = x; y += 18; } puntos([q + 4.5, y - 4.5], COL[s], 4.5); rotulo(t, q + 14, y, TINTA); q += 28 + ancho(t); }
    y = leyenda(x, y + 18, w, y1);
    L.hito = S.mob && y + 44 <= y1 ? { x, y: y1 - 36, w } : null; ponHito();
  }
  mancha();
  return m;
}
/* qué es un grano lleno y qué uno hueco, en una línea si cabe en w y, si no, en dos, a `salto` una de otra; por debajo de y1,
   nada. Devuelve la altura de la última */
function leyenda(x, y, w, y1, salto = 17) {
  fuente(12.5, 500); const s = T.ui['cv.seguros'], d = T.ui['cv.dudosos'], enLinea = 42 + ancho(s) + ancho(d) <= w, x2 = enLinea ? x + 28 + ancho(s) : x, y2 = enLinea ? y : y + salto;
  if (y2 > y1) return y - 18;
  puntos([x + 4.5, y - 4.5], TENUE, 4.5); rotulo(s, x + 14, y, TENUE); puntos([x2 + 4.5, y2 - 4.5], TENUE, 4.5, true); rotulo(d, x2 + 14, y2, TENUE); return y2;
}
/* el horizonte de un bloque solo: el agua debajo, del ancho del bloque */
function fondoUno(a, b) {
  const y = Math.round(b.hz) + .5, x0 = a.x - 2, x1 = a.x + a.bw + 10, y1 = b.hz + (10 / b.k + 2 * SEPARA) * b.p;
  ctx.fillStyle = MARINO; ctx.beginPath(); ctx.roundRect(x0, b.hz, x1 - x0, y1 - b.hz, [0, 0, 8, 8]); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.strokeStyle = RAYA; ctx.lineWidth = 1; ctx.stroke();
}

/* ---------- sala 2: la molécula ---------- */
/* El aire entero, con un grano por cada ppm: los que ya estaban, los que hay de más (huecos, los dudosos: los que podrían no estar,
   según el margen de los modelos) y los tuyos. Encima, la cifra de los que hay de más. Las columnas de la rejilla se eligen para que
   los granos salgan lo más grandes posible. Debajo del horizonte van cayendo los tuyos que ya se han ido, en dos filas. En la
   disposición ancha hay dos rejillas, la del día que se sueltan y la del momento que se mira, y la gráfica va junto a ellas o, si la
   ventana es más alta que ancha (una tableta de pie), debajo. */
const TODOS = MOLECULA.aire + MOLECULA.pulso;
function rejilla(w, h, cuantas) {
  let m = { p: 0 };
  for (let n = 14; n <= 64; n++) { const filas = Math.ceil(TODOS / n), bajo = Math.ceil(MOLECULA.pulso / n), p = Math.min(w / (cuantas * n), h / (filas + bajo + 2 * SEPARA + .2), 17); if (p > m.p) m = { p, n, filas, bajo }; }
  return m;
}
function disponerMolecula(x, y, w, h, lado) {
  const zn = clamp(h * .06, 24, 34), cab = L.ancha || h >= 300 ? Math.round(zn * .8) + 46 : 26, pie = 20; L.zn = zn;
  if (L.ancha) {
    const pila = depie(w, h), hg = pila ? clamp(h * .32, 170, 260) + 24 : 0, hueco = 48, r = rejilla((pila ? w - 20 : w * .6) - hueco, h - cab - pie - hg, 2), an = r.n * r.p;
    const alto = cab + (r.filas + r.bajo + 2 * SEPARA) * r.p + pie, y0 = y + Math.max(0, (h - alto - hg) / 2), wg = pila ? 2 * an + hueco - 84 : Math.min(w - 2 * an - hueco - 122, 640);
    const xa = x + (w - 2 * an - hueco - (pila ? 0 : 122 + wg)) / 2; L.r = r; L.A = { x: xa, y: y0 }; L.B = { x: xa + an + hueco, y: y0 }; L.cab = cab; L.w = an;         /* todo, centrado en el ancho */
    const xg = pila ? xa + 44 : L.B.x + an + 96; L.graf = { x0: xg, x1: xg + wg, xT: x + w, y1: y0 + (pila ? alto + 44 : 14), y0: pila ? y0 + alto + hg - 22 : Math.min(y + h - 22, y0 + Math.max(alto, 260) - 22) };
  } else {
    const [a, b] = partir(x, y, w, h, lado, .46), r = rejilla(a.w, a.h - cab - pie, 1);
    L.r = r; L.A = null; L.B = { x: a.x + (lado ? 0 : (a.w - r.n * r.p) / 2), y: a.y }; L.cab = cab; L.w = r.n * r.p; L.graf = enGrafica(b);
  }
  L.hzm = L.B.y + cab + (L.r.filas + SEPARA) * L.r.p;
}
/* los tuyos, cada uno con su sitio, en pasos de la rejilla: el día que se sueltan, encima de todos; después, donde los ha
   mezclado el aire; y cuando se van, debajo del horizonte, por orden */
const M2 = { x: new Float32Array(MOLECULA.pulso), y: new Float32Array(MOLECULA.pulso), n: 0 };
function acercarTuyos(f) {
  const n = L.r.n, ano = Math.round(V.y), quedan = mios(ano); let vivo = false; if (M2.n !== n) { M2.n = n; f = 1; }
  for (let i = 0; i < MOLECULA.pulso; i++) {
    const dentro = !ano ? MOLECULA.aire + i : i < quedan ? SITIOS[i] : -1, j = dentro < 0 ? MOLECULA.pulso - 1 - i : dentro;
    const tx = j % n + .5, ty = (dentro < 0 ? 1 : -1) * (Math.floor(j / n) + .5 + SEPARA), dx = tx - M2.x[i], dy = ty - M2.y[i];
    if (f < 1 && Math.abs(dx) + Math.abs(dy) > .02) { M2.x[i] += dx * f; M2.y[i] += dy * f; vivo = true; } else { M2.x[i] = tx; M2.y[i] = ty; }
  }
  return vivo;
}
/* un texto en varios renglones: el más largo de la lista que quepa entero en w × h */
function parrafo(lista, x, y, w, h, col) {
  const parte = s => { const l = ['']; for (const p of s.split(' ')) { const u = l.length - 1, q = l[u] ? l[u] + ' ' + p : p; if (l[u] && ancho(q) > w) l.push(p); else l[u] = q; } return l; };
  const l = lista.map(parte).find(l => (l.length - 1) * 16 + 14 <= h); if (l) l.forEach((r, i) => rotulo(r, x, y + 11 + 16 * i, col));
}
function dibMolecula() {
  const { r, w } = L, hz = L.hzm, R = r.p * .375, ano = Math.round(V.y), mas = deMas(ano), firmes = seguros(ano), quedan = mios(ano);
  ctx.fillStyle = MARINO; const x0 = L.ancha ? L.A.x - 4 : L.B.x - 4, xf = L.B.x + w + 4, yf = hz + (r.bajo + 2 * SEPARA) * r.p + 20;
  ctx.beginPath(); ctx.roundRect(x0, hz, xf - x0, yf - hz, [0, 0, 8, 8]); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, Math.round(hz) + .5); ctx.lineTo(xf, Math.round(hz) + .5); ctx.strokeStyle = RAYA; ctx.lineWidth = 1; ctx.stroke();
  const malla = (b, desde, hasta, col, rr, hueco) => { const P = []; for (let i = desde; i < hasta; i++) P.push(b.x + (i % r.n + .5) * r.p, hz - (Math.floor(i / r.n) + .5 + SEPARA) * r.p); puntos(P, col, rr || R, hueco); };
  /* lo que se dice encima de los granos: cuántos hay de más, con su margen; cuándo es y cuántos son tuyos; y de qué color es cada
     cosa. Si falta alto, una línea sola: los de más y los tuyos, cada uno con su color y su cifra, y delante el momento, si cabe */
  const pon = (l, x, y, sep) => { for (const [s, c, hueco] of l) { puntos([x + 4.5, y - 4.5], c, 4.5, hueco); rotulo(s, x + 13, y, TENUE); x += 13 + ancho(s) + sep; } }, mide = (l, sep) => l.reduce((t, c) => t + 13 + ancho(c[0]) + sep, -sep);
  /* la de la izquierda es la de partida, que no cambia: va apagada, para que destaque la del año que se mira */
  const cabeza = (b, y, partida) => {
    const tinta = partida ? TENUE : TINTA;
    const n = ent(deMas(y)), d = y ? T.f.mas(ent(duda(y))) : '', m = ent(mios(y)), cuando = y ? T.f.despues(anos(y)) : T.ui['cv.dia0'], base = [T.ui['cv.estaban'], COL.base];
    if (L.cab < 60) {
      fuente(13, 700); const wt = ancho(cuando) + 16; fuente(12.5, 600); let l = [[T.f.cvDemas(d ? n + ' ' + d : n), COL.demas]].concat(S.tuyos ? [[y ? T.f.cvMios(m) : T.ui['cv.todos'], COL.tuyos]] : []);
      const x = mide(l, 12) + wt <= w ? wt : 0; if (x + mide(l.concat([base]), 12) <= w) l.push(base); else if (mide(l, 12) > w) l = l.slice(0, 1);
      pon(l, b.x + x, b.y + 13, 12); if (x) { fuente(13, 700); rotulo(cuando, b.x, b.y + 13, tinta); } return;
    }
    const y1 = b.y + L.zn * .8; ctx.globalAlpha = partida ? .62 : 1; const x1 = cifra(n, d, b.x, y1, L.zn, 'left'); ctx.globalAlpha = 1; fuente(14, 600); rotulo(T.ui['cv.demas'], x1 + 8, y1, tinta);
    fuente(12.5); rotulo(cabe(S.tuyos ? [(y ? T.f.cvTuyos : T.f.cvTodos)(cuando, y ? m : n), cuando] : cuando, w), b.x, y1 + 20, tinta);
    const l = [base, [T.ui['cv.demas'], COL.demas]].concat(S.tuyos ? [[T.ui['cv.tuyos'], COL.tuyos]] : [], d ? [[T.ui['cv.dudosos'], COL.demas, true]] : []), sep = [14, 8].find(s => mide(l, s) <= w); pon(sep ? l : l.slice(1), b.x, y1 + 38, sep || 8);
  };
  if (L.ancha) {
    cabeza(L.A, 0, true); malla(L.A, 0, MOLECULA.aire, COL.base); malla(L.A, MOLECULA.aire, TODOS, S.tuyos ? COL.tuyos : COL.demas, S.tuyos ? r.p * .43 : R);
    fuente(12.5); parrafo([T.f.cvGrano(ent(BAJAN)), T.f.cvGranoC()], L.A.x + 8, hz + 9, w - 12, yf - hz - 14, TENUE);
  }
  cabeza(L.B, ano); malla(L.B, 0, MOLECULA.aire, COL.base); malla(L.B, MOLECULA.aire, MOLECULA.aire + firmes, COL.demas); malla(L.B, MOLECULA.aire + firmes, MOLECULA.aire + mas, COL.demas, R, true);
  if (S.tuyos) {
    const P = [], idos = []; for (let i = 0; i < MOLECULA.pulso; i++) (M2.y[i] > 0 ? idos : P).push(L.B.x + M2.x[i] * r.p, hz + M2.y[i] * r.p);
    puntos(P, COL.tuyos, r.p * .43); ctx.globalAlpha = .62; puntos(idos, COL.tuyos, R); ctx.globalAlpha = 1;
    const n = MOLECULA.pulso - quedan; if (n) { fuente(12.5); rotulo(cabe([T.f.cvIdos(ent(n)), T.f.cvIdosC(ent(n))], w - 8), L.B.x + 4, yf - 7, TENUE); }
  }
  /* la gráfica: lo que queda del exceso, de los tuyos y, medido, del carbono 14 de las bombas */
  const o = L.graf; if (!o) return; const cajas = [], X = y => GX(o, y / MOLECULA.max), Y = v => GY(o, v), xc = X(V.y), alta = o.y0 - o.y1;
  reja(o, alta < 90 ? [0, 50, 100] : [0, 25, 50, 75, 100], T.ui['cv.eje']);
  marcas(o, [100, 0, 20, 40, 60, 80].map(t => [X(t), t === 100 ? anos(t) : F.num(t)]));
  const linea = f => Array.from({ length: 101 }, (_, i) => [X(i), Y(100 * Math.min(1, f(i)))]), ex = linea(exceso), tu = linea(quedanTuyos);
  const b = ex.map((q, i) => { const m = CO2.pulso(TABLAS, i); return [q[0], Y(Math.min(100, m.aire + m.aireD)), Y(m.aire - m.aireD)]; });
  trazo(b.map(q => [q[0], q[1]]).concat(b.slice().reverse().map(q => [q[0], q[2]]))); ctx.fillStyle = 'rgba(223,229,255,.11)'; ctx.fill();
  cursor(o, xc); ctx.lineJoin = 'round'; ctx.lineWidth = 2.4;
  trazo(ex); ctx.strokeStyle = COL.demas; ctx.stroke(); if (S.tuyos) { trazo(tu); ctx.strokeStyle = COL.tuyos; ctx.stroke(); }
  if (S.bomba) for (const [a, v] of BOMBA) { ctx.beginPath(); ctx.arc(X(a), Y(v), 2.6, 0, TAU); ctx.fillStyle = '#05081a'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  punto(xc, Y(100 * exceso(V.y)), COL.demas); if (S.tuyos) punto(xc, Y(100 * Math.min(1, quedanTuyos(V.y))), COL.tuyos);
  ocupa(cajas, ex); if (S.tuyos) ocupa(cajas, tu); if (S.bomba) ocupa(cajas, BOMBA.map(q => [X(q[0]), Y(q[1])]));
  escribe(o, cajas, [[T.ui['cv.exceso'], 600, TINTA]], [[o.x1, Y(100 * exceso(78)) - 9, 'right']]);
  if (S.tuyos) escribe(o, cajas, [[T.ui['cv.tuyos'], 600, TINTA]], [[o.x1, Y(100 * quedanTuyos(80)) - 8, 'right']]);
  if (S.bomba) { fuente(12.5, 600); const s = cabe([T.ui['cv.bomba'], T.ui['cv.bomba.c']], (o.x1 - o.x0) * .55); if (s) escribe(o, cajas, [[s, 600, TINTA]], [22, 26, 30, 36].map(a => [X(a) + 11, Y(BOMBA[a][1]) - 8, 'left'])); }
}

/* ---------- sala 3: el mar ---------- */
/* Tres maneras de repartir los mismos cien granos, según lo que el mar haga con ellos. Salen de una cuenta de esta página, que no
   lleva margen: su cifra va con «unos», y la gráfica dice que es un cálculo y enseña, con el suyo, lo que dan los modelos. En la
   disposición ancha se ven las tres, con la elegida encendida; si no, la elegida. Al lado o debajo, según la ventana, la gráfica:
   lo que se queda en el aire según el CO₂ que hubiera al soltarlos; y una barra con el carbonato que le queda al mar */
const M3 = { uno: monton(), disolver: monton(), reaccionar: monton(), caliza: monton() };
const repartoMar = q => { const a = Math.round(q); return { aire: [a, 0], mar: [0, 0], tierra: [0, 0], fuera: [100 - a, 0] }; };
function disponerMar(x, y, w, h, lado) {
  L.zonas = null;
  if (L.ancha) {
    const pila = depie(w, h), hg = pila ? clamp(h * .34, 200, 290) + 24 : 0, wb = pila ? w - 40 : w * .56, zn = clamp(h * .08, 28, 42), cab = zn + 48, { p, k } = mejorRejilla(h - cab - 26 - hg, k => (wb - 60) / (30 * k), 7.5, 20), bw = 10 * k * p, sep = clamp((wb - 3 * bw) / 2, 30, 62);
    const izq = 3 * bw + 2 * sep, wg = pila ? izq - 60 : Math.min(w - izq - 130, 640), alto = cab + (20 / k + 2 * SEPARA) * p + 26, y0 = y + Math.max(0, (h - alto - hg) / 2), x0 = x + 6 + (w - izq - (pila ? 12 : 130 + wg)) / 2;
    L.b = { hz: y0 + cab + (10 / k + SEPARA) * p, p, k, y: y0, zn, bw }; L.zonas = MODOS.map((modo, i) => ({ modo, x: x0 + i * (bw + sep), w: bw, y0, y1: y0 + alto })); L.x0 = x0; L.xf = x0 + izq;
    const xg = pila ? x0 + 38 : L.xf + 98, y1 = y0 + alto + hg; L.graf = { x0: xg, x1: xg + wg, y1: pila ? y0 + alto + 38 : y0 + 14, y0: y1 - 66, max: 80, xT: x + w }; L.barra = { x: xg, w: wg, y: y1 - 14 };
  } else {
    const [a, b] = partir(x, y, w, h, lado, .42), { p, k } = mejorRejilla(a.h, k => a.w * (k === 1 ? .46 : .6) / (10 * k), 7.2);
    L.b = { hz: a.y + (10 / k + SEPARA) * p, p, k }; L.uno = { x: a.x, y: a.y, w: a.w, h: a.h, bw: 10 * k * p }; L.graf = enGrafica(b, 80);
  }
}
/* el carbonato que le queda al mar, como una barra: [rótulo, barra, cifra] en una línea, o el rótulo encima si no cabe; y si no cabe
   de ninguna manera, sin barra, que sola no diría de qué es (lo dice la lectura) */
function barra(x, y, w, v) {
  fuente(12.5, 700); const c = pct(v), wc = ancho(pct(100)) + 8; fuente(12.5); const largo = T.ui['cv.carbonato'], enLinea = ancho(largo) + wc + 90 <= w, s = enLinea ? largo : cabe([largo, T.ui['cv.carbonato.c']], w), wl = enLinea ? ancho(s) + 12 : 0; if (!s) return;
  rotulo(s, x, enLinea ? y : y - 16, TENUE); const bx = x + wl, bw = w - wl - wc;
  ctx.beginPath(); ctx.roundRect(bx, y - 9, bw, 9, 4.5); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(bx, y - 9, Math.max(9, bw * v / 100), 9, 4.5); ctx.fillStyle = COL.mar; ctx.fill();
  fuente(12.5, 700); rotulo(c, x + w, y, TINTA, 'right');
}
function dibMar() {
  const b = L.b, p = V.ppm, co3 = carbonato(S.modo, p);
  if (L.ancha) {
    ctx.fillStyle = MARINO; const yf = b.hz + (10 / b.k + 2 * SEPARA) * b.p + 12; ctx.beginPath(); ctx.roundRect(L.x0 - 14, b.hz, L.xf - L.x0 + 28, yf - b.hz, [0, 0, 8, 8]); ctx.fill();
    ctx.beginPath(); ctx.moveTo(L.x0 - 14, Math.round(b.hz) + .5); ctx.lineTo(L.xf + 14, Math.round(b.hz) + .5); ctx.strokeStyle = RAYA; ctx.lineWidth = 1; ctx.stroke();
    for (const z of L.zonas) {
      const on = z.modo === S.modo, q = queda3(z.modo, p), xb = z.x + z.w / 2; repartir(M3[z.modo], repartoMar(q));
      ctx.globalAlpha = on ? 1 : .42; bloque(b, xb, repartoMar(q), M3[z.modo], COL.mar); ctx.globalAlpha = on ? 1 : .78;
      cifra(ent(q), '', xb, b.y + b.zn * .8, b.zn, 'center', T.ui['cv.unos']); fuente(12.5, on ? 600 : 500);
      const [l1, l2] = renglones(T.modos[z.modo].c[0], z.w + 30); rotulo(l1, xb, b.y + b.zn * .8 + 22, on ? TINTA : TENUE, 'center'); if (l2) rotulo(l2, xb, b.y + b.zn * .8 + 38, on ? TINTA : TENUE, 'center'); ctx.globalAlpha = 1;
    }
    barra(L.barra.x, L.barra.y, L.barra.w, co3);
  } else {
    const a = L.uno, q = queda3(S.modo, p), g = repartoMar(q), xb = a.x + a.bw / 2 + 4; repartir(M3.uno, g); fondoUno(a, b); bloque(b, xb, g, M3.uno, COL.mar);
    const x = a.x + a.bw + 22, w = a.x + a.w - x, y1 = a.y + a.h, zn = clamp(Math.min(w * .3, a.h * .25), 26, 48); let y = a.y + zn * .8;
    cifra(ent(q), '', x, y, zn, 'left', T.ui['cv.unos']); y += 5; fuente(13.5, 600); for (const s of T.modos[S.modo].c.map(c => renglones(c, w)).find(r => r.every(s => ancho(s) <= w)) || []) if (s) { y += 18; rotulo(s, x, y, TINTA); }
    fuente(12.5); y += 18; if (y <= y1) rotulo(cabe([T.ui['cv.decien'], T.ui['cv.aire']], w), x, y, TENUE);
    y += 24; if (y <= y1) { puntos([x + 4.5, y - 4.5], COL.mar, 4.5); fuente(12.5); rotulo(T.ui['cv.enmar'], x + 14, y, TINTA); }
    if (y + 44 <= y1) barra(x, y1 - 6, w, co3);
  }
  /* la gráfica */
  const o = L.graf; if (!o) return; const cajas = [], X = v => GX(o, (v - MAR.min) / (MAR.max - MAR.min)), Y = v => GY(o, v), xc = X(p), alta = o.y0 - o.y1, C = curva3();
  reja(o, [0, 25, 50, 75], [T.ui['cv.eje3'], T.ui['cv.eje3.c'], T.ui['cv.eje']], cajas);
  marcas(o, [MAR.max, MAR.min, 400, 600, 800].map((v, i) => [X(v), i ? F.num(v) : enPpm(v)]));
  cursor(o, xc);
  /* lo que dan los modelos a los 1 000 años, con su margen */
  for (const m of modelos1000) { const x = X(m.ppm); ctx.beginPath(); ctx.moveTo(x, Y(m.v - m.d)); ctx.lineTo(x, Y(m.v + m.d)); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.stroke(); punto(x, Y(m.v), '#fff', 4); }
  const lineas = { disolver: C.map(c => [X(c[0]), Y(DISUELVE)]), reaccionar: C.map(c => [X(c[0]), Y(c[1])]), caliza: C.map(c => [X(c[0]), Y(c[2])]) };
  ctx.lineJoin = 'round';
  for (const m of MODOS) { const on = m === S.modo; trazo(lineas[m]); ctx.strokeStyle = COL.aire; ctx.globalAlpha = on ? 1 : .38; ctx.lineWidth = on ? 2.6 : 1.8; ctx.stroke(); ctx.globalAlpha = 1; }
  punto(xc, Y(queda3(S.modo, p)), COL.aire); for (const m of MODOS) ocupa(cajas, lineas[m]);
  for (const m of [S.modo].concat(MODOS.filter(q => q !== S.modo))) { const y = Math.min(...lineas[m].slice(-9).map(q => q[1])); escribe(o, cajas, [[T.modos[m].b, m === S.modo ? 600 : 500, m === S.modo ? TINTA : TENUE]], [[o.x1, y - 9, 'right'], [o.x1, Math.max(...lineas[m].slice(-9).map(q => q[1])) + 18, 'right']]); }
  const mm = modelos1000[1]; fuente(12.5, 500); const s = cabe([T.ui['cv.modelos1000'], T.ui['cv.modelos1000.c']], o.x1 - X(mm.ppm) - 12); if (s) escribe(o, cajas, [[s, 500, TENUE]], [[X(mm.ppm) + 9, Y(mm.v - mm.d) + 6, 'left'], [X(mm.ppm) - 4, Y(mm.v + mm.d) - 8, 'left'], [o.x0 + 6, Y(mm.v + mm.d) - 8, 'left']]);
}
/* un rótulo en dos renglones como mucho, partido por donde quedan más parejos */
function renglones(s, w) {
  if (ancho(s) <= w) return [s, '']; const p = s.split(' '); let m = [s, ''], d = 1e9;
  for (let i = 1; i < p.length; i++) { const a = p.slice(0, i).join(' '), b = p.slice(i).join(' '), q = Math.max(ancho(a), ancho(b)); if (q < d) { d = q; m = [a, b]; } }
  return m;
}

function draw() {
  ctx.clearRect(0, 0, S.W, S.H);
  if (S.vista === 'pulso') dibPulso(); else if (S.vista === 'molecula') dibMolecula(); else dibMar();
}

/* ---------- interfaz: controles y lectura ---------- */
const rT = $('#r-t'), rP = $('#r-p'), bPlay = $('#b-play'), lecturaEl = $('#lectura'), masEl = $('#lec-mas');
let CH = { fechas: [], cantidades: [], aires: [], modos: [] };
function montarControles() {
  const ficha = (v, s) => `<button type="button" class="chipb" data-v="${v}" aria-pressed="false">${rico(prose(s))}</button>`;
  $('#fechas').innerHTML = FECHAS.map(t => ficha(t, t ? anos(t) : T.ui['dia0.c'])).join('');
  $('#cantidades').innerHTML = `<span class="rot">${rico(T.ui['cuanto'])}</span>` + CANTIDADES.map(c => ficha(c.id, T.cantidades[c.id].b)).join('');
  $('#aires').innerHTML = AIRES.map(a => ficha(a.id, T.aires[a.id])).join('');
  $('#modos').innerHTML = MODOS.map(m => ficha(m, T.modos[m].b)).join('');
  for (const k of Object.keys(CH)) CH[k] = $$('#' + k + ' .chipb');
  rP.min = MAR.min; rP.max = MAR.max;
  $('#notas').innerHTML = NOTAS.map(o => { const t = T.notas[o.id], z = T.cert[o.z]; return `<article class="nota"><h3>${rico(t.n)}</h3><span class="cz"><b>${rico(z[0])}</b>${rico(z[1])}</span><p>${rico(prose(t.d))}</p></article>`; }).join('');
  /* los textos que ya venían en la plantilla: las cifras que no se parten y el dos de «CO₂». El aviso de errores lleva un
     enlace y lo escribe la base; aquí se mira texto a texto, sin tocar las etiquetas */
  const w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, n => n.parentNode.closest('script,style,sub') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT), todos = [];
  while (w.nextNode()) todos.push(w.currentNode);
  for (const n of todos) { const s = prose(n.nodeValue); if (s.includes('₂')) { const e = document.createElement('span'); e.innerHTML = rico(s); n.replaceWith(...e.childNodes); } else if (s !== n.nodeValue) n.nodeValue = s; }
}
/* en las filas de fichas que se desplazan de lado, deja a la vista la elegida */
function aLaVista(c) {
  const p = c.parentNode; if (p.scrollWidth <= p.clientWidth + 1) return;
  const a = c.offsetLeft - p.offsetLeft, b = a + c.offsetWidth;
  if (a < p.scrollLeft + 8) p.scrollLeft = a - 8; else if (b > p.scrollLeft + p.clientWidth - 8) p.scrollLeft = b - p.clientWidth + 8;
}
function marcar(lista, v) { for (const c of lista) { const on = c.dataset.v === String(v); if (on && c.getAttribute('aria-pressed') !== 'true') aLaVista(c); c.setAttribute('aria-pressed', on); } }

/* La lectura, frase a frase y de más a menos necesaria; en `breve`, de más larga a más corta, lo que se dice donde no cabe ni la
   primera. Cada cifra va con lo que se sabe de ella: su margen o, si sale de una sola cuenta, que no lo tiene, «unos». Sala 1: lo
   que queda en el aire, cuánto es de lo que se soltó y dónde está lo demás. Sala 2: los que hay de más y cuántos son tuyos, y el
   carbono 14 si se ve. Sala 3: lo que se queda en el aire según la cuenta de esta página, lo que dan, con su margen, los modelos o
   los estudios largos, y el carbonato que le queda al mar si reacciona. */
function lectura() {
  const s = []; breve = [];
  if (S.vista === 'pulso') {
    const t = TIEMPOS[S.i], m = momento(t), c = CANT[S.q], n = anos(t), q = total(c);
    if (!t) { s.push(T.f.lecDia0(q + ' ' + T.cantidades[S.q].q)); breve = [T.ui['lec.dia0']]; }
    else if (m.largo) { breve = [T.f.lecLargoBreve(n, ent(m.b.min), ent(m.b.max)), T.f.lecLargoMinima(ent(m.b.min), ent(m.b.max))]; s.push(T.f.lecLargo(n, ent(m.b.min), ent(m.b.max)), T.f.lecCuantoEntre(q, parte(c, m.b.min), parte(c, m.b.max)), T.ui['lec.fuera']); }
    else { breve = [T.f.lecAireBreve(n, ent(m.p.aire), ent(m.p.aireD)), T.f.lecAireMinima(ent(m.p.aire), ent(m.p.aireD))]; s.push(T.f.lecAire(n, ent(m.p.aire), ent(m.p.aireD)), T.f.lecCuanto(q, parte(c, m.p.aire), parte(c, m.p.aireD)), T.f.lecResto(ent(m.p.mar), ent(m.p.marD), ent(m.p.tierra), ent(m.p.tierraD)), T.ui['lec.duda']); }
  } else if (S.vista === 'molecula') {
    const n = anos(S.y), q = [ent(deMas(S.y)), ent(duda(S.y))], m = ent(mios(S.y));
    if (!S.y) { s.push(T.f.lecMol0(MOLECULA.aire, MOLECULA.pulso)); breve = [T.f.lecMol0Breve(MOLECULA.aire, MOLECULA.pulso)]; }
    else if (S.tuyos) { s.push(T.f.lecMol(n, ...q, m), T.ui['lec.otros']); breve = [T.f.lecMolBreve(n, ...q, m)]; } else s.push(T.f.lecMolSin(n, ...q));
    if (S.bomba) s.push(S.y >= BOMBA.length ? T.ui['lec.bomba.fin'] : S.y ? T.f.lecBomba(n, String(MOLECULA.bomba.maximo), pct(BOMBA[S.y][1])) : T.f.lecBomba0(String(MOLECULA.bomba.maximo)));
  } else {
    const p = enPpm(S.ppm), q = ent(queda3(S.modo, S.ppm)), m = modelos1000.find(o => o.ppm === S.ppm);
    if (S.modo === 'disolver') { s.push(T.f.lecDisolver(q)); breve = [T.f.lecDisolverBreve(q)]; }
    else if (S.modo === 'caliza') { const e = CO2.banda(ESTUDIOS, TRAS_CALIZA); s.push(T.f.lecCaliza(p, q), T.f.lecEstudios(anos(TRAS_CALIZA), ent(e.min), ent(e.max))); breve = [T.f.lecCalizaBreve(q), T.f.lecCalizaMinima(q)]; }
    else { s.push(T.f.lecReaccionar(p, q), m ? T.f.lecModelos(ent(m.v), ent(m.d)) : losModelos(), T.f.lecCarbonato(pct(carbonato(S.modo, S.ppm)))); breve = [T.f.lecReaccionarBreve(p, q)]; }
  }
  return s;
}
/* lo que dan los modelos a los 1 000 años con los dos aires en que lo han calculado: para una ppm sin nombre, entre cuáles está */
const losModelos = () => T.f.lecModelosDos(...modelos1000.flatMap(m => [ent(m.v), ent(m.d), enPpm(m.ppm)]));
/* Lo que está en el dibujo y no en la lectura. Sala 1: lo que quedaba en las fechas ya pasadas, las cinco respuestas que marca la
   gráfica y de quién es cada tramo. Sala 2: el día en que se sueltan, qué es un grano, lo que baja cada año, dónde están los tuyos que
   faltan y lo que se lee en la gráfica. Sala 3: las otras dos maneras de contar el mar, los modelos, la gráfica y el carbonato. */
function soloDibujo() {
  const s = [];
  if (S.vista === 'pulso') {
    const t = TIEMPOS[S.i], ya = FECHAS.filter(f => f < t).map(momento), lista = RESP.slice().sort((a, b) => a.t - b.t);
    if (ya.length) s.push(T.f.masFechas(ya.map(m => T.f.masFecha(m.t ? T.f.alos(anos(m.t)) : T.ui['dia0.c'], m.largo ? T.f.deA(ent(m.b.min), ent(m.b.max)) : m.t ? ent(m.p.aire) + ' ' + T.f.mas(ent(m.p.aireD)) : ent(m.p.aire))).join('; ')));
    s.push(T.f.masRespuestas(lista.map(r => T.respuestas[r.id](anos(r.t)).join(' ')).join('; ')), T.ui['mas.tramos']);
  } else if (S.vista === 'molecula') {
    const y = S.y; if (y) { const p = CO2.pulso(TABLAS, y); s.push((S.tuyos ? T.f.masDia0 : T.f.masDia0Sin)(MOLECULA.pulso), T.ui['mas.grano']); if (S.tuyos) s.push(T.f.masIdos(ent(MOLECULA.pulso - mios(y)))); s.push(T.f.masExceso(ent(p.aire), ent(p.aireD))); if (S.tuyos) s.push(T.f.masTuyos(ent(100 * Math.min(1, quedanTuyos(y))))); }
    s.push(T.f.masBajan(ent(BAJAN)));
  } else {
    const p = S.ppm, [a, b] = [MAR.min, MAR.max];
    s.push(T.f.masModos(MODOS.filter(m => m !== S.modo).map(m => T.f.masModo(T.modos[m].c[0], ent(queda3(m, p)))).join('; '))); if (S.modo !== 'reaccionar') s.push(losModelos(), T.ui['mas.carbonato']);
    if (S.modo !== 'disolver') s.push(T.f.masCurva(T.modos[S.modo].c[0], ent(queda3(S.modo, a)), enPpm(a), ent(queda3(S.modo, b)), enPpm(b)));
  }
  return s;
}
/* Donde la lectura tiene tope de alto (las pantallas bajas y los pasos de aprieto), no se corta a media frase: se le quitan
   frases enteras, las últimas, hasta que cabe; si no cabe ni la primera, se pone una breve: la del pulso, que en un móvil tumbado
   comparte renglón con el enlace a «Hace cuánto», o la de la caliza, que ocupa tres. Si al lado del enlace no cabe ni la más breve, el
   que se quita es el enlace, que tampoco se corta; y si aun así no cabe, nada: lo que diría está en el dibujo. Para quien usa un lector
   de pantalla no se pierde nada: lo que no está en la lectura, porque no cabe o porque solo lo dice el dibujo, va detrás de ella en un
   párrafo que no se ve (#lec-mas), sin repetir nada. */
let frases = [], dibujadas = [], breve = [];
function ajustarLectura() {
  const sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
  /* cuántas frases enteras han cabido: 0 si lo que se lee es una breve, o nada, o si la lectura no se ve */
  const poner = () => {
    let n = frases.length; txt(lecturaEl, frases.join(' '));
    while (n > 1 && sobra()) txt(lecturaEl, frases.slice(0, --n).join(' '));
    if (!sobra()) return lecturaEl.getClientRects().length ? n : 0;
    for (const b of breve.concat('')) { txt(lecturaEl, prose(b)); if (!sobra()) break; } return 0;
  };
  aTiempo.classList.remove('fuera'); let n = poner(); if (S.low && !lecturaEl.textContent) { aTiempo.classList.add('fuera'); n = poner(); }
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
/* lo que pasó hace tanto tiempo como falta para el momento que se mira: el suceso de «Hace cuánto» más cercano, si está a
   menos de un 7 % o si su intervalo lo incluye. En la disposición en columna va junto a los granos (L.hito, que pone el
   dibujo); en las otras, al lado de la lectura */
let hito = null;
function buscarHito() {
  const t = TIEMPOS[S.i]; let m = null, d = 1e9;
  for (const h of HITOS.lista) { if (t < h.j * .93 || t > h.v * 1.07) continue; const e = Math.abs(Math.log(t / h.t)); if (e < d) { d = e; m = h; } }
  hito = m; if (m) { txt($('#h-cuando'), T.f.hace(anos(t))); txt($('#h-nom'), prose(m.n)); aTiempo.href = TIEMPO_BASE + '#linea&s=' + m.id + '&z=1.2'; }
  /* sin suceso, el enlace no se ve pero sigue ocupando su sitio (.hito.nada): se vacía, para que no guarde el alto ni la dirección del
     anterior y el pie mida lo mismo que en una visita nueva */
  else { txt($('#h-cuando'), ''); txt($('#h-nom'), ''); aTiempo.setAttribute('href', TIEMPO_BASE); }
}
let hitoEn = '';
function ponHito() {
  const o = L.hito, s = S.mob && o ? Math.round(o.x) + '|' + Math.round(o.y) + '|' + Math.round(o.w) : ''; aTiempo.classList.toggle('nada', !hito || S.vista !== 'pulso' || (S.mob && !o));
  if (s === hitoEn || !s) return; hitoEn = s; const st = root.style; st.setProperty('--hx', Math.round(o.x) + 'px'); st.setProperty('--hy', Math.round(o.y) + 'px'); st.setProperty('--hw', Math.round(o.w) + 'px');
}

function pintar() {
  if (S.vista === 'mar') {
    const a = AIRES.find(o => o.ppm === S.ppm), s = enPpm(S.ppm); if (+rP.value !== S.ppm) rP.value = S.ppm;
    txt($('#o-p'), s); rP.setAttribute('aria-valuetext', a ? T.aires[a.id] + ', ' + s : s); marcar(CH.aires, a ? a.id : ''); marcar(CH.modos, S.modo);
  } else {
    const uno = S.vista === 'pulso', v = uno ? S.i : S.y, t = uno ? TIEMPOS[S.i] : S.y; if (+rT.value !== v) rT.value = v;
    txt($('#o-t'), t ? anos(t) : T.ui['dia0.c']); rT.setAttribute('aria-valuetext', t ? anos(t) : T.ui['dia0']);
    if (uno) { marcar(CH.fechas, t); marcar(CH.cantidades, S.q); buscarHito(); ponHito(); }
    else { $('#b-tu').setAttribute('aria-pressed', S.tuyos); $('#b-bo').setAttribute('aria-pressed', S.bomba); }
  }
  frases = lectura().map(prose); dibujadas = soloDibujo().map(prose); ajustarLectura();
  decir(S.corre || arr && arr.lleva ? '' : frases.join(' '));
}
/* al cambiar algo: se pone al día la interfaz y se guarda; el dibujo va hacia lo que dice el estado (seguir) */
/* lo último es volver a medir de cero; con un mando cogido o el tiempo en marcha, al soltarlo o al pararlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); }, () => S.corre);
function recalc() { if (S.listo) quitarPista(); V.ya = false; S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

function setVista(v, salto) {
  parar(); S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v); stage.className = '';
  if (v !== 'mar') { rT.min = 0; rT.max = v === 'pulso' ? TIEMPOS.length - 1 : MOLECULA.max; }
  if (v !== 'pulso') quitarPista();
  pintar(); measure(); recalc(); if (salto) seguir(1e9);
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y su momento, y lo que no dice, como al principio: lo que suelta es siempre el depósito del que habla.
   Dentro de una misma sala el dibujo va de una a otra pasando por en medio; al cambiar de sala, aparece ya en su sitio. Es un paseo:
   al abrirlo se aparta lo que había (S.mio), que vuelve al cerrarlo o al terminarlo, y mientras dura no se guarda nada. */
function irPaso(i) {
  const p = RECORRIDO[i], t = T.pasos[p.id], nuevo = S.paso < 0, misma = p.vista === S.vista && !nuevo;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista, i: S.i, q: S.q, y: S.y, tuyos: S.tuyos, bomba: S.bomba, ppm: S.ppm, modo: S.modo }; }
  S.paso = i;
  if (p.vista === 'pulso') { S.i = TIEMPOS.indexOf(p.t); S.q = INICIAL.q; }
  else if (p.vista === 'molecula') { S.y = p.y; S.tuyos = true; S.bomba = !!p.bomba; }
  else { S.ppm = p.ppm; S.modo = p.modo; }
  txt($('#c-num'), T.f.paso(i + 1, RECORRIDO.length)); txt($('#c-tit'), prose(t.n)); txt($('#c-txt'), prose(t.d));
  $('#c-prev').disabled = i === 0; txt($('#c-next'), i === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
  cartela.classList.add('open'); root.classList.add('con-cartela'); $('#b-tour').setAttribute('aria-pressed', 'true');
  quitarPista(); setVista(p.vista, !misma); if (nuevo) $('#c-next').focus({ preventScroll: true });      /* el foco entra en la cartela y, al cerrarla, vuelve a su botón */
}
/* sigue: si se cierra para ir a otro sitio (una pestaña, un enlace) y lo que se ve lo pone quien lo cierra */
function cerrarRecorrido(sigue) {
  if (S.paso < 0) return; const { vista, ...mio } = S.mio, b = $('#b-tour'), dentro = cartela.contains(document.activeElement);
  Object.assign(S, mio, { mio: null, paso: -1 });
  cartela.classList.remove('open'); root.classList.remove('con-cartela'); b.setAttribute('aria-pressed', 'false');
  if (sigue !== true) { setVista(vista, vista !== S.vista); corregirHash(location.hash.slice(1)); }
  if (sigue !== true || dentro) b.focus({ preventScroll: true });
}
/* a otra sala desde las pestañas o el teclado: si está abierto el recorrido, se acaba */
function irSala(v) { cerrarRecorrido(true); setVista(v, true); }
const siguiente = () => S.paso >= RECORRIDO.length - 1 ? cerrarRecorrido() : irPaso(S.paso + 1);

/* ---------- enlace y memoria ---------- */
/* El estado es una cadena: la sala y, tras «&», lo que no vale lo de siempre. Va en el hash (#pulso&t=1000&q=mundo), con lo de la sala
   que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de las tres (todo): así, al volver
   o al recargar no se pierde nada. En la sala 1, t, los años, y q, cuánto se suelta; en la 2, y, los años, tu=0, sin marcar los tuyos,
   y c=1, con el carbono 14 medido; en la 3, ppm, el aire de partida, y modo, lo que hace el mar. */
function estado(todo) {
  const p = [S.vista], en = v => todo === true || S.vista === v;
  if (en('pulso') && TIEMPOS[S.i] !== INICIAL.t) p.push('t=' + TIEMPOS[S.i]);
  if (en('pulso') && S.q !== INICIAL.q) p.push('q=' + S.q);
  if (en('molecula') && S.y !== INICIAL.y) p.push('y=' + S.y);
  if (en('molecula') && S.tuyos !== INICIAL.tuyos) p.push('tu=' + (S.tuyos ? 1 : 0));
  if (en('molecula') && S.bomba !== INICIAL.bomba) p.push('c=' + (S.bomba ? 1 : 0));
  if (en('mar') && S.ppm !== INICIAL.ppm) p.push('ppm=' + S.ppm);
  if (en('mar') && S.modo !== INICIAL.modo) p.push('modo=' + S.modo);
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Lo que trae un enlace se lleva a lo que se puede enseñar: un número que se sale va al extremo, y un momento que no está en el mando,
   al más cercano; lo que no existe, y lo de otra sala, no cuenta, y queda lo de siempre. todo: viene de la memoria o del historial, con
   lo de las tres salas. */
const numero = (s, a, b, d) => /^-?\d{1,15}(\.\d+)?$/.test(s || '') ? clamp(+s, a, b) : d;
const lleva = (s, d) => s === '1' ? true : s === '0' ? false : d;
function aplicar(o, todo) {
  const de = (v, k) => todo === true || o.vista === v ? o[k] : undefined, q = de('pulso', 'q'), modo = de('mar', 'modo');
  S.i = cercano(aEje(numero(de('pulso', 't'), 0, EJE.max, INICIAL.t))); S.q = q in CANT ? q : INICIAL.q;
  S.y = Math.round(numero(de('molecula', 'y'), 0, MOLECULA.max, INICIAL.y)); S.tuyos = lleva(de('molecula', 'tu'), INICIAL.tuyos); S.bomba = lleva(de('molecula', 'c'), INICIAL.bomba);
  S.ppm = Math.round(numero(de('mar', 'ppm'), MAR.min, MAR.max, INICIAL.ppm)); S.modo = modo in MODO ? modo : INICIAL.modo;
  S.vista = o.vista;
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
/* lo que esta entrada del historial guardó de las tres salas, si se recarga o se vuelve a ella; quien llega por un enlace no trae nada */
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
/* Lo que se dibuja sigue a lo que dice el estado: recorre en cada fotograma una parte del camino que le falta, y los granos,
   igual, hacia su casilla. Parte siempre de donde está, así que varias pulsaciones seguidas suman. Con movimiento reducido
   llega de una vez. */
const RESORTE = { eje: 150, grano: 95 };             /* ms en que se recorre algo más de la mitad del camino */
function seguir(dt) {
  const f = q => calma.matches || dt > 1e6 ? 1 : 1 - Math.exp(-dt / q), e = f(RESORTE.eje), g = f(RESORTE.grano); let vivo = false;
  const va = (k, a, junto) => { const d = a - V[k]; if (!d) return; if (e === 1 || Math.abs(d) < junto) V[k] = a; else V[k] += d * e; vivo = true; };
  if (arr && arr.lleva || S.corre && !calma.matches) vivo = true;       /* mientras se arrastra o pasa el tiempo, V lo lleva quien lo mueve */
  else if (S.vista === 'pulso') va('u', PASOS[S.i], 4e-4); else if (S.vista === 'molecula') va('y', S.y, .05); else va('ppm', S.ppm, .4);
  if (S.vista === 'pulso') { repartir(M1, momento(tDe(V.u)).g); if (acercar(M1, L.b.k, g)) vivo = true; }
  else if (S.vista === 'molecula') { if (acercarTuyos(g)) vivo = true; }
  else for (const [k, modo] of L.ancha ? MODOS.map(m => [m, m]) : [['uno', S.modo]]) { repartir(M3[k], repartoMar(queda3(modo, V.ppm))); if (acercar(M3[k], L.b.k, g)) vivo = true; }
  return vivo;
}
/* el tiempo que pasa solo: a tantos ms por década en la sala 1 y por año en la 2 (RITMO); con movimiento reducido, de fecha
   en fecha, parándose en cada una */
function avanzar(dt, ahora) {
  const uno = S.vista === 'pulso';
  if (calma.matches) {
    if (ahora < S.espera) return; S.espera = ahora + RITMO.parada;
    if (uno) { const t = FECHAS.find(f => f > TIEMPOS[S.i]); if (t === undefined) { parar(); return; } S.i = TIEMPOS.indexOf(t); } else { if (S.y >= MOLECULA.max) { parar(); return; } S.y = Math.min(MOLECULA.max, S.y + RITMO.saltos); }
    recalc(); return;
  }
  if (uno) {
    V.u = Math.min(1, V.u + (V.u < EJE.cero ? EJE.cero / RITMO.primero : (1 - EJE.cero) / DECADAS / RITMO.decada) * dt);
    const i = cercano(V.u); if (i !== S.i) { S.i = i; pintar(); } if (V.u >= 1) parar();
  } else { V.y = Math.min(MOLECULA.max, V.y + dt / RITMO.ano); const y = Math.round(V.y); if (y !== S.y) { S.y = y; pintar(); } if (V.y >= MOLECULA.max) parar(); }
}
function rotularPlay() { const s = S.corre ? 'parar' : 'correr'; bPlay.setAttribute('aria-pressed', S.corre); bPlay.setAttribute('aria-label', T.ui[s]); bPlay.title = T.ui[s + '.tip']; }
function parar() { if (!S.corre) return; S.corre = false; rotularPlay(); recalc(); }
function correr() {
  if (S.vista === 'mar') return; if (S.corre) { parar(); return; }
  quitarPista(); const uno = S.vista === 'pulso';
  if (uno ? S.i === TIEMPOS.length - 1 : S.y === MOLECULA.max) { if (uno) { S.i = 0; V.u = 0; } else { S.y = 0; V.y = 0; } recalc(); }
  S.corre = true; S.espera = performance.now() + RITMO.parada; rotularPlay();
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
function ponI(i) { parar(); S.i = clamp(i, 0, TIEMPOS.length - 1); recalc(); }
function ponY(y) { parar(); S.y = clamp(Math.round(y), 0, MOLECULA.max); recalc(); }
function ponPpm(p, iman) { p = clamp(Math.round(p), MAR.min, MAR.max); const a = iman && AIRES.find(o => Math.abs(o.ppm - p) <= MAR.iman); S.ppm = a ? a.ppm : p; recalc(); }
function ponModo(m) { S.modo = m; recalc(); }
/* En qué parte del dibujo cae el puntero: 'graf', la gráfica (y en la sala 1 ancha, los bloques, que van sobre el mismo eje);
   en la sala 3 ancha, el modo del bloque que haya debajo; si no, nada */
function zona(e) {
  const o = L.graf, x = e.clientX, y = e.clientY; if (!o) return '';
  if (x >= o.x0 - 16 && x <= o.x1 + 24 && y >= o.y1 - 14 && y <= o.y0 + 24) return 'graf';
  if (S.vista === 'pulso' && L.ancha && y >= G.top && y < o.y1 && x >= o.x0 - 5 * L.b.k * L.b.p && x <= G.xR) return 'bloques';
  const z = S.vista === 'mar' && L.zonas ? L.zonas.find(z => x >= z.x - 14 && x <= z.x + z.w + 14 && y >= z.y0 && y <= z.y1) : null; return z ? z.modo : '';
}
/* lleva el momento, los años o las ppm a donde señala el puntero. Junto a una fecha con ficha, o a un aire con nombre, se
   queda en él */
function llevar(e) {
  const o = L.graf, u = clamp((e.clientX - o.x0) / (o.x1 - o.x0), 0, 1), an = o.x1 - o.x0; let v;
  if (S.vista === 'pulso') { const f = FECHAS.find(t => Math.abs(aEje(t) - u) * an < 7); S.i = f === undefined ? cercano(u) : TIEMPOS.indexOf(f); v = f === undefined ? u : aEje(f); V.u = v; }
  else if (S.vista === 'molecula') { S.y = Math.round(u * MOLECULA.max); V.y = u * MOLECULA.max; }
  else { ponPpm(MAR.min + u * (MAR.max - MAR.min), true); V.ppm = S.ppm; return; }
  recalc();
}
/* En la gráfica, el puntero lleva el tiempo desde que se apoya. En los bloques, arrastrar hace lo mismo y un toque va a la
   fecha del bloque que haya debajo; en los de la sala 3, un toque elige lo que hace el mar. */
let arr = null, atendido = 0;
stage.addEventListener('pointerdown', e => {
  if (e.button > 0 || arr) return; const z = zona(e); if (!z) return;
  parar(); arr = { id: e.pointerId, x: e.clientX, z, lleva: z === 'graf' }; stage.setPointerCapture(e.pointerId); quitarPista(); if (arr.lleva) llevar(e);
});
stage.addEventListener('pointermove', e => {
  if (!arr) { if (e.pointerType === 'mouse') { const z = zona(e); stage.className = z === 'graf' || z === 'bloques' ? 'mueve' : z ? 'pulsa' : ''; } return; }
  if (e.pointerId !== arr.id) return;
  if (!arr.lleva && arr.z === 'bloques' && Math.abs(e.clientX - arr.x) > 5) arr.lleva = true;
  if (arr.lleva) llevar(e);
});
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null;
  if (e.type === 'pointerup' && !a.lleva) {
    if (a.z === 'bloques') { const o = L.graf, m = 5 * L.b.k * L.b.p + 6, f = FECHAS.filter(t => Math.abs(GX(o, aEje(t)) - e.clientX) < m).sort((p, q) => Math.abs(GX(o, aEje(p)) - e.clientX) - Math.abs(GX(o, aEje(q)) - e.clientX))[0]; if (f !== undefined) S.i = TIEMPOS.indexOf(f); else S.i = cercano(clamp((e.clientX - o.x0) / (o.x1 - o.x0), 0, 1)); recalc(); }
    else ponModo(a.z);
  } else recalc();
  if (e.pointerType !== 'touch') return;
  const f = document.activeElement; if (f && f !== body) f.blur();           /* lo que haría el «mousedown» que se anula aquí debajo */
  atendido = performance.now();
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);
/* Con el dedo, detrás del toque el navegador manda un «mousedown» y un «click» al mismo punto, y ahí puede no estar ya el
   dibujo: el pie crece cuando la lectura se alarga, y ese click caería en el mando o en la ficha que quedara bajo el dedo. El
   visor ya ha atendido el toque, así que anula lo que el navegador iba a mandar detrás («preventDefault» en el «touchend»).
   Por si un navegador no hace caso, el click que llegue sin otro toque de por medio y no caiga en el visor se descarta. */
stage.addEventListener('touchend', e => { if (atendido && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('pointerdown', () => { atendido = 0; }, true);
addEventListener('click', e => {
  const t = atendido; atendido = 0;
  if (t && performance.now() - t < 700 && e.target !== stage) { e.stopPropagation(); e.preventDefault(); }
}, true);

/* el control principal de cada sala, de lado: el tiempo o las ppm; y el secundario, de arriba abajo: la fecha con ficha o el
   aire con nombre siguiente o anterior, y en la sala 2, de diez en diez años */
function principal(d, mucho) {
  if (S.vista === 'pulso') ponI(S.i + d * (mucho ? 10 : 1)); else if (S.vista === 'molecula') ponY(S.y + d * (mucho ? MOLECULA.mucho : 1)); else ponPpm(S.ppm + d * (mucho ? MAR.mucho : MAR.tecla));
}
function secundario(d) {
  const salta = (l, v) => d > 0 ? l.find(q => q > v) : l.filter(q => q < v).pop();
  if (S.vista === 'molecula') { ponY(S.y + d * MOLECULA.mucho); return; }
  if (S.vista === 'pulso') { const t = salta(FECHAS, TIEMPOS[S.i]); if (t !== undefined) ponI(TIEMPOS.indexOf(t)); } else { const p = salta(AIRES.map(a => a.ppm), S.ppm); if (p !== undefined) ponPpm(p); }
}
function conmutar(k) { S[k] = !S[k]; recalc(); }
const rota = (l, v) => l[(l.indexOf(v) + 1) % l.length];
const abrir = sel => { const d = $(sel); if (!d.open) { parar(); d.showModal(); } };
const VISTA_TECLA = { 1: 'pulso', 2: 'molecula', 3: 'mar' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') principal(k === 'ArrowRight' ? 1 : -1, e.shiftKey);
  else if (k === 'ArrowUp' || k === 'ArrowDown') secundario(k === 'ArrowUp' ? 1 : -1);
  else if (k === ' ' && S.vista !== 'mar') correr();
  else if (k === 'm') { if (S.vista === 'pulso') { S.q = rota(CANTIDADES.map(c => c.id), S.q); recalc(); } else if (S.vista === 'molecula') conmutar('tuyos'); else ponModo(rota(MODOS, S.modo)); }
  else if (k === 'c' && S.vista === 'molecula') conmutar('bomba');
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
rT.addEventListener('input', () => { quitarPista(); if (S.vista === 'pulso') ponI(+rT.value); else ponY(+rT.value); });
/* Con el teclado puesto en un mando, sus flechas hacen lo mismo que fuera de él: en el de las ppm, de una en una, el imán de
   un aire con nombre lo devolvería a él y no se saldría nunca. Inicio y Fin se quedan como son, que llevan a los extremos. */
rP.addEventListener('input', () => ponPpm(+rP.value, true));
for (const r of [rT, rP]) r.addEventListener('keydown', e => {
  const d = { ArrowRight: 1, ArrowUp: 1, PageUp: 1, ArrowLeft: -1, ArrowDown: -1, PageDown: -1 }[e.key];
  if (!d || e.ctrlKey || e.metaKey || e.altKey) return;
  principal(d, e.shiftKey || e.key.startsWith('Page')); e.preventDefault(); quitarPista();
});
bPlay.addEventListener('click', correr);
function alPulsar(sel, f) { $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); }); }
alPulsar('#fechas', v => { quitarPista(); ponI(TIEMPOS.indexOf(+v)); });
alPulsar('#cantidades', v => { if (v in CANT) { S.q = v; recalc(); } });
alPulsar('#aires', v => { if (v in AIRE) ponPpm(AIRE[v].ppm); });
alPulsar('#modos', v => { if (v in MODO) ponModo(v); });
$('#b-tu').addEventListener('click', () => conmutar('tuyos'));
$('#b-bo').addEventListener('click', () => conmutar('bomba'));
$('#b-tour').addEventListener('click', () => { if (S.paso >= 0) cerrarRecorrido(); else irPaso(0); });
$('#b-notas').addEventListener('click', () => abrir('#d-notas'));
$('#b-help').addEventListener('click', () => abrir('#d-help'));
$('#c-prev').addEventListener('click', () => { if (S.paso > 0) irPaso(S.paso - 1); });
$('#c-next').addEventListener('click', siguiente);
$('#c-close').addEventListener('click', cerrarRecorrido);
for (const b of $$('dialog .x')) b.addEventListener('click', () => b.closest('dialog').close());
for (const d of $$('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

/* ---------- pista inicial ---------- */
/* Lo primero que se puede hacer. Solo en la escena de partida y a quien no ha tocado nada todavía: quien llega por un enlace, o vuelve,
   ya sabe a qué viene. Se va con el primer cambio, o al rato, y no queda en la página */
let hint = $('#hint');
function quitarPista(ya) {
  if (!hint) return; const h = hint; hint = null; if (ya === true) { h.remove(); return; }
  h.classList.add('off'); setTimeout(() => h.remove(), 800);
}

/* ---------- arranque ---------- */
addEventListener('resize', () => { estrecha = false; measure(); });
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
/* un peso de letra que solo usa el dibujo se pide al escribir con él y llega cuando ya está pintado: hay que volver a medir y a pintar */
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { measure(); });
(function start() {
  montarControles(); rotularPlay(); S.i = TIEMPOS.indexOf(INICIAL.t); const pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || o) quitarPista(true);
  V.u = PASOS[S.i]; V.y = S.y; V.ppm = S.ppm;
  setVista(S.vista, true); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
