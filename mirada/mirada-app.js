/* Lógica de «Qué verían hoy de nosotros». Sin texto: lo que se lee está en mirada-textos.<idioma>.js; las cuentas, en
   mirada-mat.js y en base/base-cosmos.js, y lo que la exposición elige enseñar, en mirada-data.js. Los sucesos (HITOS) y los
   tamaños (TAMANOS) los lee el ensamblado de «Hace cuánto» y de «Órdenes de magnitud». El dibujo va en un único lienzo; los
   mandos son DOM. */
(function () {
'use strict';
const TAU = Math.PI * 2, L10 = Math.log10;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (el, s) => { if (el.textContent !== s) el.textContent = s; };
const root = document.documentElement, body = document.body;

/* ---------- colores ---------- */
const TINTE = { luz: '#ffd166', espejo: '#5ee0ff', punto: '#c4a6ff' };       /* acento de cada sala */
const C_LUGAR = '#ffd166', C_SUCESO = '#5ee0ff', C_DEB = '#ff9a6a', C_MOD = '#c4a6ff', C_RADIO = '#ff9a6a', C_LUZ = '#5ee0ff';
const TINTA = 'rgba(238,240,255,.92)', TENUE = 'rgba(153,162,204,.95)', LINEA = 'rgba(255,255,255,.16)', MARCA = 'rgba(255,255,255,.32)';
/* El fondo de la página, que cambia con el tema del sistema. De ese color van la placa de un rótulo y el cerco de una marca. */
let FONDO = '#05081a';
const leeFondo = () => { FONDO = getComputedStyle(document.documentElement).getPropertyValue('--void').trim() || FONDO; };
leeFondo();
const FT = '"Fino","Instrument Sans",ui-sans-serif,system-ui,sans-serif', FD = '"Fino","Syne",ui-sans-serif,system-ui,sans-serif';
const CLAVE = 'mirada:estado';

/* ---------- hoy ---------- */
/* «Hoy» es el día en que se abre la página, o el del catálogo de «Hace cuánto» si el reloj del equipo va atrasado. No cambia
   mientras la página está abierta: una fecha que se ha leído no se mueve bajo los ojos. */
const AHORA = Math.max(Date.now(), new Date(HITOS.cierre[0], HITOS.cierre[1] - 1, HITOS.cierre[2]).getTime());
/* De aquí a «</cuentas>» no se toca el documento: son las cuentas y las cifras que la página dice, y mirada-check.js las
   ejecuta tal cual, en cada idioma y con un «hoy» fijo, para cotejarlas con valores tecleados. */
/* <cuentas> */
const HOY = MIRADA.anoDecimal(AHORA), K = COSMOS, ANO = MIRADA.ANO, AL = MIRADA.AL;

/* ---------- formato ---------- */
/* Los formateadores son los de la base compartida (base-fmt.js), en el idioma del archivo de textos. Una cifra medida va
   con las cifras que da su margen (dos del margen); una calculada o leída en la regla, con tres, y el tamaño de un espejo y
   lo que separa, con dos. Una distancia menor que un año luz se dice con lo que tarda la luz. */
/* `prose` es el de la base, que pone el espacio que no se parte en los miles y ante una unidad; aquí, además, a los lados
   del «±» que va entre una cifra y su margen, para que al saltar de renglón no se separen («4,4 ±» y, debajo, «0,3 años
   luz») */
const F = BASEFMT(T.lang), prose = s => F.prose(s).replace(/± (?=\d)/g, '±\u00a0').replace(/(\d) ±/g, '$1\u00a0±');
const sig = (x, n) => Number(x.toPrecision(n));
const RATOS = [[60, 1, 's'], [3600, 60, 'min'], [86400, 3600, 'h'], [ANO * .9, 86400, 'd']];
const unidadDe = s => RATOS.find(r => s < r[0]) || [0, ANO, 'y'];
/* un rato, en segundos, con la unidad más legible y n cifras */
function rato(s, n = 3) { const [, div, u] = unidadDe(s); return F.withWord(sig(s / div, n), u); }
/* dos ratos que se dicen juntos, en la unidad del mayor: [la cifra del primero, el segundo con su unidad] */
function ratos(a, b, n = 3) { const [, div, u] = unidadDe(b); return [F.auto(sig(a / div, n)), F.withWord(sig(b / div, n), u)]; }
const anos = (t, n = 3) => t < .9 ? rato(t * ANO, n) : F.withWord(sig(t, n), 'y');
const dist = (d, n = 3) => d < .9 ? T.f.luzDe(rato(d * ANO, n)) : F.withWord(sig(d, n), 'ly');
/* un tamaño, en metros, con dos cifras en la unidad en que se escribe (los umbrales son los de fmtLen) */
const tam = m => m >= .9 * AL ? F.withWord(sig(m / AL, 2), 'ly') : m >= MIRADA.UA * .999 ? F.withWord(sig(m / MIRADA.UA, 2), 'au') : m >= 1e4 ? F.withWord(sig(m / 1e3, 2), 'km') : F.fmtLen(sig(m, 2));
/* la unidad en que tam escribe un tamaño: [cuántos metros vale, su clave o su símbolo, si es un símbolo del SI] */
const unidadTam = m => m >= .9 * AL ? [AL, 'ly'] : m >= MIRADA.UA * .999 ? [MIRADA.UA, 'au'] : m >= 1e4 ? [1e3, 'km'] : F.lenUnit(sig(m, 2)).concat(true);
/* Dos tamaños que se dicen juntos («entre 3,7 y 27 km», «22 o 24 años luz»): el segundo, con su unidad, y el primero, en ella
   y sin repetirla, si no se queda por debajo de la décima; si no, cada uno con la suya. */
function tams(a, b) {
  const [div, un, si] = unidadTam(b), k = si ? 1 : F.scaleOf(sig(b / div, 2), un)[0], va = sig(a / div, 2) / k;
  return [va >= .1 ? F.auto(va) : tam(a), tam(b)];
}
/* una cifra con su margen, en el mismo escalón y con los mismos decimales: los que piden dos cifras del margen. n: la
   cifra tal como queda escrita, y paso, su última cifra, las dos en la unidad de partida */
function conMargen(v, ab, ar, unidad) {
  const [k, u] = F.scaleOf(v, unidad), m = Math.min(ab, ar) > 0 ? Math.min(ab, ar) : Math.max(ab, ar), e = Math.floor(L10(m / k) + 1e-9) - 1, p = 10 ** e;
  const f = x => F.num((Math.round(x / k / p) * p).toFixed(Math.max(0, -e)));
  return { v: f(v), ab: f(ab), ar: f(ar), u, n: Math.round(v / k / p) * p * k, paso: p * k };
}
/* Un tamaño con su margen, en metros los dos: [las dos cifras del tamaño, el margen con sus mismos decimales, la unidad, y el
   margen solo, como se escribe cuando va aparte: «1 año luz»]. null, si el margen no llega a la última cifra que se escribe. */
function tamPm(x, m) {
  const [div, un, si] = unidadTam(x), v = sig(x / div, 2), [k, u] = si ? [1, un] : F.scaleOf(v, un), e = Math.floor(L10(v / k) + 1e-9) - 1, p = 10 ** e, n = q => Math.round(q / k / p);
  const dec = Math.max(0, -e), f = q => F.num((n(q) * p).toFixed(dec)), solo = Number((n(m / div) * p).toFixed(dec)) * k;
  return n(m / div) >= 1 ? [f(v), f(m / div), u, si ? F.withUnit(F.auto(solo), un) : F.withWord(solo, un)] : null;
}
/* un año del calendario (0 es el 1 a. C.), sin separar los miles hasta las cinco cifras */
const cifraAno = n => n < 1e4 ? String(n) : F.num(String(n));
const anoTxt = y => y > 0 ? cifraAno(y) : T.f.ac(cifraAno(1 - y));
const fechaLarga = f => f.length === 3 ? T.f.fechaLarga(f[2], T.meses[f[1] - 1], f[0]) : f.length === 2 ? T.f.fMes(T.meses[f[1] - 1], f[0])[0] : String(f[0]);

/* ---------- datos ---------- */
/* Los lugares, con su distancia de hoy (MIRADA.lugar) y su casilla de la regla. Un lugar es dueño de su casilla: en ella la
   distancia es la suya, justa, y no la que marca la casilla. EN: de quién es cada casilla; CAS: la de cada lugar. Los dos, sin
   prototipo, para que un enlace con lugar=constructor no pase por lugar. */
const LUG = LUGARES.map(g => { const p = MIRADA.lugar(g, HOY, K); p.g = g; p.lx = L10(p.d); p.llo = L10(p.dlo); p.lhi = L10(p.dhi); p.i = MIRADA.casilla(p.lx, REGLA); return p; });
const EN = Object.create(null), CAS = Object.create(null), DE = Object.create(null);
for (const p of LUG) { EN[p.i] = p.id; CAS[p.id] = p.i; DE[p.id] = p; }
const TOPE = CAS.borde;                                   /* la regla acaba en el borde de lo que vemos */
/* Los sucesos de «Hace cuánto», con lo que hace de cada uno (TMP.aAnos) y por dónde va hoy su luz, según el modelo: d, y dj y
   dv, los extremos de su margen, en años luz. Y cómo se escribe su fecha (k, u, dec y paso), como allí. */
const SUC = HITOS.lista.map(s => Object.assign({}, s, TMP.aAnos(s, HOY))).filter(e => e.joven > 0).map(e => {
  e.d = K.dDeT(e.t); e.dv = K.dDeT(e.viejo); e.dj = K.dDeT(e.joven); e.lx = L10(e.d); e.lv = L10(e.dv); e.lj = L10(e.dj);
  [e.k, e.u] = F.scaleOf(e.t, 'y'); if (e.ma != null) e.dec = F.decimalsIn(TMP.enMa(e), e.k / 1e6, e.dec); if (e.paso == null) e.paso = 1;
  e.i = Math.min(TOPE, MIRADA.casilla(e.lx, REGLA)); return e;
}).sort((a, b) => a.d - b.d);
const SUCD = Object.create(null); for (const e of SUC) SUCD[e.id] = e;
const SOL = SUCD[SUCESOS_CLAVE.sol], DINOS = SUCESOS_CLAVE.dinosaurios.map(id => SUCD[id]);
/* el último sitio donde hay Tierra que mirar: por donde va hoy la luz del nacimiento del sistema solar, con lo que el
   universo se ha estirado mientras tanto */
const SIN = { d: SOL.d, z: K.zDeD(SOL.d) };
/* cuándo fue un suceso, en pocas palabras y con la precisión de su fuente */
function cuando(e) {
  if (e.fecha) return String(e.fecha[0]);
  if (e.ano != null) { const l = [].concat(e.ano).map(a => a < 0 ? T.f.ac(cifraAno(-a)) : cifraAno(a)); return l.length > 1 ? T.f.entre(l[0], l[1]) : l[0]; }
  const c = t => F.num(e.ma != null ? (t / e.k).toFixed(e.dec) : String(Math.round(t / e.paso) * e.paso));
  if (e.min) return T.f.cuandoMin(T.f.cuandoMa(c(e.joven), e.u));
  return e.centro ? T.f.cuandoMa(c(e.t), e.u) : T.f.cuandoEntre(c(e.viejo), c(e.joven), e.u);
}
/* Esa misma fecha, en cifras y tal como `cuando` la escribe: ano, su año o sus dos años (el 0 es el 1 a. C.), o hace, los
   años que hace o sus dos extremos; paso, lo que vale su última cifra. null, si solo se sabe una fecha mínima. */
function cuandoN(e) {
  if (e.fecha) return { ano: [e.fecha[0]], paso: 1 };
  if (e.ano != null) return { ano: [].concat(e.ano).map(a => a < 0 ? a + 1 : a), paso: 1 };
  if (e.min) return null;
  const p = e.ma != null ? e.k / 10 ** e.dec : e.paso, c = t => e.ma != null ? Number((t / e.k).toFixed(e.dec)) * e.k : Math.round(t / e.paso) * e.paso;
  return { hace: e.centro ? [c(e.t)] : [c(e.viejo), c(e.joven)], paso: p };
}
/* Las señales de la sala 3 (MIRADA.senal): hasta dónde se notaría cada una y por dónde va. Y hasta dónde puede haber
   llegado una onda de radio nuestra. */
const SEN = SENALES.map(s => Object.assign({}, s, MIRADA.senal(s, HOY, K, s.suceso ? SUCD[s.suceso] : null), { anos: s.visible || null }));
const RADIO_D = HOY - MIRADA.aAnoDecimal(RADIO.desde);
/* Lo que se mira en la sala 2, en metros, y los tamaños de referencia de su regla, de menor a mayor */
const TAM = Object.create(null); for (const c of COSAS) TAM[c.id] = TAMANOS[c.de].s;
const REFS = REFERENCIAS.map(r => ({ id: r.de, pr: r.pr, s: TAMANOS[r.de].s, lx: L10(TAMANOS[r.de].s) })).sort((a, b) => a.s - b.s);
const TEL = TELESCOPIOS.map(t => ({ id: t.id, d: t.d, i: MIRADA.casilla(L10(t.d), ESPEJOS) })), TEL_EN = Object.create(null);
for (const t of TEL) TEL_EN[t.i] = t;
const NFOT = MIRADA.fotones(TIERRA_LUZ);
/* las marcas de la regla de distancias: [log₁₀ de años luz, su rótulo] */
const MARCAS = [...[[1, 's'], [60, 'min'], [3600, 'h'], [86400, 'd']].map(([s, u]) => [L10(s / ANO), T.f.luzDe(F.withWord(1, u))]), ...Array.from({ length: 11 }, (_, k) => [k, F.withWord(10 ** k, 'ly')])];

/* Cuándo salió la luz que llega: t años hace, con un margen de m años. libre: es una casilla de la regla y no un lugar
   medido. junto: el margen se escribe al lado del año y, con él, los dos años entre los que cae. Devuelve g, lo que va en
   grande; f, lo que va tras «la Tierra»; de, con qué palabra se une a ella el rótulo de encima; m, el margen ya escrito,
   si se dice aparte; r, los dos años entre los que cae, si se dice «hacia» con su margen, y q, la fecha en cifras tal
   como queda escrita, para quien tenga que restar de ella: hace, los años que hace, o ano, el año (el 0 es el 1 a. C.), y
   paso, lo que vale su última cifra. Sin q, si lo que se escribe es un mes, un día o un rato. */
function fecha(t, m, libre, junto) {
  const da = (s, o) => Object.assign({ g: s[0], f: s[1], de: s[2] }, o);
  if (t < 2) return da(T.f.fHace(anos(t)), { m: '' });
  if (t >= 12000) {
    if (libre || !(m > 0)) return da(T.f.fHace(anos(t)), { m: '', q: { hace: sig(t, 3), paso: 10 ** (Math.floor(L10(sig(t, 3)) + 1e-9) - 2) } });
    const c = conMargen(t, m, m, 'y'); return da(T.f.fLejos(c.v, c.ab, c.u), { m: c.ab + ' ' + c.u, dentro: true, q: { hace: c.n, paso: c.paso } });
  }
  const d = new Date(AHORA - t * ANO * 1e3), y = d.getFullYear(), mes = T.meses[d.getMonth()];
  if (!libre && m < 1 / 730) return da(T.f.fDia(d.getDate(), mes, anoTxt(y)), { m: m > 1 / 87660 ? rato(m * ANO, 2) : '' });
  if (!libre && m < .12) return da(T.f.fMes(mes, anoTxt(y)), { m: rato(m * ANO, 2) });
  if (!libre && m < .75) return da((y > 0 ? T.f.fAno : T.f.fAc)(anoTxt(y)), { m: rato(m * ANO, 2), q: { ano: y, paso: 1 } });
  /* «hacia»: el año. En una casilla, redondeado a tres cifras de lo que hace. En un lugar medido, si el margen no se
     escribe a su lado, a lo que da ese margen; si se escribe (junto), al escalón de las dos cifras del margen, que no baja
     del año. Entonces el margen se cuenta en ese mismo escalón, y los dos años entre los que cae salen de sumarle y
     restarle al año escrito el margen escrito: son partes de una misma cuenta y, redondeados cada uno por su lado, no
     sumaban («hacia el año 760, ± 16 años», «entre 745 y 777»). */
  const e = Math.floor(L10(libre ? t / 100 : m) + 1e-9) - (junto && !libre ? 1 : 0), p = 10 ** Math.max(0, e);
  const red = v => v > 0 ? Math.max(1, Math.round(v / p) * p) : 1 - Math.max(1, Math.round((1 - v) / p) * p);
  const yr = red(y), s = (yr > 0 ? T.f.fHacia : T.f.fHaciaAc)(anoTxt(yr)), q = { ano: yr, paso: p };
  if (libre) return da(s, { m: '', q });
  if (!junto) return da(s, { m: rato(m * ANO, 2), q });
  const M = Math.max(p, Math.round(m / p) * p);
  return da(s, { m: F.withWord(M, 'y'), r: [anoTxt(yr - M), anoTxt(yr + M)], q });
}
/* Cuánto falta para que llegue adonde se está (A) la luz del suceso e, ya escrito; '' si no se dice. Se dice donde el
   margen del sitio y el del suceso apenas lo cambian (un 10 % como mucho), y nunca de un suceso del que solo se sabe una
   fecha mínima. Es una resta, y sale de las dos cifras que se leen con ella (q, la fecha de la luz que llega, de `fecha`,
   y la del suceso, de `cuandoN`), no de la cuenta exacta: quien las reste obtiene lo que lee. Se escribe con dos cifras,
   sin bajar del escalón de aquellas, y un empate lo decide la cuenta exacta. Y con la misma vara: si lo que sale de
   restar lo que se lee se aparta de la cuenta exacta más de ese 10 % («hacia 2016» y «2019» dan 3 años, y son 2,3), no
   se da. Dos casos no son una resta, y van con la cuenta exacta: donde lo que se lee es un mes, un día o un rato, y
   entre dos años del calendario, iguales o seguidos, cuando falta menos de un año, que se dice en días. */
const POCO = .1;
function porLlegar(A, q, e) {
  const lo = A.dlo - e.dv, hi = A.dhi - e.dj, x = (lo + hi) / 2, c = cuandoN(e);
  if (!(A.d < 1e7 && lo > 0 && hi <= lo * (1 + POCO)) || !c) return '';
  if (!q) return anos(x, 2);
  if (x < .9 && q.ano != null && q.paso <= 1 && c.ano) return anos(x, 2);
  const hoy = new Date(AHORA).getFullYear(), v = c.hace || c.ano.map(a => hoy - a), d = (q.hace != null ? q.hace : hoy - q.ano) - (v[0] + v[v.length - 1]) / 2;
  if (!(d > 0)) return '';
  const s = Math.max(q.paso, c.paso, 10 ** (Math.floor(L10(d) + 1e-9) - 1)), k = d / s, ab = Math.floor(k + 1e-9), cae = k - ab;
  const n = Math.abs(cae - .5) < 1e-6 ? (Math.abs(x - ab * s) <= Math.abs(x - (ab + 1) * s) ? ab : ab + 1) : Math.round(k), r = Number((n * s).toPrecision(12));
  return Math.abs(r - x) <= POCO * x ? F.withWord(r, 'y') : '';
}
/* Las cifras de las notas y del recorrido que salen de una cuenta: no se teclean en los textos, se calculan aquí y cada
   texto pide las suyas por su nombre. mirada-check.js las coteja con valores tecleados. */
const CIF = (() => {
  const g = id => DE[id], f = DE.fornax, mf = conMargen(f.d, f.d - f.dlo, f.dhi - f.d, 'ly'), dp = g('proxima').d * AL, df = f.d * AL, hub = TEL.find(t => t.id === 'hubble'), sh = MIRADA.separa(hub.d, dp, LUZ.onda);
  const coma = LUGARES.find(q => q.id === 'coma'), h0b = K.H0 * coma.otra.pc / coma.pc, K2 = K.con({ H0: h0b }), mpc = v => F.num((v / coma.en[0]).toFixed(coma.en[1])), seg = 180 * 3600 / Math.PI;
  const mes = s => fechaLarga(SENALES.find(q => q.id === s).desde), medidos = LUG.filter(p => p.medida).map(p => p.dhi);      /* lo más lejos que llega la barra de cada lugar medido */
  return {
    luna: rato(g('luna').d * ANO), proxima: anos(g('proxima').t), pleyades: fecha(g('pleyades').t, (g('pleyades').thi - g('pleyades').tlo) / 2, false, true).f,
    betA: dist(g('betelgeuse').d), betB: dist(g('betelgeuse').otra.d), fornax: T.f.pm(mf.v, mf.ab, mf.u), kpg: cuando(DINOS[1]),
    a370t: anos(g('a370').t), a370d: dist(g('a370').d), solT: anos(SOL.t, 4), solD: dist(SOL.d), sucesos: dist(K.sucesos), borde: dist(K.borde),
    hubble: F.fmtLen(hub.d), hubbleSep: tam(sh), hubbleVeces: F.fmtTimes(sig(sh / TAM.tierra, 2)), redonda: tam(MIRADA.espejo(TAM.tierra, dp, LUZ.onda)),
    detalle: F.fmtLen(LUZ.detalle), cosa: F.fmtLen(TAM.cosa), justoFornax: T.f.pm(...tamPm(MIRADA.espejo(LUZ.detalle, df, LUZ.onda), MIRADA.espejo(LUZ.detalle, (f.d - f.dlo) * AL, LUZ.onda)).slice(0, 3)),
    trappist: dist(g('trappist').d), radio: dist(RADIO_D), oxigeno: dist(SEN.find(s => s.suceso).alcance),
    estira: F.pct(Math.max(...medidos.map(d => 1 - K.tDeD(d) / d)), 1), estiraEspejo: F.pct(Math.max(...medidos.map(d => 1 - 1 / (1 + K.zDeD(d)))), 1), c273Mayor: F.pct(g('c273').g.z, 0), h0: F.num(String(K.H0)), edad: anos(K.edad, 4),
    comaA: mpc(coma.pc), comaB: mpc(coma.otra.pc), h0b: F.num(h0b.toFixed(1)), solDb: dist(K2.dDeT(SOL.t)), sucesosB: dist(K2.sucesos),
    kr: F.num(MIRADA.KR.toFixed(2)), onda: F.fmtNm(LUZ.onda * 1e9), hubbleArc: F.num((MIRADA.KR * LUZ.onda / hub.d * seg).toFixed(3)), hubbleNasa: F.num(String(TELESCOPIOS.find(t => t.id === 'hubble').separa)), por: F.fmtCount(sig(LUZ.detalle / (MIRADA.KR * LUZ.onda), 3)),
    lente: F.num(String(LENTE_SOL.ua)), albedo: F.pct(TIERRA_LUZ.bond, 1), fotProxima: F.auto(sig(NFOT / (4 * Math.PI * dp * dp), 2)), fotFornax: rato(4 * Math.PI * df * df / NFOT, 2),
    contraste: F.fmtTimes(sig(MIRADA.contraste(TIERRA_LUZ), 1)), separa: F.num((MIRADA.UA / dp * seg).toFixed(2)), hwo: F.fmtLen(HWO.espejo), horas: F.num(String(HWO.horas)),
    radar: mes('radar'), dsn: mes('dsn'), lte: mes('lte'), radioAno: String(RADIO.desde[0]),
    transito: F.num(String(TRANSITO.estrellas)), transitoPc: F.num(String(TRANSITO.pc)), transitoRadio: F.num(String(TRANSITO.radio)), transitoTrappist: F.num(String(TRANSITO.trappist)),
    continentes: anos(LUZ.continentes),
  };
})();
const texto = d => typeof d === 'function' ? d(CIF) : d;
/* Una cifra de la sala 2 que va con la distancia (el espejo justo, lo que separa uno elegido) hereda lo que no se sabe de
   ella, en la misma proporción. l: cómo se escribe en una frase; b, en un titular breve; c, el renglón que lo dice en el
   dibujo, de más largo a más corto, o null si no hay nada que decir. Con la distancia medida, la cifra lleva su margen si
   llega a la última que se escribe; si la distancia cambia con el día, sus dos extremos, y si está en debate, las dos
   cifras. rango: no es una sola cifra, y lo demás que depende de la distancia no se da. */
function conD(x, A) {
  const p = A.p, uno = tam(x), r = { l: uno, b: uno, c: null, rango: false };
  if (!p || A.sin || !(p.dhi > p.dlo)) return r;
  const lo = x * p.dlo / p.d, hi = x * p.dhi / p.d, [a, b] = tams(lo, hi), e = T.f.entre(a, b);
  if (p.otra) { const xo = x * p.otra.d / p.d, o = tam(xo), [ua, ub] = tams(x, xo); return o === uno ? r : { l: T.f.dosD(ua, ub), b: T.f.dosDB(ua, ub), c: [T.f.cvOtra(o, T.ui['cv.deb']), T.f.cvOtra(o, T.ui['cv.deb.c'])], rango: true }; }
  if (p.g.km) return tam(lo) === tam(hi) ? r : { l: T.f.diaD(a, b), b: T.f.diaDB(a, b), c: [T.f.cvMargen(T.ui['cv.var'], e), e], rango: true };
  if (!p.medida) return r;
  const ab = x - lo, ar = hi - x, m = tamPm(x, Math.max(ab, ar));
  if (!m) return r;
  /* un margen igual hacia los dos lados se escribe con «±»; uno que no lo es, con sus dos extremos */
  if (Math.abs(ab - ar) > 1e-6 * x) return { l: T.f.margenD(a, b), b: T.f.margenDB(a, b), c: [T.f.cvMargen(e, T.ui['cv.med']), e], rango: true };
  const mm = T.f.masMenos(m[3]), l = T.f.pm(m[0], m[1], m[2]); return { l, b: l, c: [T.f.cvMargen(mm, T.ui['cv.med']), mm], rango: false };
}
/* </cuentas> */

/* ---------- estado ---------- */
/* Lo que guarda la página son casillas. i, la de la distancia, que es la misma en las tres salas. Sala 2: cosa, lo que se
   mira; justo, si el espejo es el que hace falta para distinguirlo desde ahí, y d, la casilla del espejo cuando no lo es.
   suc, el suceso cuya luz se sigue: lo pone un enlace (#luz&suceso=luna69, el de su ficha en «Hace cuánto») y lo quita mover
   la regla. mio, lo que había al abrir el recorrido; hash y todo, lo que dice la dirección y lo que se guarda con ella;
   dicho, lo último que se ha dicho en voz alta, o está por decir. */
const S = {
  W: 1, H: 1, mob: false, low: false, vista: VISTAS[0],
  i: CAS[INICIAL.lugar], suc: null, cosa: INICIAL.cosa, justo: INICIAL.justo, d: MIRADA.casilla(INICIAL.d, ESPEJOS),
  paso: -1, mio: null, dirty: true, guardar: 0, listo: false, hash: null, todo: null, voz: 0, dicho: '',
  cajas: [0, 0], remide: 0,                 /* dónde acababa la cabecera y empezaba el pie en la última medida */
};
/* lo que se deduce del estado: A, dónde se está y qué Tierra llega; E, lo que da el espejo; P, qué pasa allí con cada
   señal; R, lo que se escribe en el dibujo */
const D = { A: null, E: null, P: null, R: null };
const G = { top: 0, bot: 1, xL: 0, xR: 1 };          /* el hueco entre la cabecera y el pie */
const L = { luz: null, espejo: null, punto: null };  /* dónde va cada cosa del dibujo */
const V = { x: 0, m: 0 };                            /* por dónde va la regla que se ve mientras se desliza hacia su sitio (x) y el botón del espejo (m) */

/* ---------- modelo ---------- */
/* Dónde se está. En la casilla de un lugar, su distancia y los años que ha viajado la luz que llega, con su margen; en
   las demás, la distancia que marca la casilla y los años que da el modelo del universo. sin: más allá de donde va hoy la
   luz del nacimiento del sistema solar, donde no ha llegado nada de la Tierra. */
function aqui() {
  const p = EN[S.i] ? DE[EN[S.i]] : null; let A;
  if (p) A = { p, d: p.d, dlo: p.dlo, dhi: p.dhi, t: p.t, tlo: p.tlo, thi: p.thi };
  else { const d = 10 ** MIRADA.enCasilla(S.i, REGLA), t = K.tDeD(d); A = { p: null, d, dlo: d, dhi: d, t, tlo: t, thi: t }; }
  A.lx = L10(A.d); A.sin = A.d > SOL.d * 1.0001; A.nunca = A.d > K.sucesos;
  A.modelo = p ? p.modelo : sig(A.t, 3) !== sig(A.d, 3);
  /* z: lo que el universo se ha estirado mientras venía la luz, que cuenta en el espejo de la sala 2. Sale del modelo, en
     los lugares que salen de él y en la regla; en un lugar con la distancia medida no se descuenta (nota «estiron») */
  A.z = p ? p.g.z || 0 : K.zDeD(A.d);
  return A;
}
/* la distancia de un lugar como se escribe: l, con su margen o sus dos extremos; c, sola */
function distancias(p) {
  const g = p.g, c = dist(p.d);
  if (g.km) return { l: p.centro ? c : T.f.entre(...(([a, b]) => [a, T.f.luzDe(b)])(ratos(p.dlo * ANO, p.dhi * ANO))), c: p.centro ? c : null };
  if (p.medida && !p.otra) { const m = conMargen(p.d, p.d - p.dlo, p.dhi - p.d, 'ly'); return { l: T.f.pm(m.v, m.ab, m.u), c, m: m.ab + ' ' + m.u }; }
  if (p.otra) return { l: T.f.cvDeb(c, dist(p.otra.d)), c };
  return { l: c, c };
}
/* Qué pasa allí con la luz de cada suceso: dentro, los que caen en el margen de la distancia (o, en una casilla sin margen,
   en la casilla); ya, el último cuya luz ha pasado entera; aun, el siguiente en llegar. k: el suceso cuya luz se sigue
   (S.suc), que va el primero de los de dentro; su casilla puede ser la de un lugar con un margen más estrecho que ella, y
   entonces su luz puede no haber llegado aún (lado −1) o haber pasado ya entera (lado 1). */
function llegadas(A) {
  const h = REGLA.paso / 2, a = A.p ? L10(A.dlo) : A.lx - h, b = A.p ? L10(A.dhi) : A.lx + h, k = SUCD[S.suc] || null;
  const dentro = SUC.filter(e => e.lj <= b && e.lv >= a).sort((x, y) => (y === k) - (x === k) || x.prio - y.prio || Math.abs(x.lx - A.lx) - Math.abs(y.lx - A.lx));
  return { dentro, ya: SUC.find(e => e.lj > b) || null, aun: [...SUC].reverse().find(e => e.lv < a) || null, k, lado: !k || dentro[0] === k ? 0 : k.lj > b ? 1 : -1 };
}
/* Lo que da el espejo elegido desde donde se está, con lo que el universo se ha estirado por el camino (A.z). j: el justo
   para lo que se mira (jT, para ver redonda la Tierra; jC, para separar el detalle). El justo y los espejos con nombre son dueños de su casilla: en ella el diámetro es el suyo. Dm,
   el diámetro; r, lo que separa; n, cuántas veces cabe eso en lo que se mira; fot, los fotones de toda la Tierra que recoge
   cada segundo; campo, lo que abarca la ventana del dibujo de lado a lado: lo que se mira con algo de aire alrededor o, si
   el espejo lo emborrona más, cinco veces lo que separa. Va aquí, y no en el dibujo, porque también lo dice el texto de
   quien no lo ve, que se escribe antes de pintar: tomado del dibujo, decía la ventana de la escena anterior. */
function espejo(A) {
  /* donde aún no hay Tierra que mirar, el justo se queda en el del último sitio donde la hay: no hay nada que separar */
  const q = A.sin ? SIN : A, dm = q.d * AL, z = q.z, tierra = S.cosa === 'tierra', obj = TAM[S.cosa], sep = tierra ? TAM.tierra : LUZ.detalle;
  const jT = MIRADA.espejo(TAM.tierra, dm, LUZ.onda, z), jC = MIRADA.espejo(LUZ.detalle, dm, LUZ.onda, z), j = tierra ? jT : jC, ij = MIRADA.casilla(L10(j), ESPEJOS);
  const cabe = Math.abs(MIRADA.enCasilla(ij, ESPEJOS) - L10(j)) <= ESPEJOS.paso;
  if (S.justo) S.d = ij;
  const es = S.justo || (cabe && S.d === ij), tel = es ? null : TEL_EN[S.d] || null, Dm = es ? j : tel ? tel.d : 10 ** MIRADA.enCasilla(S.d, ESPEJOS), r = MIRADA.separa(Dm, dm, LUZ.onda, z);
  const ref = [...REFS].reverse().find(q => q.s <= Dm * 1.12) || null;
  /* vale: la cuenta es para un espejo mucho menor que la distancia a lo que mira; con uno más ancho que ella, no se da */
  return { tierra, obj, sep, j, jT, jC, es, tel, Dm, r, n: obj / r, vale: Dm <= dm, fot: MIRADA.llegan(NFOT, Dm, dm, z), ref, veces: ref ? Dm / ref.s : 0, forma: MIRADA.espejo(LUZ.forma, dm, LUZ.onda, z),
    campo: Math.max((tierra ? 1.5 : 2.2) * obj, 5 * r) };
}
function derivar() {
  const A = D.A = aqui(); D.E = espejo(A);
  D.P = SEN.map(s => ({ s, v: MIRADA.veredicto(A.d, s) }));
  D.Q = llegadas(A); D.R = rotulos(A);
}
/* lo último de cada cambio es volver a medir de cero; con un mando cogido, al soltarlo (base-apriete.js) */
const medirDeCero = BASEAPRIETE(() => { if (S.listo) measure(); });
function recalc() { derivar(); S.dirty = true; pintar(); guardarLuego(); medirDeCero(); }

/* Lo que el dibujo de la sala 1 escribe de donde se está: lugar, la línea del sitio, de más larga a más corta; grande, la
   fecha; c, debajo, su margen o su nivel; F, la fecha con todo, para la lectura */
function rotulos(A) {
  const p = A.p, t = p ? T.lugares[p.id] : null, ds = p ? distancias(p) : null, R = { col: !p ? TINTA : p.g.c === 'deb' ? C_DEB : p.g.c === 'mod' ? C_MOD : C_LUGAR };
  if (!p) R.lugar = [T.f.cvLibre(dist(A.d))];
  else if (p.modelo && !p.g.borde) R.lugar = [T.f.cvLugarMod(t.n, ds.c), T.f.cvLugarMod(t.b, ds.c), t.n];
  else R.lugar = [T.f.cvLugar(t.n, ds.l), T.f.cvLugar(t.b, ds.l), ds.c ? T.f.cvLugar(t.n, ds.c) : '', ds.c ? T.f.cvLugar(t.b, ds.c) : '', t.n].filter(Boolean);
  R.ds = ds;
  if (A.sin) { R.grande = T.ui['cv.antes']; R.c = A.nunca ? [T.f.cvMargen(T.ui['cv.mod'], T.ui['cv.nunca']), T.ui['cv.mod']] : [T.ui['cv.mod']]; return R; }
  const g = p ? p.g : null, m = (A.thi - A.tlo) / 2;
  if (g && g.km) {
    const c = rato(A.t * ANO), [lo, hi] = ratos(A.tlo * ANO, A.thi * ANO);
    if (p.centro) { const s = T.f.fHace(c); R.F = { f: s[1], lo, hi, clase: 'varc' }; R.grande = s[0]; R.de = s[2]; R.c = [T.f.cvMargen(T.f.entre(lo, hi), T.ui['cv.var']), T.ui['cv.var']]; }
    else { const s = T.f.fHaceEntre(lo, hi); R.F = { f: s[1], clase: 'var' }; R.grande = s[0]; R.de = s[2]; R.c = [T.ui['cv.var']]; }
  } else if (g && g.dias != null) {
    const s = T.f.fHace(rato(A.t * ANO)), f = fechaLarga(g.fecha); R.F = { f: s[1], fecha: f, clase: 'fecha' }; R.grande = s[0]; R.de = s[2]; R.c = [T.f.cvFechado(f)];
  } else if (p && p.otra) {
    const a = fecha(p.d, (p.g.mas != null ? (p.g.mas + p.g.menos) / 2 : MIRADA.margen(p.g)[0]) * MIRADA.PC / AL), o = p.g.otra, b = fecha(p.otra.d, (o.mas != null ? (o.mas + o.menos) / 2 : MIRADA.margen(o)[0]) * MIRADA.PC / AL);
    R.F = { f: a.f, otra: b.f, og: b.g, clase: 'deb' }; R.grande = a.g; R.de = a.de; R.c = [T.f.cvOtra(b.g, T.ui['cv.deb']), T.ui['cv.deb']];
  } else if (p && p.medida) {
    const a = fecha(A.t, m, false, true); R.F = { ...a, clase: 'med' }; R.grande = a.g; R.de = a.de;
    R.c = a.m ? [T.f.cvMargen(T.f.masMenos(a.m), T.ui['cv.med']), T.f.masMenos(a.m)] : [T.ui['cv.med']];
  } else {
    const a = fecha(A.t, 0, true); R.F = { ...a, clase: A.modelo ? 'mod' : 'libre' }; R.grande = a.g; R.de = a.de; R.c = A.modelo ? [T.ui['cv.mod']] : [];
  }
  return R;
}

/* ---------- medidas ---------- */
/* Tres disposiciones, las mismas que en mirada-styles.css: baja (apaisada y con poco alto), en columna (estrecha) y en
   filas. Si aun así el dibujo se queda sin alto, la interfaz se aprieta por pasos: cada clase de APRIETO retira algo más
   (mirada-styles.css dice qué) y se aplica cuando al dibujo le quedan menos píxeles de los que la acompañan: los primeros,
   en columna; los segundos, en las otras dos. La lectura tiene el alto fijo en cada paso, así que mover un mando no cambia
   el tamaño del dibujo. En la disposición baja la cartela del recorrido no va encima del dibujo sino a su derecha, en una
   columna que llega hasta el pie (--pie), y el dibujo acaba donde ella empieza. Los márgenes del dibujo salen de los de la
   cabecera, que ya cuentan con la zona segura de las pantallas con muesca. */
const cv = $('#scene'), ctx = cv.getContext('2d'), stage = $('#stage'), dock = $('#dock'), arriba = $('.arriba'), cartela = $('#cartela');
const APRIETO = [['ap1', 270, 190], ['ap2', 236, 160], ['ap3', 200, 140], ['ap4', 150, 120]];
let dpr = 1;
/* Las tres pestañas se juntan por pasos, midiendo: si no caben en un renglón, j1 las pone más prietas y j2 deja en su
   número las de las salas que no se ven (mirada-styles.css). Solo se pone el paso que hace falta. */
const banda = $('.banda'), salasEl = $('.salas');
function juntar() {
  root.classList.remove('j1', 'j2');
  const tope = () => banda.getBoundingClientRect().right - (parseFloat(getComputedStyle(banda).paddingRight) || 0) + .5;
  for (const c of ['j1', 'j2']) { if (salasEl.getBoundingClientRect().right <= tope()) break; root.classList.add(c); }
}
function measure(apretar) {
  S.W = innerWidth; S.H = innerHeight; S.low = S.H < 560 && S.W > S.H; S.mob = S.W <= 760 && !S.low;
  root.classList.toggle('low', S.low); if (apretar !== true) { root.classList.remove(...APRIETO.map(a => a[0])); juntar(); escribir(frases); }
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
  if (hint) { const o = L.luz; hint.style.top = Math.max(G.top + 4, o.yTop - 44) + 'px'; hint.dataset.evita = [G.xL, o.yEje - 12, G.xR, o.yEje + 13].map(Math.round).join(); }
  if (apretar !== true) aLaVista();      /* la fila de botones puede haberse estrechado */
  S.dirty = true;
}
/* Reparte el hueco.
   Sala 1: la regla va abajo, con su eje en yEje: por encima, los lugares (filasL filas de nombres); por debajo, los sucesos
   (filasS) y, si cabe, las marcas de la escala; lo de arriba, hasta yTop, es para el titular. ppd: píxeles por cada diez
   veces más lejos.
   Sala 2: la ventana (de diámetro dv, con centro en vx, vy), las cifras a su lado (desde nx, ny, con nw de ancho) y la regla
   de espejos, de rx0 a rx1 a la altura ry: debajo de todo o, si la pantalla es baja, a la derecha.
   Sala 3: una fila por señal, de x0 a x1, con su nombre a la izquierda (lado) o encima; arriba, el sitio elegido y los
   lugares; abajo, la escala y, si tiene sitio, la leyenda de los trazos (ley). */
function disponer() {
  const w = G.xR - G.xL, h = G.bot - G.top, baja = h < 230, xc = Math.round(G.xL + w / 2);
  {
    const filasL = baja ? 1 : 2, filasS = h < 300 ? 1 : 2, escala = h >= 180, ley = h >= 340, bajo = (escala ? 17 : 2) + filasS * 15 + 13;
    const yEje = Math.min(Math.round(G.bot - bajo), h >= 440 ? Math.round(G.top + h * .7) : Infinity), yTop = yEje - 14 - filasL * 16 - (ley ? 18 : filasL < 2 ? 10 : 2);      /* en una pantalla alta, la regla no se queda en el fondo */
    L.luz = { xc, ppd: clamp(w / 4.6, 70, 190), yEje, yTop, yBase: yEje + bajo, filasL, filasS, escala, ley, baja };
  }
  {
    const lado = baja && w >= 520, corta = !lado && h < 215, ancha = !lado && w >= 860; let dv, vx, vy, nx, ny, nw, rx0, rx1, ry, filasR;
    if (lado) { dv = Math.max(56, h - 6); vx = G.xL + dv / 2; vy = G.top + dv / 2; nx = G.xL + dv + 14; ny = G.top + 12; nw = Math.min(200, w * .3); rx0 = nx + nw + 18; rx1 = G.xR - 6; ry = Math.round(G.top + h * .56); filasR = 1; }
    else {
      const hr = corta ? 60 : 82; dv = Math.max(56, Math.min(h - hr - 8, ancha ? 330 : w * .46)); vx = ancha ? xc - dv / 2 - 160 : G.xL + dv / 2; vy = G.top + dv / 2;
      nx = vx + dv / 2 + (ancha ? 34 : 14); ny = G.top + Math.max(13, dv * .1); nw = Math.min(G.xR - nx, 340); rx0 = G.xL + 8; rx1 = G.xR - 8; ry = Math.round(G.bot - (corta ? 22 : 36)); filasR = corta ? 1 : 2;
    }
    L.espejo = { dv, vx, vy, nx, ny, nw, rx0, rx1, ry, filasR, baja: lado, corta, ancha };
  }
  {
    /* La leyenda pide un renglón más al pie. Lo tiene si cabe a lo ancho y si las filas, que pueden quedar algo más bajas,
       siguen puestas igual: con el nombre en su sitio y, donde lo llevaban, con su veredicto escrito. Si no, el pie se
       queda como estaba, y lo que dice cada trazo lo cuentan la ayuda y, de cada sitio, la lectura. */
    const n = SEN.length, cab = 50, filas = pie => { const alto = clamp((h - cab - pie) / n, 13, 46), lado = w >= 620 || alto < 27; return { pie, alto, lado, dos: !lado || alto >= 28 }; };
    const sin = filas(h >= 200 ? 30 : 16), con = filas(sin.pie + LEY.alto), cabe = sin.pie >= 30 && con.lado === sin.lado && con.dos === sin.dos ? leyenda(w - 4) : null;
    const { pie, alto, lado } = cabe ? con : sin, cw = lado ? Math.min(206, w * .3) : 0, y0 = G.top + cab + Math.max(0, (h - cab - pie - alto * n) / 2);
    L.punto = { x0: G.xL + cw + (lado ? 10 : 6), x1: G.xR - 8, y0, alto, lado, cw, pie, ley: cabe, yFin: y0 + alto * n };
  }
}

/* ---------- dibujo ---------- */
let puestos = [], CAJAS = [];                    /* los rótulos que ya lleva escritos el fotograma, y los que se pueden tocar */
const fuente = (px, peso, display) => { ctx.font = `${peso || 500} ${px}px ${display ? FD : FT}`; };
const ancho = s => ctx.measureText(s).width;
function punto(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function linea(x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
/* Un rótulo se escribe solo si cabe entero en su zona (z: x0, y0, x1, y1; si no se dice, el hueco del dibujo) y no pisa
   a otro; devuelve si lo ha escrito. prueba: solo lo mira. fondo: con el dibujo tapado por debajo */
function escribe(s, x, y, o) {
  o = o || {}; const px = o.px || 12; fuente(px, o.peso, o.display);
  const w = ancho(s), x0 = o.al === 'right' ? x - w : o.al === 'center' ? x - w / 2 : x, c = [x0 - 2, y - px * .86, x0 + w + 2, y + px * .28];
  const z = o.zona || [G.xL, G.top, G.xR, G.bot];
  if (!s || c[0] < z[0] - .5 || c[2] > z[2] + .5 || c[1] < z[1] - .5 || c[3] > z[3] + .5) return false;
  if (puestos.some(q => c[0] < q[2] && q[0] < c[2] && c[1] < q[3] && q[1] < c[3])) return false;
  if (o.prueba) return true;
  if (o.fondo) { ctx.fillStyle = FONDO; ctx.fillRect(x0 - 3, y - px + 1, w + 6, px + 4); }
  ctx.fillStyle = o.col || TINTA; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x0, y);
  puestos.push(c); return true;
}
/* de una lista que va de más larga a más corta, la primera que se deja escribir */
const escribeUna = (l, x, y, o) => l.some(s => escribe(s, x, y, o));
/* La cifra grande de la escena: siempre se escribe, con el cuerpo más grande, hasta px, con el que cabe en w. Devuelve el
   cuerpo con el que la ha escrito. */
function cifra(s, x, y, px, w, col, al) {
  fuente(px, 800, true); const a = ancho(s); if (a > w) px = Math.max(13, Math.floor(px * w / a));
  fuente(px, 800, true); const an = ancho(s), x0 = al === 'center' ? x - an / 2 : x;
  ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x0, y + px * .8);
  puestos.push([x0 - 2, y, x0 + an + 2, y + px * .92]); return px;
}
/* Un rótulo junto a su marca, en x: centrado en ella si cabe y, si no, arrimado al borde de su zona; en la primera fila
   (ys) en la que no pisa a otro. Si se escribe y lleva a algún sitio (i, una casilla), se puede tocar. */
function rotulo(s, x, ys, o, i) {
  fuente(o.px, o.peso); const w = ancho(s), z = o.zona, x0 = clamp(x - w / 2, z[0] + 2, z[2] - w - 2);
  if (w > z[2] - z[0] - 4 || Math.abs(x0 + w / 2 - x) > w / 2 + 8) return false;
  for (const y of ys) if (escribe(s, x0, y, o)) { if (i != null) CAJAS.push({ c: [x0 - 6, y - o.px - 5, x0 + w + 6, y + 7], i }); return true; }
  return false;
}
const marca = (x, y, col) => { punto(x, y, 6.5, FONDO); punto(x, y, 4.5, col); };

/* Sala 1: la regla de dos caras, que se desliza bajo una línea quieta. Arriba, lo que llega al sitio de la línea. */
function dibLuz() {
  const o = L.luz, A = D.A, R = D.R, k = D.Q.k, { xL, xR } = G, { xc, yEje, yTop } = o, X = lx => xc + (lx - V.x) * o.ppd, w = xR - xL;
  /* el titular: el sitio, qué llega y su margen o su nivel */
  const hh = yTop - G.top, conB = hh >= 150, px0 = Math.round(clamp(hh * .19, 19, S.mob ? 32 : 46)), z = [xL, G.top, xR, yTop + 2];
  let y = G.top + Math.max(0, (hh - (20 + (conB ? 18 : 0) + px0 + 24)) / 2) + 14;
  escribeUna(R.lugar, xc, y, { px: 13.5, peso: 600, col: R.col, al: 'center', zona: z }); y += conB ? 20 : 5;
  if (conB) { escribe(A.sin ? T.ui['cv.nada'] : T.f.cvAqui(R.de), xc, y, { px: 12.5, col: TENUE, al: 'center', zona: z }); y += 5; }
  const px = cifra(R.grande, xc, y, A.sin ? Math.round(px0 * .62) : px0, w - 6, TINTA, 'center'); y += px + 19;
  escribeUna(R.c, xc, y, { px: 12.5, col: TENUE, al: 'center', zona: z });
  /* el final de la regla: desde donde va la luz del nacimiento del sistema solar no hay Tierra que ver */
  const xs = X(SOL.lx), xh = X(L10(K.sucesos)), xb = X(L10(K.borde)), fin = Math.min(xR, xb);
  ctx.lineWidth = 1; ctx.strokeStyle = LINEA; linea(xL, yEje + .5, fin, yEje + .5);
  if (xs < xR) { ctx.fillStyle = 'rgba(196,166,255,.09)'; ctx.fillRect(Math.max(xL, xs), yEje - 12, fin - Math.max(xL, xs), 24); }
  if (xh < xR) { ctx.fillStyle = 'rgba(196,166,255,.11)'; ctx.fillRect(Math.max(xL, xh), yEje - 12, fin - Math.max(xL, xh), 24); }
  ctx.strokeStyle = 'rgba(196,166,255,.75)'; ctx.setLineDash([3, 3]);
  for (const q of [xs, xh, xb]) if (q > xL + 3 && q < xR - 3) linea(Math.round(q) + .5, yEje - 13, Math.round(q) + .5, yEje + 13);
  ctx.setLineDash([]);
  /* la escala */
  ctx.strokeStyle = MARCA;
  const marcas = MARCAS.map(([lx, s]) => ({ x: X(lx), s, lx })).filter(m => m.x > xL - 2 && m.x < xR + 2);
  for (const m of marcas) linea(Math.round(m.x) + .5, yEje - 3, Math.round(m.x) + .5, yEje + 4);
  /* la línea quieta */
  ctx.strokeStyle = TINTA; ctx.lineWidth = 1.5; linea(xc, yTop + 8, xc, yEje + 12);
  ctx.fillStyle = TINTA; ctx.beginPath(); ctx.moveTo(xc - 5, yTop + 1); ctx.lineTo(xc + 5, yTop + 1); ctx.lineTo(xc, yTop + 8); ctx.closePath(); ctx.fill();
  /* los lugares, por encima: una barra tan ancha como el margen de su distancia */
  const zl = [xL, yTop + 2, xR, yEje - 11], ysL = Array.from({ length: o.filasL }, (_, k) => yEje - 18 - k * 16), lug = [];
  for (const p of LUG) {
    const a = X(p.llo), b = X(p.lhi), x = X(p.lx); if (b < xL - 40 || a > xR + 40) continue;
    const col = p.g.c === 'deb' ? C_DEB : p.g.c === 'mod' ? C_MOD : C_LUGAR, es = A.p === p, a0 = Math.max(xL, Math.min(a, x - 1.5)), a1 = Math.min(xR, Math.max(b, x + 1.5));
    ctx.fillStyle = col; ctx.globalAlpha = es ? .95 : .55;
    if (a1 > a0) { ctx.beginPath(); ctx.roundRect(a0, yEje - 9, a1 - a0, 6, 3); ctx.fill(); }
    ctx.globalAlpha = 1; if (x >= xL && x <= xR) punto(x, yEje - 6, es ? 4.5 : 3.2, col);
    lug.push({ p, x: clamp(x, a0, a1), es, col });
  }
  lug.sort((a, b) => (b.es - a.es) || Math.abs(a.p.lx - V.x) - Math.abs(b.p.lx - V.x));
  for (const q of lug) {
    rotulo(T.lugares[q.p.id].n, q.x, ysL, { px: 12, peso: q.es ? 700 : 500, col: q.es ? TINTA : q.col, zona: zl, fondo: q.es }, q.p.i);
    if (q.es) puestos.push([xc - 5, zl[1], xc + 5, zl[3]]);      /* los demás no se escriben encima de la línea */
  }
  if (!A.p) puestos.push([xc - 5, zl[1], xc + 5, zl[3]]);
  /* los sucesos, por debajo: una banda tan ancha como el margen de su fecha, donde va hoy su luz. El que se sigue (k) va
     más marcado, y su nombre, el primero y como el del lugar en que se está */
  const yS0 = yEje + 25, zs = [xL, yEje + 12, xR, yS0 + (o.filasS - 1) * 15 + 5], ysS = Array.from({ length: o.filasS }, (_, k) => yS0 + k * 15), suc = [];
  ctx.fillStyle = C_SUCESO;
  for (const e of SUC) {
    const a = X(e.lj), b = X(e.lv), x = X(e.lx); if (b < xL - 40 || a > xR + 40) continue;
    const a0 = Math.max(xL, Math.min(a, x - 1)), a1 = Math.min(xR, Math.max(b, x + 1));
    ctx.globalAlpha = e === k ? 1 : .7; if (a1 > a0) ctx.fillRect(a0, yEje + 4, a1 - a0, 6); ctx.globalAlpha = 1;
    suc.push({ e, x: clamp(x, a0, a1), es: e === k, pr: e.prio * 10 + Math.abs(e.lx - V.x) });
  }
  suc.sort((a, b) => (b.es - a.es) || a.pr - b.pr);
  const nombre = q => rotulo(q.e.n, q.x, ysS, { px: 11.5, peso: q.es ? 700 : 500, col: q.es ? TINTA : C_SUCESO, zona: zs }, q.e.i);
  if (suc.length && suc[0].es) nombre(suc.shift());      /* antes que nada de esa cara: a quien llega por su enlace no se le queda sin escribir, ni con una sola fila */
  if (xh > xL + 2 && xh < xR - 2) escribeUna([T.ui['cv.hasta'], T.ui['cv.hasta.c']].map(s => s), 0, 0, { prueba: true }), rotulo(T.ui['cv.hasta'], xh, ysS, { px: 11.5, col: C_MOD, zona: zs }, Math.min(TOPE, MIRADA.casilla(L10(K.sucesos), REGLA))) || rotulo(T.ui['cv.hasta.c'], xh, ysS, { px: 11.5, col: C_MOD, zona: zs }, Math.min(TOPE, MIRADA.casilla(L10(K.sucesos), REGLA)));
  for (const q of suc) nombre(q);
  /* las cifras de la escala, las más cercanas a la línea primero; y qué es cada cara de la regla */
  if (o.escala) for (const m of marcas.sort((a, b) => Math.abs(a.lx - V.x) - Math.abs(b.lx - V.x))) escribe(m.s, m.x, o.yBase - 4, { px: 10.5, col: 'rgba(153,162,204,.78)', al: 'center' });
  if (o.ley) {      /* qué es cada cara: los lugares, a un lado de la línea; los sucesos, al otro */
    const yl = yTop + 14;
    if (escribe(T.ui['cv.lugares'], xL + 12, yl, { px: 10.5, col: TENUE, zona: zl })) punto(xL + 5, yl - 4, 3.2, C_LUGAR);
    for (const t of [T.ui['cv.sucesos'], T.ui['cv.sucesos.c']]) { fuente(10.5); const wt = ancho(t); if (escribe(t, xR - 2, yl, { px: 10.5, col: TENUE, al: 'right', zona: zl })) { ctx.fillStyle = C_SUCESO; ctx.fillRect(xR - wt - 14, yl - 7.5, 7, 7); break; } }
  }
}

/* ---------- sala 2: lo que daría el espejo ---------- */
/* La ventana se pinta aparte, en un lienzo pequeño, y solo cuando cambia: lo que se mira, a su tamaño, emborronado con una
   mancha del ancho de lo que el espejo separa (una gaussiana en vez de la figura de difracción, que tiene anillos), y con la
   exposición ajustada sola: lo más brillante, casi blanco. Si lo que se mira no llega a dos puntos del lienzo, es un punto
   de luz con su mancha. */
const VN = 168, vcan = document.createElement('canvas'); vcan.width = vcan.height = VN;
const vctx = vcan.getContext('2d', { willReadFrequently: true });
let vClave = ''; const tierras = {};
/* la Tierra de «La misma Luna», de frente y de día; lisa, sin continentes, para la luz de cuando estaban en otro sitio */
function tierraDe(lisa) {
  const k = lisa ? 'lisa' : 'hoy'; if (tierras[k]) return tierras[k];
  const n = 128, mask = lisa ? { w: 2, h: 1, data: new Uint8Array(2) } : RENDER.landMask(LAND, 720), rad = Math.PI / 180, lon = 10 * rad, lat = 22 * rad;
  const fr = [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)], ri = [-Math.sin(lon), Math.cos(lon), 0];
  const up = [fr[1] * ri[2] - fr[2] * ri[1], fr[2] * ri[0] - fr[0] * ri[2], fr[0] * ri[1] - fr[1] * ri[0]];
  const sl = lon - 28 * rad, sb = 12 * rad, sun = [Math.cos(sb) * Math.cos(sl), Math.cos(sb) * Math.sin(sl), Math.sin(sb)];
  const im = RENDER.earthDisc(n, { right: ri, up, front: fr, sun }, mask), c = document.createElement('canvas'); c.width = c.height = n;
  c.getContext('2d').putImageData(new ImageData(im.data, n, n), 0, 0); return tierras[k] = c;
}
/* Algo de 12 m, de perfil: la silueta de un tiranosaurio, que es lo que mide eso en «Órdenes de magnitud». Dibujo propio,
   en centésimas de su largo. */
const SILUETA = [[0, 46], [10, 43], [20, 41], [30, 38], [38, 33], [44, 27], [50, 22], [58, 19], [66, 13], [72, 6], [80, 3], [90, 4], [97, 9], [100, 15], [96, 20], [88, 22], [82, 21], [79, 26], [77, 33], [73, 40], [70, 46], [69, 60], [72, 76], [78, 78], [78, 81], [66, 81], [63, 62], [58, 52], [52, 56], [50, 70], [54, 78], [59, 80], [59, 83], [46, 83], [44, 66], [40, 54], [30, 50], [18, 49], [8, 48]];
function pintaCosa(g, x, y, largo) {
  const k = largo / 100; g.fillStyle = '#e9e4d2'; g.beginPath();
  SILUETA.forEach((p, i) => { const px = x - largo / 2 + p[0] * k, py = y - 42 * k + p[1] * k; if (i) g.lineTo(px, py); else g.moveTo(px, py); });
  g.closePath(); g.fill(); g.fillRect(x - largo / 2 + 60 * k, y - 42 * k + 44 * k, 7 * k, 3 * k);
}
function ventana(E, A) {
  const campo = E.campo, sg = .35 * E.r / campo * VN, px = E.obj / campo * VN, lisa = A.thi > LUZ.continentes;
  const clave = [S.cosa, lisa, sg.toFixed(2), px.toFixed(1), A.sin, E.vale].join('|');
  if (clave === vClave) return; vClave = clave;
  vctx.setTransform(1, 0, 0, 1, 0, 0); vctx.fillStyle = '#000'; vctx.fillRect(0, 0, VN, VN);
  if (A.sin || !E.vale) return;
  const c = VN / 2, esPunto = px < 2.2;
  if (!esPunto) { if (E.tierra) { vctx.imageSmoothingEnabled = true; vctx.drawImage(tierraDe(lisa), c - px / 2, c - px / 2, px, px); } else pintaCosa(vctx, c, c, px); }
  const im = vctx.getImageData(0, 0, VN, VN), d = im.data, n = VN * VN, buf = [new Float32Array(n), new Float32Array(n), new Float32Array(n)], tmp = new Float32Array(n);
  if (esPunto) { const col = E.tierra ? [120, 150, 200] : [233, 228, 210], i = c * VN + c; for (let k = 0; k < 3; k++) buf[k][i] = col[k] * Math.max(px * px, 1e-9); }
  else for (let i = 0; i < n; i++) { buf[0][i] = d[i * 4]; buf[1][i] = d[i * 4 + 1]; buf[2][i] = d[i * 4 + 2]; }
  if (sg > .3) {
    const r = Math.ceil(3 * sg), k = new Float32Array(2 * r + 1); let s = 0;
    for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-i * i / (2 * sg * sg)); s += k[i + r]; }
    for (let i = 0; i <= 2 * r; i++) k[i] /= s;
    for (const b of buf) {
      for (let y = 0; y < VN; y++) for (let x = 0; x < VN; x++) { let a = 0; for (let j = -r; j <= r; j++) { const q = x + j; if (q >= 0 && q < VN) a += b[y * VN + q] * k[j + r]; } tmp[y * VN + x] = a; }
      for (let y = 0; y < VN; y++) for (let x = 0; x < VN; x++) { let a = 0; for (let j = -r; j <= r; j++) { const q = y + j; if (q >= 0 && q < VN) a += tmp[q * VN + x] * k[j + r]; } b[y * VN + x] = a; }
    }
  }
  let mx = 0; for (const b of buf) for (let i = 0; i < n; i++) if (b[i] > mx) mx = b[i];
  const g = mx > 0 ? 238 / mx : 0;
  for (let i = 0; i < n; i++) { d[i * 4] = buf[0][i] * g; d[i * 4 + 1] = buf[1][i] * g; d[i * 4 + 2] = buf[2][i] * g; d[i * 4 + 3] = 255; }
  vctx.putImageData(im, 0, 0);
}
const Xm = v => L.espejo.rx0 + (v - ESPEJOS.min) / (ESPEJOS.max - ESPEJOS.min) * (L.espejo.rx1 - L.espejo.rx0);
function dibEspejo() {
  const o = L.espejo, E = D.E, A = D.A, { dv, vx, vy, nx, nw, rx0, rx1, ry } = o;
  ventana(E, A);
  ctx.save(); ctx.beginPath(); ctx.arc(vx, vy, dv / 2, 0, TAU); ctx.clip(); ctx.imageSmoothingEnabled = true; ctx.drawImage(vcan, vx - dv / 2, vy - dv / 2, dv, dv); ctx.restore();
  ctx.strokeStyle = 'rgba(238,240,255,.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(vx, vy, dv / 2, 0, TAU); ctx.stroke();
  const pxObj = E.obj / E.campo * dv, hay = !A.sin && E.vale;
  if (hay && pxObj < dv * .2) { ctx.strokeStyle = C_LUGAR; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(vx, vy, Math.max(1.2, pxObj / 2), 0, TAU); ctx.stroke(); }      /* el tamaño de verdad de lo que se mira, dentro de su mancha */
  /* sin Tierra que mirar, lo dice la ventana, con quién lo dice: el modelo. Lo que no quepa en ella va con las cifras */
  const enV = { px: 12, col: TENUE, al: 'center', zona: [vx - dv / 2, vy - dv / 2, vx + dv / 2, vy + dv / 2] }, MOD = [T.ui['cv.mod'], T.ui['cv.mod.c']];
  let sinT = false, sinM = false;
  if (A.sin) { sinT = escribe(T.ui['cv.sintierra'], vx, vy - 4, enV); sinM = sinT && escribeUna(MOD, vx, vy + 13, enV); }
  else if (!hay) escribeUna([T.ui['cv.novale'], T.ui['cv.novale.c']], vx, vy + 4, enV);
  /* las cifras: el espejo, con su nivel y con lo que hereda de la distancia; lo que separa, y la luz que recoge */
  const zn = [nx - 2, G.top, Math.min(G.xR, nx + nw), o.baja ? G.bot : ry - 34], yFin = zn[3]; let y = o.ny;
  escribe(T.ui['cv.espejo'], nx, y, { px: 12, col: TENUE, zona: zn }); y += 4;
  const px = cifra(tam(E.Dm), nx, y, o.baja || o.corta ? 22 : o.ancha ? 40 : 28, zn[2] - nx - 2, TINTA); y += px + 13;
  const nota = { px: 11.5, col: TENUE, zona: zn }, J = conD(E.es ? E.Dm : E.r, A), varia = !E.es && J.rango;
  if (A.sin) { if (!sinT) { escribe(T.ui['cv.sintierra'], nx, y, nota); y += 15; } if (!sinM) escribeUna(MOD, nx, y, nota); }
  else {
    escribeUna(E.vale ? [T.ui['cv.calc']] : [T.ui['cv.ancho'], T.ui['cv.ancho.c']], nx, y, nota);
    if (E.vale && A.modelo) { y += 15; escribeUna(MOD, nx, y, nota); }
    if (E.vale && E.es && J.c) { y += 15; escribeUna(J.c, nx, y, nota); }
  }
  y += o.corta ? 18 : 22;
  /* Un rótulo y, debajo, su cifra y, si lo lleva, el renglón que dice lo que la cifra no sabe (c): van todos o ninguno. El
     rótulo y ese renglón, los más largos que quepan */
  const par = (a, b, c) => {
    if (y + 16 + (c ? 15 : 0) > yFin) return;
    const r = a.find(t => escribe(t, nx, y, { px: 11.5, col: TENUE, zona: zn, prueba: true })), rc = c ? c.find(t => escribe(t, nx, y + 31, Object.assign({ prueba: true }, nota))) : '';
    if (!r || rc == null) return;
    escribe(r, nx, y, { px: 11.5, col: TENUE, zona: zn }); y += 16; escribe(b, nx, y, { px: 13.5, peso: 600, zona: zn }) || escribe(b, nx, y, { px: 12, peso: 600, zona: zn });
    if (c) { y += 15; escribe(rc, nx, y, nota); }
    y += o.corta ? 18 : 21;
  };
  if (E.vale && !A.sin) par([T.ui['cv.separa']], tam(E.r), E.es ? null : J.c);
  /* la luz, con dos cifras: de 1,5 fotones por segundo para arriba, cuántos; por debajo, cada cuánto llega uno */
  if (hay && !varia) E.fot >= 1.5 ? par([T.ui['cv.llega'], T.ui['cv.llega.c'], T.ui['cv.llega.cc']], F.fmtCount(sig(E.fot, 2)), [T.ui['cv.estimado']]) : par([T.ui['cv.uno'], T.ui['cv.uno.c']], rato(1 / E.fot, 2), [T.ui['cv.estimado']]);
  if (hay && y + 2 < yFin) escribe(T.f.cvVentana(tam(E.campo)), nx, y, { px: 11, col: TENUE, zona: zn });
  /* la regla de espejos: abajo, tamaños conocidos; arriba, los dos espejos justos; y el botón del elegido */
  const zr = [rx0 - 4, ry - 34, rx1 + 4, G.bot + 1];
  ctx.strokeStyle = LINEA; ctx.lineWidth = 1; linea(rx0, ry + .5, rx1, ry + .5);
  ctx.strokeStyle = MARCA;
  const ysR = Array.from({ length: o.filasR }, (_, k) => ry + 18 + k * 13), um = [{ v: E.jT, s: T.ui['cv.redonda'], sel: E.tierra }, { v: E.jC, s: T.f.cvSeparar(tam(LUZ.detalle)), sel: !E.tierra }];
  for (const u of A.sin ? [] : um.sort((a, b) => b.sel - a.sel)) {
    const x = clamp(Xm(L10(u.v)), rx0, rx1); ctx.fillStyle = u.sel ? C_LUGAR : 'rgba(255,209,102,.5)';
    ctx.beginPath(); ctx.moveTo(x, ry - 1); ctx.lineTo(x - 5, ry - 9); ctx.lineTo(x + 5, ry - 9); ctx.closePath(); ctx.fill();
    rotulo(u.s, x, [ry - 14, ry - 27].slice(0, o.filasR), { px: 11, peso: 600, col: u.sel ? C_LUGAR : 'rgba(255,209,102,.72)', zona: zr });
  }
  for (const t of TEL) { const x = Xm(L10(t.d)); linea(Math.round(x) + .5, ry - 5, Math.round(x) + .5, ry + 6); }
  for (const q of REFS) { const x = Xm(q.lx); linea(Math.round(x) + .5, ry, Math.round(x) + .5, ry + 6); }
  for (const q of [...REFS].sort((a, b) => a.pr - b.pr)) rotulo(TAMANOS[q.id].n, Xm(q.lx), ysR, { px: 10.5, col: 'rgba(153,162,204,.9)', zona: zr });
  marca(clamp(Xm(V.m), rx0, rx1), ry, TINTA);
}

