/* Base compartida del laboratorio: ensamblado de una exposición en HTML autocontenidos, uno por idioma.
   Lo llama el build de cada exposición. No transpila ni minifica: solo sustituye marcadores de la plantilla.
     {{CLAVE}}      contenido de un archivo fuente, o de varios seguidos; o lo que devuelva una función, si el build de
                    la exposición tiene que generar esa parte (las imágenes de «Órdenes de magnitud», cada una en su <script>)
     {{BASE}}       los archivos de la base que pida la exposición y, detrás, sin que tenga que pedirlos, base-salas.js, si tiene
                    salas con pestaña o da la opción partes, y siempre base-toque.js, base-pista.js y base-fino.js
     {{CSS}}        los estilos de la exposición y, detrás, sin que tenga que pedirlos, base-pista.css, con lo que base-pista.js cambia en
                    la pista de la primera visita, y base-fino.css, con la letra del espacio de los miles
     {{TEXTOS}}     el archivo de textos del idioma
     {{LANG}}       código del idioma («es»)
     {{t:clave}}    texto fijo de la plantilla: T.ui[clave] del archivo de textos, escapado para HTML
     {{SITIO}}      nombre del laboratorio (base-sitio.js), p. ej. en el <title>
     {{CABECERA}}   en <head>: canonical, hreflang, Open Graph y analítica (base-sitio.js; solo al ensamblar el sitio)
     {{IDIOMA}}     enlace a la misma exposición en los otros idiomas (no, si se ensambla un HTML suelto) y, a su lado, el
                    enlace a la portada, «Más exposiciones»
     {{ERRORES}}    aviso con el correo para comunicar un error (base-sitio.js); al menos una vez, y en todos los modos
     {{NOTAS}}      opcional: enlace a las notas del laboratorio que salen de la exposición (notas/notas-lib.js); vacío si
                    no tiene ninguna o si se ensambla un HTML suelto. La exposición da su id con la opción notas
     {{TUTORIAL}}   opcional: enlace al tutorial en vídeo de la exposición (base-sitio.js), en los idiomas en que está
                    grabado; vacío en los demás. La exposición lo da con la opción tutorial, { es: { id, dura } }, y pone
                    base-tutorial.css entre sus estilos
     {{EXPO:id}}    opcional: la dirección de otra exposición del laboratorio en el mismo idioma, para enlazarla (va en
                    un href). id es el suyo en notas/notas-data.js y la exposición lo declara en la opción vecinas. En
                    el sitio es una ruta relativa; en dist/, el archivo vecino; en un HTML suelto, la dirección pública
   Uso desde <prefijo>-build.js: require('../base/base-build.js').buildAll({ dir, template, parts, texts, names, routes, notas, vecinas, tutorial, partes }, process.argv.slice(2))
     node <prefijo>-build.js                   todos los idiomas en ../dist/, enlazados entre sí como archivos vecinos
     node <prefijo>-build.js --sitio <dir>     todos los idiomas en <dir>/<ruta pública>/index.html, con su cabecera
     node <prefijo>-build.js --suelto [dir]    todos los idiomas sin enlace entre ellos (para probar como artefacto); por defecto ../dist/sueltos/ */
const fs = require('fs'), path = require('path'), vm = require('vm');

const { CONFIG, LANGS, XDEFAULT, escHtml, enlaceIdioma, enlaceTutorial, rellenar } = require('./base-sitio.js');

/* lee un archivo de textos (define «const T = {…}») y devuelve T */
function loadTexts(file) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8') + '\n;this.T = T;', ctx, { filename: file });
  return ctx.T;
}

/* Cómo se llama cada sala en cada idioma, { ano: ['Comprimido', 'Squeezed'] }, para que su nombre también la abra (base-salas.js).
   Se lee de las pestañas de la plantilla, <button role="tab" id="t-ano" …>…{{t:sala.ano}}</button>, y de los textos de todos los
   idiomas: el enlace es el mismo en todos. partes: el grupo de los textos con otras cosas que un enlace pide por su identificador y se
   leen en la página, { micro: { n: 'Microondas' } }, como las bandas de «El espectro», o { suelta: 'Suelta' }, como las maneras de mirar de
   «Dos mareas al día». Sin una cosa ni la otra, null. */
