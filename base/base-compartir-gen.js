/* Herramienta de desarrollo: genera las imágenes para compartir (Open Graph y tarjeta de Twitter) de cada página del sitio.
   No forma parte de ninguna exposición ni del despliegue: sus resultados, site/compartir/*.jpg, se guardan en el
   repositorio, y base/base-compartir.json apunta con qué textos se hizo cada una para que base-sitio.js avise si alguna
   se queda vieja.
   Cada imagen, de 1200 × 630, lleva el nombre del laboratorio, el título y el subtítulo de la página en su idioma y el
   icono de la exposición (portada/portada-iconos.js). La de una nota lleva el icono de la exposición de la que sale, y la
   del índice de notas, los de todas. La de la portada, unas cuantas de las imágenes de su rejilla (MUESTRA, en
   portada/portada-data.js). Los textos salen del sitio ensamblado, así que no hay una segunda copia que mantener.
   Uso, desde la raíz del repositorio:
     npm i --no-save playwright @fontsource/syne @fontsource/instrument-sans     (una vez; node_modules/ no se sube)
     node escalas/escalas-build.js --sitio _site   … (los builds del workflow) …   node base/base-sitio.js --sitio _site
     node base/base-compartir-gen.js _site [ruta…]   todas las páginas indexables, o solo las rutas dadas («en/», «el-espectro/»)
   Si no encuentra las tipografías, se para: una imagen con la tipografía de respaldo no vale. */
const fs = require('fs'), path = require('path');
const S = require('./base-sitio.js'), N = require('../notas/notas-lib.js'), P = require('../portada/portada-lib.js');

const dir = process.argv[2] && path.resolve(process.argv[2]);
if (!dir || !fs.existsSync(path.join(dir, 'index.html'))) { console.log('uso: node base/base-compartir-gen.js <sitio ensamblado> [ruta…]'); process.exit(2); }
const only = process.argv.slice(3);
const OUT = path.join(__dirname, '..', 'site');

function font(pkg, file) {
  try { return fs.readFileSync(require.resolve(pkg + '/files/' + file)).toString('base64'); }
  catch (e) { console.log('falta la tipografía ' + pkg + ' (' + file + '): npm i --no-save ' + pkg); process.exit(1); }
}
const FONTS = [
  ['Syne', 800, font('@fontsource/syne', 'syne-latin-800-normal.woff2')],
  ['Instrument Sans', 400, font('@fontsource/instrument-sans', 'instrument-sans-latin-400-normal.woff2')],
  ['Instrument Sans', 600, font('@fontsource/instrument-sans', 'instrument-sans-latin-600-normal.woff2')],
].map(([f, w, b]) => `@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${b}) format("woff2")}`).join('\n') + '\n' + fs.readFileSync(path.join(__dirname, 'base-fino.css'), 'utf8');      /* y la del espacio de los miles, como en las páginas */

/* el icono de cada exposición, por su ruta pública en cada idioma; todos, en el orden de la portada; y las imágenes de la
   rejilla que salen en la de la portada */
const { LISTA, MUESTRA, ICONOS } = P.datos(), iconos = {}, todos = LISTA.map(x => ICONOS[x.id]);
for (const { id } of LISTA) for (const r of Object.values(N.datos().EXPOS[id].rutas)) iconos[r] = ICONOS[id];
const fotos = MUESTRA.map(id => `<img src="data:image/webp;base64,${fs.readFileSync(path.join(P.DIR, P.archivo(id))).toString('base64')}" alt="">`);

const esPortada = S.esPortada;
const big = svg => svg.replace('<svg ', '<svg class="ic" ');

