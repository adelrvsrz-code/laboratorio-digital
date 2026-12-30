/* Lo que el ensamblado de «Vacío para quién» tiene que generar, porque no es un archivo fuente tal cual. Es un módulo de
   Node: lo usan atomo-build.js (para ensamblar), atomo-check.js (para comprobarlo) y la nota del sitio. No entra en el HTML.
   La exposición no copia nada de otras: lo lee de sus archivos al ensamblar.
     vecinas(lang)   el diámetro de la Tierra, en metros, de «Órdenes de magnitud»; la paralaje de Próxima y su margen, en
                     milésimas de segundo de arco, de «Qué verían hoy de nosotros»; y los nombres de los elementos, del
                     hidrógeno al último de la tabla de las nubes, de «Dónde se forjó cada elemento», en ese idioma
     partes(lang)    eso, como JavaScript, para el marcador {{PARTES}} de la plantilla (VECINAS)
     hitos(v)        los grosores del mando que salen de ahí, en metros: [{ id, L }]
     todo(lang)      los datos de la exposición ya cargados, con sus grosores, para quien los comprueba o los cita */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);
const leer = f => fs.readFileSync(aqui(f), 'utf8');

function cargar(files, names, antes) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext((antes || '') + files.map(leer).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}
const idioma = (prefijo, lang) => fs.existsSync(aqui(`../${prefijo}/${prefijo}-textos.${lang}.js`)) ? lang : 'es';
const HASTA = require('./atomo-nube-gen.js').HASTA;

function vecinas(lang) {
  const tierra = cargar(['../escalas/escalas-data.js'], ['OBJECTS']).OBJECTS.find(o => o.id === 'tierra');
  if (!tierra || !(tierra.s > 1e7 && tierra.s < 1.3e7)) throw new Error('«Órdenes de magnitud» ya no tiene el diámetro de la Tierra');
  const prox = cargar(['../base/base-cosmos.js', '../mirada/mirada-mat.js', '../mirada/mirada-data.js'], ['LUGARES']).LUGARES.find(o => o.id === 'proxima');
  if (!prox || !(prox.plx > 700 && prox.plx < 800) || !(prox.e > 0)) throw new Error('«Qué verían hoy de nosotros» ya no tiene la paralaje de Próxima');
  const e = cargar(['../base/base-fmt.js', '../elementos/elementos-data.js', '../elementos/elementos-textos.' + idioma('elementos', lang) + '.js'], ['SIMBOLOS', 'T']);
  const simbolos = [...e.SIMBOLOS].slice(0, HASTA), elementos = simbolos.map(s => e.T.elementos[s]);
  if (simbolos[0] !== 'H' || simbolos[HASTA - 1] !== 'Fe' || elementos.some(n => typeof n !== 'string' || !n)) throw new Error('«Dónde se forjó cada elemento» ya no da los nombres del hidrógeno al hierro');
  return { tierra: tierra.s, proxima: { plx: prox.plx, e: prox.e }, simbolos, elementos };
}
const js = (nombre, valor) => 'const ' + nombre + ' = ' + JSON.stringify(valor).replace(/</g, '\\u003c') + ';';
const partes = lang => js('VECINAS', vecinas(lang));

/* los hitos del mando: la cuenta es de atomo-fis.js, que es la que hace la página */
const hitos = v => require('./atomo-fis.js').hitos(v);

/* los datos, como los ve la página, con los grosores del mando ya hechos (GR) y lo de los neutrinos (NU). Se cargan una vez
   por idioma */
const _todo = Object.create(null);
function todo(lang) {
  if (_todo[lang || 'es']) return _todo[lang || 'es'];
  const c = cargar(['atomo-fis.js', 'atomo-nube.js', 'atomo-data.js'], ['ATOMO', 'NUBE', 'VECINAS', 'VISTAS', 'MATERIALES', 'MEDIDO', 'NEUTRINO', 'COSAS', 'MURO', 'GRANOS', 'LAMINA', 'CASOS', 'PISOS', 'ELECTRON', 'INICIAL', 'CERTEZAS', 'NOTAS', 'RECORRIDO'], partes(lang || 'es') + '\n');
  c.GR = c.ATOMO.casillas(c.MURO, hitos(c.VECINAS).filter(h => c.MURO.hitos.includes(h.id))); c.NU = c.ATOMO.neutrinos(c.NEUTRINO);
  return _todo[lang || 'es'] = c;
}

module.exports = { vecinas, partes, hitos, todo };
