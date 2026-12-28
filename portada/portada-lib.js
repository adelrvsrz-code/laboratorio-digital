/* La portada del laboratorio: todo lo que hace falta para componerla, sin escribir nada en disco. Lo usan
   portada-build.js (las páginas), portada-check.js (las comprobaciones), portada-imagenes-gen.js (las imágenes) y
   base/base-compartir-gen.js (los iconos y la imagen para compartir de la portada).
   Es una página estática: la lista se compone aquí, al ensamblar, igual para todos los idiomas. En el navegador solo
   corre lo de la base (el aviso de idioma y lo que añade al correo del aviso de errores) y, en la raíz del sitio, la
   redirección de los enlaces antiguos. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const S = require('../base/base-sitio.js'), N = require('../notas/notas-lib.js');
const { escHtml } = S;
const here = __dirname, read = f => fs.readFileSync(path.resolve(here, f), 'utf8');

/* carga un archivo fuente que define constantes («const X = …») y devuelve las pedidas */
function cargar(file, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(read(file) + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: file });
  return ctx;
}
let _d;
const datos = () => _d || (_d = Object.assign(cargar('portada-data.js', ['LISTA', 'MEDIDAS', 'CORTE', 'MUESTRA']), cargar('portada-iconos.js', ['ICONOS'])));
const idiomas = () => Object.keys(S.PORTADAS).filter(l => fs.existsSync(path.resolve(here, 'portada-textos.' + l + '.js')));
const _t = {};
function textos(lang) {
  if (!_t[lang]) { _t[lang] = cargar('portada-textos.' + lang + '.js', ['T']).T; if (_t[lang].lang !== lang) throw new Error('portada-textos.' + lang + '.js declara el idioma «' + _t[lang].lang + '»'); }
  return _t[lang];
}

/* ---------- imágenes ---------- */
/* site/portada/<id>.webp y, de la primera de la lista, además <id>-grande.webp. Son archivos aparte y no van dentro del
   HTML, como en las exposiciones, porque aquí conviene que el navegador traiga solo las que se ven. */
const RUTA = 'portada/', DIR = path.join(here, '..', 'site', RUTA);
const archivo = (id, grande) => id + (grande ? '-grande' : '') + '.webp';
/* las que tiene que haber: { archivo, id, grande } */
const imagenes = () => datos().LISTA.flatMap((x, i) => [{ archivo: archivo(x.id), id: x.id, grande: false }].concat(i ? [] : { archivo: archivo(x.id, true), id: x.id, grande: true }));
/* Ancho y alto de un WebP, leídos de su cabecera: con pérdida (VP8), sin ella (VP8L) o extendido (VP8X). null: no lo es */
function medidaWebp(b) {
  if (b.length < 30 || b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WEBP') return null;
  const tipo = b.toString('latin1', 12, 16);
  if (tipo === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (tipo === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, (n >>> 14 & 0x3fff) + 1]; }
  if (tipo === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  return null;
}
/* Dirección de una imagen desde la portada: su ruta en el sitio; en dist/, el archivo de site/; en un HTML suelto, que no
   tiene vecinos, la imagen entera como data URI. */
function fuente(mode, aqui, nombre) {
  if (mode === 'suelto') return 'data:image/webp;base64,' + fs.readFileSync(path.join(DIR, nombre)).toString('base64');
  return mode === 'dist' ? '../site/' + RUTA + nombre : N.href(mode, aqui, { route: RUTA + nombre });
}

/* ---------- la página ---------- */
/* cuántas imágenes se piden nada más abrir; las demás, cuando se acercan a la pantalla */
const DE_ENTRADA = 5;
/* una frase, a HTML: afina los miles y no deja que una cifra se separe de lo que cuenta («10 años», «6 a bordo») */
const frase = (s, F) => escHtml(F.prose(s).replace(/(\d) (?=\p{L})/gu, '$1\u00a0'));
function rejilla(lang, mode, aqui) {
  const { LISTA, MEDIDAS } = datos(), T = textos(lang), F = N.datos().BASEFMT(lang), nombres = N.textos(lang).expos;
  return LISTA.map(({ id }, i) => {
    const E = N.datos().EXPOS[id]; if (!E) throw new Error('la portada enseña la exposición «' + id + '» y notas-data.js no la conoce');
    if (!T.frases[id]) throw new Error('portada-textos.' + lang + '.js no tiene la frase de «' + id + '»');
    const [w, h] = MEDIDAS[i ? 'normal' : 'grande'], carga = i ? i < DE_ENTRADA ? '' : ' loading="lazy"' : ' fetchpriority="high"';
    return `<li style="--tint:${E.tinte}"><a href="${escHtml(N.href(mode, aqui, N.lugar.expo(id, lang)))}">`
      + `<div class="m"><img src="${escHtml(fuente(mode, aqui, archivo(id, !i)))}" alt="" width="${w}" height="${h}"${carga}></div>`
      + `${i ? '' : `<p class="n">${escHtml(T.ui.reciente)}</p>`}<h2>${escHtml(nombres[id])}</h2><p class="f">${frase(T.frases[id], F)}</p></a></li>`;
  }).join('\n    ');
}
/* Los enlaces antiguos a la raíz con un objeto de «Órdenes de magnitud» (…/#tierra), de cuando era la única exposición,
   se siguen atendiendo: solo en la raíz, que es la portada en español. Por eso la portada no puede usar el hash. */
const antiguos = aqui => aqui.route !== '' ? '' : `<script>if (location.hash.length > 1) location.replace(${JSON.stringify(N.lugar.expo('escalas', 'es').route)} + location.hash);</script>\n`;

/* la portada en un idioma. mode: sitio, dist o suelto (como en las exposiciones y las notas) */
function pagina(lang, mode) {
  const T = textos(lang), aqui = N.lugar.portada(lang), sitio = mode === 'sitio';
  const alt = mode === 'suelto' ? [] : idiomas().filter(l => l !== lang).map(l => { const a = N.lugar.portada(l); return { lang: l, route: a.route, href: N.href(mode, aqui, a) }; });
  let html = read('portada-template.html');
  html = html.replace(/\{\{t:([^{}]*)\}\}/g, (m, k) => { if (typeof T.ui[k] !== 'string') throw new Error('la plantilla pide el texto «' + k + '» y portada-textos.' + lang + '.js no lo tiene'); return escHtml(T.ui[k]); });
  html = S.rellenar(html, sitio ? { lang, route: aqui.route, alt } : { lang });
  const partes = {
    LANG: lang, ANTIGUOS: sitio ? antiguos(aqui) : '', IDIOMA: S.enlaceIdioma(alt), EXPOS: S.conSubindices(rejilla(lang, mode, aqui)),
    NOTAS: S.conSubindices(N.bloquePortada(lang, mode)), PIE: N.linea(N.textos(lang).ui.pie, lang),
    CSS: ['portada-styles.css', '../base/base-idioma.css', '../base/base-errores.css', '../base/base-fino.css'].map(read).join('\n'),
    BASE: (alt.length ? read('../base/base-idioma.js') + '\n' : '') + read('../base/base-errores.js'),
  };
  for (const k of Object.keys(partes)) if (html.split('{{' + k + '}}').length !== 2) throw new Error('la plantilla debe tener una vez el marcador {{' + k + '}}');
  return html.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in partes)) throw new Error('queda un marcador sin contenido: ' + m); return partes[k]; });   /* una sola pasada: lo ya insertado no se vuelve a mirar */
}

module.exports = { datos, idiomas, textos, RUTA, DIR, archivo, imagenes, medidaWebp, pagina, DE_ENTRADA };