function pagina(p) {
  /* de quién es el icono: de la propia página o, en una nota, de su exposición (p.expo); «*», los de todas */
  const t = S.tarjeta(p), e = S.escHtml, portada = esPortada(p.route), todas = p.expo === '*', de = p.expo && !todas ? p.expo : p.route;
  const icon = portada ? '<div class="fotos">' + fotos.join('') + '</div>' : todas ? '<div class="fila">' + todos.map(big).join('') + '</div>' : big(iconos[de] || '');
  if (!portada && !todas && !iconos[de]) throw new Error('portada-iconos.js no tiene el icono de /' + de);
  return S.conSubindices(`<!doctype html><html lang="${p.lang}"><head><meta charset="utf-8"><style>
${FONTS}
html,body{margin:0;width:${S.IMG.w}px;height:${S.IMG.h}px;overflow:hidden}
body{background:#070b1c;color:#eef0ff;font-family:"Fino","Instrument Sans",sans-serif;
  background-image:radial-gradient(60% 60% at 12% 8%,rgba(109,40,217,.30),transparent 70%),radial-gradient(55% 70% at 95% 100%,rgba(14,165,233,.16),transparent 70%)}
.c{position:absolute;inset:64px 72px;display:flex;flex-direction:column}
.marca{margin-bottom:24px;font-weight:600;font-size:28px;color:#99a2cc;display:flex;align-items:center;gap:14px}   /* un título largo no se le pega */
.marca::before{content:"";width:14px;height:14px;border-radius:50%;background:#ffd166}
h1{margin:auto 0 0;font-family:"Fino",Syne,sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.02;font-size:78px}
p{margin:22px 0 0;font-size:31px;line-height:1.32;color:#99a2cc}
.texto{width:${portada ? 520 : todas ? 1056 : 660}px;display:flex;flex-direction:column;flex:1}
.ic{position:absolute;right:0;top:50%;width:360px;height:360px;transform:translateY(-50%)}
.fila{display:grid;grid-template-columns:repeat(${Math.ceil(todos.length / 2)},1fr);gap:22px 0;margin-top:40px}.fila .ic{position:static;transform:none;width:88px;height:88px}      /* en dos filas: en una, con dieciséis no se distinguen */
.fotos{position:absolute;left:640px;top:50%;width:592px;display:grid;grid-template-columns:1fr 1fr;gap:16px;transform:translateY(-50%)}
.fotos img{display:block;width:100%;aspect-ratio:16/10;border-radius:14px;outline:1px solid rgba(255,255,255,.12);outline-offset:-1px}
.portada h1{font-size:72px}.portada p{margin-bottom:auto;font-size:29px}
sub{font-size:.68em;line-height:0;position:relative;bottom:-.24em;vertical-align:baseline}
</style></head><body>${portada ? icon : ''}<div class="c${portada ? ' portada' : ''}">
<div class="texto">${portada ? '' : `<div class="marca">${e(t.nombre)}</div>`}<h1>${e(t.titulo)}</h1><p>${e(t.sub)}</p>${todas ? icon : ''}</div>
${todas || portada ? '' : icon}</div></body></html>`);
}

(async () => {
  let chromium;
  try { ({ chromium } = require('playwright')); } catch (e) { console.log('falta playwright: npm i --no-save playwright'); process.exit(1); }
  const pags = S.paginas(dir).filter(p => !p.noindex && (!only.length || only.includes(p.route)));
  if (!pags.length) { console.log('no hay páginas que generar'); process.exit(1); }
  let hechas = {}; try { hechas = JSON.parse(fs.readFileSync(S.COMPARTIR_JSON, 'utf8')); } catch (e) {}
  const b = await chromium.launch(), page = await b.newPage({ viewport: { width: S.IMG.w, height: S.IMG.h }, deviceScaleFactor: 1 });
  for (const p of pags) {
    await page.setContent(pagina(p), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    /* encoge título y subtítulo hasta que quepan en su caja, también a lo ancho: una palabra larga se metería en el icono */
    const ok = await page.evaluate(() => {
      const box = document.querySelector('.c'), h1 = document.querySelector('h1'), sub = document.querySelector('p');
      const fits = () => box.scrollHeight <= box.clientHeight + 1 && h1.scrollWidth <= h1.clientWidth + 1 && [...document.fonts].every(f => f.status !== 'error');
      for (let i = 0; i < 40 && !fits(); i++) {
        h1.style.fontSize = Math.max(48, parseFloat(getComputedStyle(h1).fontSize) - 3) + 'px';
        sub.style.fontSize = Math.max(22, parseFloat(getComputedStyle(sub).fontSize) - 1) + 'px';
      }
      return fits() && document.fonts.check('800 40px Syne') && document.fonts.check('400 20px "Instrument Sans"');
    });
    if (!ok) throw new Error('el texto de /' + p.route + ' no cabe en la imagen o no cargó la tipografía');
    const k = S.imagen(p.route), file = path.join(OUT, k);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await page.screenshot({ path: file, type: 'jpeg', quality: 88 });  /* JPEG: unas seis veces menos que en PNG, y algunas redes descartan imágenes grandes */
    hechas[k] = S.tarjeta(p);
    console.log('escrito', path.relative(process.cwd(), file), (fs.statSync(file).size / 1024).toFixed(0) + ' KB');
  }
  await b.close();
  const sorted = Object.fromEntries(Object.keys(hechas).sort().map(k => [k, hechas[k]]));
  fs.writeFileSync(S.COMPARTIR_JSON, JSON.stringify(sorted, null, 2) + '\n');
})().catch(e => { console.log('ERROR:', e.message); process.exit(1); });
