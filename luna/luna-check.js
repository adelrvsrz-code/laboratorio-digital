/* Comprueba la integridad de «La misma Luna» sin navegador: archivos y plantilla, datos, mapa, la astronomía propia
   contra la tabla de referencia luna-ref.json, los textos de cada idioma y que cada texto traducido diga las mismas
   cifras que el original.
   Uso: node luna-check.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadTexts } = require('../base/base-build.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.join(here, f), 'utf8');
let bad = 0; const fail = (...a) => { console.log('ERROR:', ...a); bad++; };

/* 1. archivos y marcadores */
const FILES = ['luna-template.html', 'luna-styles.css', 'luna-data.js', 'luna-mapa.js', 'luna-astro.js', 'luna-render.js', 'luna-app.js', 'luna-textos.es.js', 'luna-build.js', 'luna-ref.json', 'luna-NOTAS.md'];
for (const f of FILES) if (!fs.existsSync(path.join(here, f))) fail('falta el archivo', f);
if (bad) process.exit(1);
const tpl = read('luna-template.html');
for (const m of ['CSS', 'BASE', 'TEXTOS', 'DATA', 'MAPA', 'ASTRO', 'RENDER', 'APP', 'NOTAS', 'CABECERA', 'IDIOMA', 'EXPO:mareas']) if (tpl.split('{{' + m + '}}').length !== 2) fail('la plantilla debe tener una vez el marcador', m);
if (!tpl.includes('<html lang="{{LANG}}">')) fail('la plantilla debe declarar el idioma con el marcador LANG');
if (!/<p class="lee">[^\n]*\{\{EXPO:mareas\}\}/.test(tpl)) fail('el enlace de la ayuda con «Dos mareas al día» va en un párrafo .lee');
{ const orden = ['BASE', 'TEXTOS', 'DATA', 'MAPA', 'ASTRO', 'RENDER', 'APP'].map(m => tpl.indexOf('{{' + m + '}}')); if (orden.some((x, i) => i && x < orden[i - 1])) fail('la plantilla debe cargar BASE, TEXTOS, DATA, MAPA, ASTRO, RENDER y APP en ese orden'); }
const app = read('luna-app.js');
for (const id of new Set((app.match(/\$\('#[a-z][\w-]*'/g) || []).map(s => s.slice(4, -1)))) if (!tpl.includes('id="' + id + '"')) fail('luna-app.js usa #' + id + ' y la plantilla no lo tiene');

/* 2. datos */
const { CITIES, MOON, PHASES, JUMPS, PALABRAS, TOUR, LAND, ASTRO, RENDER } = new Function(read('luna-data.js') + read('luna-mapa.js') + read('luna-astro.js') + read('luna-render.js') + '\nreturn { CITIES, MOON, PHASES, JUMPS, PALABRAS, TOUR, LAND, ASTRO, RENDER };')();
const ids = new Set(), RESERVED = /^(vs|t\d+|paso\d+|sinlunas|settings|sidebar|customize|upgrade|downloads|comment.*|[ns]\d+[ew]\d+)$/;
for (const c of CITIES) {
  if (ids.has(c.id)) fail('id de lugar repetido:', c.id); ids.add(c.id);
  if (!/^[a-z0-9]+$/.test(c.id) || RESERVED.test(c.id) || c.id in PALABRAS) fail('id de lugar no válido (solo minúsculas y dígitos, sin palabras reservadas):', c.id);
  if (!(Math.abs(c.lat) <= 89.5) || !(Math.abs(c.lon) <= 180)) fail('coordenadas no válidas en', c.id);
  if ('n' in c) fail('el lugar', c.id, 'lleva su nombre en los datos: va en luna-textos.<idioma>.js');
  try { new Intl.DateTimeFormat('es-ES', { timeZone: c.tz }).format(0); } catch (e) { fail('zona horaria desconocida en', c.id + ':', c.tz); }
}
for (const [p, abre] of Object.entries(PALABRAS)) if (!/^[a-z]+$/.test(p) || RESERVED.test(p) || !['comparar', 'datos', 'recorrido'].includes(abre)) fail('palabra de enlace no válida:', p, abre);
for (const need of ['madrid', 'elcabo']) if (!ids.has(need)) fail('el recorrido necesita el lugar', need);
const arity = { seas: 4, floors: 4, spots: 4, rays: 7 };
for (const [k, n] of Object.entries(arity)) for (const f of MOON[k]) if (f.length !== n || f.some(v => !isFinite(v)) || Math.abs(f[0]) > 90 || Math.abs(f[1]) > 180 || !(f[2] > 0)) fail('entrada no válida en MOON.' + k + ':', JSON.stringify(f));
for (const l of MOON.labels) if (!/^[a-z0-9]+$/.test(l.id || '') || Math.abs(l.lat) > 90 || Math.abs(l.lon) > 100) fail('rótulo lunar no válido:', JSON.stringify(l));
if (PHASES[PHASES.length - 1][0] !== 360 || PHASES.some((p, i) => i && p[0] <= PHASES[i - 1][0])) fail('PHASES debe ser creciente y acabar en 360');
if (PHASES[0][1] !== PHASES[PHASES.length - 1][1]) fail('PHASES debe empezar y acabar en la misma fase');
const faseIds = [...new Set(PHASES.map(p => p[1]))];
for (const [el, id] of JUMPS) if (!faseIds.includes(id) || !(el >= 0 && el < 360) || PHASES.find(p => el < p[0])[1] !== id) fail('JUMPS: la elongación', el, 'no es la de la fase', id);
const actions = new Set((/const GO = \{([\s\S]*?)\n\};/.exec(app) || ['', ''])[1].match(/^\s{2}(\w+)\(\)/gm).map(s => s.trim().replace('()', '')));
const pasoIds = TOUR.map(s => s.id);
if (new Set(pasoIds).size !== pasoIds.length) fail('hay pasos del recorrido con el mismo id');
for (const s of TOUR) { if (!/^[a-z0-9]+$/.test(s.id || '')) fail('paso del recorrido sin id válido:', JSON.stringify(s)); if (!actions.has(s.go)) fail('acción de recorrido inexistente:', s.go); if ('t' in s || 'd' in s || typeof (s.demo || false) !== 'boolean') fail('el paso', s.id, 'lleva texto en los datos: va en luna-textos.<idioma>.js'); }
if (TOUR.length > 9) fail('el enlace profundo solo admite nueve pasos (-paso1 a -paso9)');

/* 3. mapa */
const polys = RENDER.decodeLand(LAND); let pts = 0;
for (const p of polys) for (const r of p) { if (r.length < 6) fail('anillo con menos de tres puntos'); for (let i = 0; i < r.length; i += 2) { pts++; if (Math.abs(r[i]) > 180.001 || Math.abs(r[i + 1]) > 90.001) { fail('punto fuera de rango en el mapa'); break; } } }
const mask = RENDER.landMask(LAND, 720); let land = 0, tot = 0;
for (let j = 0; j < mask.h; j++) { const w = Math.cos((90 - (j + .5) / mask.h * 180) * Math.PI / 180); for (let i = 0; i < mask.w; i++) { tot += w; if (mask.data[j * mask.w + i]) land += w; } }
const landPct = land / tot * 100;
if (landPct < 27 || landPct > 31) fail('la fracción de tierra firme del mapa debería rondar el 29 %: sale', landPct.toFixed(1));

/* 4. astronomía frente a la referencia */
const ref = JSON.parse(read('luna-ref.json')), A = ASTRO, R2D = 180 / Math.PI;
const sep = (a, b, c, d) => Math.acos(Math.min(1, A.dot(A.vecOf(a, b), A.vecOf(c, d)))) * R2D, dang = (a, b) => Math.abs(A.n180(a - b));
const M = { moon: 0, sun: 0, altaz: 0, frac: 0, lib: 0, giro: 0, salida: 0, paso: 0, fase: 0 };
ref.muestras.forEach((s, i) => {
  const F = A.frame(s.ms), o = A.observe(F, s.lat, s.lon);
  M.moon = Math.max(M.moon, sep(F.sub.moon[0], F.sub.moon[1], s.subMoon[0], s.subMoon[1]) * 3600);
  M.sun = Math.max(M.sun, sep(F.sub.sun[0], F.sub.sun[1], s.subSun[0], s.subSun[1]) * 3600);
  M.altaz = Math.max(M.altaz, sep(o.alt, o.az, s.alt, s.az) * 3600);
  M.frac = Math.max(M.frac, Math.abs(F.frac - s.frac));
  M.lib = Math.max(M.lib, Math.abs(F.moon.lib[0] - s.lib[0]), dang(F.moon.lib[1], s.lib[1]));
  if (s.alt < 87) M.giro = Math.max(M.giro, dang(o.limb, s.limb), dang(o.north, s.north), dang(o.cnorth, s.cnorth));
  if (Math.abs(s.lat) < 62) {
    const ri = A.nextRise(s.lat, s.lon, s.ms), se = A.nextSet(s.lat, s.lon, s.ms), tr = A.nextTransit(s.lat, s.lon, s.ms);
    if (!!ri !== !!s.rise || !!se !== !!s.set) fail('salida o puesta que no coincide con la referencia en la muestra', i);
    if (ri && s.rise) M.salida = Math.max(M.salida, Math.abs(ri / 1000 - s.rise)); if (se && s.set) M.salida = Math.max(M.salida, Math.abs(se / 1000 - s.set));
    if (tr && s.transit) M.paso = Math.max(M.paso, Math.abs(tr / 1000 - s.transit));
  }
  if (i % 3 === 0) M.fase = Math.max(M.fase, Math.abs(A.phaseTime(s.ms, 180) / 1000 - s.full), Math.abs(A.phaseTime(s.ms, 0) / 1000 - s.newMoon));
});
/* tolerancias: son las cifras que se citan en la ayuda y en las notas */
const LIM = { moon: 15, sun: 60, altaz: 15, frac: .0001, lib: .1, giro: .1, salida: 90, paso: 20, fase: 120 };
for (const k of Object.keys(LIM)) if (!(M[k] <= LIM[k])) fail('error de ' + k + ' fuera de tolerancia:', M[k], '>', LIM[k]);

/* El margen de la parte iluminada, lo que cambia de un lugar a otro: la cuenta corta (ASTRO.margen) frente a mirar la Luna desde una
   rejilla de lugares que la tienen a la vista. Ninguno puede pasar de él, y alguno tiene que rozarlo */
let dMargen = 0;
ref.muestras.forEach((s, i) => {
  if (i % 4) return; const F = A.frame(s.ms), m = A.margen(F); let peor = 0;
  for (let lat = -88; lat <= 88; lat += 4) for (let lon = -180; lon < 180; lon += 4) { const o = A.observe(F, lat, lon); if (o.alt > 0) peor = Math.max(peor, Math.abs(o.frac - F.frac)); }
  if (peor > m + .00002) fail('desde algún lugar la parte iluminada se aparta más de lo que dice ASTRO.margen, en la muestra', i + ':', peor, '>', m);
  dMargen = Math.max(dMargen, m - peor);
});
if (!(dMargen < .0002)) fail('ASTRO.margen da de más:', dMargen);

/* 5. el dibujo de la fase debe iluminar la misma fracción que da el cálculo */
const flat = { w: 2, h: 1, data: new Uint8Array([200, 200]) }; let dLit = 0;
for (const day of [2, 6, 10, 14, 19, 24]) {
  const F = A.frame(Date.UTC(2026, 10, 9 + day)), m = F.view.m, up = F.view.up;
  const d = RENDER.moonDisc(240, { right: A.cross(m, up), up, front: [-m[0], -m[1], -m[2]], xb: F.moon.xb, yb: F.moon.yb, zb: F.moon.pole, sun: F.toSun, shine: 0 }, flat);
  dLit = Math.max(dLit, Math.abs(d.lit - F.frac));
}
if (dLit > .004) fail('la fracción iluminada del dibujo se aparta de la calculada:', dLit);

/* 6. lógica y plantilla: qué textos piden, y que no lleven ninguno */
const uiTpl = [...new Set([...tpl.matchAll(/\{\{t:([^{}]*)\}\}/g)].map(m => m[1]))];
/* los textos que luna-app.js pide con la clave escrita entera, T.ui['clave'], y las frases, T.f.nombre */
const uiApp = [...new Set([...app.matchAll(/T\.ui\[['"]([^'"]+)['"]\]/g)].map(m => m[1]))];
const fApp = [...new Set([...app.matchAll(/T\.f\.(\w+)/g)].map(m => m[1]))];
if (/T\.(ui|f)\[[^'"\]]/.test(app)) fail('luna-app.js pide un texto con una clave calculada: la comprobación no puede seguirla');
for (const f of ['luna-app.js', 'luna-data.js', 'luna-astro.js', 'luna-render.js']) {
  if (/[áéíóúñ¿¡]/i.test(read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''))) fail(f, 'parece llevar texto en español fuera de los comentarios (va en luna-textos.<idioma>.js)');
}
if (/[áéíóúñ]/i.test(tpl.replace(/\{\{t:[^{}]*\}\}/g, '').replace(/<!--[\s\S]*?-->/g, ''))) fail('la plantilla parece llevar texto en español fuera de los marcadores');
/* el pie se escribe en un solo sitio, putPie, que es donde fitPie prueba qué versión de cada texto cabe entera: escrito
   en otro, podría volver a cortarse */
{ const put = (/function putPie[\s\S]*?\n\}/.exec(app) || [''])[0];
  for (const id of ['ph-name', 'ph-sub', 'ck-big', 'ck-sub']) { const w = `$('#${id}').textContent =`; if (app.split(w).length !== 2 || !put.includes(w)) fail(`luna-app.js debe escribir #${id} solo en putPie, que mide qué versión del pie cabe`); } }
/* la lista de lugares: en un móvil la hora y la altura no caben junto al nombre, y si no se mide salen cortadas */
{ const fn = n => (new RegExp('function ' + n + '\\(\\)[\\s\\S]*?\\n\\}').exec(app) || [''])[0];
  if (!/showModal\(\)[\s\S]*fitPlaces\(\)/.test(fn('openPlaces')) || !/dPlaces\.open\) fitPlaces\(\)/.test(fn('measure'))) fail('luna-app.js debe medir la lista de lugares (fitPlaces) al abrirla y al cambiar la ventana de tamaño');
  if (!read('luna-styles.css').includes('.res-list.two .res{')) fail('luna-styles.css no tiene la lista de lugares en dos renglones (.res-list.two), la que pone fitPlaces'); }
/* estados del cielo que nombra luna-app.js (skyState) */
const CIELO = ['dia', 'alba', 'ocaso', 'crepusculo', 'noche'];
/* un porcentaje no se escribe sin su margen: solo lo forma luzDe, que da los dos */
{ const luz = (/function luzDe[\s\S]*?\n\}/.exec(app) || [''])[0], n = s => s.split('FMT.pct(').length - 1; if (!n(luz) || n(luz) !== n(app) || !luz.includes('A.margen(')) fail('luna-app.js debe formar los porcentajes solo en luzDe, con su margen (ASTRO.margen)'); }
{ const src = (/function skyState[\s\S]*?\n\}/.exec(app) || [''])[0]; for (const k of CIELO) if (!src.includes("'" + k + "'")) fail('skyState ya no nombra el estado del cielo', k); }

