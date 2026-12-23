/* Base compartida del laboratorio: lo que el sitio publicado necesita para buscadores y redes.
   - CONFIG: la dirección pública, el nombre del laboratorio, la analítica y el correo para comunicar errores. Es el único
     sitio donde están: cambiar de dominio es cambiar CONFIG.url (o dar la variable de entorno LAB_URL al ensamblar) y
     volver a ensamblar.
   - cabecera(): el bloque de <head> de cada página del sitio: canonical, hreflang, Open Graph, tarjeta de Twitter y,
     si está configurada, la analítica.
   - avisoErrores(): el aviso que llevan todas las páginas para que quien vea un error lo comunique por correo.
   - enlaceIdioma(): el enlace a las otras versiones de una página, que base-idioma.js convierte en aviso si hace falta;
     en una exposición lleva al lado el enlace a la portada.
   - enlaceTutorial(): el enlace al tutorial en vídeo de una exposición, si lo tiene.
   - rellenar(): sustituye en una plantilla ya con sus textos los marcadores {{SITIO}} (nombre del laboratorio),
     {{CABECERA}} (ese bloque) y, donde esté, {{ERRORES}} (ese aviso). Lo usan base-build.js y la portada; las notas
     llaman a avisoErrores() al componer su pie.
   - Como programa, completa un sitio ya ensamblado, con sus exposiciones, sus notas y su portada:
       node base/base-sitio.js --sitio <dir>
     copia site/ en <dir> (las imágenes de la portada, en site/portada/, y las imágenes para compartir, en
     site/compartir/), escribe sitemap.xml y robots.txt a partir de las páginas que encuentra en <dir> y comprueba que
     cada página indexable tiene canonical, hreflang coherente, imagen, el aviso de errores y un enlace a la portada de
     su idioma. Si algo falla, sale con error y el despliegue no publica nada. */
const fs = require('fs'), path = require('path');

const CONFIG = {
  /* dirección pública de la raíz del sitio, acabada en «/». El dominio se da también en Settings → Pages (ver README). */
  url: process.env.LAB_URL || 'https://escalario.com/',
  /* nombre del laboratorio: va en el título de cada página, en og:site_name y en las imágenes para compartir.
     Es una marca y no se traduce. Si cambia, hay que regenerar las imágenes (base-compartir-gen.js). */
  nombre: process.env.LAB_NOMBRE || 'Escalario',
  /* token de Cloudflare Web Analytics (32 cifras hexadecimales; ver README). Vacío: sin analítica. */
  cfBeacon: process.env.LAB_CF_BEACON || '',
  /* correo al que se comunican los errores: sale en el aviso de todas las páginas (avisoErrores). Es un alias del dominio
     que se reenvía a un buzón (ver README), nunca un buzón personal. Vacío: sin aviso. */
  correo: process.env.LAB_CORREO || 'errores@escalario.com',
};
if (!/^https:\/\/[^/]+\/(.*\/)?$/.test(CONFIG.url)) throw new Error('CONFIG.url debe ser https y acabar en «/»: ' + CONFIG.url);
if (CONFIG.correo && !/^[a-z0-9._+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(CONFIG.correo)) throw new Error('CONFIG.correo no es una dirección de correo en minúsculas: ' + CONFIG.correo);
if (CONFIG.cfBeacon && !/^[0-9a-f]{32}$/.test(CONFIG.cfBeacon)) throw new Error('el token de Cloudflare Web Analytics son 32 cifras hexadecimales: ' + CONFIG.cfBeacon);

/* Idiomas del laboratorio. name: cómo se llama a sí mismo; also y close: el aviso que invita a cambiar a ese idioma,
   escrito en ese idioma porque se dirige a quien lo lee; mas: el enlace de una exposición a la portada; locale: el de
   Open Graph; imagen e imagenPortada: el texto alternativo de la imagen para compartir, en el idioma de la página;
   errores: el aviso para comunicar un error (recibe el enlace al correo, ya en HTML) y asunto: el asunto con el que nace
   ese correo (recibe el título de la página); tutorial: el enlace al tutorial en vídeo, con su texto largo, el corto, para
   donde no cabe el otro, y lo que solo oye quien usa un lector de pantalla (video, donde se lee el corto, que no lo dice).
   XDEFAULT: la versión para quien no habla ninguno. */
const LANGS = {
  es: { name: 'Español', also: 'También en español', close: 'Cerrar el aviso', mas: 'Más exposiciones', locale: 'es_ES', imagen: t => t + ': título e icono de la exposición', imagenPortada: t => t + ': nombre del laboratorio e imágenes de sus exposiciones',
    errores: a => '¿Ves un error en una cifra, un texto o un dibujo? Escribe a ' + a + '.', asunto: t => 'Error en «' + t + '»',
    tutorial: { largo: 'Ver el tutorial en vídeo', corto: 'Tutorial', video: 'vídeo', oido: 'en YouTube, en otra pestaña' } },
  en: { name: 'English', also: 'Also available in English', close: 'Dismiss', mas: 'More exhibits', locale: 'en_GB', imagen: t => t + ': title and icon of the exhibit', imagenPortada: t => t + ': name of the lab and pictures of its exhibits',
    errores: a => 'Spotted a mistake in a number, a sentence or a drawing? Write to ' + a + '.', asunto: t => 'Mistake in “' + t + '”',
    tutorial: { largo: 'Watch the video tutorial', corto: 'Tutorial', video: 'video', oido: 'on YouTube, in a new tab' } },
};
const XDEFAULT = 'en';
const IMG = { w: 1200, h: 630 };
/* la portada del laboratorio (portada/): ruta pública y nombre en dist/ por idioma */
const PORTADAS = { es: { route: '', file: 'portada.html' }, en: { route: 'en/', file: 'home.html' } };

const esPortada = route => Object.values(PORTADAS).some(p => p.route === route);
const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const unescHtml = s => String(s).replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m, k) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' }[k]));
/* El dos de «CO₂». Las tipografías del laboratorio no traen ese carácter, y tomado de otra se nota. En los textos se
   escribe tal cual; en el HTML que se compone al ensamblar (las notas, la portada y las imágenes para compartir) pasa a
   ser un subíndice, y solo donde se lee: en un atributo, en <title> o en el feed se queda el carácter. La hoja de estilos
   de cada página da el tamaño y la altura de `sub`, para que no separe los renglones. sinSubindices lo deshace. */
