/* Herramienta de desarrollo de «Vacío para quién»: calcula la tabla de las nubes de la sala 2 (atomo-nube.js) con el
   programa de atomo-scf.js. La página no calcula átomos: lee esta tabla. La comprobación (atomo-check.js) la rehace entera y
   exige que el archivo sea, letra a letra, lo que sale de aquí.
     node atomo-nube-gen.js            escribe atomo-nube.js
     node atomo-nube-gen.js --mira     no escribe: dice si el archivo está al día
   De cada átomo, del hidrógeno al hierro, y en los dos casos (con exclusión y sin ella):
     b   el borde de la nube: el radio en que la densidad baja a `corte` electrones por radio de Bohr al cubo
     e   la energía total, en hartrees
     p   con exclusión, sus pisos: [n, cuántos electrones, K radios que los parten en K partes iguales]
     q   sin exclusión, los K radios que parten en K partes iguales la nube entera, que es un solo piso
   Los radios, en radios de Bohr, con cuatro cifras; el borde, con cinco; la energía, con seis decimales.
   El hidrógeno es exacto (la solución de libro, con atomo-fis.js) y es el mismo en los dos casos. El helio también es el
   mismo en los dos: sus dos electrones caben en el primer piso, y se calcula como el átomo de Hartree de dos electrones.
   Desde el litio: con exclusión, la aproximación local de la densidad; sin ella, todos los electrones en la misma órbita. */
const fs = require('fs'), path = require('path');
const ATOMO = require('./atomo-fis.js'), SCF = require('./atomo-scf.js');
const CORTE = 1e-3, K = 32, HASTA = 26, ARCHIVO = path.join(__dirname, 'atomo-nube.js');
const r4 = x => Number(x.toPrecision(4)), r5 = x => Number(x.toPrecision(5)), e6 = x => Number(x.toFixed(6));

function atomo(Z) {
  if (Z === 1) {
    const q = Array.from({ length: K }, (_, j) => r4(ATOMO.radio1s((j + .5) / K))), b = r5(ATOMO.borde1s(1, 1, CORTE));
    return { con: { b, e: -.5, p: [[1, 1, q]] }, sin: { b, e: -.5, q } };
  }
  const s = SCF.sinExclusion(Z), sin = { b: r5(SCF.borde(s.m, s.D, CORTE)), e: e6(s.E), q: SCF.cuantiles(s.m, s.D, K).map(r4) };
  if (Z === 2) return { con: { b: sin.b, e: sin.e, p: [[1, 2, sin.q]] }, sin };
  const a = SCF.lda(Z), pisos = [];
  a.conf.forEach(([n, , k], j) => {
    let p = pisos.find(o => o.n === n); if (!p) pisos.push(p = { n, k: 0, D: new Float64Array(a.m.N) });
    p.k += k; for (let i = 0; i < a.m.N; i++) p.D[i] += a.porCapa[j][i];
  });
  return { con: { b: r5(SCF.borde(a.m, a.D, CORTE)), e: e6(a.E), p: pisos.map(o => [o.n, o.k, SCF.cuantiles(a.m, o.D, K).map(r4)]) }, sin };
}
function tabla() {
  const atomos = [null]; for (let Z = 1; Z <= HASTA; Z++) atomos.push(atomo(Z));
  return { corte: CORTE, K, hasta: HASTA, atomos };
}
/* el archivo, tal como se escribe: un átomo por renglón */
function texto(t) {
  return '/* La tabla de las nubes de «Los pisos»: del hidrógeno al hierro, con exclusión y sin ella. GENERADA por atomo-nube-gen.js con\n'
    + '   la cuenta de atomo-scf.js: no se toca a mano. Qué lleva cada átomo lo dice atomo-nube-gen.js; atomo-check.js la rehace entera. */\n'
    + 'const NUBE = { corte: ' + t.corte + ', K: ' + t.K + ', hasta: ' + t.hasta + ', atomos: [null,\n'
    + t.atomos.slice(1).map(a => '  ' + JSON.stringify(a)).join(',\n') + ',\n] };\n'
    + "if (typeof module !== 'undefined') module.exports = NUBE;\n";
}
module.exports = { CORTE, K, HASTA, atomo, tabla, texto };

if (require.main === module) {
  const t0 = Date.now(), s = texto(tabla()), hay = fs.existsSync(ARCHIVO) ? fs.readFileSync(ARCHIVO, 'utf8') : '';
  if (process.argv.includes('--mira')) { console.log(s === hay ? 'atomo-nube.js está al día' : 'atomo-nube.js NO es lo que sale de la cuenta'); process.exit(s === hay ? 0 : 1); }
  fs.writeFileSync(ARCHIVO, s);
  console.log(`atomo-nube.js: ${HASTA} átomos, ${s.length} bytes, en ${((Date.now() - t0) / 1000).toFixed(1)} s` + (s === hay ? ' (sin cambios)' : ''));
}