/* 7. textos: un archivo por idioma; el español es la referencia */
const base = {}; vm.createContext(base);
vm.runInContext(fs.readFileSync(path.join(here, '..', 'base', 'base-fmt.js'), 'utf8') + '\nthis.BASEFMT = BASEFMT;', base);
const langs = fs.readdirSync(here).map(f => (f.match(/^luna-textos\.([a-z]{2})\.js$/) || [])[1]).filter(Boolean).sort((a, b) => (b === 'es') - (a === 'es') || a.localeCompare(b));
const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
/* cifras que ciertos textos deben decir porque salen de la lógica, de las tolerancias de arriba o de la referencia.
   La latitud máxima del punto sublunar se mide aquí, en los años en que más se aleja del ecuador (uno de cada 18 o 19):
   sumar la oblicuidad y la inclinación medias, 23,44 + 5,14, se queda una décima corto, porque la órbita se balancea. */
const anos = ref.muestras.map(m => new Date(m.ms).getUTCFullYear());
const SALTO = (/const st = e\.shiftKey \? (\d+) : (\d+);/.exec(app) || []).slice(1).map(Number);
if (SALTO.length !== 2) fail('no encuentro en luna-app.js cuántos grados mueven las flechas');
let TOPE = 0, MARGEN = 0;
for (const y of [1950, 1969, 1987, 2006, 2025, 2043, 2062]) for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 3 * 3600e3) { const Fr = A.frame(t); TOPE = Math.max(TOPE, Math.abs(Fr.sub.moon[0])); MARGEN = Math.max(MARGEN, A.margen(Fr)); }
if (!(TOPE > 28.7 && TOPE < 28.75)) fail('el punto sublunar ya no llega a unos 28,7° del ecuador:', TOPE);
if (!(MARGEN < .01)) fail('la ayuda dice que el margen de la parte iluminada nunca llega a 1 punto y sale', MARGEN);
const DEBE = {
  'ui «ayuda.flechas»': [SALTO[1]], 'ui «ayuda.flechas.fin»': [SALTO[0]],
  'ui «datos.nota»': [10, LIM.giro, LIM.frac * 100],
  'ui «ayuda.exacto»': [1950, 2075, 10, 1],      /* 1 punto: MARGEN, arriba */
  'ui «ayuda.dibujo»': [1, 110e6], 'ui «ayuda.mareas.ver»': [2],
  'pasos.frontera.d': [Math.round(TOPE * 10) / 10, Math.round(TOPE - 23.44)],   /* y cuánto pasa de los trópicos */
};
if (Math.min(...anos) < 1950 || Math.max(...anos) > 2075) fail('las muestras de referencia se salen de los años que dice la ayuda (1950 a 2075)');
if (!(M.moon <= 10.5)) fail('la ayuda dice que la Luna se desvía unos 10″ como mucho y el error medido es', M.moon);
/* argumentos de prueba para las frases, ya escritos como los escribiría la aplicación en cada idioma */
const ARGS = (T, F) => {
  const dia = new Intl.DateTimeFormat(T.locale, { weekday: 'short', timeZone: 'UTC' }).format(Date.UTC(2026, 10, 14)).replace(/\./g, '');
  const pct = F.pct(.623, 1), mas = F.fixed(.7, 1), con = T.f.conMargen(F.fixed(62.3, 1), F.pct(.007, 1)), punto = F.fixed(12.3, 1) + '° ' + T.ui['pt.n'] + ', ' + F.fixed(45.6, 1) + '° ' + T.ui['pt.o'];
  return {
    paso: [[3, 5]], reloj: [[3], [1]], aLas: [['', '09:02'], [dia, '01:39']], dias: [[F.fixed(12)], [F.fixed(1)]], diasHoras: [[T.f.dias(F.fixed(2)), '14 h']], dentro: [['3 h']], hace: [['45 min']], horaSolar: [['21:40']],
    capAltura: [['34°', T.rumbos[3]]], capSale: [[T.f.aLas(dia, '12:39')]], capLado: [[T.f.reloj(8)]], capTierra: [[]], capBorde: [[]], capDetras: [[T.lugares.sidney]], capLosdos: [[]],
    conMargen: [[F.fixed(62.3, 1), F.pct(.007, 1)]], iluminada: [[con]], iluminadaPie: [[con]], relojLocal: [[T.f.hace('3 h')]],
    cmpGiro: [['180°']], cvDetras: [[T.lugares.sidney]], pistaOculta: [[T.lugares.madrid]],
    vivoLuz: [[T.fases.llena, pct, mas]], vivoLuna: [['34°', T.rumbos[3], T.f.reloj(3)]], vivoUno: [[T.lugares.madrid, '21:40', T.f.vivoLuz(T.fases.llena, pct, mas), T.ui['cap.cenit']]],
    vivoCielo: [['A', T.lugares.madrid, '21:40', T.ui['vivo.bajo']]], vivoDos: [[T.f.vivoLuz(T.fases.llena, pct, mas), T.ui['cmp.no'], 'A.', 'B.']],
    datoFase: [[T.fases.llena, F.fixed(384400) + ' km']], haciaReloj: [[T.f.reloj(1), '31°']], norteDer: [['12°']], norteIzq: [['12°']],
    regla: [[punto, F.fixed(123.4, 1) + '°', F.fixed(123.9, 1) + '°']], reglaDos: [[punto, F.fixed(12.3, 1) + '°', F.fixed(192.5, 1) + '°', F.fixed(179.8, 1) + '°']],
    lugarYa: [['A']], lugaresSub: [[dia + ' 14', '21:40', 17, 29, con]],
  };
};
/* las frases que pueden no caber, en el pie y debajo de los discos, dan sus versiones, de la más larga a la más corta, y luna-app.js
   pone la más larga con la que cabe todo (fitPie y pies) */