const conSubindices = html => html.replace(/>[^<]*₂[^<]*/g, t => t.replace(/₂/g, '<sub>2</sub>'));
const sinSubindices = html => html.replace(/<sub>2<\/sub>/g, '₂');

/* imagen para compartir de una ruta: compartir/<ruta con guiones>.jpg; las portadas, compartir/[<idioma>-]portada.jpg */
function imagen(route) {
  const s = route.replace(/\/$/, '').replace(/\//g, '-');
  return 'compartir/' + (s === '' ? 'portada' : LANGS[s] ? s + '-portada' : s) + '.jpg';
}

/* Analítica: Cloudflare Web Analytics. Sin cookies ni almacenamiento. Es la segunda dependencia externa del sitio, con
   Google Fonts: su script (beacon.min.js) se carga desde Cloudflare, pero lo pide un código propio que decide cuándo.
   Solo cuenta en la dirección pública (no en local ni en un artefacto de prueba) y no cuenta a navegadores
   automatizados ni a quien guarde lab:nocontar en localStorage (para que el autor no se cuente a sí mismo). */
function analitica() {
  if (!CONFIG.cfBeacon) return '';
  const js = `(function(){var u=${JSON.stringify(CONFIG.url)};if(location.href.indexOf(u)!==0||navigator.webdriver)return;try{if(localStorage.getItem('lab:nocontar'))return}catch(e){}`
    + `var s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon',${JSON.stringify(JSON.stringify({ token: CONFIG.cfBeacon }))});document.head.appendChild(s)})();`;
  return '<script>' + js + '</script>';
}

/* Aviso para comunicar un error: <p class="errores"> con un enlace mailto al correo de CONFIG, igual en todas las páginas.
   titulo: el de la página, sin escapar; va en el asunto para saber de cuál se habla sin que nadie tenga que decirlo.
   Funciona sin JavaScript; con él, base-errores.js añade al cuerpo del correo la dirección de la vista (con su hash).
   La dirección y el enlace se escriben enteros como referencias de carácter (&#101;&#x72;…): el navegador las lee igual
   y quien usa un lector de pantalla o copia el texto no nota nada, pero la dirección no está tal cual en el HTML, que es
   lo que buscan casi todos los programas que recogen correos para enviar basura. No protege de los que interpretan el
   HTML: para esos, el remedio es que la dirección es un alias que se puede cambiar. Sin CONFIG.correo, cadena vacía. */
const entidades = s => [...String(s)].map((c, i) => i % 3 === 1 ? '&#x' + c.codePointAt(0).toString(16) + ';' : '&#' + c.codePointAt(0) + ';').join('');
const desEntidades = s => String(s).replace(/&#(x[0-9a-f]+|\d+);/gi, (m, n) => String.fromCodePoint(n[0] === 'x' || n[0] === 'X' ? parseInt(n.slice(1), 16) : +n));
function avisoErrores(lang, titulo) {
  if (!LANGS[lang]) throw new Error('base-sitio.js no conoce el idioma «' + lang + '»');
  if (!CONFIG.correo) return '';
  const href = 'mailto:' + CONFIG.correo + '?subject=' + encodeURIComponent(LANGS[lang].asunto(titulo));
  return '<p class="errores">' + LANGS[lang].errores('\u0000').split('\u0000').map(escHtml).join(`<a href="${entidades(href)}">${entidades(CONFIG.correo)}</a>`) + '</p>';
}

/* Enlace de cambio de idioma: uno por cada otra versión de la página, [{ lang, href }]. Lleva también lo que
   base-idioma.js necesita para convertirlo en aviso (data-largo y data-cerrar), en el idioma de destino.
   portada, en una exposición: { lang, href }, el idioma de la página y la dirección de la portada desde ella. Pone al lado
   «Más exposiciones»: quien llega a una exposición por un enlace no tiene otra manera de ver que hay más. No lleva
   hreflang, así que base-idioma.js no le añade el hash, que la portada no entiende. Sin nada que enlazar, cadena vacía. */
function enlaceIdioma(alt, portada) {
  for (const a of portada ? alt.concat(portada) : alt) if (!LANGS[a.lang]) throw new Error('base-sitio.js no conoce el idioma «' + a.lang + '»');
  const otros = alt.map(a => `<a href="${escHtml(a.href)}" hreflang="${a.lang}" lang="${a.lang}" data-largo="${escHtml(LANGS[a.lang].also)}" data-cerrar="${escHtml(LANGS[a.lang].close)}">${escHtml(LANGS[a.lang].name)}</a>`).join(' · ');
  const mas = portada ? `<a class="mas" href="${escHtml(portada.href)}">${escHtml(LANGS[portada.lang].mas)}</a>` : '';
  return otros || mas ? '<p class="idioma">' + [otros, mas].filter(Boolean).join(' ') + '</p>' : '';
}

/* Enlace al tutorial en vídeo de una exposición. tutorial: { id, dura }, el vídeo de YouTube y lo que dura («2:33»); lo da
   el build de la exposición para cada idioma en que está grabado. Sin él, cadena vacía. Los estilos, en base-tutorial.css.
   - Se abre en otra pestaña: quien lo pulsa puede tener algo a medias en la página.
   - No lleva parámetros utm_, porque YouTube no se los enseña al dueño del canal. Lo que YouTube Studio sí dice es de qué
     web llegan las visitas de cada vídeo, y lo sabe por la dirección que manda el navegador: noopener, y no noreferrer. */
function enlaceTutorial(lang, tutorial) {
  if (!LANGS[lang]) throw new Error('base-sitio.js no conoce el idioma «' + lang + '»');
  if (!tutorial) return '';
  if (!/^[\w-]{11}$/.test(tutorial.id)) throw new Error('el id de un vídeo de YouTube son 11 caracteres, sin lo demás de la dirección: ' + tutorial.id);
  if (!/^\d{1,2}:[0-5]\d$/.test(tutorial.dura)) throw new Error('lo que dura el tutorial va en minutos y segundos, como «2:33»: ' + tutorial.dura);
  const t = LANGS[lang].tutorial;
  return `<p class="tuto"><a href="https://www.youtube.com/watch?v=${tutorial.id}" target="_blank" rel="noopener">`
    + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4.5" width="20" height="15" rx="4"/><path d="M10 9v6l5-3z" fill="currentColor"/></svg>'
    + `<span class="tuto-t"><span class="tuto-l">${escHtml(t.largo)}</span><span class="tuto-c">${escHtml(t.corto)}</span><span class="tuto-d"> (${tutorial.dura})</span></span><span class="tuto-y">, <span class="tuto-c">${escHtml(t.video)} </span>${escHtml(t.oido)}</span></a></p>`;
}

/* Bloque de cabecera de una página publicada. title y description llegan ya escapados para HTML (salen de la plantilla);
   route: su ruta pública; alt: las otras versiones, [{ lang, route }]; articulo: si la página es un texto con fecha (una
   nota), { fecha, cambio }, los instantes de publicación y de última revisión en ISO 8601. */
function cabecera({ lang, route, alt = [], title, description, articulo }) {
  if (!LANGS[lang]) throw new Error('base-sitio.js no conoce el idioma «' + lang + '»');
  const U = r => escHtml(CONFIG.url + r), self = U(route), all = [{ lang, route }].concat(alt).sort((a, b) => a.lang.localeCompare(b.lang));
  const out = [`<link rel="canonical" href="${self}">`];
  if (alt.length) {
    for (const a of all) out.push(`<link rel="alternate" hreflang="${a.lang}" href="${U(a.route)}">`);
    out.push(`<link rel="alternate" hreflang="x-default" href="${U((all.find(a => a.lang === XDEFAULT) || { route }).route)}">`);
  }
  const img = U(imagen(route)), og = (p, c) => out.push(`<meta property="${p}" content="${c}">`);
  og('og:type', articulo ? 'article' : 'website'); og('og:site_name', escHtml(CONFIG.nombre)); og('og:title', title); og('og:description', description);
  og('og:url', self); og('og:locale', LANGS[lang].locale);
  for (const a of alt) og('og:locale:alternate', LANGS[a.lang].locale);
  og('og:image', img); og('og:image:width', IMG.w); og('og:image:height', IMG.h); og('og:image:alt', escHtml(LANGS[lang][esPortada(route) ? 'imagenPortada' : 'imagen'](unescHtml(title))));
  if (articulo) { og('article:published_time', escHtml(articulo.fecha)); og('article:modified_time', escHtml(articulo.cambio || articulo.fecha)); }
  out.push('<meta name="twitter:card" content="summary_large_image">');
  const a = analitica(); if (a) out.push(a);
  return out.join('\n');
}

/* Sustituye {{SITIO}}, {{CABECERA}} y, donde esté, {{ERRORES}} en un HTML cuyos textos ya están puestos. Con route, la
   cabecera completa; sin route (HTML suelto o de prueba), vacía. El título para redes y para el asunto del aviso de
   errores es el de <title> sin el nombre del laboratorio. El aviso necesita el idioma: el que se da o el de <html lang>. */
function rellenar(html, { lang, route, alt = [], articulo } = {}) {
  for (const k of ['SITIO', 'CABECERA']) if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  if (html.split('{{CABECERA}}').length !== 2) throw new Error('la plantilla debe tener una vez el marcador {{CABECERA}}');
  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1], d = (html.match(/<meta name="description" content="([^"]*)">/) || [])[1];
  const title = (t || '').replace(/\s*·\s*\{\{SITIO\}\}|\{\{SITIO\}\}\s*·\s*/, '').replace(/\{\{SITIO\}\}/g, () => escHtml(CONFIG.nombre)).trim();
  let cab = '';
  if (route !== undefined) {
    if (!t || !t.includes('{{SITIO}}')) throw new Error('el <title> de la plantilla debe llevar {{SITIO}}');
    if (!d) throw new Error('la plantilla no tiene <meta name="description">');
    cab = cabecera({ lang, route, alt, title, description: d, articulo });
  }
  if (html.includes('{{ERRORES}}')) {
    const l = lang || (html.match(/<html lang="([a-z-]+)"/) || [])[1];
    if (!title) throw new Error('el aviso de errores necesita el título de la página en <title>');
    html = html.replace(/\{\{ERRORES\}\}/g, () => avisoErrores(l, unescHtml(title)));
  }
  return html.replace(/\{\{SITIO\}\}/g, () => escHtml(CONFIG.nombre)).replace('{{CABECERA}}', () => cab);
}

/* ---------- el sitio ensamblado ---------- */

/* lee lo que interesa de una página publicada */
function leerPagina(html) {
  const attr = (re) => (html.match(re) || [])[1];
  const metas = {};
  for (const m of html.matchAll(/<meta property="((?:og|article):[\w:]+)" content="([^"]*)">/g)) (metas[m[1]] = metas[m[1]] || []).push(unescHtml(m[2]));
  return {
    lang: attr(/<html lang="([^"]+)"/),
    noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
    canonical: attr(/<link rel="canonical" href="([^"]+)">/),
    alternates: [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m => ({ lang: m[1], url: unescHtml(m[2]) })),
    og: metas,
    /* de las notas: la exposición de la que salen (su ruta; «*», todas: el índice) y la fecha de su última revisión */
    expo: attr(/<meta name="lab:expo" content="([^"]+)">/),
    cambio: (metas['article:modified_time'] || [])[0],
    title: unescHtml(attr(/<title>([^<]*)<\/title>/) || ''),
    /* del aviso de errores: la dirección que se lee, la del enlace y si la dirección está tal cual en el HTML */
    errores: [...html.matchAll(/<p class="errores">[^<]*<a href="([^"]*)">([^<]*)<\/a>/g)].map(m => ({ href: desEntidades(m[1]), texto: desEntidades(m[2]) })),
    correoALaVista: !!CONFIG.correo && html.includes(CONFIG.correo),
    enlaces: [...html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map(m => unescHtml(m[1])),
    sub: unescHtml(sinSubindices(attr(/<p class="(?:sub|lede)">([\s\S]*?)<\/p>/) || '').replace(/<[^>]+>/g, '').trim()),
  };
}

