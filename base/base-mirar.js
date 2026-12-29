/* Lo que las pruebas (base-pruebas.js) miran dentro de una exposición abierta: qué se lee, qué se anuncia, qué hay elegido, y si
   todo lo que se pulsa tiene nombre, responde en 44 × 44 px y cabe. No va dentro de ninguna exposición: el navegador lo carga
   antes que ella en cada visita de prueba, y lo deja en `window.__mira`. Solo mira: no pulsa ni cambia nada.
   Es una sola función, sin nada de fuera, porque viaja al navegador como texto. */
'use strict';

/* `semilla`, el azar de la visita; en negativo, el contrario: donde uno saca un número bajo, el otro lo saca alto. `dia`, el día en
   que ocurre. `letras`: ya están, como para quien vuelve. `fijas`: lo que se va solo al rato se queda. Lo demás, de la ficha de la
   exposición (FICHA, en base-pruebas.js). */
function mirar(semilla, dia, { cifra, escena, dibujado, rotulos, encima, conRaton, marcha, letras, fijas }) {
  /* ---------- el mismo azar y el mismo día en todas las visitas: un fallo se repite ---------- */
  let s = Math.abs(semilla) >>> 0;
  Math.random = () => {
    s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    const n = (t ^ (t >>> 14)) >>> 0; return (semilla < 0 ? 4294967295 - n : n) / 4294967296;
  };
  const Reloj = Date, salto = Reloj.parse(dia) - Reloj.now();
  window.Date = class extends Reloj {
    constructor(...a) { a.length ? super(...a) : super(Reloj.now() + salto); }
    static now() { return Reloj.now() + salto; }
  };
  /* Si las letras llegan tarde, la página vuelve a medir y tapa lo que no midió a tiempo. Quien vuelve ya las tiene: lo que la página
     deja para dentro de un momento ocurre después de que lleguen */
  const luego = window.setTimeout;
  if (letras) window.setTimeout = (f, ms, ...a) => luego(async () => { if (document.fonts.status === 'loading') { await document.fonts.ready; await new Promise(si => luego(si)); } f(...a); }, ms);
  /* La pista de la primera visita se va también sola, a los nueve o a los doce segundos, y en una máquina lenta parecería que la ha quitado
     el cambio que se prueba: lo que la página deja para dentro de ocho segundos o más no llega */
  const pronto = window.setTimeout; if (fijas) window.setTimeout = (f, ms, ...a) => ms < 8000 || ms == null ? pronto(f, ms, ...a) : 0;
  /* con qué letras se ha escrito en los lienzos */
  const listas = new Set(), lienzo = CanvasRenderingContext2D.prototype, letra = Object.getOwnPropertyDescriptor(lienzo, 'font');
  Object.defineProperty(lienzo, 'font', { ...letra, set(v) { letra.set.call(this, v); listas.add(letra.get.call(this).replace(/^.*?px /, '')); } });
  /* y, mientras se mira la pista, dónde está escrito cada rótulo en el último dibujo: [texto, izquierda, arriba, derecha, abajo] */
  let escrito = []; const { fillText, clearRect } = lienzo, esEscena = c => c.canvas.id === 'scene';
  if (fijas) Object.assign(lienzo, {
    clearRect(...a) { if (esEscena(this)) escrito = []; return clearRect.apply(this, a); },
    fillText(s, x, y, ...a) {
      if (esEscena(this) && String(s).trim() && this.globalAlpha > .05) {
        const m = this.measureText(s), t = this.getTransform(), k = this.canvas.width / this.canvas.clientWidth;
        const p = [x - m.actualBoundingBoxLeft, x + m.actualBoundingBoxRight].flatMap(x => [y - m.actualBoundingBoxAscent, y + m.actualBoundingBoxDescent].map(y => [(t.a * x + t.c * y + t.e) / k, (t.b * x + t.d * y + t.f) / k])), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
        escrito.push([String(s), Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
      }
      return fillText.call(this, s, x, y, ...a);
    },
  });
  /* cuántas veces se ha preparado para sonar */
  let sonidos = 0;
  if (window.AudioContext) window.AudioContext = class extends AudioContext { constructor(...a) { super(...a); sonidos++; } };

  /* ---------- lo común ---------- */
  const T = x => (x || '').replace(/\s+/g, ' ').trim(), q = x => document.querySelector(x), qq = (x, r = document) => [...r.querySelectorAll(x)];
  const caja = e => e.getBoundingClientRect(), estilo = e => getComputedStyle(e);
  const ANCHO = () => Math.min(innerWidth, screen.width), ALTO = () => Math.min(innerHeight, screen.height);      // un móvil encoge la página que no cabe, y su `innerWidth` crece con ella
  const seVe = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /* con una ventana abierta solo cuenta lo que hay en ella */
  const marco = () => q('dialog[open]') || document.body;
  const enMarco = e => (e.closest('dialog') || document.body) === marco();
  const cabecera = () => q('.arriba') || q('.top'), pie = () => q('.dock') || q('.hud') || q('.bottom') || q('footer');
  /* un elemento, dicho en una línea */
  const como = e => {
    const t = T(e.innerText || e.getAttribute('aria-label')).slice(0, 24);
    return (e.id ? '#' + e.id : e.classList.length ? '.' + e.classList[0] : e.tagName.toLowerCase()) + (t ? ' «' + t + '»' : '');
  };
  const centro = e => { const r = caja(e); return [r.left + r.width / 2, r.top + r.height / 2]; };
  /* el sitio del dibujo: el visor, entre la cabecera y los mandos */
  const campo = () => {
    const r = caja(q('#stage')), a = cabecera(), p = pie(), y0 = a ? Math.max(r.top, caja(a).bottom) : r.top, y1 = p ? Math.min(r.bottom, caja(p).top) : r.bottom;
    return { x: r.left, y: y0, w: r.width, h: y1 - y0 };
  };

  /* ---------- lo que se lee, lo elegido y lo que se anuncia ---------- */
  const leer = () => q('#lectura') || q('.lectura') || q('.readout');
  /* sin los botones que haya en medio */
  const lectura = () => {
    const e = leer(); if (!e) return '';
    let t = e.innerText || e.textContent; for (const b of qq('button,a', e)) if (seVe(b) && b.innerText) t = t.replace(b.innerText, ' ');
    return T(t);
  };
  /* la cifra que no puede faltar en lo que se anuncia: el titular */
  const principal = () => { const e = (cifra && q(cifra)) || q('#lectura b') || q('#lec-t'); return e && seVe(e) ? T(e.innerText) : lectura(); };
  const MARCAS = ['aria-selected', 'aria-pressed', 'aria-checked'], marcada = e => MARCAS.some(a => e.getAttribute(a) === 'true');
  /* los grupos de opciones que se ven; las pestañas de las salas, aunque el recorrido las esconda */
  const grupos = () => {
    const o = {};
    for (const e of qq(MARCAS.map(a => `[${a}]`).join())) {
      if (e.closest('dialog') || e.id === 'b-tour' || !(e.matches('.salas [role=tab]') || seVe(e))) continue;
      const g = e.parentElement, k = g.id || ((g.closest('[id]') || {}).id || '') + ' ' + g.className; (o[k] = o[k] || []).push(e);
    }
    return o;
  };
  const mandos = () => qq('input[type=range]').filter(e => seVe(e) && !e.closest('.fuera'));
  /* la opción elegida de cada grupo y el valor de cada mando */
  const elegidos = () => {
    const o = {}, g = grupos(); for (const k in g) o[k] = g[k].filter(marcada).map(e => e.id || e.dataset.v || T(e.textContent)).join(' y ');
    for (const e of mandos()) o['#' + e.id] = e.value;
    return o;
  };
  /* qué escena es: lo que dice el dibujo a quien no lo ve y, si su ficha lo pide, algo más de lo que hay escrito */
  const etiqueta = () => T((q('#stage') || document.body).getAttribute('aria-label'));
  const rotulo = () => [etiqueta(), ...(escena ? qq(escena).filter(seVe).map(e => T(e.textContent)) : [])].join(' · ');
  const estado = () => ({ hash: location.hash, lectura: lectura(), principal: principal(), elegidos: elegidos(), rotulo: rotulo(), dialogo: (q('dialog[open]') || {}).id || '' });
  /* cómo está repartida la pantalla: los pasos del apriete que hay puestos (y las demás clases de la página), dónde acaba la cabecera, dónde
     empieza el pie y lo que se lee */
  const reparto = () => ({ pasos: [...document.documentElement.classList].sort().join(' '), cabecera: cabecera() ? Math.round(caja(cabecera()).bottom) : 0, pie: pie() ? Math.round(caja(pie()).top) : 0, lectura: lectura() });
  /* el botón que para el tiempo, si está en marcha */
  const anda = () => (marcha ? qq(marcha.join('')).find(e => seVe(e) && !apagado(e)) : null) || null;
  /* espera a que lo que se lee y lo que ocupa lleven `ms` sin cambiar, y a que después la página haya dibujado un par de veces: en
     una máquina lenta, lo que hace al dibujar (escribir su dirección, por ejemplo) llega más tarde de lo que dice el reloj */
  const huella = () => JSON.stringify([estado(), document.documentElement.className, pie() && caja(pie()).top, qq('aside').map(a => [a.className, caja(a).top, T(a.innerText).length]), qq('dialog[open] *').length]);
  /* lo que ocupa el espacio de los miles en cada lista de tipografías de la página, las de sus estilos y las de sus dibujos, en partes
     del tamaño de la letra. Se mide como lo hace un dibujo: si su letra no ha llegado aún, sale lo que mide sin ella */
  const miles = () => {
    const c = document.createElement('canvas').getContext('2d'), raiz = estilo(document.documentElement);
    return [...new Set([...['--f-text', '--f-display'].map(v => raiz.getPropertyValue(v)), ...listas])].map(l => { letra.set.call(c, '100px ' + l); return [l, c.measureText('\u202f').width / 100]; });
  };
  const quieto = (ms, max) => new Promise(si => {
    const t0 = performance.now(); let antes = '', t = t0, dibujos = 0;
    (function mira() {
      const h = huella(), ya = performance.now(); if (h !== antes) { antes = h; t = ya; dibujos = 0; }
      const ok = ya - t >= ms && ++dibujos > 2;
      if (ok || ya - t0 >= max) si(ok); else requestAnimationFrame(() => setTimeout(mira, 9));
    })();
  });
  /* lo que pasa por la región viva ('voz') y lo que cambia en la lectura ('lee'), con su hora, su titular y la escena que es: así se sabe si lo
     de antes se borró, si lo nuevo se dijo cuando todo estaba quieto y si se dijo una sola vez. Y con lo que ha tardado el fotograma más largo del
     último segundo: en una máquina ocupada la lectura se escribe ese rato después de cambiar, y la voz, que ya contaba, parece que no ha esperado */
  let pasa = [], cuadros = [performance.now()];
  (function cuadro() { const ya = performance.now(); cuadros = [...cuadros.filter((t, i) => ya - (cuadros[i + 1] || ya) < 1000), ya]; requestAnimationFrame(cuadro); })();
  const lento = () => { const t = [...cuadros, performance.now()]; return Math.max(...t.slice(1).map((x, i) => x - t[i])); };
  /* desde que están en la página, y no desde que acaba de cargar: lo que se dice al abrirla se diría antes si trae muchas imágenes */
  const porMirar = new Map([['voz', () => q('#live')], ['lee', leer]]), llegan = new MutationObserver(() => {
    for (const [que, donde] of porMirar) {
      const e = donde(); if (!e) continue; porMirar.delete(que);
      new MutationObserver(() => { pasa.push({ que, t: performance.now(), lento: lento(), dice: T(e.textContent), titular: principal(), escena: que === 'voz' ? lectura() + rotulo() : '' }); }).observe(e, { childList: true, characterData: true, subtree: true });
    }
    if (!porMirar.size) llegan.disconnect();
  });
  llegan.observe(document, { childList: true, subtree: true });
  const oir = () => { const d = pasa; pasa = []; return d; };
  /* lo que está escrito y no se ve, pero se encuentra al recorrer la página con un lector de pantalla */
  const recortada = e => { for (let f = e; f && f !== document.body; f = f.parentElement) { const c = estilo(f), r = caja(f); if (/inset\(50%|circle\(0/.test(c.clipPath) || (/hidden|clip/.test(c.overflowX) && (r.width <= 2 || r.height <= 2))) return true; } return false; };
  const copias = () => {
    const frases = lectura().split(/(?<=[.:;?!]) /).filter(f => f.length > 15);
    return qq('body *').filter(e => [...e.childNodes].some(n => n.nodeType === 3 && T(n.data)) && !e.closest('[aria-hidden=true],[hidden],script,style,svg,dialog') && estilo(e).display !== 'none' && recortada(e))
      .flatMap(e => frases.filter(f => T(e.textContent).includes(f)).slice(0, 1).map(f => `${como(e)}: «${f}»`));
  };

  /* ---------- lo que flota ---------- */
  /* Los textos sueltos encima del dibujo que no son un mando ni llevan ninguno: la pista de la primera visita, se llame como se llame. Los que
     son del dibujo los dice la ficha (`rotulos`), para que tampoco se escape una pista que no se vaya nunca */
  const flotan = () => {
    const c = campo();
    return qq('body *').filter(e => {
      if (!/absolute|fixed/.test(estilo(e).position) || !seVe(e) || e.id === 'stage' || e.closest('dialog,.sr,button,a') || e.querySelector(PULSA) || [dibujado, rotulos].some(x => x && e.matches(x))) return false;
      const r = caja(e), y = r.top + r.height / 2; return T(e.innerText) && r.width > 3 && (e.id === 'hint' || y > c.y && y < c.y + c.h);
    });
  };
  const flota = () => Object.fromEntries(flotan().map(e => [e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + e.className, T(e.innerText)]));
  /* lo que hay debajo de ellos: un rótulo del dibujo, un texto de la página o un control, que puede rozar porque su zona es mayor que él */
  const tapa = () => {
    const o = caja(q('#scene')), pisa = (r, a, n) => r.left < a.right - n && r.right > a.left + n && r.top < a.bottom - n && r.bottom > a.top + n, mal = [];
    for (const e of flotan()) {
      const r = caja(e); if (r.left < 0 || r.right > ANCHO()) mal.push('se sale de la pantalla');
      for (const [s, x0, y0, x1, y1] of escrito) if (pisa(r, { left: x0 + o.left, top: y0 + o.top, right: x1 + o.left, bottom: y1 + o.top }, 1)) mal.push(`tapa «${T(s)}»`);
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { const p = n.parentElement; if (!T(n.data) || e.contains(p) || p.closest('dialog,.sr,script,style,[aria-hidden=true]') || !seVe(p)) continue; const g = document.createRange(); g.selectNodeContents(n); if ([...g.getClientRects()].some(a => pisa(r, a, 1))) mal.push(`tapa «${T(n.data).slice(0, 40)}»`); }
      for (const b of controles()) if (b.id !== 'stage' && pisa(r, caja(b), 3)) mal.push('tapa ' + como(b));
    }
    return [...new Set(mal)];
  };

  /* ---------- lo que se pulsa ---------- */
  const PULSA = 'button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=slider],[tabindex="0"]';
  const controles = () => qq(PULSA, marco()).filter(e => enMarco(e) && seVe(e) && !e.closest('[inert]') && caja(e).width >= 3 && caja(e).height >= 3);
  const apagado = e => e.disabled || e.getAttribute('aria-disabled') === 'true';
  const enParrafo = e => e.tagName === 'A' && !!e.closest('p,dd,li') && !e.closest('.idioma');      // un enlace dentro de un texto mide lo que su letra
  /* la parte de la pantalla en la que se ve un elemento: lo que asoma de las cajas en las que está; `tira`, si alguna se desplaza.
     Lo que lleva escrito, además, está en la suya: `ventana(e, e)` */
  const ventana = (e, desde = e.parentElement) => {
    const v = { l: 0, t: 0, r: ANCHO(), b: ALTO(), tira: false };
    for (let f = desde; f && f !== document.documentElement; f = f.parentElement) {
      const c = estilo(f), modo = c.overflowX + c.overflowY;
      if (/auto|scroll|hidden|clip/.test(modo)) { const r = caja(f); v.l = Math.max(v.l, r.left); v.t = Math.max(v.t, r.top); v.r = Math.min(v.r, r.right); v.b = Math.min(v.b, r.bottom); }
      if (/auto|scroll/.test(modo)) v.tira = true;
      if (c.position === 'fixed') break;
    }
    return v;
  };
  const asoma = e => { const r = caja(e), v = ventana(e); return r.left >= v.l - 1 && r.right <= v.r + 1 && r.top >= v.t - 1 && r.bottom <= v.b + 1; };

  /* la zona que responde: por el centro, en cinco columnas y tres filas, cuántos px seguidos son suyos. Con `arriba`, solo la de lo que
     hay en la cabecera, que además no toma del dibujo lo que le falta: justo debajo puede haber nombres que también se pulsan. Se mide desde
     el rectángulo del elemento, preguntando punto a punto quién responde, y no sobre una captura. Los 43 son 44: dos zonas seguidas se reparten
     el punto del borde. Lo que con ratón mide menos a propósito lo dice la ficha (conRaton) */
  function tactil(minimo, arriba) {
    const mal = [], fin = arriba && caja(cabecera()).bottom, dedo = matchMedia('(any-pointer:coarse)').matches; let n = 0;
    for (const e of controles()) {
      if (arriba && !e.closest('.top')) continue;
      if (enParrafo(e) || apagado(e) || e.id === 'stage' || (dibujado && e.matches(dibujado)) || !asoma(e)) continue;
      const r = caja(e), [cx, cy] = centro(e), hay = document.elementFromPoint(cx, cy);
      if (encima && hay && hay.closest(encima) && !e.closest(encima)) continue;
      const suyo = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t) || [...(e.labels || [])].some(l => l.contains(t))); };
      n++; if (!suyo(cx, cy)) { mal.push([como(e), 'lo tapa ' + (hay ? como(hay.closest('aside,dialog,section,header,button') || hay) : 'algo')]); continue; }
      if (arriba && [-.42, 0, .42].some(f => suyo(cx + f * r.width, fin + 12))) mal.push([como(e), 'responde a más de 12 px por debajo de la cabecera, encima del dibujo']);
      const corre = (x, y, dx, dy, tope) => { let k = 0; while (k < tope && suyo(x + dx * (k + .5), y + dy * (k + .5))) k += .5; return k; };
      const mide = (x, y, dx, dy) => { if (!suyo(x, y)) return 0; const a = corre(x, y, dx, dy, 44); return a >= 44 ? 44 : a + corre(x, y, -dx, -dy, 44 - a); };
      const alto = Math.min(...[-.42, -.2, 0, .2, .42].map(f => mide(cx + f * r.width, cy, 0, 1)));
      const ancho = Math.min(...[-7, 0, 7].filter(d => Math.abs(d) < r.height / 2 && suyo(cx, cy + d)).map(d => mide(cx, cy + d, 1, 0)));      // una fila que ya es del vecino la cuenta el alto
      const menos = dedo ? [] : Object.keys(conRaton).filter(s => e.matches(s)).map(s => conRaton[s]);
      if (alto < Math.min(43, ...menos) || ancho < 43) mal.push([como(e), `responde en ${Math.round(ancho)} × ${Math.round(alto)} px, y hacen falta 44 × ${Math.min(44, ...menos)}`]);
    }
    return { n, mal };
  }

  /* el nombre accesible, que calcula el navegador, y lo que se ve escrito, que tiene que estar en él */
  function nombres() {
    const mal = [], llano = x => T(x).toLowerCase().replace(/[\s.,:;…«»“”'’"()]+/g, ' ').trim(); let n = 0;
    const escrito = e => { let t = e.innerText || ''; for (const x of qq('svg text', e)) t = t.replace(x.textContent, ' '); return T(t); };      // sin lo que lleve dibujado su icono
    const visor = marco() === document.body && q('#stage');
    if (visor) { n++; if (etiqueta().length < 12) mal.push(['#stage', 'el dibujo no dice qué enseña: «' + etiqueta() + '»']); }
    if (marco() !== document.body) { n++; if (!T(marco().computedName)) mal.push(['#' + marco().id, 'la ventana no tiene nombre']); }
    for (const e of controles()) {
      const nombre = T(e.computedName), ve = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) || e === visor ? '' : escrito(e);
      n++; if (!nombre) { mal.push([como(e), 'no tiene nombre para quien no lo ve']); continue; }
      if (/[\p{L}\p{N}]{2}/u.test(ve) && !llano(nombre).includes(llano(ve))) mal.push([como(e), `se lee «${ve.slice(0, 60)}» y se llama «${nombre.slice(0, 60)}»: quien la maneja con la voz no acierta`]);
      if (e.type !== 'range' || T(e.getAttribute('aria-valuetext'))) continue;
      const v = T((q(`output[for="${e.id}"]`) || {}).textContent);
      n++; if (v.replace(/\s/g, '') !== e.value) mal.push([como(e), `se oye «${e.value}»` + (v ? ` y se lee «${v}»` : ', un número que no sale en ninguna parte') + ' (falta aria-valuetext)']);
    }
    /* en un grupo de opciones, la elegida no puede verse igual que las demás */
    const opcion = '[aria-selected],[aria-pressed]', pinta = e => { const c = estilo(e), h = e.querySelector('svg'); return [c.backgroundColor, c.borderColor, c.color, h ? estilo(h).backgroundColor : ''].join(); };
    for (const g of new Set(qq(opcion, marco()).filter(e => enMarco(e) && seVe(e)).map(e => e.parentElement))) {
      const l = [...g.children].filter(e => e.matches(opcion) && seVe(e)), si = l.find(marcada), no = l.find(e => !marcada(e)); if (!si || !no) continue;
      n++; if (pinta(si) === pinta(no)) mal.push([como(si), `está elegida y se ve igual que «${T(no.innerText || no.getAttribute('aria-label')).slice(0, 24)}»`]);
    }
    return { n, mal };
  }

  /* ---------- que quepa: nada fuera de la pantalla, nada cortado y ningún texto encima de otro ---------- */
  /* lo que un texto no puede pasar sin cortarse: las cajas en las que está que recortan y no se desplazan */
  const recorte = e => {
    const v = { l: -1e6, t: -1e6, r: 1e6, b: 1e6, puntos: false };
    for (let f = e; f && f !== document.body; f = f.parentElement) {
      const c = estilo(f), r = caja(f), corta = x => /hidden|clip/.test(x) || f.matches('button'); if (/auto|scroll/.test(c.overflowX + c.overflowY)) break;
      if (corta(c.overflowX)) { v.l = Math.max(v.l, r.left); v.r = Math.min(v.r, r.right); v.puntos = v.puntos || c.textOverflow === 'ellipsis'; }
      if (corta(c.overflowY)) { v.t = Math.max(v.t, r.top); v.b = Math.min(v.b, r.bottom); }
      if (c.position === 'fixed') break;
    }
    return v;
  };
  /* `minimo`: el alto que la ficha pide para el dibujo */
  function cabe(minimo) {
    const mal = [], W = ANCHO(), H = ALTO(), m = marco(), renglones = []; let n = 1, dibujo = null;
    if (document.documentElement.scrollWidth > W) mal.push(['la página', `mide ${document.documentElement.scrollWidth} px de ancho, y la pantalla ${W}`]);
    if (m !== document.body) { n++; const r = caja(m); if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) mal.push(['#' + m.id, 'la ventana se sale de la pantalla']); }
    for (const e of [m, ...qq('*', m)]) {
      if (e.closest('svg,script,style,.sr,canvas') || (dibujado && e.closest(dibujado)) || !enMarco(e) || !seVe(e)) continue;
      const textos = [...e.childNodes].filter(t => t.nodeType === 3 && T(t.data)); if (!textos.length) continue;
      const v = ventana(e, e), k = recorte(e); if (k.r - k.l < 3 || k.b - k.t < 3) continue;      // escondido a propósito: solo se oye
      let bloque = e; while (bloque.parentElement && estilo(bloque).display.startsWith('inline') && !bloque.matches('button,a.mas')) bloque = bloque.parentElement;
      for (const t of textos) {
        const g = document.createRange(); g.selectNodeContents(t);
        for (const x of g.getClientRects()) {
          if (x.width <= 1 || x.height <= 1) continue;
          const aire = x.height * .18, dx = Math.max(x.right - k.r, k.l - x.left), dy = Math.max(x.bottom - aire - k.b, k.t - x.top - aire);      // la letra no llena su renglón
          n++; if (dx > 1) mal.push([como(e), `${k.puntos ? 'acaba en «…»' : 'se corta por el lado'}: le faltan ${Math.round(dx)} px`]);
          else if (dy > 1) mal.push([como(e), `se corta por arriba o por abajo: le faltan ${Math.round(dy)} px`]);
          if (!v.tira && (x.left < -1 || x.right > W + 1 || x.top < -1 || x.bottom > H + 1)) mal.push([como(e), 'queda fuera de la pantalla']);
          const f = { l: Math.max(x.left, v.l), r: Math.min(x.right, v.r), t: Math.max(x.top + aire, v.t), b: Math.min(x.bottom - aire, v.b), e, bloque };
          if (f.r - f.l > 1 && f.b - f.t > 1) renglones.push(f);
        }
      }
    }
    const capa = e => e.closest('aside,[data-capa],.globo,#hint') || document.body;      // un aviso o una cartela van encima a propósito
    renglones.forEach((a, i) => {
      for (const b of renglones.slice(i + 1)) if (a.bloque !== b.bloque && Math.min(a.r, b.r) - Math.max(a.l, b.l) > 2 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1 && capa(a.e) === capa(b.e)) mal.push([como(a.e), 'se pisa con ' + como(b.e)]);
    });
    if (m === document.body && leer() && seVe(leer())) { n++; if (!lectura()) mal.push(['la lectura', 'se ha quedado vacía']); }      // sin sitio, las páginas le quitan frases enteras
    if (m === document.body && cabecera() && pie()) { n++; dibujo = Math.round(caja(pie()).top - caja(cabecera()).bottom); if (dibujo < minimo) mal.push(['el dibujo', `se queda en ${dibujo} px de alto, y su ficha pide ${minimo}`]); }
    return { n, mal: mal.filter((x, i) => mal.findIndex(y => y.join() === x.join()) === i), dibujo };
  }

  window.__mira = { T, q, qq, seVe, apagado, asoma, centro, campo, como, controles, cabecera, pie, estado, grupos, marcada, mandos, reparto, anda, miles, quieto, oir, copias, flota, tapa, sonidos: () => sonidos, tactil, nombres, cabe };
}

module.exports = { mirar };