/* ---------- sala 3: lo que delata un punto ---------- */
const Xp = lx => L.punto.x0 + (lx - REGLA.min) / (REGLA.max - REGLA.min) * (L.punto.x1 - L.punto.x0);
/* la señal de cada veredicto: llena, se notaría; con un punto dentro, llega pero demasiado débil; hueca, queda demasiado
   lejos; de trazos, aún no ha llegado */
function senalDe(x, y, v, col) {
  punto(x, y, 7, FONDO); ctx.lineWidth = 1.8; ctx.strokeStyle = col;
  if (v === 'si') { punto(x, y, 5, col); return; }
  if (v === 'aun') ctx.setLineDash([2.4, 2.4]);
  ctx.beginPath(); ctx.arc(x, y, 4.6, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  if (v === 'debil') punto(x, y, 1.8, col);
}
/* La leyenda: qué dice cada trazo de una barra, con las palabras de los veredictos. Lleno, hasta donde la señal ha llegado
   y se notaría; tenue, por donde llega demasiado débil; un contorno de trazos, donde se notaría y aún no ha llegado. Las
   muestras van en un color neutro, porque valen para las barras de radio y para las de luz. Va entera o no va: de la más
   larga a la más corta, la primera que cabe en un renglón de ancho w. */
const TRAZOS = ['si', 'debil', 'aun'], LEY = { alto: 16, px: 10.5, mu: 14, sep: 5, entre: 12, col: 'rgb(153,162,204)' };
function leyenda(w) {
  fuente(LEY.px);
  for (const c of ['', '.c']) {
    const ts = TRAZOS.map(v => T.ui['cv.' + v + c]), ws = ts.map(ancho), total = ws.reduce((a, b) => a + b, 0) + TRAZOS.length * (LEY.mu + LEY.sep) + (TRAZOS.length - 1) * LEY.entre;
    if (total <= w) return { ts, ws, total };
  }
  return null;
}
function muestra(x, yc, v) {
  const w = LEY.mu, h = 8;
  if (v === 'aun') { ctx.strokeStyle = LEY.col; ctx.lineWidth = 1; ctx.setLineDash([3, 2.5]); ctx.strokeRect(x + .5, yc - h / 2 + .5, w - 1, h - 1); ctx.setLineDash([]); return; }
  ctx.fillStyle = LEY.col; ctx.globalAlpha = v === 'si' ? .9 : .3; ctx.beginPath(); ctx.roundRect(x, yc - h / 2, w, h, v === 'si' ? 2 : 0); ctx.fill(); ctx.globalAlpha = 1;
}
function dibPunto() {
  const o = L.punto, A = D.A, R = D.R, { x0, x1, y0, alto } = o, n = SEN.length, xa = clamp(Xp(V.x), x0, x1), yFin = o.yFin;
  /* arriba: el sitio elegido y los lugares */
  const yLug = y0 - 9, yNom = Math.max(G.top + 13, y0 - 35), zc = [G.xL, G.top, G.xR, yLug - 5];
  R.lugar.some(s => rotulo(s, xa, [yNom], { px: 13, peso: 600, col: R.col, zona: zc }));
  ctx.strokeStyle = LINEA; ctx.lineWidth = 1; linea(x0, yLug + .5, x1, yLug + .5);
  for (const p of LUG) punto(Xp(p.lx), yLug, A.p === p ? 4 : 2.4, p.g.c === 'deb' ? C_DEB : p.g.c === 'mod' ? C_MOD : C_LUGAR);
  /* la línea del sitio y, de trazos, hasta dónde puede haber llegado una onda de radio */
  const xr = Xp(L10(RADIO_D));
  ctx.strokeStyle = 'rgba(255,154,106,.6)'; ctx.setLineDash([3, 3]); linea(Math.round(xr) + .5, y0 - 2, Math.round(xr) + .5, yFin + 3); ctx.setLineDash([]);
  ctx.strokeStyle = TINTA; ctx.lineWidth = 1.5; linea(xa, yLug - 5, xa, yFin + 3);
  /* una fila por señal */
  const bh = Math.min(11, alto * .34);
  SEN.forEach((s, k) => {
    const t = T.senales[s.id], v = D.P[k].v, col = s.clase === 'radio' ? C_RADIO : C_LUZ, yc = o.lado ? y0 + alto * (k + .5) : y0 + alto * k + Math.max(17, alto - bh - 5) + bh / 2;
    const xA = Xp(L10(s.alcance)), xF = isFinite(s.frente) ? Math.min(x1, Xp(L10(s.frente))) : null, lleno = xF === null ? xA : Math.min(xA, xF);
    ctx.fillStyle = col; ctx.globalAlpha = .9; ctx.beginPath(); ctx.roundRect(x0, yc - bh / 2, Math.max(2, lleno - x0), bh, 2); ctx.fill();
    if (xF !== null && xF > xA) {      /* llega más lejos de donde se notaría */
      const xV = s.visible ? Math.min(xF, Xp(L10(s.visible))) : xF;
      ctx.globalAlpha = .3; ctx.fillRect(xA, yc - bh / 2, xV - xA, bh); if (xF > xV) { ctx.globalAlpha = .15; ctx.fillRect(xV, yc - bh / 2, xF - xV, bh); }
    }
    ctx.globalAlpha = 1;
    if (xF !== null && xA > xF) { ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.setLineDash([3, 2.5]); ctx.strokeRect(xF + .5, yc - bh / 2 + .5, xA - xF - 1, bh - 1); ctx.setLineDash([]); }      /* se notaría más lejos de donde ha llegado */
    senalDe(xa, yc, v, col); puestos.push([xa - 7, yc - 6, xa + 7, yc + 6]);
    const dice = T.ui['cv.' + v];
    if (o.lado) {
      const zn = [G.xL, y0 + alto * k, x0 - 6, y0 + alto * (k + 1)], dos = alto >= 28;
      escribeUna([t.n, t.c], G.xL + 2, yc + (dos ? -2 : 4), { px: 12.5, peso: 600, zona: zn });
      if (dos) escribeUna([dice, T.ui['cv.' + v + '.c']], G.xL + 2, yc + 12, { px: 11, col: TENUE, zona: zn });
    } else {
      const yt = yc - bh / 2 - 5, zn = [G.xL, y0 + alto * k, G.xR, yc - bh / 2 - 1];
      if (escribeUna([t.n, t.c], x0 + 2, yt, { px: 12, peso: 600, zona: zn, fondo: true })) escribeUna([dice, T.ui['cv.' + v + '.c']], x1 - 2, yt, { px: 10.5, col: TENUE, al: 'right', zona: zn, fondo: true });
    }
  });
  /* abajo: la escala y qué dice cada trazo de una barra */
  if (o.pie >= 30) {
    ctx.strokeStyle = MARCA; ctx.lineWidth = 1;
    for (const [lx] of MARCAS) { const x = Math.round(Xp(lx)) + .5; linea(x, yFin + 3, x, yFin + 7); }
    const ye = yFin + 19, ze = [G.xL, yFin + 6, G.xR, G.bot + 1];
    for (const k of [4, 14, 10, 7, 0, 12, 8, 6, 2]) rotulo(MARCAS[k][1], Xp(MARCAS[k][0]), [ye], { px: 10.5, col: 'rgba(153,162,204,.78)', zona: ze });
  }
  if (o.ley) {      /* bajo las barras si cabe desde donde empiezan y, si no, desde el margen; se prueba sin pintar */
    const { ts, ws, total } = o.ley, yl = yFin + 20 + LEY.alto, zl = [G.xL, yFin + 24, G.xR, G.bot + 1], paso = LEY.mu + LEY.sep, opt = { px: LEY.px, col: TENUE, zona: zl };
    let x = x0 + total <= G.xR - 2 ? x0 : G.xL + 2; const xs = ws.map(a => { const r = x; x += paso + a + LEY.entre; return r; });
    if (ts.every((t, k) => escribe(t, xs[k] + paso, yl, Object.assign({ prueba: true }, opt)))) ts.forEach((t, k) => { escribe(t, xs[k] + paso, yl, opt); muestra(xs[k], yl - 3.5, TRAZOS[k]); });
  }
  const zt = [G.xL, yNom + 3, G.xR, y0 - 14], radio = [T.f.cvRadio(dist(RADIO_D)), T.f.cvRadioC(dist(RADIO_D))];
  escribeUna(radio, xr + 5, y0 - 18, { px: 10.5, col: C_RADIO, zona: zt }) || escribeUna(radio, xr - 5, y0 - 18, { px: 10.5, col: C_RADIO, al: 'right', zona: zt });
  escribeUna([T.ui['cv.publicado'], T.ui['cv.publicado.c']], G.xL + 2, y0 - 18, { px: 10.5, col: TENUE, zona: zt });
}
function draw() {
  ctx.clearRect(0, 0, S.W, S.H); puestos = []; CAJAS = [];
  if (S.vista === 'luz') dibLuz(); else if (S.vista === 'espejo') dibEspejo(); else dibPunto();
}

/* ---------- interfaz: controles y lectura ---------- */
const rX = $('#r-x'), rD = $('#r-d'), bCerca = $('#b-cerca'), bLejos = $('#b-lejos'), bJusto = $('#b-justo'), lecturaEl = $('#lectura');
let COSA_B = [], TEL_B = [];
/* una nota de «fuera de la pantalla»: su título, su nivel de certeza y su texto */
const nota = (n, z, d) => { const c = T.cert[z]; return `<article class="nota"><h3>${esc(prose(n))}</h3><span class="cz"><b>${esc(c[0])}</b>${esc(c[1])}</span><p>${esc(prose(d))}</p></article>`; };
/* La nota de un lugar: la cifra como la da su fuente, lo que la página hace con ella y de dónde sale. */
function notaLugar(p) {
  const g = p.g, t = T.lugares[g.id], al = c => T.f.pm(c.v, c.ab, c.u), s = [];
  const enPc = o => { const u = T.unidades[o.en[0] === 1e6 ? 'Mpc' : o.en[0] === 1e3 ? 'kpc' : 'pc'], f = v => F.num((v / o.en[0]).toFixed(o.en[1])), r = MIRADA.medida(o, HOY), c = conMargen(r[1], r[1] - r[0], r[2] - r[1], 'ly');
    if (o.mas != null) return T.f.nPcA(f(o.pc), f(o.mas), f(o.menos), u, dist(r[1]), dist(r[0]), dist(r[2]));
    return Array.isArray(o.e) ? T.f.nPc2(f(o.pc), f(o.e[0]), f(o.e[1]), u, al(c)) : T.f.nPc(f(o.pc), f(o.e), u, al(c)); };
  if (t.q) s.push(t.q);
  if (g.km) {
    const u = g.en[0] > 1 ? F.scaleOf(g.en[0], 'km')[1] : 'km', f = v => F.num((v / g.en[0]).toFixed(g.en[1])), [lo, hi] = ratos(p.dlo * ANO, p.dhi * ANO);
    s.push(p.centro ? T.f.nKmC(f(g.km[1]) + ' ' + u, f(g.km[0]), f(g.km[2]) + ' ' + u, rato(p.d * ANO), lo, hi) : T.f.nKm(f(g.km[0]), f(g.km[2]) + ' ' + u, lo, hi));
  } else if (g.dias != null) s.push(T.f.nDias(T.f.luzDe(F.withWord(g.dias, 'd')), fechaLarga(g.fecha)));
  else if (g.plx != null) {
    const f = v => F.num(v.toFixed(g.dec)), c = conMargen(p.d, p.d - p.dlo, p.dhi - p.d, 'ly');
    s.push(g.epoca != null ? T.f.nPlxHoy(f(g.plx), f(g.e), String(g.epoca), F.fmtSpeed(Math.abs(g.vr) * 1e3, 3), T.f.luzDe(rato(Math.abs(g.vr) * 1e3 * (HOY - g.epoca) * ANO / MIRADA.C, 2)), al(c)) : T.f.nPlx(f(g.plx), f(g.e), al(c)));
  } else if (g.pc != null) { s.push(enPc(g)); if (g.otra) s.push(g.otra.cita === g.cita ? T.f.nOtraSuya(enPc(g.otra)) : T.f.nOtra(T.citas[g.otra.cita], enPc(g.otra))); }
  else if (g.z != null) { const z = v => F.num(v.toFixed(g.dec)); s.push(g.zmas != null ? T.f.nZM(z(g.z), z(g.zmas), z(g.zmenos), anos(p.t), dist(p.d)) : T.f.nZ(z(g.z), anos(p.t), dist(p.d))); }
  else s.push(T.f.nBorde(anos(p.t), dist(p.d)));
  s.push(T.f.nFuente(T.citas[g.cita]));
  return nota(t.n, g.c, s.join(' '));
}
/* y la de una señal: su texto pide las cifras por su nombre */
function notaSenal(s) {
  const ox = s.suceso ? SUCD[s.suceso] : null, voy = DE.voyager;
  const c = { alcance: dist(s.alcance), frente: isFinite(s.frente) ? dist(s.frente) : '', desde: s.desde ? fechaLarga(s.desde) : '', fin: s.fin ? fechaLarga(s.fin) : '', cuando: ox ? cuando(ox) : '', visible: s.anos ? anos(s.anos) : '',
    espejo: F.fmtLen(HWO.espejo), horas: F.num(String(HWO.horas)), estrellas: F.num(String(HWO.estrellas)), pc: s.pc ? F.num(String(s.pc)) : '', lejos: dist(HWO.lejos * MIRADA.PC / AL), ua: s.ua ? F.num(String(s.ua)) : '', veces: F.fmtTimes(sig(s.alcance / voy.d, 2)), radio: fechaLarga(RADIO.desde),
    antena: s.antena ? F.fmtLen(s.antena) : '', kw: s.kw ? F.num(String(s.kw)) : '' };
  return nota(T.senales[s.id].n, s.suceso ? 'est' : 'ref', T.senales[s.id].q(c) + ' ' + T.f.nFuente(T.citas[s.cita]));
}
function montarControles() {
  $('#cosa').innerHTML = COSAS.map(c => `<button type="button" data-v="${c.id}" aria-pressed="false">${esc(prose(c.id === 'tierra' ? T.ui['cosa.tierra'] : T.f.cosa(F.fmtLen(TAM[c.id]))))}</button>`).join('');
  $('#tels').innerHTML = TEL.map(t => `<button type="button" class="chipb" data-v="${t.id}" aria-pressed="false" title="${esc(prose(T.f.telTip(T.telescopios[t.id], F.fmtLen(t.d))))}">${esc(T.telescopios[t.id])}</button>`).join('');
  COSA_B = $$('#cosa button'); TEL_B = $$('#tels button');
  rX.min = 0; rX.max = TOPE; rX.step = 1; rD.min = 0; rD.max = MIRADA.casilla(ESPEJOS.max, ESPEJOS); rD.step = 1;
  $('#notas').innerHTML = NOTAS.map(o => nota(T.notas[o.id].n, o.z, texto(T.notas[o.id].d))).join('')
    + `<h3 class="sec">${esc(T.ui['fuera.lugares'])}</h3>` + LUG.map(notaLugar).join('') + `<h3 class="sec">${esc(T.ui['fuera.senales'])}</h3>` + SEN.map(notaSenal).join('');
  for (const el of $$('#d-help p:not(.errores):not(.lee), #d-help dd')) el.textContent = prose(el.textContent);   /* el aviso de errores lleva un enlace y lo escribe la base */
}
/* pone en los controles lo que dice el estado */
function sincronizar() { rX.value = S.i; rD.value = S.d; }
/* en la fila de botones de la sala 2, que en el móvil se desplaza de lado, deja a la vista lo que se acaba de elegir */
function aLaVista(c) {
  if (!c || !c.parentNode) return; const p = $('#f-cosa'); if (p.scrollWidth <= p.clientWidth + 1) return;
  const r = c.getBoundingClientRect(), q = p.getBoundingClientRect();
  if (r.left < q.left + 8) p.scrollLeft += r.left - q.left - 8; else if (r.right > q.right - 8) p.scrollLeft += r.right - q.right + 8;
}

/* La lectura, frase a frase y de más a menos necesaria. La primera es el titular, con lo principal de la escena y su margen o
   su nivel. En `breve` queda lo que se dice donde no cabe ni el titular, con la misma cifra y el mismo nivel. Y en `pares`,
   las frases que traen su versión corta, [larga, corta], con lo mismo en menos palabras: va donde la larga no cabe. */
let breve = [];
const pares = [];
/* con el nombre del sitio delante, de la más larga a la más corta; y la última, además, sin él: lo dice el dibujo */
const mayus = x => x.charAt(0).toLocaleUpperCase(T.lang) + x.slice(1), br = (n, ...cuerpos) => [...cuerpos.map(c => T.f.breve(n, c)), mayus(cuerpos[cuerpos.length - 1])];
const donde = A => A.p ? T.lugares[A.p.id] : { a: T.f.aDist(dist(A.d)), de: T.f.desdeDist(dist(A.d)), b: T.f.nDist(dist(A.d)), n: T.f.nDist(dist(A.d)) };
function lecLuz() {
  const A = D.A, R = D.R, Q = D.Q, w = donde(A), p = A.p, s = [];
  if (A.sin) {
    breve = br(w.b, T.f.sinTierraB()); s.push(T.f.sinTierra(w.a));
    if (p && p.g.borde) s.push(T.f.luzBorde(anos(A.t)));
    s.push(T.f.luzSol(dist(SOL.d))); if (A.nunca) s.push(T.ui['lec.nunca']);
    return s;
  }
  const f = R.F, g = R.grande;
  if (f.clase === 'varc') { breve = br(w.b, T.f.luzVarB(g)); s.push(T.f.luzVarC(w.a, f.f, f.lo, f.hi)); }
  else if (f.clase === 'var') { breve = br(w.b, T.f.luzVarB(g)); s.push(T.f.luzVar(w.a, f.f)); }
  else if (f.clase === 'fecha') { breve = br(w.b, T.f.luzFechaB(g)); s.push(T.f.luzFecha(w.a, f.f, f.fecha)); }
  else if (f.clase === 'deb') { breve = br(w.b, T.f.luzDebB(g, f.og)); s.push(T.f.luzDeb(w.a, f.f, f.otra)); }
  else if (f.clase === 'med') {
    if (f.dentro || !f.m) { breve = br(w.b, T.f.luzLejosB(f.dentro ? f.f : g)); s.push(T.f.luzLejos(w.a, f.f)); }
    else { breve = br(w.b, T.f.luzMedB(g, f.m)); s.push(T.f.luzMed(w.a, f.f, f.m)); }
  } else if (f.clase === 'mod') { breve = br(w.b, T.f.luzModB(g)); s.push(T.f.luzMod(w.a, f.f)); }
  else { breve = br(w.b, T.f.luzLibreB(g)); s.push(T.f.luzLibre(w.a, f.f)); }
  /* el detalle: de dónde sale la duda, qué luz pasa por allí y cuál está por llegar. Si se sigue la luz de un suceso (k), lo
     suyo va delante, tras el titular y sus dos años: que pasa por allí, que ya ha pasado o lo que le falta para llegar */
  const e = Q.dentro[0], k = Q.k, margen = !!p && p.dhi > p.dlo * 1.0001, pasa = e ? (margen ? T.f.luzDentro(e.n) : T.f.luzPasa(e.n)) : '';
  const suya = (larga, corta) => { pares.push([larga, corta]); s.push(larga); };      /* lo del suceso seguido cabe casi siempre: trae su versión corta */
  if (f.clase === 'med' && f.r) s.push(T.f.luzMargen(f.r[0], f.r[1]));
  if (k && Q.lado > 0) suya(T.f.sucYa(k.n, cuando(k)), T.f.sucYaB(k.n, cuando(k)));
  else if (k && Q.lado < 0) { const falta = porLlegar(A, f.q, k), c = cuando(k); if (falta) suya(T.f.sucAun(k.n, c, falta), T.f.sucAunB(k.n, c, falta)); else suya(T.f.sucAunNo(k.n, c), T.f.sucAunNoB(k.n, c)); }
  else if (k) suya(pasa, margen ? T.f.luzDentroB(k.n) : T.f.luzPasaB(k.n));
  if (f.clase === 'deb') { const o = p.otra, t = T.lugares[p.id]; s.push(t.dos({ a: dist(p.d), alo: dist(MIRADA.medida(p.g, HOY)[0]), ahi: dist(MIRADA.medida(p.g, HOY)[2]), b: dist(o.d), blo: dist(o.dlo), bhi: dist(o.dhi) })); }
  if (A.modelo) s.push(T.f.luzEstira(anos(A.t), dist(A.d)));
  if (e && !(k && !Q.lado)) s.push(pasa);
  if (Q.ya && Q.ya !== k && (!e || s.length < 3)) s.push(T.f.luzYa(Q.ya.n, cuando(Q.ya)));
  if (Q.aun) { if (Q.aun !== k) { const falta = porLlegar(A, f.q, Q.aun); s.push(falta ? T.f.luzAun(Q.aun.n, cuando(Q.aun), falta) : T.f.luzAunNo(Q.aun.n, cuando(Q.aun))); } }
  else if (!e) s.push(T.ui['lec.todo']);
  return s;
}
function lecEspejo() {
  const A = D.A, E = D.E, w = donde(A), s = [], D2 = tam(E.Dm), tC = F.fmtLen(TAM.cosa);
  if (A.sin) { breve = br(w.b, T.f.sinMirarB()); s.push(T.f.sinMirar(w.de), T.f.luzSol(dist(SOL.d))); return s; }
  if (!E.vale) { breve = br(w.b, T.f.noValeB(D2), T.f.noValeN()); s.push(T.f.noVale(w.de, D2), T.ui['lec.novale']); return s; }
  /* el nivel: un cálculo, con luz verde y, donde la distancia sale de él, con el modelo del universo. Y la cifra que va con
     la distancia, con lo que hereda de ella; si no es una sola, lo demás que depende de la distancia no se da */
  const niv = T.ui[A.modelo ? 'niv.calc.mod' : 'niv.calc'], nivB = T.ui[A.modelo ? 'niv.calc.mod.b' : 'niv.calc.b'], J = conD(E.es ? E.Dm : E.r, A), varia = !E.es && J.rango;
  if (E.es) { if (E.tierra) { breve = br(w.b, T.f.justoTierraB(J.l, nivB), T.f.justoB(J.b, nivB)); s.push(T.f.justoTierra(w.de, J.l, niv)); } else { breve = br(w.b, T.f.justoCosaB(tam(LUZ.detalle), J.l, nivB), T.f.justoB(J.b, nivB)); s.push(T.f.justoCosa(w.de, tam(LUZ.detalle), J.l, niv)); } }
  else { breve = br(w.b, T.f.espejoDaB(D2, J.l, nivB), T.f.separaB(J.b, nivB)); s.push(T.f.espejoDa(w.de, D2, J.l, niv)); }
  const que = E.tierra ? T.ui['que.tierra'] : T.f.queCosa(tC), n = E.n;
  if (!(E.es && E.tierra) && !varia) s.push(n < .8 ? T.f.esPunto(que, F.fmtTimes(sig(1 / n, 2))) : n < 1.6 ? T.f.esCasi(que) : n < 12 ? T.f.esMancha(que, F.auto(sig(n, 2))) : T.f.seVe(que, F.fmtCount(sig(n, 2))));
  if (E.es && J.rango) ; else if (E.ref && E.veces >= 1.12) s.push(T.f.como(F.fmtTimes(sig(E.veces, 2)), T.refs[E.ref.id])); else if (E.ref) s.push(T.f.comoIgual(T.refs[E.ref.id]));
  if (!E.tierra) { const d = MIRADA.hay(A.tlo, A.thi, DINOS[0].t, DINOS[1].t); s.push(T.ui[d === 'si' ? 'lec.dinos.si' : d === 'quiza' ? 'lec.dinos.quiza' : A.t < DINOS[1].t ? 'lec.dinos.ya' : 'lec.dinos.aun']); }
  if (E.es && !E.tierra) s.push(T.f.forma(F.fmtLen(LUZ.forma), conD(E.forma, A).l));
  if (!E.es) s.push(T.f.elJusto(E.tierra ? T.ui['para.tierra'] : T.f.paraCosa(tam(LUZ.detalle)), conD(E.j, A).l));
  if (!varia) s.push(E.fot >= 1.5 ? T.f.fotones(F.withWord(sig(E.fot, 2), T.ui['u.fotones'])) : T.f.foton(rato(1 / E.fot, 2)));
  return s;
}
function lecPunto() {
  const A = D.A, w = donde(A), s = [], si = D.P.filter(q => q.v === 'si'), nom = q => T.senales[q.s.id], lista = l => l.length > 1 ? T.f.y(l.slice(0, -1).reduce((a, b) => T.f.coma(a, b)), l[l.length - 1]) : l[0];
  if (A.sin) { breve = br(w.b, T.f.puntoNoB()); s.push(T.f.puntoNo(w.de), T.f.sinTierra(w.a), T.f.puntoRadio(dist(RADIO_D))); return s; }
  if (si.length === SEN.length) { breve = br(w.b, T.f.puntoTodasB()); s.push(T.f.puntoTodas(w.de)); }
  else if (si.length) { const pl = si.length > 1 || !!nom(si[0]).pl; breve = br(w.b, T.f.puntoSiB(lista(si.map(q => nom(q).b)), pl), T.f.puntoSiN(F.num(String(si.length)), F.num(String(SEN.length)), si.length > 1)); s.push(T.f.puntoSi(w.de, lista(si.map(q => nom(q).el)), pl)); }
  else { breve = br(w.b, T.f.puntoNoB()); s.push(T.f.puntoNo(w.de)); }
  if (si.some(q => q.s.haz)) s.push(T.ui['lec.haz']);
  const ox = D.P.find(q => q.s.suceso), r = D.P.filter(q => q.s.clase === 'radio');
  if (ox.v === 'aun') s.push(T.ui['lec.ox.aun']); else if (ox.v !== 'si') s.push((A.d > ox.s.visible ? T.f.puntoOxViejo : T.f.puntoOx)(dist(ox.s.alcance)));
  if (A.d > RADIO_D) s.push(T.f.puntoRadio(dist(RADIO_D)));
  else for (const q of r) if (q.v === 'aun') s.push(T.f.puntoAun(nom(q).El, dist(q.s.frente), !!nom(q).pl)); else if (q.v === 'debil') s.push(T.f.puntoDebil(nom(q).El, dist(q.s.alcance), !!nom(q).pl));
  for (const q of D.P) if (q.v === 'lejos') s.push(T.f.puntoLejos(nom(q).El, dist(q.s.alcance), !!nom(q).pl));
  return s;
}
function lectura() { pares.length = 0; const s = S.vista === 'luz' ? lecLuz() : S.vista === 'espejo' ? lecEspejo() : lecPunto(); breve = breve.map(prose); cortas = new Map(pares.map(q => q.map(prose))); return s.map(prose); }
/* Lo que está en el dibujo y no en la lectura ni en los controles, para quien no lo ve: en la sala 1, los lugares de al lado
   y las marcas del final de la regla; en la 2, los dos espejos justos y lo que abarca la ventana; en la 3, cada señal con su
   veredicto. Es lo mismo en todas las pantallas, aunque en alguna no quepa su rótulo. */
function soloDibujo() {
  const A = D.A, s = [], ant = [...LUG].reverse().find(p => p.i < S.i), sig2 = LUG.find(p => p.i > S.i), n = p => T.f.valorX(T.lugares[p.id].n, dist(p.d));
  if (S.vista === 'luz') {
    s.push(ant && sig2 ? T.f.masVecinos(n(ant), n(sig2)) : sig2 ? T.f.masPrimero(n(sig2)) : T.f.masUltimo(n(ant)));
    s.push(T.f.masFinal(dist(SOL.d), dist(K.sucesos), dist(K.borde)));
  } else if (S.vista === 'espejo') { if (!A.sin) { s.push(T.f.masMarcas(conD(D.E.jT, A).l, tam(LUZ.detalle), conD(D.E.jC, A).l)); if (D.E.vale) s.push(T.f.masVentana(tam(D.E.campo))); } }
  else for (const q of D.P) { const t = T.senales[q.s.id], a = dist(q.s.alcance), pl = !!t.pl; s.push(T.f.masSenal(t.n, q.v === 'si' ? T.f.masSi(a, pl) : q.v === 'debil' ? T.f.masDebil(a, pl) : q.v === 'lejos' ? T.f.masLejos(a, pl) : q.s.suceso ? T.ui['mas.ox.aun'] : T.f.masAun(dist(q.s.frente), a, pl))); }
  return s.map(prose);
}
/* La lectura tiene el alto fijo y no se corta a media frase: detrás del titular van, por orden, las frases que caben
   enteras, y de la que trae versión corta (cortas), esa, si la larga no cabe; si no cabe ni el titular, la breve, y si
   tampoco, nada: lo que diría está en el dibujo. Para quien usa un lector de pantalla no se pierde nada: lo que no está en
   la lectura, porque no cabe o porque solo lo dice el dibujo, va detrás de ella en un párrafo que no se ve (#lec-mas), sin
   repetir nada (de una frase que está con su versión corta no va la larga, que dice lo mismo); y si el recorrido la retira,
   va ahí entera. */
let frases = [''], dibujadas = [], cortas = new Map();
const masEl = $('#lec-mas'), escribir = l => { txt($('#lec-t'), l[0] || ''); txt($('#lec-d'), l.slice(1).join(' ')); }, sobra = () => lecturaEl.scrollHeight > lecturaEl.clientHeight + 1;
function ajustarLectura() {
  let l = frases; escribir(l);
  if (sobra()) {
    l = [frases[0]];
    for (const f of frases.slice(1)) for (const v of cortas.has(f) ? [f, cortas.get(f)] : [f]) { escribir(l.concat(v)); if (!sobra()) { l = l.concat(v); break; } }
    escribir(l);
    if (sobra()) { l = []; for (const b of breve.concat('')) { escribir([b]); if (!sobra()) break; } }
  }
  const vista = lecturaEl.getClientRects().length ? l : [], mas = frases.filter(f => !vista.includes(f) && !(cortas.has(f) && vista.includes(cortas.get(f)))).concat(dibujadas).join(' ');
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
  const A = D.A, E = D.E, w = donde(A), vx = prose(A.p ? T.f.valorX(w.n, D.R.ds.l) : dist(A.d)), ant = [...LUG].reverse().find(p => p.i < S.i), sg = LUG.find(p => p.i > S.i);
  sincronizar();
  txt($('#o-x'), prose(dist(A.d))); rX.setAttribute('aria-valuetext', vx);
  for (const [b, hay, si, no] of [[bCerca, ant, 'm.cerca', 'm.cerca.no'], [bLejos, sg, 'm.lejos', 'm.lejos.no']]) { b.setAttribute('aria-disabled', !hay); b.setAttribute('aria-label', T.ui[hay ? si : no]); b.title = T.ui[hay ? si : no]; }
  if (S.vista === 'espejo') {
    const d = prose(tam(E.Dm)); txt($('#o-d'), d); rD.setAttribute('aria-valuetext', E.es && E.vale ? prose(conD(E.Dm, A).l) : d); bJusto.setAttribute('aria-pressed', S.justo);
    for (const b of COSA_B) b.setAttribute('aria-pressed', b.dataset.v === S.cosa);
    for (const b of TEL_B) b.setAttribute('aria-pressed', !!E.tel && E.tel.id === b.dataset.v);
  }
  frases = lectura(); dibujadas = soloDibujo(); ajustarLectura(); decir(frases.join(' '));
}

function setVista(v) {
  S.vista = v; body.dataset.vista = v; root.style.setProperty('--tint', TINTE[v]);
  for (const t of $$('.salas [role=tab]')) { const on = t.id === 't-' + v; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; }
  dock.setAttribute('aria-labelledby', 't-' + v);
  stage.setAttribute('aria-label', T.ui['escena.' + v]);
  if (v !== VISTAS[0]) quitarPista();
  derivar(); V.x = D.A.lx; V.m = L10(D.E.Dm); pintar(); measure(); recalc();
}

/* ---------- recorrido guiado ---------- */
/* Cada parada pone su sala y todo lo de ella. Es un paseo: al abrirlo se aparta lo que había (S.mio), que vuelve al cerrarlo
   o al terminarlo; mientras dura no se guarda nada. */
const SUYO = ['i', 'suc', 'cosa', 'justo', 'd'];
function irPaso(k) {
  const p = RECORRIDO[k], t = T.pasos[p.id], nuevo = S.paso < 0;
  if (nuevo) { if (S.guardar) guardar(); S.mio = { vista: S.vista }; for (const q of SUYO) S.mio[q] = S[q]; }
  S.paso = k; S.i = CAS[p.lugar]; S.suc = null;
  if (p.cosa) S.cosa = p.cosa; if (p.justo != null) S.justo = p.justo; if (p.d != null) S.d = MIRADA.casilla(p.d, ESPEJOS);
  txt($('#c-num'), T.f.paso(k + 1, RECORRIDO.length)); txt($('#c-tit'), t.n); txt($('#c-txt'), prose(texto(t.d)));
  $('#c-prev').disabled = k === 0; txt($('#c-next'), k === RECORRIDO.length - 1 ? T.ui['fin'] : T.ui['siguiente']);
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
/* El estado es una cadena: la vista y, tras «&», lo que no vale lo de siempre. Va en el hash (#espejo&lugar=proxima&cosa=tierra),
   con lo de la sala que se ve y nada más; y en localStorage y con la entrada del historial, que no se comparte, con lo de
   las tres (todo): así, al volver o al recargar no se pierde nada. La distancia es de las tres salas: lugar, el del sitio en
   que se está, o x, la casilla de la regla, en log₁₀ de años luz. En la sala 1 puede ir en su lugar suceso, el de «Hace
   cuánto» cuya luz se sigue (#luz&suceso=luna69): la casilla es la de por dónde va esa luz el día de la visita, así que el
   enlace no caduca aunque la luz siga avanzando; en las otras dos salas, y en cuanto se mueve la regla, vuelve a decir la
   casilla. En la sala 2: cosa, lo que se mira, y d, el espejo, en log₁₀ de metros; sin d, el espejo es el justo. Lo que va en
   el enlace es la casilla del mando, no el valor justo que da: quien abre el enlace cae en la misma casilla y ve lo mismo.
   Este bloque no toca el documento: mirada-check.js lo ejecuta tal cual para comprobar que un enlace va y vuelve. */
/* <enlace> */
function estado(todo) {
  const p = [S.vista], g = EN[S.i];
  if (S.suc && (todo === true || S.vista === 'luz')) p.push('suceso=' + S.suc);
  else if (g !== INICIAL.lugar) p.push(g ? 'lugar=' + g : 'x=' + MIRADA.enCasilla(S.i, REGLA).toFixed(2));
  if (todo === true || S.vista === 'espejo') { if (S.cosa !== INICIAL.cosa) p.push('cosa=' + S.cosa); if (!S.justo) p.push('d=' + MIRADA.enCasilla(S.d, ESPEJOS).toFixed(2)); }
  return p.join('&');
}
function leer(str) {
  if (!str) return null;
  const [v, ...resto] = str.split('&'); if (!VISTAS.includes(v)) return null;
  const o = Object.create(null); o.vista = v;
  for (const kv of resto) { const i = kv.indexOf('='); if (i > 0) o[kv.slice(0, i)] = kv.slice(i + 1); }
  return o;
}
/* Un número de un enlace va a la casilla más cercana de su mando; lo que se sale, al extremo, y lo que no es un número, un
   lugar o un suceso que no existen y lo de otra sala no cuentan. Un suceso manda sobre un lugar o una casilla que vengan con
   él: la distancia es la de su luz, el día de la visita. todo: viene de la memoria o del historial, con lo de las tres salas */
const num = s => /^-?\d+(\.\d+)?$/.test(s || '') ? +s : null;
function aplicar(o, todo) {
  const esp = todo === true || o.vista === 'espejo', x = num(o.x), d = esp ? num(o.d) : null;
  S.vista = o.vista; S.suc = (todo === true || o.vista === 'luz') && typeof o.suceso === 'string' && o.suceso in SUCD ? o.suceso : null;
  S.i = S.suc ? SUCD[S.suc].i : typeof o.lugar === 'string' && o.lugar in CAS ? CAS[o.lugar] : x !== null ? Math.min(TOPE, MIRADA.casilla(clamp(x, REGLA.min, REGLA.max), REGLA)) : CAS[INICIAL.lugar];
  S.cosa = esp && typeof o.cosa === 'string' && o.cosa in TAM ? o.cosa : INICIAL.cosa;
  S.justo = d === null; if (d !== null) S.d = MIRADA.casilla(clamp(d, ESPEJOS.min, ESPEJOS.max), ESPEJOS);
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
/* lo que esta entrada del historial guardó de las tres salas, si se recarga o se vuelve a ella; quien llega por un enlace no trae nada */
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
/* El dibujo solo se rehace cuando algo cambia. Al saltar de un lugar a otro, la regla se desliza hasta su sitio desde donde
   iba; a quien pide menos movimiento, y mientras se arrastra, llega de golpe. */
let antes = 0, tira = false;
function frame(t) {
  const dt = Math.min(60, Math.max(0, t - antes)); antes = t;
  const ax = D.A.lx, am = L10(D.E.Dm), k = reduced || tira || !S.listo ? 1 : 1 - Math.exp(-dt / 85);
  for (const [q, a, min] of [['x', ax, .0015], ['m', am, .004]]) if (V[q] !== a) { V[q] = Math.abs(a - V[q]) < min ? a : V[q] + (a - V[q]) * k; S.dirty = true; }
  if (S.dirty) { draw(); S.dirty = false; }
  if (S.guardar && t > S.guardar) guardar();
  requestAnimationFrame(frame);
}

/* ---------- entrada ---------- */
/* la distancia, a una casilla; iman: si se arrastra, un lugar atrae desde dos casillas */
function ponerX(i, iman) {
  i = clamp(Math.round(i), 0, TOPE);
  if (iman) { let m = null; for (const p of LUG) if (Math.abs(p.i - i) <= 2 && (!m || Math.abs(p.i - i) < Math.abs(m.i - i))) m = p; if (m) i = m.i; }
  if (i === S.i) return; S.i = i; S.suc = null; quitarPista(); recalc();
}
const irLugar = d => { const p = d < 0 ? [...LUG].reverse().find(q => q.i < S.i) : LUG.find(q => q.i > S.i); if (p) ponerX(p.i); };
/* el espejo, a una casilla: deja de ser el justo, aunque caiga en su casilla */
function ponerD(i, iman) {
  i = clamp(Math.round(i), 0, +rD.max);
  if (iman) { const ij = MIRADA.casilla(L10(D.E.j), ESPEJOS); for (const q of [ij, ...TEL.map(t => t.i)]) if (Math.abs(q - i) <= 2) { i = q; break; } }
  if (i === S.d && !S.justo) return; S.d = i; S.justo = false; quitarPista(); recalc();
}
const ponerCosa = id => { if (!(id in TAM) || id === S.cosa) return; S.cosa = id; quitarPista(); recalc(); };
const cambiarJusto = () => { S.justo = !S.justo; quitarPista(); recalc(); };
/* El dibujo se arrastra. En la sala 1, y en la 2 fuera de la regla de espejos, la regla de distancias va con el dedo; sobre la
   regla de espejos, el botón del espejo va adonde está el dedo, y en la sala 3, el sitio elegido. Un toque sin arrastre lleva
   al lugar o al suceso que se toca, y en esas dos reglas, adonde se toca. Se atiende al levantar el dedo. */
let arr = null;
const enEspejos = e => { const o = L.espejo; return S.vista === 'espejo' && e.clientX >= o.rx0 - 14 && e.clientX <= o.rx1 + 14 && e.clientY >= o.ry - 30 && e.clientY <= o.ry + 34; };
const aEspejo = x => { const o = L.espejo; return (ESPEJOS.min + clamp((x - o.rx0) / (o.rx1 - o.rx0), 0, 1) * (ESPEJOS.max - ESPEJOS.min) - ESPEJOS.min) / ESPEJOS.paso; };
const aSitio = x => { const o = L.punto; return clamp((x - o.x0) / (o.x1 - o.x0), 0, 1) * (REGLA.max - REGLA.min) / REGLA.paso; };
stage.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  arr = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: V.x, va: false, que: enEspejos(e) ? 'espejo' : S.vista === 'punto' ? 'sitio' : 'regla' };
  try { stage.setPointerCapture(e.pointerId); } catch (err) {} stage.classList.add('tira');
});
stage.addEventListener('pointermove', e => {
  if (!arr || e.pointerId !== arr.id) return;
  if (!arr.va && Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 4) return; arr.va = tira = true;
  if (arr.que === 'espejo') ponerD(aEspejo(e.clientX), true);
  else if (arr.que === 'sitio') ponerX(aSitio(e.clientX), true);
  else ponerX((arr.lx - (e.clientX - arr.x) / L.luz.ppd - REGLA.min) / REGLA.paso, true);
});
function finArr(e) {
  if (!arr || e.pointerId !== arr.id) return; const a = arr; arr = null; tira = false; stage.classList.remove('tira');
  if (a.va || e.type === 'pointercancel') return;
  if (a.que === 'espejo') ponerD(aEspejo(e.clientX), true);
  else if (a.que === 'sitio') ponerX(aSitio(e.clientX), true);
  else { const c = CAJAS.find(q => e.clientX >= q.c[0] && e.clientX <= q.c[2] && e.clientY >= q.c[1] && e.clientY <= q.c[3]); if (c) ponerX(c.i); }
}
stage.addEventListener('pointerup', finArr); stage.addEventListener('pointercancel', finArr);