/* todas las páginas (index.html) de un sitio ensamblado, con su ruta pública */
function paginas(dir) {
  const out = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name === 'index.html') {
        const route = path.relative(dir, d).split(path.sep).join('/');
        out.push(Object.assign({ route: route ? route + '/' : '', file: f }, leerPagina(fs.readFileSync(f, 'utf8'))));
      }
    }
  })(dir);
  return out;
}

/* comprueba las páginas de un sitio ensamblado; devuelve la lista de errores */
function comprobar(dir, pags) {
  const errs = [], idx = pags.filter(p => !p.noindex), byUrl = new Map(idx.map(p => [CONFIG.url + p.route, p]));
  /* el aviso de errores, en todas las páginas que se indexan (las de prueba, con noindex, pueden no llevarlo) */
  if (CONFIG.correo) for (const p of idx) {
    const where = '/' + p.route + ': ';
    if (!p.errores.length) errs.push(where + 'falta el aviso de errores');
    else if (p.errores.some(e => e.texto !== CONFIG.correo || !e.href.startsWith('mailto:' + CONFIG.correo + '?subject='))) errs.push(where + 'el aviso de errores no lleva a ' + CONFIG.correo);
    if (p.correoALaVista) errs.push(where + 'el correo está escrito tal cual en el HTML');
  }
  for (const p of idx) {
    const where = '/' + p.route + ': ', self = CONFIG.url + p.route;
    if (!LANGS[p.lang]) errs.push(where + 'idioma desconocido «' + p.lang + '»');
    if (p.canonical !== self) { errs.push(where + 'canonical «' + p.canonical + '» y se esperaba «' + self + '»'); continue; }
    if ((p.og['og:url'] || [])[0] !== self) errs.push(where + 'og:url no coincide con canonical');
    /* quien llega por un enlace tiene que poder llegar a lo demás: todas llevan a la portada de su idioma, sin hash */
    if (PORTADAS[p.lang] && !esPortada(p.route) && !p.enlaces.some(h => new URL(h, self).href === CONFIG.url + PORTADAS[p.lang].route)) errs.push(where + 'no enlaza con la portada');
    for (const k of ['og:title', 'og:description', 'og:image', 'og:site_name']) if (!(p.og[k] || [''])[0]) errs.push(where + 'falta ' + k);
    const img = (p.og['og:image'] || [''])[0];
    if (img && (!img.startsWith(CONFIG.url) || !fs.existsSync(path.join(dir, img.slice(CONFIG.url.length))))) errs.push(where + 'la imagen para compartir no está en el sitio: ' + img);
    if (p.alternates.length) {
      const own = p.alternates.find(a => a.lang === p.lang);
      if (!own || own.url !== self) errs.push(where + 'hreflang no se incluye a sí misma');
      if (!p.alternates.some(a => a.lang === 'x-default')) errs.push(where + 'falta hreflang x-default');
      for (const a of p.alternates) {
        const q = byUrl.get(a.url);
        if (!q) { errs.push(where + 'hreflang ' + a.lang + ' apunta a una página que no está en el sitio: ' + a.url); continue; }
        if (a.lang !== 'x-default' && q.lang !== a.lang) errs.push(where + 'hreflang ' + a.lang + ' apunta a una página en «' + q.lang + '»');
        if (!q.alternates.some(b => b.url === self)) errs.push(where + 'la versión ' + a.url + ' no enlaza de vuelta');
      }
    }
  }
  return errs;
}

