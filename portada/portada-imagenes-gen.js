/* Herramienta de desarrollo: saca de cada exposición la imagen con la que sale en la portada. No forma parte de la página
   ni del despliegue: sus resultados, site/portada/*.webp, se guardan en el repositorio.
   Abre la exposición ensamblada en la vista que dice portada-data.js, quita los rótulos y todo lo que no es el dibujo, y
   recorta. Así la imagen es la exposición de verdad, vale para todos los idiomas y se repite igual si la exposición
   cambia. No hay ninguna imagen de fuera ni retocada a mano.
   Uso, desde la raíz del repositorio:
     npm i --no-save playwright @fontsource/syne @fontsource/instrument-sans     (una vez; node_modules/ no se sube)
     node mapa/mapa-build.js --sitio _site   … (los builds de las exposiciones, los del workflow) …
     node portada/portada-imagenes-gen.js _site [id…]   todas, o solo las de esas exposiciones («mapa», «luna»)
   Sin ids, borra también las que ya no usa la portada (la grande de la que era la más reciente). */
const fs = require('fs'), path = require('path'), http = require('http');
const P = require('./portada-lib.js'), N = require('../notas/notas-lib.js');

const sitio = process.argv[2] && path.resolve(process.argv[2]), solo = process.argv.slice(3), { LISTA, MEDIDAS, CORTE } = P.datos();
if (!sitio || !fs.existsSync(sitio)) { console.log('uso: node portada/portada-imagenes-gen.js <sitio ensamblado> [id…]'); process.exit(2); }
for (const id of solo) if (!LISTA.some(x => x.id === id)) { console.log('la portada no tiene ninguna exposición «' + id + '»: ' + LISTA.map(x => x.id).join(', ')); process.exit(2); }
const CALIDAD = .8, ESPERA = 1500, DOBLE = 2;   /* el lienzo de las exposiciones no pasa de doble densidad: pedir más solo lo emborrona */

