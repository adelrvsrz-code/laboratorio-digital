/* Base compartida del laboratorio: ensamblado de una exposición en HTML autocontenidos, uno por idioma.
   Lo llama el build de cada exposición. No transpila ni minifica: solo sustituye marcadores de la plantilla.
     {{CLAVE}}      contenido de un archivo fuente, o de varios seguidos; o lo que devuelva una función, si el build de
                    la exposición tiene que generar esa parte (las imágenes de «Órdenes de magnitud», cada una en su <script>)
     {{TEXTOS}}     el archivo de textos del idioma
     {{LANG}}       código del idioma («es»)
     {{t:clave}}    texto fijo de la plantilla: T.ui[clave] del archivo de textos, escapado para HTML
     {{SITIO}}      nombre del laboratorio (base-sitio.js), p. ej. en el <title>
     {{CABECERA}}   en <head>: canonical, hreflang, Open Graph y analítica (base-sitio.js; solo al ensamblar el sitio)
     {{IDIOMA}}     enlace a la misma exposición en los otros idiomas (vacío si se ensambla un HTML suelto)
     {{ERRORES}}    aviso con el correo para comunicar un error (base-sitio.js); al menos una vez, y en todos los modos
     {{NOTAS}}      opcional: enlace a las notas del laboratorio que salen de la exposición (notas/notas-lib.js); vacío si
                    no tiene ninguna o si se ensambla un HTML suelto. La exposición da su id con la opción notas
     {{EXPO:id}}    opcional: la dirección de otra exposición del laboratorio en el mismo idioma, para enlazarla (va en
                    un href). id es el suyo en notas/notas-data.js y la exposición lo declara en la opción vecinas. En
                    el sitio es una ruta relativa; en dist/, el archivo vecino; en un HTML suelto, la dirección pública
   Uso desde <prefijo>-build.js: require('../base/base-build.js').buildAll({ dir, template, parts, texts, names, routes, notas, vecinas }, process.argv.slice(2))
     node <prefijo>-build.js                   todos los idiomas en ../dist/, enlazados entre sí como archivos vecinos
     node <prefijo>-build.js --sitio <dir>     todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node <prefijo>-build.js --suelto [dir]    todos los idiomas sin enlace entre ellos (para probar como artefacto); por defecto ../dist/sueltos/ */
const fs = require('fs'), path = require('path'), vm = require('vm');

const { CONFIG, LANGS, XDEFAULT, escHtml, rellenar } = require('./base-sitio.js');

/* lee un archivo de textos (define «const T = {…}») y devuelve T */
function loadTexts(file) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8') + '\n;this.T = T;', ctx, { filename: file });
  return ctx.T;
}

/* Ensambla un idioma. alt: las otras versiones, [{ lang, href, route }]: href es el enlace desde esta página y route su
   ruta pública; route: la ruta pública de esta página. Sin alt no hay enlace de idioma; sin route, la cabecera para el
   sitio (canonical, hreflang, Open Graph) queda vacía. vecinas: { id: dirección } de las exposiciones que enlaza. */