function sitemap(pags) {
  const idx = pags.filter(p => !p.noindex);
  const urls = idx.map(p => {
    const alts = p.alternates.map(a => `    <xhtml:link rel="alternate" hreflang="${a.lang}" href="${escHtml(a.url)}"/>`);
    const mod = p.cambio ? [`    <lastmod>${escHtml(p.cambio.slice(0, 10))}</lastmod>`] : [];   /* solo las páginas con fecha propia: las notas */
    return ['  <url>', `    <loc>${escHtml(CONFIG.url + p.route)}</loc>`].concat(mod, alts, '  </url>').join('\n');
  });
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + urls.join('\n') + '\n</urlset>\n';
}

const robots = () => 'User-agent: *\nAllow: /\n\nSitemap: ' + CONFIG.url + 'sitemap.xml\n';

/* textos con los que se generó cada imagen (base-compartir-gen.js); sirve para avisar de las que se han quedado viejas */
const COMPARTIR_JSON = path.join(__dirname, 'base-compartir.json');
function imagenesViejas(pags) {
  let hechas = {}; try { hechas = JSON.parse(fs.readFileSync(COMPARTIR_JSON, 'utf8')); } catch (e) {}
  const out = [];
  for (const p of pags.filter(q => !q.noindex)) {
    const k = imagen(p.route), h = hechas[k], quiere = tarjeta(p);
    if (!h || h.titulo !== quiere.titulo || h.sub !== quiere.sub || h.nombre !== quiere.nombre) out.push(k);
  }
  return out;
}
/* lo que lleva escrito la imagen de una página */
const tarjeta = p => ({ titulo: (p.og['og:title'] || [''])[0], sub: p.sub, nombre: CONFIG.nombre });

