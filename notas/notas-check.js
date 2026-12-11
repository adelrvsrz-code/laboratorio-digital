/* Comprobaciones de las notas, sin navegador y sin instalar nada: node notas/notas-check.js
   1. datos: exposiciones, rutas, fechas, slugs, enlaces y figuras de cada nota
   2. cifras: las que salen de las matemáticas de la exposición, recalculadas aquí por otro camino
   3. textos: mismas claves, mismos bloques y mismas cifras en todos los idiomas; cada cifra calculada se usa
   4. páginas: todas se componen en los tres modos, sin restos, y sus enlaces internos llevan a páginas que existen
   Si algo falla, sale con error y el despliegue no publica nada. */
const fs = require('fs'), path = require('path');
const N = require('./notas-lib.js'), S = require('../base/base-sitio.js');
const { figures, sameFigures } = require('../base/base-cifras.js');
const here = __dirname, read = f => fs.readFileSync(path.resolve(here, f), 'utf8');
let bad = 0, n = 0; const fail = (...a) => { bad++; console.log('ERROR:', ...a); };
const ok = (cond, ...a) => { n++; if (!cond) fail(...a); };

const D = N.datos(), langs = N.idiomas();
ok(langs.includes('es'), 'falta notas-textos.es.js');
ok(langs.length === Object.keys(D.SECCION).length, 'hay rutas de sección para idiomas sin archivo de textos:', Object.keys(D.SECCION).filter(l => !langs.includes(l)).join(', '));
for (const l of langs) ok(S.LANGS[l], 'base-sitio.js no conoce el idioma', l);

/* ---------- 1. datos ---------- */
for (const [id, e] of Object.entries(D.EXPOS)) {
  const build = path.resolve(here, '..', id, id + '-build.js');
  ok(fs.existsSync(build), 'EXPOS.' + id + ': no existe', build);
  if (!fs.existsSync(build)) continue;
  const src = fs.readFileSync(build, 'utf8');
  ok(e.rutas.es, 'EXPOS.' + id + ' no tiene ruta en español');
  for (const [l, r] of Object.entries(e.rutas)) ok(/^([a-z0-9-]+\/)+$/.test(r) && src.includes("'" + r + "'"), 'EXPOS.' + id + '.rutas.' + l + ' («' + r + '») no es la ruta que declara ' + id + '-build.js');
  ok(/^#[0-9a-f]{6}$/.test(e.tinte), 'EXPOS.' + id + '.tinte no es un color');
  for (const f of e.fuentes || []) ok(fs.existsSync(path.resolve(here, f)), 'EXPOS.' + id + ': no existe la fuente', f);
}
const fechaOk = f => /^\d{4}-\d{2}-\d{2}$/.test(f) && !isNaN(Date.parse(f + 'T12:00:00Z')) && new Date(f + 'T12:00:00Z').toISOString().slice(0, 10) === f;
const ids = new Set(), slugs = {};
D.NOTAS.forEach((nota, i) => {
  const w = 'nota «' + nota.id + '»: ';
  ok(/^[a-z0-9-]+$/.test(nota.id) && !ids.has(nota.id), w + 'id repetido o mal escrito'); ids.add(nota.id);
  ok(D.EXPOS[nota.expo], w + 'exposición desconocida «' + nota.expo + '»');
  ok(fechaOk(nota.fecha), w + 'fecha mal escrita');
  if (nota.cambio !== undefined) ok(fechaOk(nota.cambio) && nota.cambio >= nota.fecha, w + 'la fecha de cambio está mal escrita o es anterior a la de publicación');
  if (i) ok(D.NOTAS[i - 1].fecha >= nota.fecha, w + 'las notas van de la más reciente a la más antigua');
  for (const l of langs) {
    const s = nota.slug[l];
    ok(typeof s === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s) && s !== 'feed', w + 'slug en ' + l + ' ausente o mal escrito');
    ok(!(slugs[l] = slugs[l] || new Set()).has(s), w + 'slug repetido en ' + l); slugs[l].add(s);
  }
  ok(nota.enlaces && typeof nota.enlaces.expo === 'string', w + 'falta el enlace «expo», el del botón final');
  const vistas = D.EXPOS[nota.expo] && N.expo(nota.expo).VISTAS;
  for (const [k, h] of Object.entries(nota.enlaces || {})) {
    ok(/^[\w.=&-]*$/.test(h), w + 'el enlace «' + k + '» lleva caracteres que no caben en un hash');
    if (vistas) ok(vistas.includes(h.split('&')[0]), w + 'el enlace «' + k + '» no empieza por una vista de la exposición: ' + h);
  }
  for (const f of nota.figuras || []) ok(typeof D.FIGURAS[f] === 'function', w + 'no existe la figura «' + f + '»');
});