function nombresDeSalas(plantilla, textos, partes) {
  const pestanas = [...plantilla.matchAll(/<button role="tab" id="t-([\w-]+)"[^>]*>[^{}]*\{\{t:([^{}]+)\}\}[^{}]*?<\/button>/g)];
  if (pestanas.length !== plantilla.split('role="tab"').length - 1) throw new Error('hay una pestaña que no es <button role="tab" id="t-<sala>" …> con su nombre en {{t:…}}: sin él, base-salas.js no sabe cómo se llama la sala');
  const salas = Object.fromEntries(pestanas.map(([, id, clave]) => [id, textos.map(T => String(T.ui[clave]))]));
  if (partes) for (const id of Object.keys(textos[0][partes])) salas[id] = textos.map(T => T[partes][id].n || T[partes][id]);
  return Object.keys(salas).length ? salas : null;
}

/* Ensambla un idioma. alt: las otras versiones, [{ lang, href, route }]: href es el enlace desde esta página y route su
   ruta pública; route: la ruta pública de esta página. Sin alt no hay enlace de idioma; sin route, la cabecera para el
   sitio (canonical, hreflang, Open Graph) queda vacía. vecinas: { id: dirección } de las exposiciones que enlaza;
   portada: la dirección de la portada desde esta página; tutorial: { id, dura } del tutorial en vídeo en este idioma;
   salas: lo que da nombresDeSalas. */
