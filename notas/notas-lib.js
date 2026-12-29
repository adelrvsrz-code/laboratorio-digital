/* Las notas del laboratorio: todo lo que hace falta para ensamblarlas, sin escribir nada en disco. Lo usan
   notas-build.js (las páginas y el feed), notas-check.js (las comprobaciones), base/base-build.js (el enlace de cada
   exposición a sus notas) y portada/portada-lib.js (el bloque de notas de la portada).
   Una nota es una página estática: su HTML se compone aquí, al ensamblar, con los textos del idioma, las cifras
   calculadas con las matemáticas de su exposición y las figuras dibujadas con ellas. En el navegador solo corre lo de
   la base: el aviso de idioma y lo que añade al correo del aviso de errores la dirección de la página. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = require('../base/base-sitio.js');
const { CONFIG, PORTADAS, escHtml } = S;
const here = __dirname, read = f => fs.readFileSync(path.resolve(here, f), 'utf8');

/* carga archivos fuente que definen constantes («const X = …») y devuelve las pedidas. Lo único que encuentran del navegador es atob */
function cargar(files, names) {
  const ctx = { atob }; vm.createContext(ctx);
  vm.runInContext(files.map(read).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}
let _d;
const datos = () => _d || (_d = Object.assign(cargar(['../base/base-cosmos.js', 'notas-data.js'], ['EXPOS', 'SECCION', 'CERTEZAS', 'NOTAS']), cargar(['notas-figuras.js'], ['FIGURAS']), cargar(['../base/base-fmt.js'], ['BASEFMT'])));
const idiomas = () => Object.keys(datos().SECCION).filter(l => fs.existsSync(path.resolve(here, 'notas-textos.' + l + '.js')));
const _t = {};
function textos(lang) {
  if (!_t[lang]) {
    _t[lang] = cargar(['notas-textos.' + lang + '.js'], ['T']).T; if (_t[lang].lang !== lang) throw new Error('notas-textos.' + lang + '.js declara el idioma «' + _t[lang].lang + '»');
    /* los títulos van a muchos sitios sin pasar por linea(): se afinan aquí sus miles */
    const F = datos().BASEFMT(lang); for (const t of Object.values(_t[lang].notas)) t.titulo = F.prose(t.titulo);
  }
  return _t[lang];
}

/* ---------- cifras ---------- */
/* lo que da la exposición de una nota (sus matemáticas y sus datos de referencia) */
const _x = {};
function expo(id) {
  const e = datos().EXPOS[id]; if (!e) throw new Error('no hay exposición «' + id + '»');
  if (!_x[id]) {
    _x[id] = e.fuentes ? cargar(e.fuentes, e.da) : {};
    /* herramientas de desarrollo de la exposición que son módulos de Node: nombre → archivo */
    for (const [k, f] of Object.entries(e.modulos || {})) _x[id][k] = require(path.resolve(here, f));
  }
  return _x[id];
}
/* la última revisión de una nota en un idioma: `cambio` es una fecha o, si no se han revisado todos los idiomas, { idioma: fecha } */
const revisada = (nota, lang) => (typeof nota.cambio === 'object' ? nota.cambio[lang] : nota.cambio) || nota.fecha;
/* los enlaces de una nota a su exposición: clave → hash. Pueden depender de lo que calcula la exposición */
const enlacesDe = nota => typeof nota.enlaces === 'function' ? nota.enlaces(expo(nota.expo)) : nota.enlaces || {};
/* Formatos de una cifra: (formato de números del idioma, valor, parámetro) → texto.
   num y pct, con d decimales; cents, un intervalo con su unidad; cuenta, una cantidad grande con su palabra de escala;
   ly y anos, años luz y años con su palabra de escala; ma, una fecha en millones de años, en el escalón de cada idioma y sin
   su palabra, que la pone el texto: «1 707» (millones) y «1.707» (billion); d, los decimales que da su fuente o, si es un
   extremo de un intervalo, los dos, que se escriben con los mismos; ano, un año del calendario, que no lleva separador de
   miles; hora, un instante (ms) como hora local «19:24» en la zona d. */
const FORMATOS = {
  num: (F, v, d) => F.fixed(v, d),
  pct: (F, v, d) => F.pct(v, d),
  cents: (F, v, d) => F.fmtCents(v, d),
  cuenta: (F, v) => F.fmtCount(v),
  ly: (F, v) => F.withWord(v, 'ly'),
  anos: (F, v) => F.withWord(v, 'y'),
  ma: (F, v, d) => Array.isArray(d) ? F.fmtMa(d)[0][d.indexOf(v)] : F.fmtMa([v], d)[0][0],
  ano: (F, v) => String(Math.round(v)),
  hora: (F, v, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(v)),
};
/* las cifras de una nota: crudas, { clave: [valor, formato, decimales] }, y escritas en un idioma, { clave: texto } */
const crudas = nota => nota.cifras ? nota.cifras(expo(nota.expo)) : {};
function cifras(nota, lang) {
  const F = datos().BASEFMT(lang), out = {};
  for (const [k, [v, tipo, d]] of Object.entries(crudas(nota))) {
    if (!Number.isFinite(v)) throw new Error('la cifra «' + k + '» de la nota «' + nota.id + '» no es un número');
    if (!FORMATOS[tipo]) throw new Error('formato de cifra desconocido: ' + tipo);
    out[k] = FORMATOS[tipo](F, v, d);
  }
  return out;
}

/* ---------- lugares y enlaces ---------- */
/* Un lugar es una página del sitio: route, su ruta pública; file, su nombre en dist/ (null si allí no existe). */
const base = r => r.replace(/\/$/, '').split('/').pop();
const lugar = {
  portada: lang => ({ route: PORTADAS[lang].route, file: PORTADAS[lang].file }),
  indice: lang => ({ route: datos().SECCION[lang], file: base(datos().SECCION[lang]) + '.html' }),
  nota: (nota, lang) => ({ route: datos().SECCION[lang] + nota.slug[lang] + '/', file: 'nota-' + nota.slug[lang] + '.html' }),
  feed: lang => ({ route: datos().SECCION[lang] + 'feed.xml', file: null }),
  /* la exposición en ese idioma o, si no lo tiene, en español */
  expo: (id, lang) => { const r = datos().EXPOS[id].rutas, route = r[lang] || r.es; return { route, file: base(route) + '.html' }; },
};
/* Enlace de un lugar a otro según cómo se ensambla: «sitio», relativo entre rutas públicas; «dist», entre archivos
   vecinos; «suelto», a la dirección pública, porque un HTML suelto no tiene vecinos. null: ese lugar no existe ahí. */
function href(mode, from, to) {
  if (mode === 'suelto') return CONFIG.url + to.route;
  if (mode === 'dist') return to.file;
  const dir = r => r.endsWith('/') || r === '' ? r : r.replace(/[^/]*$/, ''), f = dir(from.route), file = to.route.slice(dir(to.route).length);
  const rel = path.posix.relative('/' + f, '/' + dir(to.route));
  return (rel ? rel + '/' : './') + file;
}

/* ---------- texto ---------- */
/* Un texto de las notas, a HTML: escapa, afina las cifras (`prose`) y resuelve _énfasis_, [enlace](#clave) a la exposición
   (clave vacía: sin hash) y [enlace](https://…). enlace(clave) devuelve la dirección o lanza si no existe. */
function linea(s, lang, enlace) {
  let h = escHtml(datos().BASEFMT(lang).prose(String(s)));
  h = h.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, (m, t, u) => `<a href="${u}">${t}</a>`);
  h = h.replace(/\[([^\]]+)\]\(#([\w-]*)\)/g, (m, t, k) => { if (!enlace) throw new Error('este texto no admite enlaces a la exposición: ' + s); return `<a href="${escHtml(enlace(k))}">${t}</a>`; });
  if (/\]\(/.test(h)) throw new Error('enlace mal escrito en: ' + s);
  return h.replace(/(^|[\s(«“])_([^_]+)_/g, '$1<em>$2</em>');
}
/* Un título con una palabra muy larga («microsegundos») no cabe en un móvil estrecho al tamaño de los demás: lleva una
   clase que lo encoge solo ahí (notas-styles.css). */
const PALABRA_LARGA = 12;
const h1 = titulo => `<h1${titulo.split(/[\s-]+/).some(p => p.length >= PALABRA_LARGA) ? ' class="largo"' : ''}>${escHtml(titulo)}</h1>`;
const fechaTxt = (T, f) => { const [a, m, d] = f.split('-').map(Number); return T.ui.fecha(d, m, a); };
const instante = f => f + 'T12:00:00Z';

/* ---------- páginas ---------- */
function figura(nota, id, lang, T, c) {
  const D = datos(), f = D.FIGURAS[id], t = T.notas[nota.id].figs[id];
  if (!f || !t) throw new Error('la nota «' + nota.id + '» pide la figura «' + id + '» y no existe o no tiene textos');
  const valores = Object.fromEntries(Object.entries(crudas(nota)).map(([k, x]) => [k, x[0]]));
  const F = D.BASEFMT(lang), rotulos = Object.fromEntries(Object.entries(t.r(c)).map(([k, x]) => [k, Array.isArray(x) ? x.map(F.prose) : F.prose(x)]));
  const g = f(expo(nota.expo), rotulos, F, valores, nota);
  return `<figure><svg viewBox="0 0 ${g.w} ${g.h}" role="img" aria-label="${escHtml(t.alt(c))}">${g.svg}</svg><figcaption>${linea(t.pie(c), lang)}</figcaption></figure>`;
}

/* el esqueleto común: plantilla, estilos, aviso de idioma, aviso de errores (el marcador ERRORES del pie) y cabecera para el sitio */
function pagina({ lang, mode, aqui, alt, titulo, descripcion, tinte, meta, contenido, articulo }) {
  const sitio = mode === 'sitio';
  const idioma = mode === 'suelto' ? '' : S.enlaceIdioma(alt);
  const partes = {
    LANG: lang, TITULO: escHtml(titulo), DESCRIPCION: escHtml(descripcion), TINTE: tinte, META: sitio ? meta : '',
    CONTENIDO: S.conSubindices(contenido).replace('{{IDIOMA}}', () => idioma).replace('{{ERRORES}}', () => S.avisoErrores(lang, titulo)),
  };
  let html = read('notas-template.html');
  for (const k of Object.keys(partes)) if (!html.includes('{{' + k + '}}')) throw new Error('la plantilla no tiene el marcador {{' + k + '}}');
  html = html.replace(/\{\{(LANG|TITULO|DESCRIPCION|TINTE|META)\}\}/g, (m, k) => partes[k]);
  html = S.rellenar(html, sitio ? { lang, route: aqui.route, alt: alt.map(a => ({ lang: a.lang, route: a.route })), articulo } : {});
  if (partes.CONTENIDO.includes('{{ERRORES}}') || contenido.split('{{ERRORES}}').length !== 2) throw new Error('el contenido de una página de notas debe tener una vez el marcador {{ERRORES}}');
  const codigo = { CSS: ['notas-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-fino.css'].map(read).join('\n'), BASE: (idioma ? read('../base/base-idioma.js') + '\n' : '') + read('../base/base-errores.js') };
  return html.replace(/\{\{(CSS|BASE|CONTENIDO)\}\}/g, (m, k) => k === 'CONTENIDO' ? partes.CONTENIDO : codigo[k]);
}
const otras = (mode, lang, aqui, sitioDe) => idiomas().filter(l => l !== lang).map(l => ({ lang: l, route: sitioDe(l).route, href: href(mode, aqui, sitioDe(l)) }));
const migas = (mode, lang, aqui, T, conIndice) => {
  const p = href(mode, aqui, lugar.portada(lang)), i = href(mode, aqui, lugar.indice(lang));
  const a = (h, t) => h ? `<a href="${escHtml(h)}">${escHtml(t)}</a>` : `<span>${escHtml(t)}</span>`;
  return `<nav class="migas" aria-label="${escHtml(T.ui.inicio)}">${a(p, CONFIG.nombre)}${conIndice ? ' <i aria-hidden="true">/</i> ' + a(i, T.ui.seccion) : ''}</nav>`;
};
const pie = (mode, lang, aqui, T, conIndice) => {
  const i = href(mode, aqui, lugar.indice(lang)), f = mode === 'dist' ? null : href(mode, aqui, lugar.feed(lang)), l = [];
  if (conIndice && i) l.push(`<a href="${escHtml(i)}">${escHtml(T.ui.todas)}</a>`);
  if (f) l.push(`<a href="${escHtml(f)}">${escHtml(T.ui['feed.enlace'])}</a>`);
  return `<footer>${l.length ? '<p>' + l.join(' · ') + '</p>' : ''}<p>${linea(T.ui.pie, lang)}</p>{{ERRORES}}</footer>`;
};
const metaFeed = (lang, T) => `<link rel="alternate" type="application/atom+xml" title="${escHtml(T.ui['feed.titulo'](CONFIG.nombre))}" href="${escHtml(CONFIG.url + lugar.feed(lang).route)}">`;

/* la página de una nota en un idioma. mode: sitio, dist o suelto */
function paginaNota(nota, lang, mode) {
  const D = datos(), T = textos(lang), t = T.notas[nota.id], E = D.EXPOS[nota.expo], c = cifras(nota, lang);
  if (!t) throw new Error('notas-textos.' + lang + '.js no tiene la nota «' + nota.id + '»');
  const aqui = lugar.nota(nota, lang), ex = href(mode, aqui, lugar.expo(nota.expo, lang)), nombre = T.expos[nota.expo];
  const en = enlacesDe(nota);
  const enlace = k => { if (k !== '' && !(k in en)) throw new Error('la nota «' + nota.id + '» no tiene el enlace «' + k + '»'); return ex + (k === '' ? '' : '#' + en[k]); };
  const L = s => linea(s, lang, enlace);
  const cuerpo = t.cuerpo(c).map(([tipo, v]) => tipo === 'h' ? `<h2>${L(v)}</h2>` : tipo === 'p' ? `<p>${L(v)}</p>` : tipo === 'fig' ? figura(nota, v, lang, T, c)
    : (() => { throw new Error('bloque desconocido «' + tipo + '» en la nota «' + nota.id + '»'); })()).join('\n');
  const soloEs = !E.rutas[lang] && T.ui['cta.soloEs'] ? `<p class="solo">${L(T.ui['cta.soloEs'])}</p>` : '';
  const contenido = `${migas(mode, lang, aqui, T, true)}
<article>
<header>
${h1(t.titulo)}
<p class="lede">${L(t.entrada(c))}</p>
{{IDIOMA}}
<p class="dato"><time datetime="${nota.fecha}">${escHtml(fechaTxt(T, nota.fecha))}</time> <i aria-hidden="true">·</i> ${L(T.ui['nota.de'](nombre))}</p>
</header>
${cuerpo}
<aside class="cta">
<h2>${escHtml(T.ui['cta.titulo'])}</h2>
<p>${L(t.boton)}</p>
<a class="btn" href="${escHtml(enlace('expo'))}">${escHtml(T.ui['cta.abrir'](nombre))}</a>
${soloEs}</aside>
<section class="cifras">
<h2>${escHtml(T.ui['cifras.titulo'])}</h2>
<dl>
${t.cifras(c).map(([v, que, z]) => { if (!D.CERTEZAS.includes(z)) throw new Error('nivel de certeza desconocido «' + z + '»'); return `<div><dt>${L(v)}</dt><dd>${L(que)} <span class="cz">${escHtml(T.cert[z])}</span></dd></div>`; }).join('\n')}
</dl>
</section>
<section class="fuentes">
<h2>${escHtml(T.ui['fuentes.titulo'])}</h2>
<ul>
${t.fuentes.map(f => `<li>${L(f)}</li>`).join('\n')}
</ul>
</section>
</article>
${pie(mode, lang, aqui, T, true)}`;
  const url = CONFIG.url + aqui.route, descripcion = datos().BASEFMT(lang).prose(t.descripcion(c));
  const ld = { '@context': 'https://schema.org', '@type': 'Article', headline: t.titulo, description: descripcion, inLanguage: lang, url, mainEntityOfPage: url,
    image: CONFIG.url + S.imagen(aqui.route), datePublished: instante(nota.fecha), dateModified: instante(revisada(nota, lang)),
    author: { '@type': 'Organization', name: CONFIG.nombre, url: CONFIG.url }, publisher: { '@type': 'Organization', name: CONFIG.nombre, url: CONFIG.url } };
  const meta = [`<meta name="lab:expo" content="${escHtml(lugar.expo(nota.expo, lang).route)}">`, metaFeed(lang, T),
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, '\\u003c') + '</script>'].join('\n');
  return pagina({ lang, mode, aqui, alt: otras(mode, lang, aqui, l => lugar.nota(nota, l)), titulo: t.titulo, descripcion, tinte: E.tinte, meta, contenido,
    articulo: { fecha: instante(nota.fecha), cambio: instante(revisada(nota, lang)) } });
}

/* el índice de la sección en un idioma */
function paginaIndice(lang, mode) {
  const D = datos(), T = textos(lang), aqui = lugar.indice(lang);
  const items = D.NOTAS.map(nota => {
    const t = T.notas[nota.id], c = cifras(nota, lang);
    return `<li style="--tint:${D.EXPOS[nota.expo].tinte}"><a href="${escHtml(href(mode, aqui, lugar.nota(nota, lang)))}"><h2>${escHtml(t.titulo)}</h2><p>${linea(t.descripcion(c), lang)}</p>`
      + `<p class="dato"><time datetime="${nota.fecha}">${escHtml(fechaTxt(T, nota.fecha))}</time> <i aria-hidden="true">·</i> ${escHtml(T.expos[nota.expo])}</p></a></li>`;
  }).join('\n');
  const contenido = `${migas(mode, lang, aqui, T, false)}
<header>
${h1(T.ui['indice.titulo'])}
<p class="lede">${linea(T.ui['indice.entrada'], lang)}</p>
{{IDIOMA}}
</header>
<ul class="lista">
${items}
</ul>
${pie(mode, lang, aqui, T, false)}`;
  const meta = ['<meta name="lab:expo" content="*">', metaFeed(lang, T)].join('\n');
  return pagina({ lang, mode, aqui, alt: otras(mode, lang, aqui, lugar.indice), titulo: T.ui['indice.titulo'], descripcion: T.ui['indice.descripcion'], tinte: '#ffd166', meta, contenido });
}

/* el feed Atom de un idioma: una entrada por nota, con su descripción */
function feed(lang) {
  const D = datos(), T = textos(lang), x = escHtml, url = l => CONFIG.url + l.route;
  const ultimo = D.NOTAS.map(n => revisada(n, lang)).sort().pop();
  const entradas = D.NOTAS.map(nota => {
    const t = T.notas[nota.id], u = url(lugar.nota(nota, lang));
    return `<entry>\n<title>${x(t.titulo)}</title>\n<id>${x(u)}</id>\n<link rel="alternate" type="text/html" href="${x(u)}"/>\n<published>${instante(nota.fecha)}</published>\n<updated>${instante(revisada(nota, lang))}</updated>\n`
      + `<summary>${x(D.BASEFMT(lang).prose(t.descripcion(cifras(nota, lang))))}</summary>\n<category term="${x(T.expos[nota.expo])}"/>\n</entry>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="utf-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">\n<title>${x(T.ui['feed.titulo'](CONFIG.nombre))}</title>\n<subtitle>${x(T.ui['indice.descripcion'])}</subtitle>\n`
    + `<id>${x(url(lugar.indice(lang)))}</id>\n<link rel="self" type="application/atom+xml" href="${x(url(lugar.feed(lang)))}"/>\n<link rel="alternate" type="text/html" href="${x(url(lugar.indice(lang)))}"/>\n`
    + `<updated>${instante(ultimo)}</updated>\n<author><name>${x(CONFIG.nombre)}</name><uri>${x(CONFIG.url)}</uri></author>\n${entradas}\n</feed>\n`;
}

/* ---------- enlaces desde fuera de la sección ---------- */
/* Lo que una exposición dice de sus notas, para el marcador {{NOTAS}} de su plantilla: vacío si no tiene ninguna, si
   la sección no está en ese idioma o si el HTML es suelto. route: la ruta pública de la exposición en ese idioma. */
function enlacesExpo(id, lang, mode, route) {
  if (mode === 'suelto' || !idiomas().includes(lang)) return '';
  const D = datos(), T = textos(lang), mias = D.NOTAS.filter(n => n.expo === id);
  if (!mias.length) return '';
  const aqui = { route, file: base(route) + '.html' };
  return `<p class="lee">${escHtml(T.ui['expo.leer'])} ` + mias.map(n => `<a href="${escHtml(href(mode, aqui, lugar.nota(n, lang)))}">${escHtml(T.notas[n.id].titulo)}</a>`).join(' · ') + '</p>';
}
/* El bloque de notas de la portada, para su marcador {{NOTAS}}: los títulos de las más recientes y el enlace al índice. */
function bloquePortada(lang, mode = 'sitio', cuantas = 3) {
  if (!idiomas().includes(lang)) return '';
  const D = datos(), T = textos(lang), aqui = lugar.portada(lang);
  if (!D.NOTAS.length) return '';
  const items = D.NOTAS.slice(0, cuantas).map(n => `<li><a href="${escHtml(href(mode, aqui, lugar.nota(n, lang)))}">${escHtml(T.notas[n.id].titulo)}</a></li>`).join('\n    ');
  return `<section class="notas" aria-labelledby="h-notas">\n    <h2 id="h-notas">${escHtml(T.ui['portada.titulo'])}</h2>\n    <ul>\n    ${items}\n    </ul>\n    <p><a href="${escHtml(href(mode, aqui, lugar.indice(lang)))}">${escHtml(T.ui['portada.todas'])}</a></p>\n  </section>`;
}

module.exports = { datos, idiomas, textos, expo, crudas, cifras, enlacesDe, FORMATOS, lugar, href, linea, paginaNota, paginaIndice, feed, enlacesExpo, bloquePortada };