/* ---------- 2. cifras recalculadas ---------- */
/* Lo que aquí se sabe por otro camino, por nota: clave → valor. Lo demás solo se exige que sea un número finito. */
const cents = r => 1200 * Math.log2(r);
const coma = cents(Number(3n ** 12n) / Number(2n ** 19n)), sintonica = cents(81 / 80), DO = 440 / Math.pow(2, 9 / 12);
const SABIDO = {
  piano: {
    quintas: 12 * cents(1.5), octavas: 8400, coma, tres: Number(3n ** 12n), dos: Number(2n ** 19n), igual: coma / 12, raiz: Math.pow(2, 1 / 12),
    meso: sintonica / 4, loboMeso: 8400 - 11 * (cents(1.5) - sintonica / 4) - cents(1.5), pura: cents(5 / 4), tercera: 400 - cents(5 / 4), doHz: DO,
    batQuinta: 1 / (3 * DO - 2 * DO * Math.pow(2, 7 / 12)), batTercera: 4 * DO * Math.pow(2, 4 / 12) - 5 * DO,
  },
};
ok(3n ** 12n === 531441n && 2n ** 19n === 524288n && 3n ** 12n > 2n ** 19n, 'la coma pitagórica no es 531 441/524 288');
for (const nota of D.NOTAS) {
  const c = N.crudas(nota), s = SABIDO[nota.id] || {};
  ok(SABIDO[nota.id] || !Object.keys(c).length, 'nota «' + nota.id + '»: sus cifras no se recalculan en notas-check.js (SABIDO)');
  for (const [k, [v, tipo, d]] of Object.entries(c)) {
    ok(Number.isFinite(v) && ['num', 'cents'].includes(tipo) && Number.isInteger(d) && d >= 0, 'nota «' + nota.id + '»: cifra «' + k + '» mal definida');
    ok(k in s && Math.abs(v - s[k]) <= 1e-9 * Math.max(1, Math.abs(s[k])), 'nota «' + nota.id + '»: la cifra «' + k + '» vale ' + v + ' y recalculada, ' + s[k]);
  }
}