const abrir = sel => { const d = $(sel); if (!d.open) d.showModal(); };
const VISTA_TECLA = { 1: 'luz', 2: 'espejo', 3: 'punto' };

addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(), k = e.key;
  if (k === 'Escape') { const ds = $$('dialog[open]'); if (ds.length) for (const d of ds) d.close(); else cerrarRecorrido(); return; }
  if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (tag === 'input' && /^(Arrow|Home|End|Page)/.test(k)) return;      /* lo que el control ya usa */
  if ((k === ' ' || k === 'Enter') && (tag === 'button' || tag === 'a')) return;
  if (VISTA_TECLA[k]) irSala(VISTA_TECLA[k]);
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { const d = k === 'ArrowRight' ? 1 : -1; if (e.shiftKey) irLugar(d); else ponerX(S.i + d); }
  else if ((k === 'ArrowUp' || k === 'ArrowDown') && S.vista === 'espejo') ponerD(S.d + (k === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
  else if ((k === 'j' || k === 'J') && S.vista === 'espejo') cambiarJusto();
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
rX.addEventListener('input', () => ponerX(+rX.value));
rD.addEventListener('input', () => ponerD(+rD.value));
bCerca.addEventListener('click', () => irLugar(-1)); bLejos.addEventListener('click', () => irLugar(1));
bJusto.addEventListener('click', cambiarJusto);
$('#cosa').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ponerCosa(b.dataset.v); });
$('#tels').addEventListener('click', e => { const b = e.target.closest('button'), t = b && TEL.find(q => q.id === b.dataset.v); if (t) { ponerD(t.i); aLaVista(b); } });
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
  montarControles(); stage.classList.add('mano'); const partida = estado(true), pide = location.hash.slice(1);
  let o = deAntes(), todo = !!o; if (!o) o = leer(pide); if (!o) { todo = true; try { o = leer(localStorage.getItem(CLAVE)); } catch (e) {} }
  if (o) aplicar(o, todo); if (pide || estado(true) !== partida) quitarPista(true);
  setVista(S.vista); if (hint) { hint.classList.remove('off'); setTimeout(quitarPista, 12000); }
  if (pide) corregirHash(pide); S.listo = true;
})();
requestAnimationFrame(frame);
})();
