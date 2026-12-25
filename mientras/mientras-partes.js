/* Lo que el ensamblado de «Mientras tanto» tiene que generar, porque no es un archivo fuente tal cual, y lo que esta exposición
   le da a «Hace cuánto». Es un módulo de Node: lo usan mientras-build.js y tiempo-build.js (para ensamblar) y las dos
   comprobaciones. No entra en el HTML.
     deTiempo(lang)   los sucesos de historia escrita de «Hace cuánto», con su fecha de allí y su nombre en ese idioma
     aLaVez(lang)     para las fichas de esos sucesos: a qué año lleva el botón y quién había a la vez en otros lugares
     cargar(lang)     los datos, las cuentas y los textos de esta exposición, para las comprobaciones */
const fs = require('fs'), path = require('path'), vm = require('vm');
const aqui = f => path.join(__dirname, f);

function leer(files, names) {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(files.map(f => fs.readFileSync(aqui(f), 'utf8')).join('\n;') + '\n;' + names.map(n => `this.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
  return ctx;
}
const idiomaDe = (archivo, lang) => fs.existsSync(aqui(archivo + lang + '.js')) ? lang : 'es';
const linea = (nombre, v) => 'const ' + nombre + ' = ' + JSON.stringify(v).replace(/</g, '\\u003c') + ';';

/* Las fechas no se copian: se leen de sus archivos al ensamblar, con las cuentas de allí (TMP.aAnos). De cada suceso: su id, su
   nombre (n) y los años del calendario entre los que cae (a y b; negativos, antes de Cristo), con `ca` si es una estimación */
const HISTORIA = 'historia', leidos = {};
function sucesos(lang) {
  if (leidos[lang]) return leidos[lang];
  const t = leer(['../tiempo/tiempo-mat.js', '../tiempo/tiempo-data.js', '../tiempo/tiempo-textos.' + idiomaDe('../tiempo/tiempo-textos.', lang) + '.js'], ['TMP', 'SUCESOS', 'HOY', 'T']);
  const hoy = t.TMP.anoDecimal(t.HOY), libro = y => { const n = Math.floor(y); return n <= 0 ? n - 1 : n; };
  return leidos[lang] = t.SUCESOS.filter(s => s.reino === HISTORIA).map(s => {
    const f = t.TMP.aAnos(s, hoy), a = libro(hoy - f.viejo), b = libro(hoy - f.joven), o = { id: s.id, n: t.T.sucesos[s.id].n, a, b };
    if (s.z !== 'doc') o.ca = true;
    return o;
  });
}
const deTiempo = lang => linea('DE_TIEMPO', sucesos(lang));

/* Todo lo de aquí, montado como lo monta la página */
function cargar(lang) {
  const c = leer(['../base/base-fmt.js', 'mientras-textos.' + idiomaDe('mientras-textos.', lang) + '.js', 'mientras-mat.js', 'mientras-data.js'],
    ['BASEFMT', 'T', 'MTT', 'HOY', 'VIDA', 'EJE', 'LUGARES', 'DEFECTO', 'RESERVA', 'FUENTES', 'HITOS', 'ESTADOS', 'REINADOS', 'IMPERIOS', 'EN_TIEMPO', 'RECORRIDO']);
  c.DE_TIEMPO = sucesos(lang);
  c.D = c.MTT.monta({ LUGARES: c.LUGARES, HITOS: c.MTT.conTiempo(c.HITOS, c.DE_TIEMPO, c.EN_TIEMPO), ESTADOS: c.ESTADOS, REINADOS: c.REINADOS }, c.HOY);
  return c;
}

/* De cada suceso: su año (y; a, como se lee; ca, si es dudoso) y quién había entonces en cuatro lugares como mucho, sin los que ya
   son el suceso (d; MTT.elige). Los lugares son los de partida (DEFECTO), que son los que ve quien llega de allí con el botón: los
   que se añadan a la reserva no cambian estas líneas */
function aLaVez(lang) {
  const c = cargar(lang), F = c.BASEFMT(c.T.lang), v = {}, LS = c.D.LS.filter(l => c.DEFECTO.includes(l.id));
  for (const s of c.DE_TIEMPO) {
    const h = c.D.H[s.id], y = Math.floor(h.y), l = c.MTT.elige(LS, h.y, 4, h.en);
    v[s.id] = { y: c.MTT.ano(y), a: c.T.f.ano(c.MTT.ano(y)), ca: h.y0 !== h.y1 || h.x.ca, d: F.prose(c.T.f.aLaVez(l.map(x => c.T.f.alguien(c.MTT.nombre(c.T, x.r || x.e).f, c.T.lugares[x.l].en)))) };
  }
  return linea('A_LA_VEZ', v);
}

module.exports = { deTiempo, aLaVez, cargar, sucesos };
