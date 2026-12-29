/* Comprueba «El espectro» sin navegador: archivos y plantilla, el catálogo, las tablas y la física, los textos de cada
   idioma y que cada texto traducido diga las mismas cifras que el original.
   Uso: node espectro-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');

/* archivos y marcadores de la plantilla */
{
  const FILES = ['espectro-template.html', 'espectro-styles.css', 'espectro-fis.js', 'espectro-data.js', 'espectro-app.js', 'espectro-textos.es.js', 'espectro-build.js', 'espectro-atm-gen.js', 'espectro-NOTAS.md'];
  const faltan = FILES.filter(f => !fs.existsSync(path.join(here, f)));
  if (faltan.length) { console.log('faltan archivos:', faltan.join(', ')); process.exit(1); }
}
const ctx = {}; vm.createContext(ctx);
vm.runInContext(read('espectro-fis.js') + '\n' + read('espectro-data.js') + '\nthis.X={FIS,BANDS,ATMOS,CATS,CERT,ITEMS,SIZES,TOUR};', ctx);
const { FIS, BANDS, ATMOS, CATS, CERT, ITEMS, SIZES, TOUR } = ctx.X;
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };
const tpl = read('espectro-template.html'), app = read('espectro-app.js');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'FIS', 'DATA', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:cielo']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
{ const orden = ['BASE', 'TEXTOS', 'FIS', 'DATA', 'APP'].map(m => tpl.indexOf('{{' + m + '}}')); if (orden.some((x, i) => i && x < orden[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, FIS, DATA y APP en ese orden'); }
for (const id of new Set((app.match(/\$\('#[a-z][\w-]*'/g) || []).map(x => x.slice(4, -1)))) if (!tpl.includes('id="' + id + '"')) fail('espectro-app.js usa #' + id + ' y la plantilla no lo tiene');
/* Un toque en el visor abre la ficha al levantar el dedo, y en una pantalla táctil el navegador manda después un «mousedown»
   y un «click» al mismo punto, que caen en la ficha recién abierta. El toque que la abre apunta la hora; el visor anula en
   el «touchend» lo que vendría detrás y, por si llega, ese click se descarta. Y el visor no escucha el «click», que le
   quitaría al dedo la ayuda del navegador junto a los botones (NOTAS) */
{
  const fin = (/\nfunction pointerEnd\(e\) \{\n([\s\S]*?)\n\}\n/.exec(app) || [])[1] || '';
  const abre = fin.match(/\bselect\(/g) || [], apunta = fin.match(/\bselect\([^;]*\);\s*abierta = performance\.now\(\);/g) || [];
  if (!abre.length || abre.length !== apunta.length) fail('espectro-app.js: el toque que abre la ficha al levantar el dedo (pointerEnd) debe apuntar la hora en «abierta»');
  if (!/\naddEventListener\('pointerdown', \(\) => \{\s*abierta = 0;\s*\}, true\)/.test(app)) fail('espectro-app.js: un toque nuevo debe poner «abierta» a cero antes que nada (pointerdown en captura)');
  if (/stage\.addEventListener\('click'/.test(app)) fail('espectro-app.js: el visor no debe escuchar «click»: ocupa toda la ventana, y con ese listener el navegador deja de corregir el toque que cae junto a un botón');
  if (!/\nstage\.addEventListener\('touchend', e => \{\s*if \(abierta && e\.cancelable\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(app)) fail('espectro-app.js: falta el «touchend» del visor que anula lo que el navegador manda detrás del toque que abrió la ficha');
  const quita = (/\naddEventListener\('click', e => \{([^]*?)\}, true\);/.exec(app) || [])[1] || '';
  if (!/abierta = 0;/.test(quita) || !/panel\.contains\(e\.target\)/.test(quita) || !/e\.stopPropagation\(\)/.test(quita) || !/e\.preventDefault\(\)/.test(quita)) fail('espectro-app.js: falta el «click» en captura que descarta el que cae en la ficha recién abierta por un toque');
}
/* La dirección de una ficha no dice el zoom. Quien llega a ella con la página abierta la ve con el de partida, que es con el que la abre una
   visita nueva: el zoom que hubiera no se queda (NOTAS) */
if (!/\naddEventListener\('hashchange', \(\) => \{\n[^]*?\n  stopTour\(true\); if \(o\) \{ setP\(pPartida\(\)\); select\(o, true\); \} else if \(b\) verBanda\(b\); else closePanel\(\);\n\}\);\n/.test(app) || !/\n  S\.ppd = S\.tppd = PARTIDA\.p = pPartida\(\);\n/.test(app))
  fail('espectro-app.js: la dirección de una ficha, abierta con la página ya cargada (hashchange), debe poner el zoom de partida antes de elegirla, y el arranque, el mismo (pPartida)');
/* La exposición se vuelve a abrir donde se dejó: se guarda también lo que se movió justo antes de parar o de salir (NOTAS). Se hace correr el
   bucle de verdad con un reloj de mentira y sin nada que dibujar, y se abre otra vez con lo guardado. Y la pista solo sale en la escena de partida:
   ni asoma si se vuelve a otro sitio o si se llega con un enlace */
{
  const trozo = re => (re.exec(app) || [''])[0], bucle = trozo(/\nfunction frame\(t\) \{\n[^]*?\n\}\n/), guarda = trozo(/\nfunction guardar\(\) \{\n[^]*?\n\}\n(?=const alSalir = )/);
  const sale = trozo(/\nconst alSalir = [^\n]*\naddEventListener\([^\n]*\n/), abre = trozo(/\n\(function start\(\) \{\n[^]*?\n\}\)\(\);\n/), partida = trozo(/\nconst pPartida = [^\n]*\n/);
  const FICHA = 9.3876543210987;      /* una ficha en un sitio que no cabe en los cuatro decimales que se guardan */
  if (!bucle || !guarda || !sale || !abre || !partida) fail('no encuentro en espectro-app.js el bucle (frame), guardar, alSalir, start o pPartida, los que guardan la vista y la vuelven a leer');
  else {
    const G = vm.runInNewContext(`(() => {
      let ahora = 0; const cajon = {}, escrito = [], oye = {}, nada = () => {}, addEventListener = (n, f) => { oye[n] = f; }, document = { addEventListener }, performance = { now: () => ahora }, location = { hash: '' };
      const localStorage = { getItem: k => k in cajon ? cajon[k] : null, setItem: (k, v) => { cajon[k] = String(v); escrito.push(cajon[k]); } }, reduced = false, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), F0 = 0, F1 = 30, TOUR = [], byId = {};
      let pedido = {}, asoma = 0; const stopTour = nada, select = o => { S.tc = o.lg; }, updateHud = nada, asienta = nada, draw = nada, requestAnimationFrame = nada, S = { mob: true, pmin: 10, pmax: 1600, c: 14.75, tc: 14.75, ppd: 62, tppd: 62, lastT: 0, dirty: true, saveAt: 0, saved: '', tour: false };
      const pide = () => pedido, ALL = [{ lg: ${FICHA} }], PARTIDA = { c: 14.75, p: 0 }, setTimeout = nada, hideHint = nada; let hint = { classList: { remove: () => { asoma++; } } }, dicho, va;
      ${partida}${guarda}${sale}${bucle}
      return { oye: n => oye[n] && oye[n](), saca: () => escrito.splice(0).join(' '), arrastra: c => { S.c = S.tc = c; S.dirty = true; }, manda: (c, ppd) => { S.tc = c; S.tppd = ppd; S.dirty = true; }, recorre: si => { S.tour = si; },
        pasan: ms => { for (const fin = ahora + ms; ahora < fin;) frame(ahora += 16); }, reabre: o => { S.c = S.tc = 14.75; pedido = { o }; ${abre} return [S.c, S.tc, S.ppd, S.tppd].join(); }, asoma: () => { const n = asoma; asoma = 0; return n; } }; })()`);
    const guardado = (que, v) => { const h = G.saca(); if (h !== v) fail('espectro-app.js: ' + que + ' (ha guardado «' + h + '» y se esperaba «' + v + '»)'); };
    G.reabre(); if (G.asoma() !== 1) fail('espectro-app.js: en la primera visita no sale la pista');
    G.reabre({ lg: 5 }); if (G.asoma()) fail('espectro-app.js: a quien llega con un enlace le asoma la pista');
    G.reabre(); G.asoma(); G.oye('pagehide'); guardado('una pestaña que no se ha llegado a ver no tiene nada que guardar', '');
    G.pasan(16); guardado('al abrirse, guarda la vista', '14.7500,62.0');
    G.arrastra(17.3723); G.pasan(48); G.arrastra(18.0001); G.pasan(2000); guardado('lo que se movió justo antes de parar también se guarda', '18.0001,62.0');
    if (G.reabre() !== '18.0001,18.0001,62,62') fail('espectro-app.js: al volver a abrirse no lee la vista que guardó');
    if (G.asoma()) fail('espectro-app.js: a quien vuelve a otro sitio le asoma la pista');
    G.pasan(5000); guardado('si nada se mueve, no vuelve a guardar', '');
    for (const [n, c] of [['pagehide', 12.5], ['visibilitychange', 11.5]]) { G.manda(c, 90.5); G.oye(n); guardado('al salir o al cambiar de pestaña («' + n + '») guarda sin esperar adonde se iba', c + '000,90.5'); }
    G.recorre(true); G.arrastra(3.5); G.pasan(3000); G.oye('pagehide'); guardado('lo de una parada del recorrido no es de quien lo mira, y no se guarda', '');
    G.recorre(false); G.arrastra(FICHA); G.pasan(2000); guardado('fuera del recorrido se vuelve a guardar', '9.3877,90.5');
    if (G.reabre() !== [FICHA, FICHA, 90.5, 90.5].join()) fail('espectro-app.js: al volver a abrirse donde había una ficha en la aguja, la aguja no está justo en ella:', G.reabre());
  }
}
const near = (a, b, tol) => Math.abs(a / b - 1) <= tol;

/* física: valores de referencia conocidos */
if (!near(FIS.lamOf(1420.405751768e6), 0.211061, 1e-5)) fail('lamOf: la línea del hidrógeno no da 21,106 cm');
if (!near(FIS.evOf(FIS.nm(1239.841984)), 1, 1e-6)) fail('evOf: 1239,84 nm no da 1 eV');
if (!near(FIS.keV(511), 1.2356e20, 1e-3)) fail('keV: 511 keV no da 1,2356e20 Hz');
if (!near(FIS.wien(5772), 502e-9, 5e-3)) fail('wien: el Sol no da ~502 nm');

/* bandas: fronteras crecientes */
for (let i = 1; i < BANDS.length; i++) if (!(BANDS[i].hasta > BANDS[i - 1].hasta)) fail('bandas desordenadas en', BANDS[i].id);
/* los datos no llevan texto: nombres y descripciones van en espectro-textos.<idioma>.js */
const IDRE = /^[a-z0-9-]+$/, uniq = (list, what) => { const seen = new Set(); for (const id of list) { if (!IDRE.test(id)) fail('id de', what, 'no válido:', id); if (seen.has(id)) fail('id de', what, 'repetido:', id); seen.add(id); } return [...seen]; };
const bandIds = uniq(BANDS.map(b => b.id), 'banda'), causaIds = uniq(ATMOS.causas.map(c => c.id), 'causa'), marcaIds = uniq(ATMOS.marcas.map(m => m[1]).filter(Boolean), 'marca'), tallaIds = uniq(SIZES.map(x => x[1]), 'talla');
for (const [what, list] of [['BANDS', BANDS], ['ATMOS.causas', ATMOS.causas], ['CATS', Object.values(CATS)], ['ITEMS', ITEMS]]) for (const o of list) for (const k of ['n', 'd', 'sub']) if (k in o) fail(what, 'lleva texto en los datos (' + k + '): va en espectro-textos.<idioma>.js');
if (!Array.isArray(CERT) || new Set(CERT).size !== CERT.length) fail('CERT debe ser la lista de niveles de certeza');

/* atmósfera: perfil ordenado, dentro de límites, y ventanas donde deben estar */
const P = ATMOS.perfil;
for (let i = 0; i < P.length; i++) {
  if (i && !(P[i][0] > P[i - 1][0])) fail('perfil de atmósfera desordenado en', P[i][0]);
  if (!(P[i][1] >= 0 && P[i][1] <= ATMOS.techo)) fail('altitud fuera de rango en', P[i][0]);
}
for (let i = 1; i < ATMOS.causas.length; i++) if (!(ATMOS.causas[i].hasta > ATMOS.causas[i - 1].hasta)) fail('causas desordenadas');
const alt = lam => FIS.atmAlt(Math.log10(lam));
for (const [lam, name] of [[550e-9, 'visible'], [10e-6, 'ventana de 10 µm'], [0.21, '21 cm'], [3, 'FM']]) if (alt(lam) > .5) fail('debería llegar al suelo:', name);
for (const [lam, name] of [[1e-10, 'rayos X'], [250e-9, 'UV-C'], [15e-6, 'CO2'], [100e-6, 'infrarrojo lejano'], [300, 'onda media']]) if (alt(lam) < 4) fail('debería quedarse arriba:', name);
/* las causas marcadas como ventana deben llegar al suelo en todo su tramo, y la de rebote, quedarse arriba */
{
  let prev = P[0][0];
  for (const c of ATMOS.causas) {
    const top = Math.min(c.hasta, P[P.length - 1][0]); let max = 0, min = Infinity;
    for (let l = Math.log10(prev) + 1e-6; l < Math.log10(top) - 1e-6; l += .002) { const a = FIS.atmAlt(l); if (a > max) max = a; if (a < min) min = a; }
    if (c.fin === 'suelo' && max > .5) fail('la causa', c.id, 'se anuncia como ventana pero el perfil sube a', max.toFixed(1), 'km');
    if (c.fin === 'abs' && max < 1) fail('la causa', c.id, 'se anuncia como absorción pero el perfil no se levanta del suelo');
    prev = top;
  }
}
if (Math.abs(alt(121.567e-9) - 76) > 3) fail('Lyman-alfa debería quedarse hacia los 76 km y da', alt(121.567e-9));

/* tramo calculado del perfil (rayos X y gamma) contra el generador: NIST + atmósfera estándar */
{
  const { tauAlt } = require('./espectro-atm-gen.js'); let worst = 0, at = 0;
  for (let lgE = Math.log10(1.24e-3); lgE <= 9; lgE += .05) { const E = 10 ** lgE, d = Math.abs(alt(1.239841984e-12 / E) - tauAlt(E)); if (d > worst) { worst = d; at = E; } }
  console.log('perfil calculado: desviación máxima', worst.toFixed(2), 'km en', at.toExponential(2), 'MeV (tolerancia 2 km)');
  if (worst > 2) fail('el tramo calculado del perfil se aparta del generador');
}

/* color definido en todo el dial */
for (let l = 0; l <= 30; l += .05) { const c = FIS.colorOf(l); if (c.length !== 3 || c.some(v => !(v >= 0 && v <= 255))) { fail('color no válido en', l); break; } }

/* catálogo */
const ids = new Set(), cats = {};
for (const o of ITEMS) {
  if (ids.has(o.id)) fail('id repetido:', o.id); ids.add(o.id);
  if (!/^[a-z0-9-]+$/.test(o.id)) fail('id con caracteres no válidos:', o.id);
  if (!CATS[o.c]) fail('categoría desconocida en', o.id);
  if (!CERT.includes(o.z)) fail('certeza desconocida en', o.id);
  if (![1, 2, 3].includes(o.p)) fail('prioridad no válida en', o.id);
  const fs_ = Array.isArray(o.f) ? o.f : [o.f];
  if (Array.isArray(o.f) && (o.f.length !== 2 || o.f[0] === o.f[1])) fail('intervalo no válido en', o.id);
  for (const f of fs_) if (!(f >= 1 && f <= 1e30)) fail('frecuencia fuera del dial en', o.id, f);
  /* pm, el margen que da su fuente: solo en una cifra suelta, y menor que ella */
  if (o.pm != null && (Array.isArray(o.f) || !(o.pm > 0 && o.pm < o.f))) fail('margen no válido en', o.id);
  if ((o.c === 'obs') !== (o.alt != null)) fail('los observatorios, y solo ellos, llevan alt:', o.id);
  if (o.alt != null && !(o.alt === 'esp' || (o.alt >= 0 && o.alt <= ATMOS.techo))) fail('altitud no válida en', o.id);
  if (o.alt != null && !['dish', 'dome', 'plane', 'balloon', 'sat', 'array'].includes(o.g)) fail('dibujo desconocido en', o.id);
  cats[o.c] = (cats[o.c] || 0) + 1;
}
for (const id of TOUR) if (!ids.has(id)) fail('el recorrido cita una ficha inexistente:', id);
for (let i = 1; i < SIZES.length; i++) if (!(SIZES[i][0] < SIZES[i - 1][0])) fail('SIZES debe ir de mayor a menor:', SIZES[i][1]);

/* coherencia entre fichas de observatorios en tierra y el perfil: avisos, no errores */
for (const o of ITEMS) if (typeof o.alt === 'number' && Array.isArray(o.f)) {
  const lo = Math.log10(Math.min(...o.f)), hi = Math.log10(Math.max(...o.f)); let ok = false;
  for (let l = lo; l <= hi; l += .01) if (FIS.atmAlt(FIS.LGC - l) <= o.alt + .5) { ok = true; break; }
  if (!ok && o.id !== 'magic') console.log('aviso: según el perfil,', o.id, 'no vería nada a', o.alt, 'km');
}

/* lógica y plantilla: qué textos piden, y que no lleven ninguno */
/* Lo que se ve se anuncia al asentarse el movimiento, venga de donde venga, y al abrir una ficha; lo de antes se borra en el acto, y lo dicho se
   vacía a los cinco segundos. Al abrir la página no se dice nada, ni al volver a pintar lo mismo (NOTAS). Se prueban las funciones de verdad con
   un reloj de mentira; lo que dice cada frase se mira en el navegador (espectro-pruebas.js) */
{
  const voz = (/\nconst live = \$\('#live'\); let voz = 0, va = \{\}, dicho = \{\};\nfunction callar\(\) [^\n]*\nfunction decir\([^\n]*\nfunction asienta\(\) \{\n[^]*?\n\}\n/.exec(app) || [''])[0];
  if (!voz || !/if \(S\.dirty\) \{ updateHud\(\); asienta\(\); \}/.test(app) || !/dicho = va = \{ c: S\.tc, o: S\.sel \};/.test(app)) fail('espectro-app.js: falta anunciar lo que se ve cuando el movimiento se asienta (asienta)');
  else {
    const V = vm.runInNewContext(`(() => {
      let ahora = 0, turno = 0, citas = []; const setTimeout = (f, ms) => { citas.push({ n: ++turno, t: ahora + ms, f }); return turno; }, clearTimeout = n => { citas = citas.filter(c => c.n !== n); };
      const caja = { textContent: '' }, $ = () => caja, S = { tc: 14, sel: null }, frase = () => S.tc + (S.sel ? ' ' + S.sel : '');
      ${voz} dicho = va = { c: S.tc, o: S.sel };
      return { ve: (c, o = null) => { S.tc = c; S.sel = o; asienta(); return caja.textContent; }, pasan: ms => { const fin = ahora + ms; for (let c; c = citas.filter(c => c.t <= fin).sort((a, b) => a.t - b.t)[0];) { citas = citas.filter(q => q !== c); ahora = c.t; c.f(); } ahora = fin; return caja.textContent; } }; })()`);
    const dice = (que, v, s) => { if (v !== s) fail('espectro-app.js: ' + que + ' (dice «' + v + '» y se esperaba «' + s + '»)'); };
    dice('al abrirse no anuncia nada', V.ve(14) + V.pasan(9000), ''); dice('tras moverse espera a que se asiente', V.ve(15) + V.pasan(600), ''); V.ve(15.5); dice('si se sigue moviendo vuelve a esperar', V.pasan(600), '');
    dice('asentado, lo dice', V.pasan(200), '15.5'); dice('volver a pintar lo mismo no lo borra', V.ve(15.5), '15.5'); dice('lo dicho se vacía a los cinco segundos', V.pasan(4000) + '/' + V.pasan(1000), '15.5/');
    dice('al abrir una ficha sin moverse la dice', V.ve(15.5, 'ficha') + V.pasan(700), '15.5 ficha'); dice('al cambiar borra lo anterior en el acto', V.ve(16, 'otra'), ''); dice('y dice lo nuevo', V.pasan(700), '16 otra');
    dice('al cerrar la ficha sin moverse no dice nada', V.ve(16) + V.pasan(9000), ''); dice('al volver a abrirla, sí', V.ve(16, 'otra') + V.pasan(700), '16 otra'); V.ve(17); dice('ir y volver antes de que se asiente no dice nada', V.ve(16, 'otra') + V.pasan(9000), '');
  }
  if (/<aside id="panel"[^>]* aria-live=/.test(tpl)) fail('la ficha no es una región viva: anuncia sus trozos sueltos y sin orden. Lo que dice va en #live, entero');
}
/* El nombre de una banda en un enlace la abre (la opción partes del build; lo prueba base-check.js). El de una ficha tiene que seguir siendo el
   suyo: ni una banda se llama en ningún idioma como el identificador de una ficha, ni comparten identificador */
{
  const lee = f => fs.readFileSync(path.join(here, '..', 'base', f), 'utf8'), { nombresDeSalas } = require('../base/base-build.js'), idiomas = fs.readdirSync(here).filter(f => /^espectro-textos\.[a-z]{2}\.js$/.test(f));
  if (!/^ +partes: 'bandas',/m.test(read('espectro-build.js'))) fail('espectro-build.js debe dar partes: \'bandas\'');
  const nombres = nombresDeSalas(tpl, idiomas.map(f => loadTexts(path.join(here, f))), 'bandas');
  for (const o of ITEMS) {
    const location = { hash: '#' + o.id }; vm.runInNewContext(lee('base-salas.js') + '\nBASESALAS(' + JSON.stringify(nombres) + ');', { location, history: { replaceState(_, __, h) { location.hash = h; } }, addEventListener() {} });
    if (location.hash !== '#' + o.id || bandIds.includes(o.id)) fail('el enlace de la ficha', o.id, 'lleva a una banda:', location.hash);
  }
}
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('espectro-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
/* el buscador compara lo que se teclea, con espacios normales, con textos que `prose` ya ha afinado: norm los iguala */
const norm = vm.runInNewContext((/\nconst norm = (s => .*);\n/.exec(app) || [])[1] || 'null');
if (typeof norm !== 'function') fail('no encuentro en espectro-app.js la función norm del buscador');
for (const f of ['espectro-app.js', 'espectro-data.js', 'espectro-fis.js']) {
  if (/[áéíóúñ¿¡]/i.test(read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''))) fail(f, 'parece llevar texto en español fuera de los comentarios (va en espectro-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');

/* textos: un archivo por idioma; el español es la referencia */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^espectro-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
/* cifras que ciertos textos deben decir porque salen de los datos: la frecuencia, la longitud de onda, la energía o la
   altitud de la propia ficha, en la unidad en que el texto la cuenta */
const it = id => ITEMS.find(o => o.id === id), r = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d;
const nmOf = f => FIS.lamOf(f) * 1e9, umOf = f => FIS.lamOf(f) * 1e6;
const DIAL = (/const F0 = (\d+), F1 = (\d+);/.exec(app) || []).slice(1).map(Number);
if (DIAL.length !== 2) fail('no encuentro en espectro-app.js los límites del dial');
const VIR = ATMOS.causas.findIndex(c => c.id === 'ventana-ir');
const H21 = 2.8843e-15;   /* la línea de 21 cm: probabilidad por segundo de que un átomo la emita (coeficiente A de Einstein) */
const DEBE = {
  'ui «ayuda.que»': [DIAL[1] - DIAL[0]],
  'causas.ventana-ir.d': [r(ATMOS.causas[VIR - 1].hasta * 1e6), Math.floor(ATMOS.causas[VIR].hasta * 1e6)],
  'causas.co2.d': [r(umOf(it('co2').f))],
  'fichas.schumann.d': [it('schumann').f], 'fichas.red-electrica.d': [it('red-electrica').f], 'fichas.hora-dcf77.d': [it('hora-dcf77').f / 1e3],
  'fichas.corte-ionosfera.d': [it('corte-ionosfera').f / 1e6], 'fichas.hidrogeno-21.d': [r(FIS.lamOf(it('hidrogeno-21').f) * 100), r(1 / H21 / (365.25 * 86400) / 1e6) * 1e6],
  'fichas.radar-lluvia.d': [it('radar-lluvia').f / 1e9], 'fichas.escaner.d': it('escaner').f.map(f => f / 1e9), 'fichas.oxigeno-60.d': [it('oxigeno-60').f / 1e9],
  'fichas.fondo-cosmico.d': [2.725, r(FIS.wien(2.725) * 1e3, 2)], 'fichas.cuerpo.d': [r(2.897771955e-3 / FIS.lamOf(it('cuerpo').f) - 273.15), r(umOf(it('cuerpo').f))],
  'fichas.fibra.d': [r(nmOf(it('fibra').f))], 'fichas.mando.d': [r(nmOf(it('mando').f))], 'fichas.h-alfa.d': [r(nmOf(it('h-alfa').f), 1)],
  'fichas.ojo.d': [it('ojo').f, r(nmOf(it('ojo').f))], 'fichas.sol.d': [r(2.897771955e-3 / FIS.lamOf(it('sol').f))],
  'fichas.ionizante.d': [r(FIS.evOf(it('ionizante').f), 1)], 'fichas.litografia.d': [r(nmOf(it('litografia').f), 1)],
  'fichas.cristalografia.d': [r(nmOf(it('cristalografia').f), 3)], 'fichas.aniquilacion.d': [r(FIS.evOf(it('aniquilacion').f) / 1e3)],
  'fichas.cobalto.d': it('cobalto').f.map(f => r(FIS.evOf(f) / 1e6, 2)), 'fichas.yebes.d': it('yebes').f.map(f => f / 1e9),
  'fichas.webb.d': it('webb').f.map(f => r(umOf(f), 1)), 'fichas.alma.d': [it('alma').alt * 1e3], 'fichas.globo.d': [it('globo').alt],
  'fichas.lhaaso.d': [r(it('lhaaso').alt * 1e3), 2021, 1.4, 2024, 2.5, 2026, r(FIS.evOf(it('lhaaso').f) / 1e15, 2), r(FIS.evOf(it('lhaaso').pm) / 1e15, 2)],
  /* un día luz en kilómetros, redondeado a cientos de millones */
  'fichas.voyager.d': [r(FIS.C * 86400 / 1e3 / 1e8) * 1e8],
};
/* argumentos de prueba para las frases, ya escritos como los escribiría la aplicación en cada idioma */
const ARGS = (T, F) => ({
  agujaSuelo: [[''], [T.causas.optica.n]], agujaRebote: [[T.causas.ionosfera.n, true], [T.causas.ionosfera.n, false]],
  agujaAltura: [[F.withUnit(F.sig(45), 'km'), T.causas.ozono.n, false], [F.withUnit(F.sig(500), 'km'), T.causas.ionosfera.n, true]],
  hudOnda: [[F.sig(21.1) + ' cm']], hudFoton: [[F.sig(5.87) + ' µeV']], junto: [[T.fichas.ojo.n]], lam: [[F.sig(21.106, 5) + ' cm']], foton: [[F.sig(2.48) + ' eV']],
  margen: [[F.sig(3.73), F.fixed(.41, 2)]],
  talla: [['≈ ' + T.tallas.dedo, false], [T.tallas.dedo + ' × ' + F.sig(3, 2), true]],
  atmTrabaja: [[F.sig(13)]], atmEsta: [[F.sig(2267, 4)]], atmQueda: [[F.withUnit(F.sig(45), 'km')]],
});
/* La certeza va con la cifra: la ficha que tiene margen (pm) lo dice en su cabecera, junto a la energía, que es lo que se midió,
   y no solo en el texto. CON_MARGEN es lo que da cada fuente, tecleado otra vez en cada idioma; se compara con lo que escribe
   la función de la página (fmtEnergyPM, y lo que usa), sacada de espectro-app.js, con los textos y el formato de ese idioma */
const CON_MARGEN = { lhaaso: { es: '3,73 ± 0,41 PeV', en: '3.73 ± 0.41 PeV' } };      /* arXiv:2512.16638 v6, en el texto: «3.73 ± 0.41 PeV» */
/* Y con cifras de mentira, lo que el único dato de hoy no distingue: los ceros del final no se pierden (los decimales son los de
   las cifras significativas de la ficha), la unidad es la de la cifra y el margen va en ella: [eV, margen en eV, sig, lo que debe dar] */
const DE_MENTIRA = [[1.5e12, .4e12, undefined, { es: '1,50 ± 0,40 TeV', en: '1.50 ± 0.40 TeV' }], [12.3e3, .4e3, undefined, { es: '12,3 ± 0,4 keV', en: '12.3 ± 0.4 keV' }],
  [2.5e6, .1e6, 2, { es: '2,5 ± 0,1 MeV', en: '2.5 ± 0.1 MeV' }], [.8, .05, 2, { es: '0,80 ± 0,05 eV', en: '0.80 ± 0.05 eV' }], [999.7e9, 20e9, undefined, { es: '1,00 ± 0,02 TeV', en: '1.00 ± 0.02 TeV' }]];
const cabecera = (() => {
  const trozos = [/\nfunction unit\(x, table, sig\) \{\n[^]*?\n\}\n/, /\nconst U_E = [^\n]*\n/, /\nconst fmtEnergy = [^\n]*\n/, /\nfunction fmtEnergyPM\(e, pm, sig\) \{\n[^]*?\n\}\n/].map(re => (re.exec(app) || [''])[0]);
  if (trozos.some(t => !t) || !app.includes('o.pm ? fmtEnergyPM(evOf(o.lo), evOf(o.pm), sg) : fmtEnergy(evOf(o.lo), sg)')) { fail('espectro-app.js ya no escribe en la cabecera la energía con su margen como se comprueba aquí (fmtEnergyPM)'); return null; }
  return (F, T) => vm.runInNewContext(`(() => { const fmt = F.sig, sci = F.sci; ${trozos.join('')} return fmtEnergyPM; })()`, { F, T });
})();
if (!same(Object.keys(CON_MARGEN), ITEMS.filter(o => o.pm != null).map(o => o.id))) fail('las fichas con margen (pm) no son las que esta comprobación tiene tecleadas:', Object.keys(CON_MARGEN).join(', '));
/* grupos de textos: [nombre, ids que deben tener, campos de cada uno (null: es una cadena), largo mínimo de d] */
const GRUPOS = [['bandas', bandIds, ['n', 'sub']], ['causas', causaIds, ['n', 'd'], 40], ['marcas', marcaIds, null], ['cats', Object.keys(CATS), null], ['cert', CERT, ['n', 'b', 'd']], ['tallas', tallaIds, null], ['fichas', ITEMS.map(o => o.id), ['n', 'd'], 40]];
const texts = {}, summary = [], figSummary = [];
if (langs[0] !== 'es') fail('falta espectro-textos.es.js');
for (const lang of langs) {
  const file = 'espectro-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es, before = bad;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui || {})) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f || {})) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('espectro-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('espectro-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const [grupo, ids, campos, min] of GRUPOS) {
    const g = T[grupo] || {};
    if (!same(Object.keys(g), ids)) { err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in g)).concat(Object.keys(g).filter(i => !ids.includes(i))).join(', ')); continue; }
    for (const id of ids) {
      if (!campos) { str(g[id], grupo + '.' + id); todos.push([grupo + '.' + id, g[id]]); continue; }
      if (!g[id] || !same(Object.keys(g[id]), campos)) { err(grupo + '.' + id, 'debe tener los campos', campos.join(' y ')); continue; }
      for (const c of campos) { str(g[id][c], `${grupo}.${id}.${c}`, c === 'd' && min ? min : 1); todos.push([`${grupo}.${id}.${c}`, g[id][c]]); }
    }
  }
  if (bad > before) continue;
  /* dos fichas con el mismo nombre no se distinguirían en el dial ni en el buscador */
  { const seen = new Set(); for (const o of ITEMS) { const n = T.fichas[o.id].n; if (seen.has(n)) err('hay dos fichas que se llaman', n); seen.add(n); } }
  /* la certeza en una palabra, para el pie y el globo, es la de la ficha y no otra */
  for (const z of CERT) if (!T.cert[z].n.includes(T.cert[z].b)) err('cert.' + z, 'se llama «' + T.cert[z].n + '» y en corto «' + T.cert[z].b + '», que no está en su nombre');
  if (!T.ui['centro'].includes(T.ui['centro.corto'])) err('ui «centro.corto» no está en «centro»');
  const args = ARGS(T, F);
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('espectro-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => { const x = T.f[k](...a); if (typeof x !== 'string' || !x.trim() || /undefined|NaN|\[object/.test(x)) err('f.' + k, 'no da un texto válido:', x); todos.push([`f.${k} (caso ${i + 1})`, x]); });
  }
  T.todos = Object.fromEntries(todos);
  /* la cabecera de una ficha con margen da la energía como su fuente: la cifra, el margen con sus mismos decimales y la unidad */
  if (cabecera) for (const o of ITEMS.filter(o => o.pm != null && CON_MARGEN[o.id])) {
    const dice = cabecera(F, T)(FIS.evOf(o.f), FIS.evOf(o.pm), o.sig && Math.min(o.sig, 5)), debe = CON_MARGEN[o.id][lang];
    if (dice.replace(/\u00a0/g, ' ') !== debe) err('la cabecera de', o.id, 'debe dar su energía como «' + debe + '» y da «' + dice + '»');
    if (/ /.test(dice)) err('la energía con margen de', o.id, 'puede partirse de renglón: «' + dice + '»');
  }
  if (cabecera) for (const [e, pm, sig, debe] of DE_MENTIRA) { const dice = cabecera(F, T)(e, pm, sig).replace(/\u00a0/g, ' '); if (dice !== debe[lang]) err('una energía con margen de', e, '±', pm, 'eV debe escribirse «' + debe[lang] + '» y sale «' + dice + '»'); }
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const x = T.todos[what]; if (typeof x !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(x, lang);
    for (const n of nums) if (!figs.some(v => typeof v === 'number' && Math.abs(v - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  if (norm) for (const o of ITEMS) { const d = T.fichas[o.id].d; if (norm(F.prose(d)) !== norm(d)) err('fichas.' + o.id + '.d', 'no saldría en el buscador al teclear una de sus cifras'); }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, x] of todos) if (typeof x === 'string' && /\d{5,}/.test(x.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  if (tref && T !== tref && tref.todos) {
    for (const g of ['ui', 'f']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const k of Object.keys(tref.f)) if (T.f[k] && T.f[k].length !== tref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.fichas).length} fichas, ${Object.keys(T.causas).length} causas, ${Object.keys(T.tallas).length} tallas)`);
}
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log('fichas:', ITEMS.length, JSON.stringify(cats), bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
