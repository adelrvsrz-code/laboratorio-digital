/* Herramienta de desarrollo: las galaxias del icono del vacío de Bootes (`BOOTES.gal` en escalas-data.js).

   Uso:  node escalas-bootes-gen.js            (pide las galaxias al SkyServer de SDSS, DR17; necesita red)
         node escalas-bootes-gen.js filas.csv  (con la respuesta ya guardada: columnas ra,dec,z,r)

   Qué hace: pide a SDSS las galaxias con espectro de una rebanada fina de cielo centrada en el vacío (14 h 50 min,
   +46°, 15 500 km/s: Kirshner et al., 1987) y las pone en un mapa del cielo, con el norte arriba y el este a la
   izquierda, a la escala del icono: el cuadro de 100 unidades es el tamaño del catálogo.

   - Rebanada: ±1 000 km/s alrededor de 15 500 km/s. Todas las galaxias están casi a la misma distancia, así que el
     límite de brillo del catálogo (r < 17, magnitud de Petrosian corregida de extinción) corta igual en todo el mapa.
   - Campo: un círculo de 16° de radio, que es lo que SDSS cubre entero alrededor de ese punto. Fuera no se dibuja nada,
     porque un hueco que es solo falta de datos parecería vacío.
   - Distancia: ley de Hubble con H₀ = 70 km/s/Mpc (221 Mpc). Con otro H₀ el mapa entero cambia de tamaño, no de forma.
   - Salida: cada galaxia son cuatro caracteres, x e y en base 36, en medias unidades desde −66 (ver `decode` en
     escalas-icons.js), ordenadas de arriba abajo. La suma (FNV-1a) sirve para comprobar que la cadena pegada en
     escalas-data.js es la que salió de aquí. */
const BOOTES_PAR = { ra0: 222.5, de0: 46, cz0: 15500, dcz: 1000, rmax: 17, campo: 16, H0: 70, lado: 3.1e24 / 3.0857e22, borde: 66 };

const BOOTES_SQL = p => `select ra,dec,z,petroMag_r-extinction_r as r from SpecPhoto where class='GALAXY' and zWarning=0 and z between ${((p.cz0 - p.dcz) / 299792.458).toFixed(5)} and ${((p.cz0 + p.dcz) / 299792.458).toFixed(5)} and ra between ${p.ra0 - 27} and ${p.ra0 + 27} and dec between ${p.de0 - 18} and ${p.de0 + 18}`;

function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }

function bootesGen(csv, p = BOOTES_PAR) {
  const D2R = Math.PI / 180, D0 = p.cz0 / p.H0, u = 100 / p.lado, d0 = p.de0 * D2R, out = new Set();
  let n = 0;
  for (const linea of csv.trim().split('\n')) {
    const f = linea.split(',').map(Number);
    if (f.length < 4 || !isFinite(f[0])) continue;
    const [ra, dec, , r] = f;
    if (!(r < p.rmax)) continue;
    const a = (ra - p.ra0) * D2R, d = dec * D2R;
    const c = Math.sin(d0) * Math.sin(d) + Math.cos(d0) * Math.cos(d) * Math.cos(a), sep = Math.acos(Math.min(1, c));
    if (sep > p.campo * D2R) continue;
    const k = sep > 1e-9 ? sep / Math.sin(sep) : 1;   // proyección acimutal equidistante: la distancia al centro se conserva
    const x = -D0 * k * Math.cos(d) * Math.sin(a) * u, y = D0 * k * (Math.cos(d0) * Math.sin(d) - Math.sin(d0) * Math.cos(d) * Math.cos(a)) * u;
    const qx = Math.round((x + p.borde) * 2), qy = Math.round((p.borde - y) * 2);
    n++;
    out.add(qy.toString(36).padStart(2, '0') + qx.toString(36).padStart(2, '0'));
  }
  const gal = [...out].sort().map(s => s.slice(2) + s.slice(0, 2)).join('');
  return { n, puntos: gal.length / 4, gal, suma: fnv(gal) };
}

if (typeof module !== 'undefined' && require.main === module) (async () => {
  const f = process.argv[2];
  const csv = f ? require('fs').readFileSync(f, 'utf8') : await (await fetch('https://skyserver.sdss.org/dr17/SkyServerWS/SearchTools/SqlSearch?format=csv&cmd=' + encodeURIComponent(BOOTES_SQL(BOOTES_PAR)))).text();
  const r = bootesGen(csv);
  console.log(`// ${r.n} galaxias, ${r.puntos} posiciones distintas, suma ${r.suma}`);
  console.log(`gal: '${r.gal}',`);
})();