/* ---------- 3. textos ---------- */
const T = Object.fromEntries(langs.map(l => [l, N.textos(l)]));
const claves = o => Object.keys(o).sort().join(' ');
const mismas = (que, f) => { for (const l of langs) ok(claves(f(T[l])) === claves(f(T.es)), que + ': ' + l + ' no tiene las mismas claves que es'); };
mismas('ui', t => t.ui); mismas('expos', t => t.expos); mismas('cert', t => t.cert); mismas('notas', t => t.notas);
for (const l of langs) {
  ok(claves(T[l].expos) === claves(D.EXPOS), l + ': expos no nombra las mismas exposiciones que notas-data.js');
  ok(claves(T[l].cert) === [...D.CERTEZAS].sort().join(' '), l + ': cert no tiene los niveles de notas-data.js');
  ok(claves(T[l].notas) === [...ids].sort().join(' '), l + ': las notas con textos no son las de notas-data.js');
  /* el nombre de una exposición es el de su propio archivo de textos, cuando lo tiene */
  for (const id of Object.keys(D.EXPOS)) {
    const f = path.resolve(here, '..', id, id + '-textos.' + l + '.js');
    if (fs.existsSync(f)) { const m = fs.readFileSync(f, 'utf8').match(/'titulo':\s*'((?:[^'\\]|\\.)*)'/); ok(m && m[1].replace(/\\'/g, "'") === T[l].expos[id], l + ': la exposición «' + id + '» se llama «' + (m && m[1]) + '» y aquí «' + T[l].expos[id] + '»'); }
  }
}
/* las piezas de texto de una nota en un idioma, con las cifras dadas: [nombre, texto] */
function piezas(nota, l, c) {
  const t = T[l].notas[nota.id], out = [['titulo', t.titulo], ['descripcion', t.descripcion(c)], ['entrada', t.entrada(c)], ['boton', t.boton]];
  t.cuerpo(c).forEach(([tipo, v], i) => out.push(['cuerpo ' + (i + 1) + ' (' + tipo + ')', tipo === 'fig' ? '' : v]));
  for (const [f, g] of Object.entries(t.figs)) { out.push(['figura ' + f + ', alt', g.alt(c)], ['figura ' + f + ', pie', g.pie(c)]); for (const [k, v] of Object.entries(g.r(c))) out.push(['figura ' + f + ', rótulo ' + k, v]); }
  t.cifras(c).forEach(([v, que, z], i) => out.push(['cifras ' + (i + 1), que]));
  t.fuentes.forEach((v, i) => out.push(['fuentes ' + (i + 1), v]));
  return out;
}
const AMERICANO = /\b(meters?|centers?|colors?|neighbors?|fibers?|liters?|gray|tuned? up|favorite|analyze[ds]?)\b/i;
for (const nota of D.NOTAS) {
  const w = 'nota «' + nota.id + '»';
  const P = {};
  for (const l of langs) {
    const t = T[l].notas[nota.id], usadas = new Set(), c = N.cifras(nota, l);
    P[l] = piezas(nota, l, new Proxy(c, { get: (o, k) => { if (typeof k === 'string') { if (!(k in o)) fail(w + ', ' + l + ': el texto pide la cifra «' + k + '» y no existe'); usadas.add(k); } return o[k]; } }));
    for (const k of Object.keys(c)) ok(usadas.has(k), w + ', ' + l + ': la cifra «' + k + '» se calcula y el texto no la usa');
    ok(t.titulo && !/[.:]$/.test(t.titulo) && t.titulo.length <= 70, w + ', ' + l + ': título vacío, con punto final o de más de 70 caracteres');
    ok(t.descripcion(c).length <= 170, w + ', ' + l + ': la descripción pasa de 170 caracteres (' + t.descripcion(c).length + ')');
    ok(t.entrada(c).length <= 200, w + ', ' + l + ': la entrada pasa de 200 caracteres y no cabe en la imagen para compartir (' + t.entrada(c).length + ')');
    ok(claves(t.figs) === [...(nota.figuras || [])].sort().join(' '), w + ', ' + l + ': las figuras con textos no son las de notas-data.js');
    const enCuerpo = t.cuerpo(c).filter(b => b[0] === 'fig').map(b => b[1]);
    ok(enCuerpo.join(' ') === (nota.figuras || []).join(' '), w + ', ' + l + ': el cuerpo no usa las figuras de notas-data.js en su orden');
    for (const [, , z] of t.cifras(c)) ok(D.CERTEZAS.includes(z), w + ', ' + l + ': nivel de certeza desconocido «' + z + '»');
    ok(t.cifras(c).length > 0 && t.fuentes.length > 0, w + ', ' + l + ': sin cifras o sin fuentes');
    for (const [k, v] of P[l]) {
      if (l === 'es') ok(!/\d\s+mil\s+millones/.test(v), w + ', es, ' + k + ': «mil millones» tras una cifra');
      if (l === 'en') ok(!AMERICANO.test(v), w + ', en, ' + k + ': ortografía no británica');
      for (const m of v.matchAll(/\]\(#([\w-]*)\)/g)) ok(m[1] === '' || m[1] in nota.enlaces, w + ', ' + l + ', ' + k + ': enlace «' + m[1] + '» desconocido');
    }
  }
  for (const l of langs.filter(x => x !== 'es')) {
    ok(P[l].length === P.es.length && P[l].every(([k], i) => k === P.es[i][0]), w + ': ' + l + ' no tiene los mismos bloques, figuras, cifras y fuentes que es');
    ok(T[l].notas[nota.id].cifras(N.cifras(nota, l)).map(x => x[2]).join(' ') === T.es.notas[nota.id].cifras(N.cifras(nota, 'es')).map(x => x[2]).join(' '), w + ': ' + l + ' no da los mismos niveles de certeza que es');
    P.es.forEach(([k, v], i) => { if (!P[l][i]) return; const d = sameFigures(v, 'es', P[l][i][1], l); ok(!d, w + ', ' + k + ': es dice ' + JSON.stringify(d && d[0]) + ' y ' + l + ', ' + JSON.stringify(d && d[1])); });
    /* los mismos enlaces a la exposición, en el mismo orden */
    const en = x => x.map(([, v]) => [...v.matchAll(/\]\(#([\w-]*)\)/g)].map(m => m[1]).join(',')).join('|');
    ok(en(P[l]) === en(P.es), w + ': ' + l + ' no enlaza a la exposición en los mismos sitios que es');
  }
}

/* ---------- 4. plantilla y páginas ---------- */
const tpl = read('notas-template.html');
for (const m of ['LANG', 'TITULO', 'DESCRIPCION', 'CABECERA', 'META', 'CSS', 'TINTE', 'CONTENIDO', 'BASE']) ok(tpl.split('{{' + m + '}}').length === 2, 'la plantilla debe tener una vez el marcador', m);
ok(tpl.includes('<html lang="{{LANG}}">'), 'la plantilla debe declarar el idioma con el marcador LANG');
ok(!/>[^<{]*[a-záéíóúñ]{3,}[^<{]*</i.test(tpl.replace(/<(style|script)>[\s\S]*?<\/\1>/g, '')), 'la plantilla parece llevar texto fuera de los marcadores');

const rutas = new Set(['sitemap.xml']);
for (const l of langs) { rutas.add(S.PORTADAS[l].route).add(N.lugar.indice(l).route).add(N.lugar.feed(l).route); for (const nota of D.NOTAS) rutas.add(N.lugar.nota(nota, l).route); }
for (const e of Object.values(D.EXPOS)) for (const r of Object.values(e.rutas)) rutas.add(r);
const paginas = [];
for (const mode of ['sitio', 'dist', 'suelto']) for (const l of langs) {
  for (const nota of D.NOTAS) paginas.push([mode, l, N.lugar.nota(nota, l), () => N.paginaNota(nota, l, mode)]);
  paginas.push([mode, l, N.lugar.indice(l), () => N.paginaIndice(l, mode)]);
}
for (const [mode, l, lugar, f] of paginas) {
  const w = '/' + lugar.route + ' (' + mode + '): ';
  let html; try { html = f(); } catch (e) { fail(w + e.message); n++; continue; }
  ok(!/\{\{|\bundefined\b|\bNaN\b|\[object |=> /.test(html.replace(/<style>[\s\S]*?<\/style>/, '').replace(/<script>[\s\S]*?<\/script>/g, '')), w + 'quedan marcadores o valores sin escribir');
  ok(html.includes('<html lang="' + l + '">') && (html.match(/<h1>/g) || []).length === 1, w + 'idioma o título de página');
  ok((mode === 'sitio') === html.includes('rel="canonical"'), w + 'la cabecera para el sitio solo va en el sitio');
  ok(!/\d \d{3}(?!\d)/.test(html.replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' ')), w + 'hay miles separados con un espacio normal');
  for (const m of html.matchAll(/<svg[^>]*>/g)) ok(/role="img" aria-label="[^"]+"/.test(m[0]), w + 'una figura no tiene texto alternativo');
  if (mode !== 'sitio') continue;
  const p = S.leerPagina(html);
  ok(p.canonical === S.CONFIG.url + lugar.route && p.alternates.length === langs.length + 1, w + 'canonical o hreflang');
  for (const m of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const u = S.unescHtml(m[1]); if (/^https:/.test(u)) continue;
    const dest = path.posix.join('/', lugar.route, u.split('#')[0]).slice(1);
    ok(rutas.has(dest), w + 'el enlace «' + u + '» lleva a /' + dest + ', que no existe');
  }
}
/* el feed y los enlaces desde fuera */
for (const l of langs) {
  const f = N.feed(l);
  ok(f.startsWith('<?xml') && (f.match(/<entry>/g) || []).length === D.NOTAS.length && !/undefined|NaN|&(?!amp;|lt;|gt;|quot;)/.test(f), 'feed ' + l + ': mal formado o sin todas las notas');
  ok(N.bloquePortada(l).split('<li>').length - 1 === Math.min(3, D.NOTAS.length), 'portada ' + l + ': el bloque de notas no lleva las más recientes');
  for (const id of Object.keys(D.EXPOS)) {
    const h = N.enlacesExpo(id, l, 'sitio', (D.EXPOS[id].rutas[l] || D.EXPOS[id].rutas.es));
    ok((h.match(/<a /g) || []).length === D.NOTAS.filter(x => x.expo === id).length, 'exposición ' + id + ', ' + l + ': no enlaza a todas sus notas');
    ok(N.enlacesExpo(id, l, 'suelto', D.EXPOS[id].rutas.es) === '', 'exposición ' + id + ': un HTML suelto no debe enlazar a las notas');
  }
}

console.log('notas:', D.NOTAS.length, 'en', langs.join(' y ') + ';', n, 'comprobaciones', bad ? `PROBLEMAS: ${bad}` : 'sin problemas');
if (bad) process.exit(1);
