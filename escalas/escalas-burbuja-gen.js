/* Herramienta de desarrollo: el corte de la Burbuja Local del icono (`BURBUJA` en escalas-data.js).

   Uso:  node escalas-burbuja-gen.js ONeill2024_LocalBubble_ShellProperties_MeanDraws.fits

   El archivo (170 MB) es el modelo de la cáscara de la Burbuja Local de O'Neill, Zucker, Goodman y Edenhofer (2024),
   «The Local Bubble is a Local Chimney», hecho con el mapa tridimensional de polvo de Edenhofer et al. (2024). Está en
   Harvard Dataverse con licencia CC0: https://doi.org/10.7910/DVN/INB1RB. Es una tabla con una fila por dirección del
   cielo (786 432, una rejilla HEALPix) y, entre otras, la distancia del Sol al máximo de polvo de la cáscara (`d`) y a
   sus bordes interior y exterior (`d_inner`, `d_outer`), en pársecs.

   Qué hace: se queda con las direcciones a menos de 0,4° del plano de la Galaxia, las agrupa cada 2° de longitud y da la
   mediana de cada grupo (hay 27 direcciones o más en cada uno), redondeada al pársec. */
function fnv(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); }

function burbujaGen(buf) {
  const td = new TextDecoder(), col = {}; let off = 2880, filas = 0, ancho = 0;   // la tabla es la primera extensión
  for (let fin = false; !fin;) {
    const blk = td.decode(new Uint8Array(buf, off, 2880)); off += 2880;
    for (let i = 0; i < 36; i++) {
      const c = blk.slice(i * 80, i * 80 + 80); if (c.startsWith('END ')) { fin = true; break; }
      const m = c.match(/^TTYPE(\d+)\s*=\s*'([^']*)'/); if (m) col[m[2].trim()] = +m[1] - 1;
      const n = c.match(/^NAXIS([12])\s*=\s*(\d+)/); if (n) { if (n[1] === '1') ancho = +n[2]; else filas = +n[2]; }
    }
  }
  const dv = new DataView(buf, off), v = (r, k) => dv.getFloat64(r * ancho + col[k] * 8), grupos = Array.from({ length: 180 }, () => []);   // todas las columnas son de 8 bytes
  for (let r = 0; r < filas; r++) {
    if (Math.abs(v(r, 'b')) > .4) continue;
    grupos[Math.floor(((v(r, 'l') % 360) + 360) % 360 / 2)].push([v(r, 'd'), v(r, 'd_inner'), v(r, 'd_outer')]);
  }
  const med = a => { a = a.slice().sort((x, y) => x - y); return Math.round(a[Math.floor(a.length / 2)]); };
  const sal = k => grupos.map(g => med(g.map(x => x[k]))), pico = sal(0), dentro = sal(1), fuera = sal(2);
  return { minimo: Math.min(...grupos.map(g => g.length)), pico, dentro, fuera, suma: fnv(JSON.stringify([pico, dentro, fuera])) };
}

if (typeof module !== 'undefined' && require.main === module) {
  const b = require('fs').readFileSync(process.argv[2]), r = burbujaGen(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
  console.log(`// al menos ${r.minimo} direcciones por grupo; suma ${r.suma}`);
  for (const k of ['pico', 'dentro', 'fuera']) console.log(`  ${k}: [${r[k].join(',')}],`);
}