function build({ dir, template, parts, texts, lang, out, alt = [], route, notas = '', vecinas = {} }) {
  const read = f => fs.readFileSync(path.resolve(dir, f), 'utf8');
  const textsFile = path.resolve(dir, texts);
  if (!fs.existsSync(textsFile)) throw new Error('no hay textos para el idioma «' + lang + '»: falta ' + texts);
  const T = loadTexts(textsFile);
  if (T.lang !== lang) throw new Error(texts + ' declara el idioma «' + T.lang + '» y se pidió «' + lang + '»');
  for (const a of alt) if (!LANGS[a.lang]) throw new Error('base-build.js no conoce el idioma «' + a.lang + '»');

  /* 1. textos e idioma, sobre la plantilla todavía sin código; después, nombre del laboratorio y cabecera para el sitio */
  const idioma = !alt.length ? '' : '<p class="idioma">' + alt.map(a => `<a href="${escHtml(a.href)}" hreflang="${a.lang}" lang="${a.lang}" data-largo="${escHtml(LANGS[a.lang].also)}" data-cerrar="${escHtml(LANGS[a.lang].close)}">${escHtml(LANGS[a.lang].name)}</a>`).join(' · ') + '</p>';
  const fixed = { LANG: lang, IDIOMA: idioma };
  let html = read(template);
  for (const k of Object.keys(fixed).concat('ERRORES')) if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  html = html.replace(/\{\{t:([^{}]*)\}\}/g, (m, k) => {
    if (typeof T.ui[k] !== 'string') throw new Error('la plantilla pide el texto «' + k + '» y ' + texts + ' no lo tiene');
    return escHtml(T.ui[k]);
  }).replace(/\{\{(LANG|IDIOMA)\}\}/g, (m, k) => fixed[k]).replace(/\{\{NOTAS\}\}/g, () => notas).replace(/\{\{EXPO:(\w+)\}\}/g, (m, k) => {
    if (typeof vecinas[k] !== 'string') throw new Error('la plantilla enlaza con la exposición «' + k + '» y su build no la declara en vecinas');
    return escHtml(vecinas[k]);
  });
  for (const k of Object.keys(vecinas)) if (!read(template).includes('{{EXPO:' + k + '}}')) throw new Error('el build declara la exposición vecina «' + k + '» y la plantilla no la enlaza');
  html = rellenar(html, route === undefined ? { lang } : { lang, route, alt: alt.map(a => ({ lang: a.lang, route: a.route })) });

  /* 2. archivos: cada marcador que queda debe tener su archivo, y cada archivo su marcador */
  const content = {};
  for (const [k, files] of Object.entries(Object.assign({}, parts, { TEXTOS: texts }))) {
    if (typeof files === 'function') { content[k] = String(files(lang)); continue; }   /* HTML ya montado por el build de la exposición */
    content[k] = [].concat(files).map(read).join('\n');
    if (/<\/script/i.test(content[k])) throw new Error('hay una etiqueta </script> dentro de ' + k);
  }
  const found = (html.match(/\{\{\w+\}\}/g) || []).map(m => m.slice(2, -2));
  for (const k of Object.keys(content)) if (found.filter(f => f === k).length !== 1) throw new Error('la plantilla debe tener una vez el marcador {{' + k + '}}');
  for (const k of found) if (!(k in content)) throw new Error('queda un marcador sin archivo: {{' + k + '}}');
  html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => content[k]);   /* una sola pasada: lo ya insertado no se vuelve a mirar */

  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log('escrito', out, (html.length / 1024).toFixed(1) + ' KB');
}

/* Ensambla todos los idiomas de una exposición. names: nombre del archivo en dist/ por idioma; routes: ruta pública por
   idioma, relativa a la raíz del sitio y acabada en «/». Solo cuentan los idiomas que tienen archivo de textos.
   notas: su id en notas/notas-data.js, si tiene notas; vecinas: los ids, allí mismo, de las exposiciones que enlaza. */
function buildAll({ dir, template, parts, texts, names, routes, notas, vecinas }, argv = []) {
  const langs = Object.keys(names).filter(l => fs.existsSync(path.resolve(dir, texts(l))));
  if (!langs.includes('es')) throw new Error('falta el archivo de textos en español: ' + texts('es'));
  const mode = argv[0] === '--sitio' ? 'sitio' : argv[0] === '--suelto' ? 'suelto' : argv.length ? null : 'dist';
  if (!mode || (mode === 'sitio' && !argv[1])) throw new Error('uso: node ' + path.basename(process.argv[1] || 'build.js') + ' [--sitio <dir> | --suelto [dir]]');
  const root = mode === 'dist' ? path.join(dir, '..', 'dist') : path.resolve(argv[1] || path.join(dir, '..', 'dist', 'sueltos'));
  const rel = (from, to) => path.posix.relative(from.replace(/\/$/, ''), to.replace(/\/$/, '')) + '/';
  for (const lang of langs) {
    const others = langs.filter(l => l !== lang), common = { dir, template, parts, texts: texts(lang), lang };
    if (notas) common.notas = require('../notas/notas-lib.js').enlacesExpo(notas, lang, mode, routes[lang]);
    if (vecinas) { const N = require('../notas/notas-lib.js'), aqui = { route: routes[lang], file: names[lang] + '.html' }; common.vecinas = Object.fromEntries(vecinas.map(id => [id, N.href(mode, aqui, N.lugar.expo(id, lang))])); }
    if (mode === 'sitio') build(Object.assign(common, { out: path.join(root, routes[lang], 'index.html'), route: routes[lang], alt: others.map(l => ({ lang: l, href: rel(routes[lang], routes[l]), route: routes[l] })) }));
    else build(Object.assign(common, { out: path.join(root, names[lang] + '.html'), alt: mode === 'suelto' ? [] : others.map(l => ({ lang: l, href: names[l] + '.html' })) }));
  }
}

module.exports = { build, buildAll, loadTexts, escHtml, LANGS, SITE: CONFIG.url, XDEFAULT };