const VERSIONES = new Set(['iluminadaPie', 'relojLocal', 'capAltura', 'capSale', 'capTierra', 'capBorde', 'capDetras', 'capLosdos']);
const GRUPOS = [['lugares', CITIES.map(c => c.id)], ['luna', MOON.labels.map(l => l.id)], ['fases', faseIds], ['cielo', CIELO]];
const texts = {}, summary = [], figSummary = [];
if (langs[0] !== 'es') fail('falta luna-textos.es.js');
for (const lang of langs) {
  const file = 'luna-textos.' + lang + '.js', T = texts[lang] = loadTexts(path.join(here, file)), tref = texts.es;
  const err = (...a) => fail(file + ':', ...a);
  if (T.lang !== lang) err('declara el idioma', T.lang);
  if (!base.BASEFMT.REG[lang]) { err('base-fmt.js no tiene configuración regional para', lang); continue; }
  if (typeof T.locale !== 'string' || T.locale.split('-')[0] !== lang || !Intl.DateTimeFormat.supportedLocalesOf([T.locale]).length) err('locale debe ser una configuración regional de', lang, 'que Intl conozca:', T.locale);
  const F = base.BASEFMT(lang);
  const str = (v, what, min = 1) => { if (typeof v !== 'string' || v.trim().length < min) err(what, min > 1 ? 'falta o es demasiado corto' : 'falta'); else if (v !== v.trim() || / {2}/.test(v)) err(what, 'tiene espacios de más'); };
  for (const [k, v] of Object.entries(T.ui)) str(v, 'ui «' + k + '»');
  for (const [k, v] of Object.entries(T.f)) if (typeof v !== 'function') err('f.' + k, 'debe ser una función');
  for (const k of uiTpl) if (!(k in T.ui)) err('la plantilla pide el texto «' + k + '»');
  for (const k of uiApp) if (!(k in T.ui)) err('luna-app.js pide el texto «' + k + '»');
  for (const k of fApp) if (!(k in T.f)) err('luna-app.js pide la frase', k);
  for (const k of Object.keys(T.ui)) if (!uiTpl.includes(k) && !uiApp.includes(k)) console.log('aviso:', file, 'tiene un texto que nadie usa:', k);
  for (const k of Object.keys(T.f)) if (!fApp.includes(k)) console.log('aviso:', file, 'tiene una frase que nadie usa:', k);
  for (const [grupo, ids] of GRUPOS) {
    if (!same(Object.keys(T[grupo] || {}), ids)) err(grupo, 'no coincide con los datos:', ids.filter(i => !(i in (T[grupo] || {}))).concat(Object.keys(T[grupo] || {}).filter(i => !ids.includes(i))).join(', ')); else for (const id of ids) str(T[grupo][id], grupo + '.' + id);
  }
  /* los nombres breves son de lugares que existen, y más cortos que el entero */
  for (const [id, n] of Object.entries(T.breves || { '': '' })) { str(n, 'breves.' + id); if (!ids.has(id) || !(n.length < T.lugares[id].length)) err('breves.' + id, 'no es un lugar o no es más corto que su nombre'); }
  /* un botón con su texto breve se sigue llamando como el entero: quien lo pide por lo que lee, lo encuentra */
  if (!T.ui['irSalida'].toLowerCase().includes(T.ui['irSalida.breve'].toLowerCase())) err('irSalida.breve no está dentro de irSalida');
  if (!Array.isArray(T.rumbos) || T.rumbos.length !== 8 || new Set(T.rumbos).size !== 8) err('rumbos debe tener ocho rumbos distintos'); else T.rumbos.forEach((r, i) => str(r, 'rumbos[' + i + ']'));
  if (!same(Object.keys(T.pasos || {}), pasoIds)) err('pasos no coincide con los datos:', pasoIds.filter(i => !(i in (T.pasos || {}))).concat(Object.keys(T.pasos || {}).filter(i => !pasoIds.includes(i))).join(', '));
  for (const st of TOUR) {
    const t = (T.pasos || {})[st.id]; if (!t) continue;
    str(t.n, `pasos.${st.id}.n`); str(t.d, `pasos.${st.id}.d`, 80);
    if (!!st.demo !== ('demo' in t)) err(`pasos.${st.id}`, st.demo ? 'necesita el texto del botón que repite la animación (demo)' : 'tiene un botón demo que los datos no piden'); else if (st.demo) str(t.demo, `pasos.${st.id}.demo`);
    for (const k of Object.keys(t)) if (!['n', 'd', 'demo'].includes(k)) err(`pasos.${st.id}`, 'tiene un campo desconocido:', k);
  }
  if (bad) continue;
  /* el último paso nombra los dos lugares que pone en pantalla */
  for (const id of ['madrid', 'elcabo']) if (!T.pasos.frontera.d.includes(T.lugares[id])) err('pasos.frontera.d debería nombrar', T.lugares[id]);
  /* todos los textos de este idioma, con su nombre */
  const todos = Object.keys(T.ui).map(k => ['ui «' + k + '»', T.ui[k]]);
  for (const [g] of GRUPOS) for (const k of Object.keys(T[g])) todos.push([g + '.' + k, T[g][k]]);
  T.rumbos.forEach((r, i) => todos.push(['rumbos[' + i + ']', r]));
  for (const id of Object.keys(T.breves)) todos.push(['breves.' + id, T.breves[id]]);
  for (const id of pasoIds) for (const k of Object.keys(T.pasos[id])) todos.push([`pasos.${id}.${k}`, T.pasos[id][k]]);
  const args = ARGS(T, F), versiones = {};
  for (const k of Object.keys(T.f)) {
    if (typeof T.f[k] !== 'function') continue;
    if (!args[k]) { err('luna-check.js no tiene argumentos de prueba para la frase', k); continue; }
    args[k].forEach((a, i) => {
      const r = T.f[k](...a), lista = Array.isArray(r) ? r : [r];
      if (VERSIONES.has(k) !== Array.isArray(r)) err('f.' + k, VERSIONES.has(k) ? 'puede no caber y debe dar sus versiones, de la más larga a la más corta' : 'debe dar un solo texto');
      versiones[`${k} ${i}`] = lista.length;
      lista.forEach((s, v) => {
        if (typeof s !== 'string' || !s.trim() || /undefined|NaN|\[object/.test(s)) err('f.' + k, 'no da un texto válido:', s);
        else if (v && typeof lista[v - 1] === 'string' && s.length >= lista[v - 1].length) err('f.' + k, `(caso ${i + 1}) no va de la versión más larga a la más corta`);
        todos.push([`f.${k} (caso ${i + 1}${Array.isArray(r) ? ', versión ' + (v + 1) : ''})`, s]);
      });
    });
  }
  T.todos = Object.fromEntries(todos); T.versiones = versiones;
  /* cada texto que cita un dato debe decir su cifra */
  for (const [what, nums] of Object.entries(DEBE)) {
    const s = T.todos[what]; if (typeof s !== 'string') { err('no existe el texto', what); continue; }
    const figs = figures(s, lang);
    for (const n of nums) if (!figs.some(x => typeof x === 'number' && Math.abs(x - n) <= 1e-9 * Math.max(1, Math.abs(n)))) err(what, 'debería decir la cifra', n, 'y dice', JSON.stringify(figs));
  }
  /* ninguna cifra con más de cuatro dígitos seguidos sin el espacio de los miles (los años no llegan) */
  for (const [what, s] of todos) if (typeof s === 'string' && /\d{5,}/.test(s.replace(/\d[.,]\d+/g, ''))) err(what, 'tiene una cifra larga sin separar los miles');
  if (tref && T !== tref && tref.todos) {
    for (const g of ['ui', 'f', 'breves']) if (!same(Object.keys(T[g]), Object.keys(tref[g]))) err(g, 'no tiene las mismas claves que el español:', Object.keys(tref[g]).filter(k => !(k in T[g])).concat(Object.keys(T[g]).filter(k => !(k in tref[g]))).join(', '));
    for (const k of Object.keys(tref.f)) if (T.f[k] && T.f[k].length !== tref.f[k].length) err('f.' + k, 'no recibe los mismos datos que en español');
    for (const k of Object.keys(tref.versiones)) if (T.versiones[k] !== tref.versiones[k]) err('f.' + k.replace(/ \d+$/, ''), 'no da las mismas versiones que en español');
    /* las cifras de cada texto deben ser las del original, con su formato y su escala */
    let figs = 0;
    for (const [what, a] of Object.entries(tref.todos)) {
      const b = T.todos[what]; if (typeof a !== 'string' || typeof b !== 'string') continue;
      figs++; const d = sameFigures(a, 'es', b, lang);
      if (d) err(what, 'no dice las mismas cifras que en español:', JSON.stringify(d[0]), 'frente a', JSON.stringify(d[1]));
    }
    figSummary.push(`${lang} frente a es en ${figs} textos`);
  }
  summary.push(`${lang} (${Object.keys(T.ui).length} de interfaz, ${Object.keys(T.f).length} frases, ${Object.keys(T.lugares).length} lugares, ${Object.keys(T.pasos).length} pasos)`);
}

const f1 = (x, d = 1) => x.toFixed(d).replace('.', ',');
console.log(`lugares: ${CITIES.length} · pasos del recorrido: ${TOUR.length} · casquetes lunares: ${MOON.seas.length} · costas: ${polys.length} polígonos, ${pts} puntos (${f1(landPct)} % de tierra)`);
console.log(`astronomía frente a ${ref.muestras.length} muestras de ${ref.fuente.split(' (')[0]}:`);
console.log(`  Luna ${f1(M.moon)}″ · Sol ${f1(M.sun)}″ · altura y rumbo ${f1(M.altaz)}″ · fracción iluminada ${f1(M.frac * 100, 3)} puntos · libración ${f1(M.lib, 3)}° · giro del disco ${f1(M.giro, 3)}°`);
console.log(`  la parte iluminada cambia de un lugar a otro hasta ${f1(MARGEN * 100, 2)} puntos; la cuenta corta da de más hasta ${f1(dMargen * 100, 3)}`);
console.log(`  salida y puesta ${f1(M.salida, 0)} s · paso por el meridiano ${f1(M.paso)} s · fases ${f1(M.fase, 0)} s · dibujo de la fase ${f1(dLit * 100, 2)} puntos`);
console.log('textos:', summary.join(', '));
if (figSummary.length) console.log('cifras:', figSummary.join(', '));
console.log(bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
process.exit(bad ? 1 : 0);
