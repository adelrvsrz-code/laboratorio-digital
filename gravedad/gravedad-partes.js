/* Lo que el ensamblado de «Cuánto hay que apretar» tiene que generar, porque no es un archivo fuente tal cual. Es un módulo
   de Node: lo usan gravedad-build.js (para ensamblar), gravedad-check.js (para comprobarlo) y la nota del sitio. No entra
   en el HTML. La exposición no copia nada de otras: lo lee de sus archivos al ensamblar.
     vecinas(lang)   lo que toma de otras tres:
                       esc      el catálogo de «Órdenes de magnitud» que se puede poner al lado de una bola, de menor a mayor:
                                [{ id, n, s, u, svg }], con su nombre en ese idioma, su tamaño en metros y su icono, hecho con
                                el generador de aquella exposición
                       tam      el tamaño, allí, de lo que aquí es un objeto o una medida: { luna, marte, tierra, jupiter, sol, humano }
                       tierra   gm, su constante de gravitación, y lg, lo que atrasa un reloj al nivel del mar frente a uno
                                lejano, con su forma y su giro de verdad (reloj-fis.js, de «El reloj que adelanta»)
                       luna     gm, y d, su distancia media a la Tierra, en metros; ua, la unidad astronómica
                                (mareas-mat.js, de «Dos mareas al día»)
     partes(lang)    eso, como JavaScript, para el marcador {{PARTES}} de la plantilla (VECINAS)
     todo(lang)      los datos de la exposición ya cargados, para quien los comprueba o los cita */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);
const leer = f => fs.readFileSync(aqui(f), 'utf8');

function cargar(files, names, antes) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext((antes || '') + files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}
const idioma = (prefijo, lang) => fs.existsSync(aqui(`../${prefijo}/${prefijo}-textos.${lang}.js`)) ? lang : 'es';

/* Lo que no es algo que poner al lado de una bola: dos distancias, un punto de pantalla, una hondura y un arrecife, que
   es una mancha de miles de kilómetros. Y por tamaño: lo que mide menos que el horizonte de la masa más pequeña del mando
   o más que el de la mayor no sale nunca. */
const FUERA = ['tierra-luna', 'ua', 'dia-luz', 'pixel', 'marianas', 'barrera'], DESDE = 2.5e-5, HASTA = 1e14;
const TAM = ['luna', 'marte', 'tierra', 'jupiter', 'sol', 'humano'];
/* Un icono se dibuja en un cuadro de 100 unidades, y el tamaño del objeto es el del cuadro. Los redondos no lo llenan: un
   planeta, una estrella y un agujero negro son un disco algo menor, con sitio alrededor para su resplandor o su anillo.
   Aquí el icono va al lado de una bola, a su misma escala, así que hace falta saber cuánto mide ese disco: se lee del
   propio icono, y si «Órdenes de magnitud» cambia cómo los dibuja, el ensamblado se para. */
const CUADRO = '<svg viewBox="0 0 100 100" ';
const DISCO = {
  planet: /<clipPath id="[^"]+"><circle cx="50" cy="50" r="([\d.]+)"\/><\/clipPath>/,
  star: /<circle cx="50" cy="50" r="([\d.]+)" fill="url\(#[^)]+\)"\/><\/svg>$/,
  blackhole: /<circle cx="50" cy="50" r="([\d.]+)" fill="#000"\/>/,
};
function unidades(tipo, svg) {
  if (!svg.startsWith(CUADRO)) throw new Error('un icono de «Órdenes de magnitud» ya no se dibuja en un cuadro de 100 unidades');
  if (!DISCO[tipo]) return 100;
  const m = DISCO[tipo].exec(svg), u = m ? 2 * +m[1] : 0;
  if (!(u >= 80 && u <= 100)) throw new Error('el icono «' + tipo + '» de «Órdenes de magnitud» ya no trae el disco del objeto donde se esperaba');
  return u;
}

const _vecinas = Object.create(null);
function vecinas(lang) {
  if (_vecinas[lang]) return _vecinas[lang];
  const e = cargar(['../base/base-azar.js', '../escalas/escalas-icons.js', '../escalas/escalas-data.js', '../escalas/escalas-textos.' + idioma('escalas', lang) + '.js'], ['ICON', 'OBJECTS', 'T']);
  const objetos = [...e.OBJECTS], de = id => objetos.find(o => o.id === id);
  const esc = objetos.filter(o => o.s >= DESDE && o.s <= HASTA && o.c !== 'fis' && !FUERA.includes(o.id)).sort((a, b) => a.s - b.s)
    .map(o => { const svg = e.ICON.make(o.i); return { id: o.id, n: e.T.obj[o.id].n, s: o.s, u: unidades(o.i[0], svg), svg }; });
  if (esc.length < 40 || esc.some(o => !/^[a-z0-9-]+$/.test(o.id) || typeof o.n !== 'string' || !o.n || !(o.s > 0) || !/^<svg /.test(o.svg))) throw new Error('«Órdenes de magnitud» ya no da su catálogo, con el nombre, el tamaño y el icono de cada objeto');
  const tam = {}; for (const id of TAM) { const o = de(id); if (!o || !(o.s > 0)) throw new Error('«Órdenes de magnitud» ya no tiene «' + id + '»'); tam[id] = o.s; }
  const r = cargar(['../reloj/reloj-fis.js'], ['FIS']).FIS, m = cargar(['../luna/luna-astro.js', '../mareas/mareas-mat.js'], ['MAREA']).MAREA;
  if (!(r.GM > 3.9e14 && r.GM < 4e14) || !(r.LG > 6.9e-10 && r.LG < 7e-10)) throw new Error('«El reloj que adelanta» ya no da la constante de la Tierra ni lo que atrasa un reloj en el suelo');
  if (!(m.GM.luna > 4900 && m.GM.luna < 4905) || m.DL !== 384400 || !(m.UA > 1.49e8 && m.UA < 1.5e8)) throw new Error('«Dos mareas al día» ya no da la constante de la Luna, su distancia y la unidad astronómica, en kilómetros');
  return _vecinas[lang] = { esc, tam, tierra: { gm: r.GM, lg: r.LG }, luna: { gm: m.GM.luna * 1e9, d: m.DL * 1e3 }, ua: m.UA * 1e3 };
}
const js = (nombre, valor) => 'const ' + nombre + ' = ' + JSON.stringify(valor).replace(/</g, '\\u003c') + ';';
const partes = lang => js('VECINAS', vecinas(lang));

/* los datos, como los ve la página. Se cargan una vez por idioma */
const NOMBRES = ['GRAV', 'VECINAS', 'VISTAS', 'K', 'OBJETOS', 'MANDOS', 'PARADAS', 'LIMITES', 'DENSIDADES', 'LEJOS', 'PERSONA', 'MEDIDAS', 'LECTURAS', 'MAPA', 'LUPA', 'DIBUJO', 'INICIAL', 'CERTEZAS', 'NOTAS', 'RECORRIDO'];
const _todo = Object.create(null);
function todo(lang) {
  if (_todo[lang || 'es']) return _todo[lang || 'es'];
  return _todo[lang || 'es'] = cargar(['gravedad-fis.js', 'gravedad-data.js'], NOMBRES, partes(lang || 'es') + '\n');
}

module.exports = { vecinas, partes, todo, NOMBRES, FUERA, DESDE, HASTA };