function build({ dir, template, parts, texts, lang, out, alt = [], route, notas = '', vecinas = {}, portada, tutorial, salas }) {
  const read = f => fs.readFileSync(path.resolve(dir, f), 'utf8');
  const textsFile = path.resolve(dir, texts);
  if (!fs.existsSync(textsFile)) throw new Error('no hay textos para el idioma «' + lang + '»: falta ' + texts);
  const T = loadTexts(textsFile);
  if (T.lang !== lang) throw new Error(texts + ' declara el idioma «' + T.lang + '» y se pidió «' + lang + '»');

  /* 1. textos e idioma, sobre la plantilla todavía sin código; después, nombre del laboratorio y cabecera para el sitio */
  const fixed = { LANG: lang, IDIOMA: enlaceIdioma(alt, { lang, href: portada }) };
  let html = read(template);
  for (const k of Object.keys(fixed).concat('ERRORES')) if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  html = html.replace(/\{\{t:([^{}]*)\}\}/g, (m, k) => {
    if (typeof T.ui[k] !== 'string') throw new Error('la plantilla pide el texto «' + k + '» y ' + texts + ' no lo tiene');
    return escHtml(T.ui[k]);
  }).replace(/\{\{(LANG|IDIOMA)\}\}/g, (m, k) => fixed[k]).replace(/\{\{NOTAS\}\}/g, () => notas).replace(/\{\{TUTORIAL\}\}/g, () => enlaceTutorial(lang, tutorial)).replace(/\{\{EXPO:(\w+)\}\}/g, (m, k) => {
    if (typeof vecinas[k] !== 'string') throw new Error('la plantilla enlaza con la exposición «' + k + '» y su build no la declara en vecinas');
    return escHtml(vecinas[k]);
  });
  for (const k of Object.keys(vecinas)) if (!read(template).includes('{{EXPO:' + k + '}}')) throw new Error('el build declara la exposición vecina «' + k + '» y la plantilla no la enlaza');
  html = rellenar(html, route === undefined ? { lang } : { lang, route, alt: alt.map(a => ({ lang: a.lang, route: a.route })) });

  /* 2. archivos: cada marcador que queda debe tener su archivo, y cada archivo su marcador. En BASE, detrás de lo que pide la
     exposición, van base-salas.js, si tiene algo que se abre por su nombre, y siempre base-toque.js, base-pista.js y base-fino.js; en CSS,
     siempre base-pista.css y base-fino.css: así ninguna tiene que acordarse */
  const content = {}, todo = Object.assign({}, parts, { TEXTOS: texts }), suyo = f => path.join(__dirname, f);
  if (todo.BASE) todo.BASE = [].concat(todo.BASE, salas ? suyo('base-salas.js') : [], suyo('base-toque.js'), suyo('base-pista.js'), suyo('base-fino.js'));
  if (todo.CSS) todo.CSS = [].concat(todo.CSS, suyo('base-pista.css'), suyo('base-fino.css'));
  for (const [k, files] of Object.entries(todo)) {
    if (typeof files === 'function') { content[k] = String(files(lang)); continue; }   /* HTML ya montado por el build de la exposición */
    content[k] = [].concat(files).map(read).join('\n');
    if (k === 'BASE' && salas) content[k] += `\nBASESALAS(${JSON.stringify(salas)});`;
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
   notas: su id en notas/notas-data.js, si tiene notas; vecinas: los ids, allí mismo, de las exposiciones que enlaza;
   tutorial: su tutorial en vídeo, { idioma: { id, dura } }, solo en los idiomas en que está grabado; partes: el grupo de sus
   textos con lo que se abre por su nombre sin ser una sala (nombresDeSalas). */
function buildAll({ dir, template, parts, texts, names, routes, notas, vecinas, tutorial = {}, partes }, argv = []) {
  const langs = Object.keys(names).filter(l => fs.existsSync(path.resolve(dir, texts(l))));
  if (!langs.includes('es')) throw new Error('falta el archivo de textos en español: ' + texts('es'));
  for (const l of Object.keys(tutorial)) if (!langs.includes(l)) throw new Error('el build da un tutorial en el idioma «' + l + '», que la exposición no tiene');
  if (Object.keys(tutorial).length) {
    if (!fs.readFileSync(path.resolve(dir, template), 'utf8').includes('{{TUTORIAL}}')) throw new Error('el build da un tutorial en vídeo y la plantilla no tiene el marcador {{TUTORIAL}}');
    if (![].concat(parts.CSS || []).some(f => typeof f === 'string' && path.basename(f) === 'base-tutorial.css')) throw new Error('el build da un tutorial en vídeo y no pone base-tutorial.css entre sus estilos');
  }
  const mode = argv[0] === '--sitio' ? 'sitio' : argv[0] === '--suelto' ? 'suelto' : argv.length ? null : 'dist';
  if (!mode || (mode === 'sitio' && !argv[1])) throw new Error('uso: node ' + path.basename(process.argv[1] || 'build.js') + ' [--sitio <dir> | --suelto [dir]]');
  const root = mode === 'dist' ? path.join(dir, '..', 'dist') : path.resolve(argv[1] || path.join(dir, '..', 'dist', 'sueltos'));
  const rel = (from, to) => path.posix.relative(from.replace(/\/$/, ''), to.replace(/\/$/, '')) + '/';
  const N = require('../notas/notas-lib.js'), salas = nombresDeSalas(fs.readFileSync(path.resolve(dir, template), 'utf8'), langs.map(l => loadTexts(path.resolve(dir, texts(l)))), partes);
  for (const lang of langs) {
    const others = langs.filter(l => l !== lang), aqui = { route: routes[lang], file: names[lang] + '.html' };
    const common = { dir, template, parts, texts: texts(lang), lang, salas, tutorial: tutorial[lang], portada: N.href(mode, aqui, N.lugar.portada(lang)) };
    if (notas) common.notas = N.enlacesExpo(notas, lang, mode, routes[lang]);
    if (vecinas) common.vecinas = Object.fromEntries(vecinas.map(id => [id, N.href(mode, aqui, N.lugar.expo(id, lang))]));
    if (mode === 'sitio') build(Object.assign(common, { out: path.join(root, routes[lang], 'index.html'), route: routes[lang], alt: others.map(l => ({ lang: l, href: rel(routes[lang], routes[l]), route: routes[l] })) }));
    else build(Object.assign(common, { out: path.join(root, names[lang] + '.html'), alt: mode === 'suelto' ? [] : others.map(l => ({ lang: l, href: names[l] + '.html' })) }));
  }
}

module.exports = { build, buildAll, loadTexts, nombresDeSalas, escHtml, LANGS, SITE: CONFIG.url, XDEFAULT };
