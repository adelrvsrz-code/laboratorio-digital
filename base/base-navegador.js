/* Base compartida: un navegador de verdad, manejado desde Node sin instalar nada. Abre sin ventana el Chrome (o Chromium,
   o Edge) que haya en el ordenador y le habla como sus propias herramientas de desarrollo: por el protocolo DevTools y dos
   tuberías. Solo lo usan las pruebas (base-pruebas.js); no va dentro de ninguna exposición.
     const nav = await abrir();
     const p = await nav.pagina({ ancho: 390, alto: 664, dedo: true, idioma: 'es' });   una visita nueva, sin nada guardado
     await p.ir('http://…');  await p.arrastra([100, 300], [220, 300]);  await p.eval(() => location.hash);
     p.errores;  await p.cerrar();  await nav.cerrar();
   Si el navegador está en otro sitio, se dice en la variable de entorno CHROME. */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const espera = ms => new Promise(z => setTimeout(z, ms));

/* ---------- encontrarlo ---------- */
function ejecutable() {
  const pf = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean);
  const donde = [
    process.env.CHROME,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...pf.flatMap(d => ['Google\\Chrome\\Application\\chrome.exe', 'Microsoft\\Edge\\Application\\msedge.exe'].map(f => path.join(d, f))),
    ...(process.env.PATH || '').split(path.delimiter).flatMap(d => ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].map(f => path.join(d, f))),
  ];
  const hay = donde.find(f => f && fs.existsSync(f));
  if (!hay) throw new Error('no encuentro Chrome, Chromium ni Edge. Si está en otro sitio, dilo en la variable de entorno CHROME');
  return hay;
}

/* Las tipografías se piden a Google una vez y las demás visitas se sirven de aquí: cada visita es nueva y no comparte la
   memoria del navegador. Lo demás de fuera no se pide: una exposición no lo necesita, y la analítica no debe contar pruebas. */
const TIPOS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

