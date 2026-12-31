/* Lo que el ensamblado de «Sin moverte del sofá» tiene que generar, porque no es un archivo fuente tal cual. Es un módulo de
   Node: lo usan sofa-build.js (para ensamblar), sofa-check.js (para comprobarlo) y la nota del sitio. No entra en el HTML.
   La exposición no copia nada de otras: lo lee de sus archivos al ensamblar.
     vecinas(lang)   los lugares de «La misma Luna», con su latitud y su nombre en ese idioma: [{ id, lat, n }]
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

function vecinas(lang) {
  const luna = cargar(['../luna/luna-data.js', '../luna/luna-textos.' + idioma('luna', lang) + '.js'], ['CITIES', 'T']);
  const lugares = [...luna.CITIES].map(c => ({ id: c.id, lat: c.lat, n: luna.T.lugares[c.id] }));
  if (lugares.length < 20 || lugares[0].id !== 'madrid' || lugares.some(l => !/^[a-z0-9]+$/.test(l.id) || !(Math.abs(l.lat) <= 90) || typeof l.n !== 'string' || !l.n)) throw new Error('«La misma Luna» ya no da sus lugares, con Madrid el primero, su latitud y su nombre');
  return { lugares };
}
const js = (nombre, valor) => 'const ' + nombre + ' = ' + JSON.stringify(valor).replace(/</g, '\\u003c') + ';';
const partes = lang => js('VECINAS', vecinas(lang));

/* los datos, como los ve la página. Se cargan una vez por idioma */
const NOMBRES = ['SOFA', 'VECINAS', 'VISTAS', 'TIERRA', 'ORBITA', 'C', 'ANO', 'GALACTICA', 'GRANDES', 'CENTRO', 'DEBATE', 'GRUPO', 'GAIA', 'VUELTAS', 'REFS', 'LUGARES_MAS', 'TIRONES', 'REGLA', 'DIBUJO', 'INICIAL', 'CERTEZAS', 'NOTAS', 'RECORRIDO', 'DIAS', 'EJEMPLOS'];
const _todo = Object.create(null);
function todo(lang) {
  if (_todo[lang || 'es']) return _todo[lang || 'es'];
  return _todo[lang || 'es'] = cargar(['sofa-fis.js', 'sofa-data.js'], NOMBRES, partes(lang || 'es') + '\n');
}

module.exports = { vecinas, partes, todo, NOMBRES };