function sitio(dir) {
  /* 1. site/, tal cual */
  (function copy(from, to) {
    fs.mkdirSync(to, { recursive: true });
    for (const e of fs.readdirSync(from, { withFileTypes: true })) {
      const f = path.join(from, e.name), t = path.join(to, e.name);
      if (e.isDirectory()) copy(f, t); else fs.copyFileSync(f, t);
    }
  })(path.join(__dirname, '..', 'site'), dir);
  for (const p of Object.values(PORTADAS)) if (!fs.existsSync(path.join(dir, p.route, 'index.html'))) { console.log('ERROR: falta la portada /' + p.route + ': ensámblala antes con portada/portada-build.js --sitio'); process.exit(1); }
  /* 2. mapa del sitio y robots */
  const pags = paginas(dir);
  fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemap(pags));
  fs.writeFileSync(path.join(dir, 'robots.txt'), robots());
  const n = pags.filter(p => !p.noindex).length;
  console.log('escrito', path.join(dir, 'sitemap.xml'), n, 'páginas;', pags.length - n, 'fuera por noindex');
  /* 3. comprobaciones */
  const errs = comprobar(dir, pags);
  for (const e of errs) console.log('ERROR:', e);
  const viejas = imagenesViejas(pags);
  /* en GitHub Actions, el aviso sale en el resumen del despliegue; no lo para, porque regenerarlas pide un navegador */
  for (const k of viejas) console.log((process.env.GITHUB_ACTIONS ? '::warning::' : 'AVISO: ') + 'la imagen ' + k + ' no tiene el título, el subtítulo o el nombre actuales: regenérala con node base/base-compartir-gen.js');
  console.log('sitio en', CONFIG.url, errs.length ? 'PROBLEMAS: ' + errs.length : 'sin problemas');
  if (errs.length) process.exit(1);
}

module.exports = { CONFIG, LANGS, XDEFAULT, IMG, PORTADAS, esPortada, escHtml, unescHtml, conSubindices, sinSubindices, imagen, cabecera, avisoErrores, enlaceIdioma, enlaceTutorial, rellenar, leerPagina, paginas, comprobar, sitemap, robots, tarjeta, imagenesViejas, COMPARTIR_JSON };

if (require.main === module) {
  const argv = process.argv.slice(2);
  if (argv[0] !== '--sitio' || !argv[1]) { console.log('uso: node base/base-sitio.js --sitio <dir>'); process.exit(2); }
  sitio(path.resolve(argv[1]));
}