/* las tipografías de verdad, para los dibujos que conservan sus rótulos: Google Fonts no siempre está a mano aquí */
const TIPOS = [['Instrument Sans', 'instrument-sans', [400, 500, 600, 700]], ['Syne', 'syne', [700, 800]]];
const letra = (dir, w) => {
  try { return fs.readFileSync(require.resolve(`@fontsource/${dir}/files/${dir}-latin-${w}-normal.woff2`)); }
  catch (e) { console.log(`falta la tipografía @fontsource/${dir}: npm i --no-save @fontsource/${dir}`); process.exit(1); }
};
const CSS_LETRAS = TIPOS.flatMap(([fam, dir, pesos]) => pesos.map(w => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${letra(dir, w).toString('base64')}) format("woff2")}`)).join('\n');

function servir() {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    let f = path.join(sitio, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
    if (!f.startsWith(sitio) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(0, '127.0.0.1', () => ok(s)); });
}

/* quita los rótulos antes de que la exposición dibuje nada */
const sinRotulos = quitaCajas => { const c = CanvasRenderingContext2D.prototype; c.fillText = c.strokeText = function () {}; if (quitaCajas) c.roundRect = function () {}; };
/* reduce una captura a su medida y la pasa a WebP, en el propio navegador. Dice también cuánto se sale del fondo: una
   imagen casi lisa es un recorte equivocado o una exposición que no ha llegado a dibujar.
   Con margen, la captura va más pequeña y centrada sobre su propio fondo, que tiene que ser liso: el color de sus cuatro
   esquinas. Y cuenta los puntos de dibujo que quedan en lo que el hueco grande puede recortar (corte): no debe haber
   ninguno */
async function reducir({ png, w, h, calidad, margen, corte }) {
  const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }), k = Math.max(w / im.width, h / im.height); g.imageSmoothingQuality = 'high';
  const pinta = f => g.drawImage(im, (w - im.width * k * f) / 2, (h - im.height * k * f) / 2, im.width * k * f, im.height * k * f);
  pinta(1);
  let d = g.getImageData(0, 0, w, h).data, n = 0, fuera = 0;
  if (margen) {
    const en = (x, y) => { const i = (y * w + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }, f = en(0, 0);
    if ([[w - 1, 0], [0, h - 1], [w - 1, h - 1]].some(p => en(...p).join() !== f.join())) return { esquinas: true };
    g.fillStyle = `rgb(${f})`; g.fillRect(0, 0, w, h); pinta(1 - 2 * margen); d = g.getImageData(0, 0, w, h).data;
    const cx = Math.ceil(w * corte[0]), cy = Math.ceil(h * corte[1]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < cx || x >= w - cx || y < cy || y >= h - cy) {
      const i = (y * w + x) * 4; if (Math.abs(d[i] - f[0]) + Math.abs(d[i + 1] - f[1]) + Math.abs(d[i + 2] - f[2]) > 6) fuera++;
    }
  }
  for (let i = 0; i < d.length; i += 4) if (Math.max(d[i], d[i + 1], d[i + 2]) > 90) n++;
  return { webp: c.toDataURL('image/webp', calidad).split(',')[1], luz: n / (w * h), fuera };
}

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { console.log('falta playwright: npm i --no-save playwright'); process.exit(1); }
  const s = await servir(), url = `http://127.0.0.1:${s.address().port}/`, b = await chromium.launch(), taller = await b.newPage();
  fs.mkdirSync(P.DIR, { recursive: true });
  let total = 0;
  for (const x of LISTA) {
    if (solo.length && !solo.includes(x.id)) continue;
    const ctx = await b.newContext({ viewport: { width: x.ventana[0], height: x.ventana[1] }, deviceScaleFactor: DOBLE, reducedMotion: 'reduce', locale: 'es-ES' }), page = await ctx.newPage(), fallos = [];
    page.on('pageerror', e => fallos.push(e.message));
    await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: CSS_LETRAS }));
    if (!x.rotulos) await page.addInitScript(sinRotulos, x.cajas === false);
    const r = await page.goto(url + N.lugar.expo(x.id, 'es').route + (x.hash ? '#' + x.hash : ''), { waitUntil: 'load' });
    if (!r.ok()) throw new Error('la exposición «' + x.id + '» no está en ' + sitio + ': ensámblala antes');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(ESPERA);
    await page.addStyleTag({ content: 'body *{visibility:hidden!important}canvas{visibility:visible!important}' });
    if (fallos.length) throw new Error('la exposición «' + x.id + '» da errores: ' + fallos.join('; '));
    for (const m of P.imagenes().filter(i => i.id === x.id)) {
      const [cx, cy, cw, ch] = m.grande ? x.grande : x.recorte, [w, h] = MEDIDAS[m.grande ? 'grande' : 'normal'];
      const png = (await page.screenshot({ clip: { x: cx, y: cy, width: cw, height: ch } })).toString('base64');
      const { webp, luz, fuera, esquinas } = await taller.evaluate(reducir, { png, w, h, calidad: x.calidad || CALIDAD, margen: m.grande && x.margen || 0, corte: CORTE });
      if (esquinas) throw new Error('la imagen ' + m.archivo + ' lleva margen y el fondo de su recorte no es liso: sus cuatro esquinas no son del mismo color');
      if (fuera) throw new Error('la imagen ' + m.archivo + ' deja dibujo (' + fuera + ' puntos) en lo que el hueco grande puede recortar: más margen u otro recorte');
      if (luz < .01) throw new Error('la imagen ' + m.archivo + ' sale casi vacía: mira su vista y su recorte');
      const f = path.join(P.DIR, m.archivo); fs.writeFileSync(f, Buffer.from(webp, 'base64')); total += fs.statSync(f).size;
      console.log('escrito', path.relative(process.cwd(), f), w + ' × ' + h, (fs.statSync(f).size / 1024).toFixed(1) + ' KB');
    }
    await ctx.close();
  }
  await b.close(); s.close();
  if (!solo.length) for (const f of fs.readdirSync(P.DIR)) if (!P.imagenes().some(m => m.archivo === f)) { fs.unlinkSync(path.join(P.DIR, f)); console.log('borrado', path.relative(process.cwd(), path.join(P.DIR, f)) + ': la portada ya no lo usa'); }
  console.log('en total,', (total / 1024).toFixed(0), 'KB');
})().catch(e => { console.log('ERROR:', e.message); process.exit(1); });
