/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El reloj que adelanta». El formato, en su FICHA.
   Uso: node base/base-pruebas.js reloj */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, la sala, sus mandos y lo elegido, si los relojes están parados, la lectura, lo que haya abierto encima y lo guardado
   para otra visita. Y lo que encuentra quien recorre la página sin verla: la lectura, si no se le calla, y lo que la sigue escondido */
const ve = p => p.eval(() => {
  const M = window.__mira, d = M.q('dialog[open],#cartela.open'), hay = e => e.getClientRects().length && !e.matches('[aria-hidden=true]') ? M.T(e.textContent) : '', lectura = M.q('#lectura'), en = s => (M.q(s + ' [aria-pressed=true]') || { dataset: {} }).dataset.v || '';
  return { hash: location.hash.slice(1), sala: document.body.dataset.vista, altura: M.q('#r-altura').value, orbita: en('#orbitas'), lleva: M.T(M.q('#r-tiempo').getAttribute('aria-valuetext')), tiempo: en('#tiempos'), rx: en('#s-rx'), parados: M.q('#b-pausa').classList.contains('parado'),
    lee: M.T(lectura.textContent), sinVer: [lectura, M.q('#lec-mas')].map(hay).filter(Boolean).join(' '), abierto: d ? d.id : '', foco: document.activeElement.id, guardado: localStorage.getItem('reloj:estado') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 10000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })), mando = (s, v) => { const e = window.__mira.q(s); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
/* los rótulos del último fotograma del dibujo */
const rotulos = p => p.eval(async () => {
  const M = window.__mira, C = CanvasRenderingContext2D.prototype, { fillText, clearRect } = C; let l = [];
  C.clearRect = function (...a) { if (this.canvas.id === 'scene') l = []; return clearRect.apply(this, a); }; C.fillText = function (s, ...a) { if (this.canvas.id === 'scene' && s) l.push(M.T(s)); return fillText.call(this, s, ...a); };
  for (let i = 0; i < 3; i++) { dispatchEvent(new Event('resize')); await new Promise(requestAnimationFrame); } Object.assign(C, { fillText, clearRect }); return l;
});
const cifras = s => (s.match(/\d+(?:[ .,]\d+)*/g) || []).map(x => x.replace('.', ','));

module.exports = {
  salas: { relojes: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { relojes: 355, posicion: { es: 305, en: 285 } },
  enlaces: {
    'relojes&h=400': 'atrasa 24,6 microsegundos al día',
    'posicion&t=3600&rx=real': 'con menos de un centímetro de error',
    /* como los escribía antes esta página, y como los llevaba su nota: con decimales y con lo de la otra sala */
    'relojes&h=3167.372': 'Equilibrio: el reloj marcha al ritmo de uno en tierra',
    'posicion&h=400&t=3600': 'Tras 1 hora sin corregir',
  },
  vuelve: true,
  propias: {
    /* Lo que oye quien no ve la pantalla es la lectura que hay, entera y una vez: la de antes se borra en el acto, la nueva se dice cuando el cambio
       se asienta y a los pocos segundos no queda. Al abrir la página no se dice nada, que nadie ha pedido nada; los relojes corren sin decir nada, y
       mientras se arrastra, tampoco: al pararse, dónde se ha quedado. */
    'la voz es la de lo que se ve': t => Promise.all([
      t.usa(t.MESA, { hash: 'relojes&h=400' }, async p => {
        const calla = await p.eval(async () => { const voz = window.__mira.q('#live'); let s = ''; new MutationObserver(() => { s = s || voz.textContent; }).observe(voz, { childList: true, characterData: true, subtree: true }); await new Promise(z => setTimeout(z, 1800)); return s || voz.textContent; });
        t.exige(!calla, `al abrir la página se anuncia «${calla.slice(0, 90)}»`, p);
        /* un <output> es también una región viva: la cifra que hay junto a un mando se anunciaría detrás de la del propio mando */
        const otras = await p.eval(() => window.__mira.qq('output,[role=status],[role=alert],[role=log],[aria-live]').filter(e => e.getAttribute('aria-live') !== 'off' && !e.closest('[aria-hidden=true]') && !['live', 'cartela'].includes(e.id)).map(e => '#' + e.id)); t.exige(!otras.length, `hablan también ${otras.join(', ')}`, p);
        for (const [que, f, ...x] of [['con otra órbita', clic, '#orbitas [data-v="gps"]'], ['con el mando de la altura', mando, '#r-altura', 8000], ['con una flecha', tecla, 'ArrowUp'], ['con la pestaña de la sala 2', clic, '#t-posicion'], ['con otro tiempo', clic, '#tiempos [data-v="hora"]'], ['con el mando del tiempo', mando, '#r-tiempo', 300], ['con el receptor real', clic, '#s-rx [data-v="real"]'], ['con la barra espaciadora', tecla, ' '], ['con la tecla 1', tecla, '1'], ['con un enlace', pon, 'posicion&t=60']]) {
          const { queda, dice } = await oye(p, f, ...x), { lee, sinVer } = await ve(p); t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p);
          t.exige(/\d/.test(lee) && dice === lee && sinVer.startsWith(lee), `${que} se lee «${lee.slice(0, 150)}» y se oye «${dice.slice(0, 150)}»`, p);
        }
        const dura = await p.eval(async () => { const voz = window.__mira.q('#live'), hasta = async (hay, s) => { const t0 = performance.now(); while (!!voz.textContent !== hay && performance.now() - t0 < s * 1000) await new Promise(requestAnimationFrame); return (performance.now() - t0) / 1000; }; location.hash = 'posicion&t=3600'; await hasta(false, 2); await hasta(true, 10); return Math.round(await hasta(false, 12) * 10) / 10; });
        t.exige(dura > 3 && dura < 10, `lo dicho se queda escrito ${dura} s`, p);
      }),
      t.usa(t.MESA, { hash: 'relojes' }, async p => {
        await t.quieto(p, 900, 8000); const [y, a, b] = await p.eval(() => { const a = window.__mira.q('.arriba').getBoundingClientRect().bottom, b = window.__mira.q('#dock').getBoundingClientRect().top; return [(a + b) / 2, innerWidth * .6, innerWidth * .9]; });
        /* todo lo que se oye, con lo que se leía entonces y cuánto llevaba sin cambiar: en una máquina ocupada el arrastre puede pararse a medias */
        const oido = p.eval(async () => {
          const M = window.__mira, voz = M.q('#live'), l = new Set(), dicho = []; let lee = '', cambio = 0, suelto = false; addEventListener('pointerup', () => { suelto = true; }, { once: true });
          for (const t0 = performance.now(); performance.now() - t0 < 20000 && !(suelto && dicho.length && dicho[dicho.length - 1].dice === lee);) {
            const ahora = performance.now(), hay = M.T(M.q('#lectura').textContent), dice = M.T(voz.textContent); if (hay !== lee) { lee = hay; cambio = ahora; l.add(hay); }
            if (dice && (!dicho.length || dicho[dicho.length - 1].dice !== dice)) dicho.push({ dice, lee, quieto: ahora - cambio }); await new Promise(requestAnimationFrame);
          }
          return { pasan: l.size, dicho };
        });
        await p.arrastra([a, y], [b, y], { pasos: 60 }); const { pasan, dicho } = await oido, { lee } = await ve(p), mal = dicho.find(d => d.dice !== d.lee || d.quieto < 500), fin = dicho.length ? dicho[dicho.length - 1].dice : '';
        t.exige(pasan > 10 && !mal && fin === lee, `al arrastrar por la gráfica pasan ${pasan} lecturas; ${mal ? `se oye «${mal.dice.slice(0, 90)}» cuando se lee «${mal.lee.slice(0, 90)}», que ha cambiado hace ${Math.round(mal.quieto)} ms` : `lo último que se oye es «${fin.slice(0, 90)}» y al soltar se lee «${lee.slice(0, 90)}»`}`, p);
      }),
    ]),
    /* Quien recorre la página sin verla encuentra la lectura entera, una sola vez, y detrás lo que solo dice el dibujo. Lo mismo en cualquier
       pantalla: también en las que no dejan sitio a la lectura y con el recorrido abierto, que en el móvil se lleva el pie. */
    'lo que se encuentra sin ver la pantalla': async t => {
      const van = {
        relojes: '38,6 7,2 45,8 20 184 40 3 167 60,2', 'relojes&h=400': '24,6 28,3 3,7 400 40 3 167 60,2', 'relojes&h=3167': '20,1 3 167 40 60,2', 'relojes&h=8000': '20,2 13,3 33,6 8 000 40 3 167 60,2',
        posicion: '11,6 16 38,6 4,9', 'posicion&rx=real': '6 38,6 11,6 4,9', 'posicion&t=60': '8,03 11 4,9', 'posicion&t=3600&rx=real': '482 1,61 4,9',
      };
      const tamanos = [t.MESA, raton(1920, 1000), t.MOVIL, dedo(320, 480), dedo(640, 360)], lee = m => t.usa(m, { hash: 'relojes' }, async p => {
        const l = []; await t.quieto(p, 300); for (const h in van) { await ir(t, p, h); l.push(['#' + h, (await ve(p)).sinVer]); }
        await t.pulsa(p, '#b-tour'); for (let i = 0; i < 11; i++) { await t.quieto(p, 100); l.push(['en la parada ' + (i + 1), (await ve(p)).sinVer]); if (i < 10) await p.eval(clic, '#c-next'); } return l;
      });
      const [[mesa, ...otras], calma] = await Promise.all([Promise.all(tamanos.map(lee)), t.usa(t.MESA, { hash: 'relojes', calma: true }, async p => { await t.quieto(p, 300); return (await ve(p)).sinVer; })]);
      for (const [h, s] of mesa.slice(0, Object.keys(van).length)) { const hay = cifras(s), faltan = van[h.slice(1)].match(/\d+(?: \d{3})?(?:,\d+)?/g).filter(c => !hay.includes(c)); t.exige(!faltan.length, `en ${h} no se encuentra ${faltan.join(', ')}: «${s}»`); }
      /* donde la lectura no cabe entera, las mismas frases van en otro orden: las que se ven y, detrás, las que no */
      const frases = s => s.split(/(?<=\.) (?=\p{Lu})/u), iguales = (a, b) => frases(a).sort().join() === frases(b).sort().join();
      for (const [donde, s] of mesa) { const f = frases(s), dos = f.find((x, i) => f.indexOf(x) !== i); t.exige(f.length > 3 && !dos, `${donde} se encuentra ${dos ? `dos veces «${dos}»` : `solo «${s}»`}`); }
      otras.forEach((l, i) => l.forEach(([donde, s], j) => t.exige(iguales(s, mesa[j][1]), `${donde}, a ${tamanos[i + 1].ancho} × ${tamanos[i + 1].alto} se encuentra «${s.slice(0, 200)}», y en una pantalla grande, «${mesa[j][1].slice(0, 200)}»`)));
      /* donde nada se mueve, no se dice que un día pase en 40 segundos */
      t.exige(cifras(calma).includes('3 167') && !cifras(calma).includes('40'), `con movimiento reducido se encuentra «${calma}»`);
    },
    /* La dirección dice lo que se ve: el nombre de una sala la abre; lo que se sale va al extremo; lo que no existe y lo de la otra sala no cuentan; y la
       altura o el tiempo de uno con nombre lo marca y lo nombra. Nada de eso cambia lo guardado, que es lo de las dos salas: al recargar, al volver
       atrás y al volver sin enlace, las dos están como se dejaron. Un enlace nuevo cierra la ventana o el recorrido, que hablarían de otra escena;
       uno que no lleva a ninguna parte, no. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const habia = 'posicion&t=3600&rx=real', van = {
        'xyz-invalido': '', constructor: '', '%E0%A4%A': '', '&h=400': '', RELOJES: 'relojes', 'Los relojes': 'relojes', 'the-position': 'posicion', 'relojes&h=20184': 'relojes', 'relojes&h=35786': 'relojes&h=35786', 'relojes&h=3167.372': 'relojes&h=3167', 'relojes&h=99999': 'relojes&h=37000',
        'relojes&h=-5': 'relojes&h=200', 'relojes&h=alta': 'relojes', 'relojes&t=60&rx=real': 'relojes', 'posicion&h=400': 'posicion', 'posicion&t=86401': 'posicion', 'posicion&t=0&rx=otro': 'posicion&t=1', 'posicion&rx=constructor': 'posicion',
      };
      const DE_ALTURA = { 20184: 'gps', 3167: 'cruce', 35786: 'geo', 400: 'iss' }, DE_TIEMPO = { 1: 'segundo', 60: 'minuto', 3600: 'hora', 86400: 'dia' };
      const pide = (r, debe, donde, p) => {
        const [sala, ...resto] = debe.split('&'), q = Object.fromEntries(resto.map(x => x.split('='))), h = q.h || '20184', orbita = DE_ALTURA[h] || '', nombre = { gps: 'GPS: ', cruce: 'Equilibrio: ', geo: 'Geoestacionaria: ', iss: 'Estación Espacial: ' }[orbita] || 'El reloj ';
        const bien = r.sala === sala && (sala === 'relojes' ? r.altura === h && r.orbita === orbita && r.lee.startsWith(nombre) : r.tiempo === DE_TIEMPO[q.t || 86400] && r.rx === (q.rx || 'perfecto'));
        t.exige(r.hash === debe && bien, `${donde} la dirección es #${r.hash} y se ve ${r.sala}, ${sala === 'relojes' ? `${r.altura} km, órbita «${r.orbita}»` : `${r.lleva}, tiempo «${r.tiempo}», ${r.rx}`}, «${r.lee.slice(0, 60)}»; tendría que ser #${debe}`, p); t.exige(r.guardado === null, `${donde} se guarda ${r.guardado}`, p);
      };
      const raro = h => encodeURI(h).replace('%25E0%25A4%25A', '%E0%A4%A'), todos = Object.entries(van);
      await Promise.all([...['xyz-invalido', '%E0%A4%A', 'Los relojes', 'relojes&h=20184', 'relojes&h=99999', 'relojes&t=60&rx=real', 'posicion&t=0&rx=otro'].map(hash => t.usa(t.MESA, { hash: raro(hash), calma: true }, async p => { await t.quieto(p, 700, 8000); pide(await ve(p), van[hash] || 'relojes', `al llegar con #${hash}`, p); })), ...[0, 1].map(k => t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const [hash, debe] of todos.filter((_, i) => i % 2 === k)) { await ir(t, p, raro(hash)); pide(await ve(p), debe || habia, `al pasar de #${habia} a #${hash}`, p); await ir(t, p, habia); }
        await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === null, `con los enlaces se guarda ${guardado}`, p);
      })), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); const suyo = 'relojes&h=400'; let r;
        await ir(t, p, 'relojes&h=8000&t=60'); await t.pulsa(p, '#t-posicion'); await t.quieto(p, 700); r = await ve(p); t.exige(r.hash === 'posicion', `tras #relojes&h=8000&t=60, al pasar a la otra sala se ve #${r.hash}: lo que el enlace traía de ella no se veía, y no cuenta`, p);
        /* lo de las dos no se pierde: ni al recargar, ni al volver atrás desde otro enlace, ni al volver otro día sin enlace */
        await ir(t, p, habia); await t.pulsa(p, '#t-relojes'); await t.pulsa(p, '#orbitas [data-v="iss"]'); await t.quieto(p, 700);
        const estan = async como => { for (const [sala, debe] of [['posicion', habia], ['relojes', suyo]]) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === debe, `${como}, en #t-${sala} se ve #${r.hash}, y había #${debe}`, p); } };
        await estan('al cambiar de sala'); await p.recarga(); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.orbita === 'iss', `al recargar se ve #${r.hash}`, p); await estan('al recargar');
        await ir(t, p, 'relojes&h=8000'); await p.eval(() => new Promise(si => { addEventListener('hashchange', si, { once: true }); history.back(); })); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.orbita === 'iss', `al volver atrás se ve #${r.hash}`, p); await estan('al volver atrás');
        await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); await t.quieto(p, 300); await estan('al volver sin enlace');
        /* tampoco al llegar con una sala que no existe: se abre lo guardado, y la dirección lo dice */
        await p.eval(() => history.replaceState(null, '', '#xyz-invalido')); await p.recarga(); await t.quieto(p, 300); r = await ve(p); t.exige(r.hash === suyo && r.orbita === 'iss', `al llegar con #xyz-invalido, con ${r.guardado} guardado, se ve #${r.hash}`, p);
        /* y un cambio en la otra sala que dura menos de lo que se tarda en guardar, tampoco */
        await p.eval(() => { for (const s of ['#t-posicion', '#tiempos [data-v="ano"]', '#t-relojes']) window.__mira.q(s).click(); }); await t.quieto(p, 700); r = await ve(p); t.exige(r.hash === suyo && /t=31557600/.test(r.guardado), `un tiempo elegido deprisa en la otra sala no se guarda: hay ${r.guardado}`, p);
      }), t.usa(t.MESA, { hash: habia, calma: true }, async p => {
        await t.quieto(p, 300, 8000); for (const sel of ['#b-help', '#b-notas', '#b-tour']) {
          await ir(t, p, habia); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.abierto, `con ${sel} pulsado, una dirección que no existe lo cierra`, p);
          await ir(t, p, 'relojes&h=400'); r = await ve(p); t.exige(r.hash === 'relojes&h=400' && r.orbita === 'iss' && !r.abierto, `con ${sel} pulsado, al ir a #relojes&h=400 se ve #${r.hash} y queda abierto «${r.abierto}»`, p);
        }
      })]);
    },
    /* El recorrido enseña lo suyo y devuelve lo que había en las dos salas, con los relojes del dibujo como estaban, se cierre como se cierre; y
       mientras dura, lo guardado para otra visita no cambia. Una pestaña, una tecla de sala o un enlace también lo cierran, y se ve lo que dicen. */
    'el recorrido devuelve lo que había': async t => {
      const grande = raton(1920, 1000), enlace = 'posicion&t=604800', de = { relojes: 'relojes&h=400', posicion: 'posicion&t=3600&rx=real', '': enlace }, todo = 'relojes&h=400&t=3600&rx=real';
      const fines = [['con la cruz', p => t.pulsa(p, '#c-close'), 0, 'relojes'], ['con Escape', p => p.tecla('Escape'), 7, 'relojes'], ['con su botón', p => t.pulsa(p, '#b-tour'), 4, 'relojes'], ['al terminarlo', p => t.pulsa(p, '#c-next'), 10, 'relojes'], ['con otra pestaña', p => t.pulsa(p, '#t-posicion'), 5, 'posicion', grande], ['con una tecla', p => p.tecla('2'), 9, 'posicion'], ['con la pestaña de su sala', p => t.pulsa(p, '#t-relojes'), 2, 'relojes', grande], ['con un enlace', p => ir(t, p, enlace), 6, '']];
      await Promise.all(fines.map(([como, cierra, n, sala, m], i) => t.usa(m || (i % 2 ? t.MOVIL : t.MESA), { hash: de.posicion }, async p => {
        await t.quieto(p, 300, 8000); await t.pulsa(p, '#t-relojes'); await t.pulsa(p, '#orbitas [data-v="iss"]'); await t.espera(400); await t.pulsa(p, '#b-pausa'); await t.quieto(p, 700);
        const a = await ve(p), marcaban = (await rotulos(p)).join(' / '); t.exige(a.hash === de.relojes && a.guardado === todo && a.parados, `antes de empezar se ve #${a.hash}, y está guardado ${a.guardado}`, p);
        await t.pulsa(p, '#b-tour'); const dentro = (await ve(p)).foco; await p.eval(n => { for (let i = 0; i < n; i++) window.__mira.q('#c-next').click(); }, n); await t.quieto(p, 700); const b = await ve(p), debia = await p.eval(n => RECORRIDO[n].vista, n);
        t.exige(b.abierto === 'cartela' && b.sala === debia && b.hash !== a.hash, `en la parada ${n + 1} se ve #${b.hash}`, p); t.exige(b.guardado === a.guardado, `en la parada ${n + 1} se guarda ${b.guardado}, y había ${a.guardado}`, p); t.exige(dentro === 'c-next', `al abrirlo, el foco queda en «${dentro}»`, p);
        await cierra(p); await t.quieto(p, 700); const c = await ve(p); t.exige(!c.abierto && c.hash === de[sala] && (sala !== 'relojes' || c.sinVer === a.sinVer), `al cerrarlo ${como} se ve #${c.hash}, «${c.lee.slice(0, 90)}», y tendría que ser #${de[sala]}`, p);
        if (i < 4) t.exige(c.foco === 'b-tour' && c.guardado === todo, `al cerrarlo ${como}, el foco queda en «${c.foco}» y está guardado ${c.guardado}`, p); if (!sala) return;
        for (const s of ['posicion', 'relojes']) { await t.pulsa(p, '#t-' + s); await t.quieto(p, 700); const r = await ve(p); t.exige(r.hash === de[s] && r.parados, `cerrado ${como}, en #t-${s} se ve #${r.hash}, con los relojes ${r.parados ? 'parados' : 'en marcha'}, y había #${de[s]}`, p); }
        const marcan = (await rotulos(p)).join(' / '); t.exige(marcan === marcaban, `cerrado ${como}, en el dibujo pone «${marcan}», y ponía «${marcaban}»`, p);
      })));
      /* en un móvil bajo y estrecho la cartela va en el sitio de las herramientas: nada de la cabecera se le queda encima */
      await t.usa(dedo(533, 320), {}, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); const mal = await p.eval(n => { const M = window.__mira, l = []; for (let i = 0; i < n; i++) { const c = M.q('#cartela').getBoundingClientRect(); for (const e of M.qq('.tools button')) { const r = e.getBoundingClientRect(); if (r.width && r.bottom > c.top && r.top < c.bottom && r.right > c.left && r.left < c.right) l.push(`${M.como(e)} en la parada ${i + 1}`); } if (i < n - 1) M.q('#c-next').click(); } return l; }, 11);
        t.exige(!mal.length, `a 533 × 320 se pinta sobre la cartela ${mal.slice(0, 4).join('; ')}`, p);
      });
      await t.usa(t.MESA, {}, async p => {
        await t.quieto(p, 300); await t.pulsa(p, '#b-tour'); await p.eval(() => { for (let i = 0; i < 6; i++) window.__mira.q('#c-next').click(); }); await t.quieto(p, 700); const b = await ve(p); t.exige(b.abierto && b.sala === 'posicion' && b.guardado === null, `en una primera visita, en la séptima parada se ve #${b.hash} y se guarda ${b.guardado}`, p);
        await p.tecla('Escape'); await t.quieto(p, 700); const r = await ve(p); t.exige(!r.abierto && r.hash === 'relojes' && r.guardado === null, `en una primera visita, al cerrarlo se ve #${r.hash} y se guarda ${r.guardado}`, p);
        await p.eval(() => { for (const s of ['#orbitas [data-v="geo"]', '#b-tour']) window.__mira.q(s).click(); }); await t.quieto(p, 700); const { guardado } = await ve(p); t.exige(guardado === 'relojes&h=35786', `lo último que se cambió antes de abrirlo no se guarda: hay ${guardado}`, p);
      });
    },
    /* «Arrastra el satélite…» solo sale en la escena de partida, que es donde hay uno que arrastrar y nadie ha hecho nada: ni con un enlace, ni con una
       dirección que no existe, ni al volver a la otra sala. Y se va con el primer cambio. */
    'la pista, solo en la escena de partida': async t => {
      const pista = p => p.eval(() => { const e = window.__mira.q('#hint'); return e && !e.classList.contains('off') ? window.__mira.T(e.textContent) : ''; });
      await Promise.all([...['relojes', 'relojes&h=400', 'posicion', 'xyz-invalido'].map(hash => t.usa(t.MESA, { hash }, async p => { const s = await pista(p); t.exige(!s, `con #${hash} sale «${s}»`, p); })), ...[t.MESA, t.MOVIL].map(m => t.usa(m, {}, async p => {
        t.exige(await pista(p) === await p.eval(() => T.ui.pista), `en la escena de partida sale «${await pista(p)}»`, p);
        await p.eval(mando, '#r-altura', 8000); await t.espera(900); t.exige(!await p.eval(() => window.__mira.q('#hint')), 'tras cambiar la altura con el mando, la pista sigue en la página', p);
        for (const sala of ['relojes', 'posicion']) { await t.pulsa(p, '#t-' + sala); await t.quieto(p, 700); await p.eval(() => history.replaceState(null, '', location.pathname)); await p.recarga(); const s = await pista(p), r = await ve(p); t.exige(!s && r.sala === sala, `al volver a ${r.sala}, con ${r.guardado} guardado, sale «${s}»`, p); }
      }))]);
    },
    /* Lo elegido va relleno en las salas, en las órbitas, en los tiempos y en el receptor, y así queda en el acto, sin fundido; y se ve entero, aunque
       su fila se desplace. «Pausa» no es una opción, sino una acción: con los relojes parados dice «Seguir», no va rellena y ocupa lo mismo. */
    'lo elegido, relleno; y la pausa dice lo que hace': t => Promise.all([t.MESA, t.MOVIL, dedo(320, 568), dedo(740, 360)].map(m => t.usa(m, { hash: 'relojes' }, async p => {
      await t.quieto(p, 300); const elegir = s => p.eval(s => {
        const M = window.__mira, son = c => c.match(/[\d.]+/g).map(Number), sobre = ([r, g, b, a = 1], f) => [r, g, b].map((v, i) => v * a + f[i] * (1 - a)), luz = c => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0), entre = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
        const e = M.q(s), pie = sobre(son(getComputedStyle(M.q('#dock')).backgroundColor), son(getComputedStyle(document.body).backgroundColor)); e.click();
        const l = [...e.parentElement.children].map(b => { const c = getComputedStyle(b), fondo = sobre(son(c.backgroundColor), pie); return { s: M.como(b), on: b.matches('[aria-selected=true],[aria-pressed=true]'), lleno: entre(fondo, pie), letra: entre(sobre(son(c.color), fondo), fondo) }; });
        const r = e.getBoundingClientRect(), f = e.parentElement.getBoundingClientRect(); return { l, asoma: Math.round(Math.max(0, f.left - r.left, r.right - f.right, -r.left, r.right - innerWidth)) };
      }, s);
      for (const s of ['#orbitas [data-v="geo"]', '#orbitas [data-v="iss"]', '#t-posicion', '#tiempos [data-v="ano"]', '#tiempos [data-v="segundo"]', '#s-rx [data-v="real"]', '#t-relojes']) {
        const { l, asoma } = await elegir(s), mal = l.filter(x => x.letra < 4.5 || (x.on ? x.lleno < 6 : x.lleno > 1.5)); t.exige(l.filter(x => x.on).length === 1 && !mal.length, `a ${m.ancho} × ${m.alto}, al pulsar ${s}, ${mal.map(x => `${x.s}, ${x.on ? '' : 'no '}elegido, destaca ${x.lleno.toFixed(1)} y se lee a ${x.letra.toFixed(1)}`).join('; ')}`, p);
        await t.quieto(p); const { asoma: luego } = await elegir(s); t.exige(asoma < 2 && luego < 2, `a ${m.ancho} × ${m.alto}, al pulsar ${s} quedan ${Math.max(asoma, luego)} px fuera de su fila`, p);
      }
      const boton = () => p.eval(() => { const M = window.__mira, e = M.q('#b-pausa'), c = getComputedStyle(e); return { dice: M.T(e.innerText), marca: e.getAttribute('aria-pressed'), ancho: Math.round(e.getBoundingClientRect().width * 10), lleno: c.backgroundColor === getComputedStyle(M.q('.salas [aria-selected=true]')).backgroundColor, debe: [T.ui.pausa, T.ui.seguir], tierra: T.ui['cv.tierra'] }; });
      const a = await boton(); await t.pulsa(p, '#b-pausa'); await t.espera(300); const b = await boton(), [x, y] = [await rotulos(p), (await t.espera(900), await rotulos(p))].map(l => l.join(' / ')); await t.pulsa(p, '#b-pausa'); await t.espera(1200); const c = await boton(), z = (await rotulos(p)).join(' / ');
      const hay = a.dice ? a.debe : ['', '']; t.exige(a.dice === hay[0] && b.dice === hay[1] && c.dice === hay[0] && [a, b, c].every(q => q.marca === null && q.ancho === a.ancho && !q.lleno), `a ${m.ancho} × ${m.alto}, el botón dice «${a.dice}», al pulsarlo «${b.dice}» y otra vez «${c.dice}», con ${a.ancho / 10}, ${b.ancho / 10} y ${c.ancho / 10} px${b.lleno ? ', y parado va relleno' : ''}`, p);
      if (x.includes(a.tierra)) t.exige(x === y && z !== y, `a ${m.ancho} × ${m.alto}, con «${b.dice}» a la vista los relojes ${x === y ? 'no vuelven a andar' : 'no se paran'}: «${y.slice(0, 80)}»`, p);
    }))),
    /* El dibujo dice a qué paso corre y separa lo que el reloj lleva acumulado de lo que adelanta o atrasa cada día: al pasar de GPS a la Estación
       Espacial, lo uno sigue siendo un adelanto y lo otro ya es un atraso. Con los relojes parados lo dice, y donde nada se mueve no pone nada. */
    'a qué paso van los relojes y qué es lo acumulado': async t => {
      const [paso, suma, parado, cada] = { es: [/^(· )?(un día cada|1 d =) 40 s$/, /^(· )?acumulados?$/, /^(· )?en pausa$/, ' al día'], en: [/^(· )?(a day every|1 d =) 40 s$/, /^(· )?built up so far$/, /^(· )?paused$/, ' a day'] }[t.idioma];
      await Promise.all([t.MESA, raton(1024, 768), t.MOVIL, dedo(360, 640), dedo(932, 430)].flatMap((m, i) => [t.usa(m, {}, async p => {
        const en = `a ${m.ancho} × ${m.alto}`; await t.quieto(p, 300); await t.espera(1500); await t.pulsa(p, '#orbitas [data-v="iss"]'); let l = await rotulos(p), dice = `«${l.join('», «')}»`; const hay = q => l.some(s => q.test(s));
        t.exige(hay(paso) && hay(suma) && !hay(parado), `${en} pone ${dice}`, p); t.exige(l.some(s => /\+\d+[.,]\d µs$/.test(s)) && l.some(s => /^−24[.,]6 µs/.test(s) && (i > 1 || s.endsWith(cada))), `${en}, al pasar de GPS a la Estación, pone ${dice}`, p);
        await t.pulsa(p, '#b-pausa'); l = await rotulos(p); dice = `«${l.join('», «')}»`; t.exige(hay(parado) && !hay(paso) && hay(suma), `${en}, con los relojes parados, pone ${dice}`, p);
      }), t.usa(m, { calma: true }, async p => { await t.quieto(p, 300); const l = await rotulos(p); t.exige(l.length > 4 && !l.some(s => paso.test(s) || suma.test(s) || parado.test(s)), `a ${m.ancho} × ${m.alto}, con movimiento reducido, pone «${l.join('», «')}»`, p); })]));
    },
  },
};