async function abrir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'escalario-nav-'));
  const args = ['--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--hide-scrollbars',
    '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--disable-extensions', '--disable-sync', '--disable-features=Translate',
    /* varias visitas a la vez: que ninguna se duerma por no ser la que está delante */
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--autoplay-policy=no-user-gesture-required', '--enable-blink-features=ComputedAccessibilityInfo'];
  if (process.env.CI || (process.getuid && process.getuid() === 0)) args.push('--no-sandbox', '--disable-dev-shm-usage');      /* en las máquinas de GitHub y como root no hay cajón de arena; solo se abren páginas propias */
  const ch = spawn(ejecutable(), args, { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });

  /* ---------- hablar con él: mensajes JSON acabados en un carácter nulo ---------- */
  let n = 0, trozos = [], muerto = null;
  const pendientes = new Map(), sesiones = new Map(), tipos = new Map();
  const acaba = e => { muerto = muerto || e; for (const p of pendientes.values()) p.no(muerto); pendientes.clear(); };
  ch.on('error', acaba); ch.on('exit', () => acaba(new Error('el navegador se ha cerrado')));
  ch.stdio[3].on('error', () => {});
  ch.stdio[4].on('data', d => {
    for (let i; (i = d.indexOf(0)) >= 0; d = d.subarray(i + 1)) {
      const m = JSON.parse(Buffer.concat([...trozos, d.subarray(0, i)]).toString('utf8')); trozos = [];
      if (m.id) { const p = pendientes.get(m.id); pendientes.delete(m.id); if (p) { clearTimeout(p.reloj); m.error ? p.no(new Error(p.que + ': ' + m.error.message)) : p.si(m.result); } }
      else if (m.sessionId && sesiones.has(m.sessionId)) sesiones.get(m.sessionId)(m.method, m.params);
    }
    if (d.length) trozos.push(d);
  });
  const manda = (method, params = {}, sessionId) => new Promise((si, no) => {
    if (muerto) return no(muerto);
    const id = ++n, reloj = setTimeout(() => { pendientes.delete(id); no(new Error(method + ': el navegador no contesta')); }, 60000);
    pendientes.set(id, { si, no, reloj, que: method }); ch.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  });
  const { product: version, userAgent } = await manda('Browser.getVersion');

  /* ---------- una visita ---------- */
  async function pagina({ ancho = 1280, alto = 800, dedo = false, calma = false, idioma = 'es', antes = null } = {}) {
    const { browserContextId } = await manda('Target.createBrowserContext');
    const { targetId } = await manda('Target.createTarget', { url: 'about:blank', browserContextId, width: ancho, height: alto });
    const { sessionId } = await manda('Target.attachToTarget', { targetId, flatten: true });
    const S = (m, p) => manda(m, p, sessionId), errores = [], fuera = new Set(), oyentes = new Set();
    let propia = '';

    /* Lo que se pide: lo propio pasa, las tipografías salen de `tipos` si ya se tienen, y lo demás se corta y se apunta. */
    const pedida = p => {
      const url = p.request.url, id = p.requestId, g = tipos.get(url);
      if (g) return S('Fetch.fulfillRequest', { requestId: id, ...g });
      if (!/^https?:/.test(url) || url.startsWith(propia) || TIPOS.test(url)) return S('Fetch.continueRequest', { requestId: id });
      fuera.add(url.split('?')[0]); return S('Fetch.failRequest', { requestId: id, errorReason: 'BlockedByClient' });
    };
    const bajando = new Map();
    const guarda = async id => {
      const { url, response: r } = bajando.get(id); bajando.delete(id);
      const { body, base64Encoded } = await S('Network.getResponseBody', { requestId: id });
      tipos.set(url, { responseCode: 200, responseHeaders: [{ name: 'content-type', value: r.mimeType }, { name: 'access-control-allow-origin', value: '*' }], body: base64Encoded ? body : Buffer.from(body, 'utf8').toString('base64') });
    };
    sesiones.set(sessionId, (que, p) => {
      if (que === 'Fetch.requestPaused') pedida(p).catch(() => {});
      else if (que === 'Network.responseReceived' && TIPOS.test(p.response.url)) { if (p.response.status === 200) bajando.set(p.requestId, { url: p.response.url, response: p.response }); else nav.sinTipos = true; }
      else if (que === 'Network.loadingFinished' && bajando.has(p.requestId)) guarda(p.requestId).catch(() => {});
      else if (que === 'Network.loadingFailed' && p.type === 'Font') nav.sinTipos = true;
      else if (que === 'Runtime.exceptionThrown') { const d = p.exceptionDetails; errores.push('error de JavaScript: ' + ((d.exception && d.exception.description) || d.text).split('\n')[0]); }
      else if (que === 'Runtime.consoleAPICalled' && p.type === 'error') errores.push('console.error: ' + p.args.map(a => a.value || a.description || '').join(' ').slice(0, 200));
      else if (que === 'Log.entryAdded' && p.entry.level === 'error' && !/^https?:/.test((p.entry.url || '').replace(propia, ''))) errores.push(p.entry.text.slice(0, 200) + ' ' + p.entry.url);
      else if (que === 'Inspector.targetCrashed') errores.push('la página se ha caído');
      for (const f of oyentes) f(que, p);
    });
    const llega = (que, ms = 30000) => new Promise((si, no) => { const f = q => { if (q === que) { oyentes.delete(f); clearTimeout(r); si(); } }, r = setTimeout(() => { oyentes.delete(f); no(new Error('no llega ' + que)); }, ms); oyentes.add(f); });

    await Promise.all([S('Page.enable'), S('Runtime.enable'), S('Log.enable'), S('Network.enable'), S('Fetch.enable', { patterns: [{ urlPattern: '*' }] }),
      S('Emulation.setDeviceMetricsOverride', { width: ancho, height: alto, deviceScaleFactor: 1, mobile: dedo, screenWidth: ancho, screenHeight: alto }),
      S('Emulation.setTouchEmulationEnabled', { enabled: dedo, maxTouchPoints: dedo ? 5 : 1 }), S('Emulation.setFocusEmulationEnabled', { enabled: true }),
      S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: calma ? 'reduce' : 'no-preference' }, { name: 'prefers-color-scheme', value: 'dark' }] }),
      S('Emulation.setUserAgentOverride', { userAgent: userAgent.replace('Headless', ''), acceptLanguage: idioma === 'en' ? 'en-GB' : 'es-ES' }),
      S('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Madrid' })]);
    if (antes) await S('Page.addScriptToEvaluateOnNewDocument', { source: `(${antes.f})(...${JSON.stringify(antes.args || [])})` });

    const evalua = async (f, ...args) => {
      const r = await S('Runtime.evaluate', { expression: `(${f})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error('en la página: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text).split('\n')[0]);
      return r.result.value;
    };
    const cargada = async f => { const c = llega('Page.loadEventFired'); await f(); await c; await evalua(() => Promise.race([document.fonts.ready, new Promise(z => setTimeout(z, 8000))]).then(() => {})); };
    const toque = (type, ps) => S('Input.dispatchTouchEvent', { type, touchPoints: ps.map(([x, y], id) => ({ x, y, id, radiusX: 11, radiusY: 11, force: 1 })) });
    const raton = (type, [x, y], buttons = 0) => S('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' && !buttons ? 'none' : 'left', buttons, clickCount: type === 'mouseMoved' ? 0 : 1 });
    const TECLAS = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Enter: 13, Escape: 27, Tab: 9, ' ': 32, Home: 36, End: 35, PageUp: 33, PageDown: 34 };

    return {
      errores, fuera, dedo, ancho, alto, eval: evalua,
      async ir(url) { propia = new URL(url).origin + '/'; await cargada(async () => { const r = await S('Page.navigate', { url }); if (r.errorText) throw new Error(url + ': ' + r.errorText); }); },
      recarga: () => cargada(() => S('Page.reload')),
      async pulsa(p) {
        if (dedo) { await toque('touchStart', [p]); await toque('touchEnd', []); }
        else { await raton('mouseMoved', p); await raton('mousePressed', p, 1); await raton('mouseReleased', p); }
      },
      /* de `a` a `b` en `pasos` saltos de 16 ms; `queda`, lo que se para antes de soltar (0: un tirón); `apretado`, lo que se hace
         con el dedo ya puesto y sin haberse movido */
      async arrastra(a, b, { pasos = 14, queda = 120, apretado = null } = {}) {
        const en = i => [a[0] + (b[0] - a[0]) * i / pasos, a[1] + (b[1] - a[1]) * i / pasos];
        if (dedo) await toque('touchStart', [a]); else { await raton('mouseMoved', a); await raton('mousePressed', a, 1); }
        if (apretado) await apretado();
        for (let i = 1; i <= pasos; i++) { await (dedo ? toque('touchMove', [en(i)]) : raton('mouseMoved', en(i), 1)); await espera(16); }
        if (queda) await espera(queda);
        await (dedo ? toque('touchEnd', []) : raton('mouseReleased', b));
      },
      async tecla(key, veces = 1) {
        const texto = key === 'Enter' ? '\r' : key.length === 1 ? key : undefined, base = { key, code: key.length === 1 && /[a-z]/i.test(key) ? 'Key' + key.toUpperCase() : key === ' ' ? 'Space' : key, windowsVirtualKeyCode: TECLAS[key] || key.toUpperCase().charCodeAt(0) };
        for (let i = 0; i < veces; i++) { await S('Input.dispatchKeyEvent', { type: texto ? 'keyDown' : 'rawKeyDown', text: texto, ...base }); await S('Input.dispatchKeyEvent', { type: 'keyUp', ...base }); }
      },
      async foto(ruta) { const b = Buffer.from((await S('Page.captureScreenshot', { format: 'png' })).data, 'base64'); if (ruta) fs.writeFileSync(ruta, b); return b; },
      async cerrar() { sesiones.delete(sessionId); await manda('Target.disposeBrowserContext', { browserContextId }).catch(() => {}); },
    };
  }

  const nav = {
    version, pagina, sinTipos: false,
    async cerrar() { await Promise.race([manda('Browser.close').catch(() => {}), espera(3000)]); if (ch.exitCode === null) { await Promise.race([new Promise(z => ch.once('exit', z)), espera(3000)]); ch.kill('SIGKILL'); } fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); },
  };
  return nav;
}

module.exports = { abrir, ejecutable, espera };
