/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El espectro». El formato, en su FICHA.
   Uso: node base/base-pruebas.js espectro */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, el pie, la ficha, la pista, la ventana abierta, si va el recorrido y lo guardado para otra visita */
const ve = p => p.eval(() => {
  const M = window.__mira, di = s => { const e = M.q(s); return e && M.seVe(e) ? M.T(e.innerText) : ''; }, d = M.q('dialog[open]');
  return { hash: location.hash.slice(1), banda: di('#realm-name'), cifra: di('#sc-big'), certeza: di('#sc-cert'), ficha: di('#p-name'), pista: di('#hint'), dialogo: d ? d.id : '', corre: M.q('#b-tour').getAttribute('aria-pressed') === 'true', guardado: localStorage.getItem('es:vista') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = (key, shiftKey) => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, shiftKey, bubbles: true }));
const busca = id => { window.__mira.q('#b-search').click(); window.__mira.q(`#res [data-id="${id}"]`).click(); };
/* el recorrido se para de siete a quince segundos en cada ficha: se adelanta el reloj de los fotogramas, que es por el que va */
const adelanta = p => p.eval(async () => { if (!window.__reloj) { const rAF = window.requestAnimationFrame; window.__reloj = 1e-9; window.requestAnimationFrame = f => rAF.call(window, t => f(t + window.__reloj)); await new Promise(rAF); } window.__reloj += 16000; });

module.exports = {
  salas: { inicio: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { inicio: 515 },
  enlaces: {
    'fibra': '193 THz',
    'radio-fm': '97,2 MHz',
    'horno': '2,45 GHz',
    'fondo-cosmico': '160 GHz',
  },
  vuelve: true,
  cifra: '#sc-big',
  recorrido: { siguiente: null },      // avanza solo
  dibujado: '#stage *, #wm',
  encima: '#panel',
  propias: {
    /* Lo que se oye es lo que se ve, de una vez y en su orden: la ficha que se abre, por donde se abra, con su nombre, su cifra, su certeza y su
       texto; y si en la aguja no hay ninguna, lo que marca el dial, aunque quede una abierta. Lo de antes se borra con el cambio, y lo dicho se
       vacía a los pocos segundos. */
    'la voz es la de lo que se ve, y en su orden': async t => {
      const lee = p => p.eval(() => { const M = window.__mira; return (M.seVe(M.q('#sc-cert')) ? ['#p-name', '#p-size', '#p-cert b', '#p-desc', '#p-atm'] : ['#realm-name', '#sc-big', '#sc-lam', '#sc-ev']).map(s => M.seVe(M.q(s)) ? M.T(M.q(s).innerText) : ''); });
      const enOrden = (dice, trozos) => { let i = 0; return trozos.every(x => { const k = x ? dice.indexOf(x, i) : -1; i = k + x.length; return k >= 0; }); };
      const prueba = async (p, que, f, ...x) => {
        const { queda, dice } = await oye(p, f, ...x); await t.quieto(p, 250); const hay = await lee(p);
        t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p); t.exige(enOrden(dice, hay), `${que} se ve «${hay.join(' · ').slice(0, 160)}» y se oye «${dice.slice(0, 200)}»`, p);
      };
      await Promise.all([t.usa(t.MESA, { hash: 'gps', calma: true }, async p => {
        await t.quieto(p, 1200); const { alAbrir, viva } = await p.eval(() => ({ alAbrir: window.__mira.q('#live').textContent, viva: !!window.__mira.q('#panel[aria-live], #panel [aria-live]') }));
        t.exige(!alAbrir, `al abrir la página se anuncia «${alAbrir.slice(0, 90)}»`, p); t.exige(!viva, 'la ficha se anuncia también por su cuenta, a trozos', p);
        for (const x of [['con un enlace', pon, 'wifi'], ['con el buscador', busca, 'ojo'], ['con la flecha', clic, '#next'], ['junto a la ficha abierta', tecla, 'ArrowRight', true], ['con Inicio', tecla, 'Home'], ['de vuelta en una ficha', busca, 'schumann']]) await prueba(p, ...x);
        await t.espera(2500); const aun = await p.eval(() => window.__mira.q('#live').textContent.length); await t.espera(3100); const queda = await p.eval(() => window.__mira.q('#live').textContent); t.exige(aun > 30 && !queda, `a los dos segundos y medio hay ${aun} letras en la voz, y a los seis, «${queda.slice(0, 90)}»`, p);
      }), t.usa(t.MESA, { hash: 'schumann' }, async p => { await t.quieto(p, 1200); await prueba(p, 'con Fin, y el dial todavía en marcha', tecla, 'End'); })]);
    },
    /* El globo que sale al pasar el ratón es de lo que hay debajo: si la vista cambia, se va, también del árbol accesible. Lleva la certeza, y ni
       junto al borde se sale de la ventana. */
    'el globo se va con lo que decía': async t => t.usa(t.MESA, { hash: 'fondo-cosmico', calma: true }, async p => {
      const globo = () => p.eval(() => { const e = window.__mira.q('#tip'); return getComputedStyle(e).visibility === 'hidden' ? '' : window.__mira.T(e.innerText); });
      await p.tecla('Escape'); await t.quieto(p, 200); const [x, y] = await p.eval(() => { const s = window.__mira.q('#stage'); for (let x = 4; x < innerWidth; x += 4) for (let y = innerHeight - 180; y < innerHeight - 90; y += 4) { s.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: y, pointerId: 9, pointerType: 'mouse', bubbles: true })); if (window.__mira.q('#tip').classList.contains('on')) return [x, y]; } return [0, 0]; });
      const dice = await globo(), { cert, fuera } = await p.eval(() => { const r = window.__mira.q('#tip').getBoundingClientRect(); return { cert: Object.values(T.cert).map(c => c.b), fuera: r.left < 0 || r.right > innerWidth }; });
      t.exige(x && cert.some(c => dice.endsWith(' · ' + c)) && !fuera, `en ${x}, ${y} el globo dice «${dice}», sin certeza o a medio salir`, p); await p.tecla('ArrowRight'); await t.quieto(p, 200); const queda = await globo(); t.exige(!queda, `con otra vista sigue el globo «${queda}»`, p);
    }),
    /* La dirección dice lo que se ve. Lo que no existe no cuenta y se corrige; las mayúsculas y lo que vaya detrás de «&» no estorban; y el nombre
       de una banda, en cualquier idioma, la abre entera, hasta que se mueve algo. Un enlace nuevo manda sobre la ventana o el recorrido. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const van = { WIFI: 'wifi', 'wifi&horno': 'wifi', 'Horno&x=1': 'horno', wif: '', constructor: '', '%E0%A4%A': '', '&horno': '', microondas: 'micro', Microwaves: 'micro', 'Luz visible': 'vis', 'x-rays': 'x', GAMMA: 'gamma', 'ondas-de-radio': 'radio', infrarrojo: 'ir', ultraviolet: 'uv' };
      const entera = p => p.eval(() => { const [c, q] = localStorage.getItem('es:vista').split(',').map(Number), b = BANDS.find(b => '#' + b.id === location.hash), x = l => innerWidth / 2 + (l - c) * q; return !b || x(b.l0) >= 0 && x(b.l1) <= innerWidth && x(b.l1) - x(b.l0) > innerWidth * .3; });
      const pide = async (p, r, debe, donde) => { const n = await p.eval(id => ({ ficha: (T.fichas[id] || {}).n || '', banda: (T.bandas[id] || {}).n || '' }), debe); t.exige(r.hash === debe && r.ficha === n.ficha && (!n.banda || r.banda === n.banda && !r.certeza), `${donde} la dirección es #${r.hash}, con la ficha «${r.ficha}» y la banda «${r.banda}», y tendría que ser #${debe}`, p); };
      await Promise.all(Object.entries(van).map(([hash, debe]) => t.usa(t.MESA, { hash: hash.replace(' ', '%20'), calma: true }, async p => { await t.quieto(p, 250); await pide(p, await ve(p), debe, `al llegar con #${hash}`); await t.espera(900); t.exige(await entera(p), `con #${hash} la banda no se ve entera, o queda en nada`, p); })));
      await t.usa(t.MESA, { hash: 'gps', calma: true }, async p => {
        for (const [hash, debe] of Object.entries(van)) { await ir(t, p, hash); await pide(p, await ve(p), debe || (hash === '&horno' ? '' : 'gps'), `al pasar de #gps a #${hash}`); await ir(t, p, 'gps'); }
        for (const [como, mueve] of [['al moverse', () => p.arrastra([500, 400], [450, 400])], ['al acercar', () => t.pulsa(p, '#zin')], ['al abrir una ficha', () => p.tecla('ArrowRight')]]) { await ir(t, p, 'microondas'); await mueve(); await t.quieto(p, 250); const r = await ve(p); t.exige(r.hash !== 'micro' && !r.hash === !r.ficha, `${como} con una banda entera, la dirección es #${r.hash} y la ficha «${r.ficha}»`, p); }
        for (const [sel, a] of [['#b-help', 'fibra'], ['#b-search', 'micro'], ['#b-tour', 'fibra'], ['#b-tour', 'micro']]) { await ir(t, p, 'gps'); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.dialogo || r.corre, `con ${sel} pulsado, una dirección que no existe lo cierra`, p); await ir(t, p, a); r = await ve(p); t.exige(r.hash === a && !r.dialogo && !r.corre, `con ${sel} pulsado, al ir a #${a} se ve #${r.hash} y sigue abierto «${r.dialogo || r.corre && 'el recorrido'}»`, p); }
      });
    },
    /* La cifra del pie no va sin su certeza cuando es la de una ficha, y si la ficha es un intervalo dice que da el centro. En todas las fichas y
       en todos los tamaños cabe entera, sin cortar ni pisar lo que hay al lado, que tampoco se corta, y donde hay sitio no va abreviada. Fuera de
       las fichas, y por el camino de una a otra, no sale. */
    'la certeza va con la cifra del pie': async t => {
      const mira = todas => p => p.eval(async todas => {
        const M = window.__mira, q = M.q, cuadro = () => new Promise(requestAnimationFrame), mal = [], caja = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
        for (const o of ITEMS) {
          if (!todas && !['uvb', 'globo', 'radiografia', 'h-alfa', 'lhaaso', 'escaner', 'tv-satelite', 'onda-media', 'horno'].includes(o.id)) continue;
          location.hash = o.id; for (let i = 0; i < 40 && !(location.hash === '#' + o.id && M.T(q('#p-name').innerText) === M.T(T.fichas[o.id].n) && M.seVe(q('#sc-cert'))); i++) await cuadro(); await cuadro();
          const c = q('#sc-cert'), dice = M.seVe(c) ? M.T(c.innerText) : '', { n, b } = T.cert[o.z], partes = dice.split(' · '), centro = [T.ui['centro'], T.ui['centro.corto']];
          if (![n, innerWidth > 1200 ? n : b].includes(partes[partes.length - 1]) || (Array.isArray(o.f) ? partes.length !== 2 || !centro.includes(partes[0]) : partes.length !== 1)) { mal.push(`${o.id}: ${M.T(q('#sc-big').innerText)} con «${dice}»`); continue; }
          const l = [['la certeza', c.getBoundingClientRect()], ...['#sc-big', '#realm-name', '#realm-sub', '#sc-lam', '#sc-ev'].map(s => q(s)).filter(M.seVe).map(e => [`«${M.T(e.innerText)}»`, caja(e)])]; for (const e of [q('#realm-name'), q('#realm-sub')]) if (e.scrollWidth > e.clientWidth + 1 || M.seVe(e) && caja(e).bottom > q('.readout').getBoundingClientRect().bottom + 1) mal.push(`${o.id}: se corta «${M.T(e.innerText)}»`);
          l.forEach(([a, x], i) => { if (x.left < 4 || x.right > innerWidth - 4 || x.bottom > innerHeight + 1) mal.push(`${o.id}: ${a} se sale`); for (const [b, y] of l.slice(i + 1)) if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 4) mal.push(`${o.id}: ${a} pisa ${b}`); });
        }
        return mal;
      }, todas);
      await Promise.all([[t.MESA, true], [t.MOVIL, true], ...[dedo(320, 568), dedo(375, 548), dedo(568, 320), dedo(640, 331), dedo(844, 390), raton(768, 1024), raton(1024, 768)].map(m => [m, false])].map(([m, todas]) => t.usa(m, { hash: 'gps', calma: true }, async p => {
        await t.quieto(p, 250); const mal = await mira(todas)(p); t.exige(!mal.length, `a ${m.ancho} × ${m.alto}, ${mal.length} fallos: ${mal.slice(0, 3).join('; ')}`, p);
        if (m === t.MESA) { await ir(t, p, 'wifi'); const v = await p.eval(async () => { const c = window.__mira.q('#sc-cert'), pie = window.__mira.q('.bottom'), v = []; for (const hueco of ['', '720px', '']) { pie.style.right = hueco; dispatchEvent(new Event('resize')); await new Promise(requestAnimationFrame); v.push(c.innerText); } return v; }); t.exige(v[1].length < v[0].length && v[0] === v[2], `al estrecharse el pie, y al volver, la certeza dice «${v.join('», «')}»`, p); await p.arrastra([500, 400], [530, 400]); await t.quieto(p, 250); const { cifra, certeza } = await ve(p); t.exige(!certeza, `fuera de una ficha, ${cifra} lleva «${certeza}»`, p); }
      })));
      await t.usa(t.MESA, { hash: 'gps' }, async p => { await t.quieto(p, 250); const con = await p.eval(async () => { const M = window.__mira, v = []; location.hash = 'wifi'; for (const t0 = performance.now(); performance.now() - t0 < 1500;) { await new Promise(requestAnimationFrame); if (M.seVe(M.q('#sc-cert'))) v.push(M.T(M.q('#sc-big').innerText)); } return [...new Set(v)]; }); t.exige(con.length < 3, `de una ficha a otra llevan certeza ${con.length} cifras: ${con.slice(0, 5).join(', ')}`, p); });
    },
    /* Una ficha es de algo que está en pantalla: se queda mientras se mira alrededor, y si el dial se lleva lo suyo de la vista se cierra, y con
       ella su dirección. */
    'la ficha se va con lo suyo': async t => {
      if (t.idioma !== 'es') return;
      const casos = [['con Inicio', p => p.tecla('Home'), ''], ['con Fin', p => p.tecla('End'), ''], ['al ver el espectro entero', p => p.tecla('0'), 'horno'], ['al arrastrar un poco', p => p.arrastra([500, 600], [350, 600]), 'horno'], ['al arrastrar mucho', async p => { for (let i = 0; i < 2; i++) await p.arrastra([780, 600], [80, 600]); }, ''], ['al arrastrar un poco y acercar', async p => { await p.arrastra([500, 600], [250, 600]); for (let i = 0; i < 4; i++) await p.tecla('+'); }, ''], ['al abrir otra, muy lejos', p => ir(t, p, 'lhaaso'), 'lhaaso']];
      for (const calma of [true, false]) await Promise.all(casos.map(([como, mueve, sigue]) => t.usa(t.MESA, { hash: 'horno', calma }, async p => { await t.quieto(p, 250); await mueve(p); await t.quieto(p, 400, 6000); const r = await ve(p); t.exige(r.hash === sigue && !r.ficha === !sigue && (sigue || !r.certeza), `${como} se ve ${r.cifra}, la ficha «${r.ficha}» y la dirección #${r.hash}`, p); })));
    },
    /* El recorrido devuelve lo que había (el sitio, el zoom y la ficha), se pare como se pare, y puesto otra vez sigue en la parada que se dejó;
       acabado, vuelve a empezar. Mientras dura no cambia lo guardado. Si lo que lo para es coger la escena, se sigue desde allí. Su botón lleva una
       luz, apagada o encendida. */
    'el recorrido devuelve lo que había y sigue por donde iba': async t => {
      if (t.idioma !== 'es') return; const fijo = r => [r.hash, r.cifra, r.ficha, r.guardado].join(' | '), luz = p => p.eval(() => { const e = window.__mira.q('#b-tour'), c = getComputedStyle(e, '::before'); return c.content === 'none' ? '' : c.backgroundColor; });
      const para = [['con su botón', p => t.pulsa(p, '#b-tour')], ['con Escape', p => p.tecla('Escape')], ['con el espacio', p => p.tecla(' ')], ['con la cruz de la ficha', p => t.pulsa(p, '#p-close')], ['al abrir el buscador', async p => { await t.pulsa(p, '#b-search'); await p.tecla('Escape'); }]];
      await Promise.all([...para.map(x => [t.MESA, 'gps', x]), [t.MESA, 'microondas', para[0]], [t.MOVIL, 'gps', para[3]], [t.MOVIL, '', para[0]]].map(([m, hash, [como, cierra]]) => t.usa(m, { hash, calma: true }, async p => {
        await t.quieto(p, 250); if (hash === 'gps') { await p.arrastra([m.ancho * .5, 130], [m.ancho * .4, 130]); await p.tecla('+', 2); } else if (!hash) await p.tecla('0'); await t.quieto(p, 900); const a = await ve(p), apagada = await luz(p);
        await t.pulsa(p, '#b-tour'); await t.quieto(p, 250); const encendida = await luz(p); t.exige(apagada && encendida && apagada !== encendida, `la luz del recorrido es «${apagada}» parado y «${encendida}» en marcha`, p); await p.tecla('+'); await t.quieto(p, 1000);
        const b = await ve(p); t.exige(b.corre && b.hash === 'schumann' && b.ficha, `en marcha se ve #${b.hash} con la ficha «${b.ficha}»`, p); t.exige(b.guardado === a.guardado, `en marcha se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 900); const c = await ve(p); t.exige(!c.corre && fijo(a) === fijo(c), `${como} se vuelve a «${fijo(c)}», y había «${fijo(a)}»`, p);
      })));
      await t.usa(t.MESA, { hash: 'gps', calma: true }, async p => {
        const { paradas, detras } = await p.eval(() => { const lg = o => [].concat(o.f).map(Math.log10).reduce((a, f, i, v) => a + f / v.length, 0), l = ITEMS.slice().sort((a, b) => lg(a) - lg(b)).map(o => o.id); return { paradas: TOUR, detras: l[l.indexOf(TOUR[0]) + 1] }; }), marcha = async () => { await t.pulsa(p, '#b-tour'); await t.quieto(p, 200); return (await ve(p)).hash; }, sigue = async () => { await adelanta(p); await t.quieto(p, 200); return ve(p); };
        await t.quieto(p, 900); await marcha(); await sigue(); const { hash: tres } = await sigue(); t.exige(tres === paradas[2], `la tercera parada es #${tres}`, p); await t.pulsa(p, '#b-tour'); const otra = await marcha(); t.exige(otra === tres, `parado en #${tres}, al ponerlo otra vez va por #${otra}`, p);
        let r; for (let i = 3; i <= paradas.length; i++) r = await sigue(); t.exige(!r.corre && r.hash === 'gps' && r.ficha, `acabado, en marcha: ${r.corre}, se ve #${r.hash}`, p); const uno = await marcha(); t.exige(uno === paradas[0], `acabado, al ponerlo otra vez va por #${uno}`, p);
        await p.arrastra([500, 600], [440, 600]); await t.quieto(p, 200); r = await ve(p); t.exige(!r.corre && r.hash === paradas[0], `al arrastrar en una parada se ve #${r.hash}, y en marcha: ${r.corre}`, p); await ir(t, p, 'gps'); await marcha(); await p.tecla('ArrowRight'); await t.quieto(p, 200); r = await ve(p); t.exige(!r.corre && r.hash === detras, `con la flecha, en #${paradas[0]} se va a #${r.hash} y no a #${detras}, y en marcha: ${r.corre}`, p);
      });
    },
    /* La pista es de la escena de partida: en la primera visita, y hasta el primer cambio. Con un enlace que abre algo no asoma. */
    'la pista, solo en la partida': async t => {
      if (t.idioma !== 'es') return;
      const cambios = [['al arrastrar', p => p.arrastra([p.ancho * .6, 300], [p.ancho * .4, 300])], ['con la flecha', p => p.tecla('ArrowRight')], ['con el botón de la flecha', p => t.pulsa(p, '#next')], ['al acercar', p => p.tecla('+')], ['con un enlace', p => ir(t, p, 'micro')]];
      await Promise.all([t.MESA, t.MOVIL].flatMap(m => cambios.map(([como, cambia], i) => t.usa(m, { calma: true, hash: i ? '' : 'no-existe' }, async p => {
        await t.quieto(p, 200); const a = await ve(p); t.exige(a.pista && !a.hash, `en la primera visita no sale la pista, o la dirección es #${a.hash}`, p); await cambia(p); await t.quieto(p, 900); const b = await ve(p); t.exige(!b.pista, `${como} sigue «${b.pista}»`, p);
        const sola = await p.eval(() => location.href.split('#')[0]); await p.ir('about:blank'); await p.ir(sola); await t.quieto(p, 200); const c = await ve(p); t.exige(!c.pista, `${como}, a quien vuelve le sale «${c.pista}»`, p);
      }))));
      await Promise.all(['gps', 'micro'].map(hash => t.usa(t.MESA, { hash, calma: true }, async p => { const asoma = await p.eval(async () => { let n = 0; for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const e = window.__mira.q('#hint'); if (e && +getComputedStyle(e).opacity > 0) n++; } return n; }); t.exige(!asoma, `al llegar con #${hash} asoma la pista`, p); })));
    },
    /* En su límite, el botón que ya no hace nada está apagado, y se sigue leyendo; al volver, se enciende. Y es de verdad el límite: tampoco se pasa
       con el teclado. */
    'el zoom y las flechas se apagan en el límite': async t => {
      if (t.idioma !== 'es') return;
      await t.usa(t.MESA, { calma: true }, async p => {
        const lee = () => p.eval(() => ['#zin', '#zout', '#prev', '#next'].map(s => { const e = window.__mira.q(s); return e.disabled ? 'no' + (+getComputedStyle(e).opacity < .5 ? ', y no se lee' : '') : 'sí'; }).join());
        await t.quieto(p, 250); for (const [que, hace, debe] of [['al abrir', () => {}, 'sí,sí,sí,sí'], ['acercando', async () => { for (let i = 0; i < 9; i++) await t.pulsa(p, '#zin'); }, 'no,sí,sí,sí'], ['un paso atrás', () => t.pulsa(p, '#zout'), 'sí,sí,sí,sí'], ['alejando', async () => { for (let i = 0; i < 12; i++) await t.pulsa(p, '#zout'); }, 'sí,no,sí,sí'], ['en un extremo', () => p.tecla('End'), 'sí,no,sí,no'], ['en el otro', () => p.tecla('Home'), 'sí,no,no,sí']]) { await hace(); await t.quieto(p, 200); const r = await lee(); t.exige(r === debe, `${que}, acercar, alejar, anterior y siguiente: ${r}; tendría que ser ${debe}`, p); const tecla = { acercando: '+', alejando: '-' }[que]; if (tecla) { await t.espera(900); const a = (await ve(p)).guardado; await p.tecla(tecla); await t.espera(900); const b = (await ve(p)).guardado; t.exige(a === b, `${que}, con el botón apagado la tecla «${tecla}» todavía pasa de ${a} a ${b}`, p); } }
      });
    },
    /* La ficha abierta deja a la vista lo que se maneja con ella. A un lado, ni tapa las flechas ni la aguja ni su rótulo; de lado a lado, en el
       móvil de pie, las flechas se quitan mientras está. Y no se mete en la cabecera ni en el pie, ni se sale nada de ella. */
    'la ficha no tapa las flechas ni la aguja': async t => {
      const lados = [t.MESA, raton(1024, 768), raton(820, 1180), dedo(844, 390), dedo(667, 375), dedo(640, 331), dedo(568, 320)], abajo = [t.MOVIL, dedo(375, 548), dedo(320, 568)];
      await Promise.all([...lados, ...abajo].map(m => t.usa(m, { hash: 'gps', calma: true }, async p => {
        await t.quieto(p, 250); const mal = await p.eval(async lado => {
          const M = window.__mira, q = M.q, cuadro = () => new Promise(requestAnimationFrame), mal = [], L = CanvasRenderingContext2D.prototype, { roundRect } = L; let rot = null; L.roundRect = function (x, y, w, h, r) { rot = { left: x, top: y, right: x + w, bottom: y + h }; return roundRect.call(this, x, y, w, h, r); };
          const pisa = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0;
          for (const id of ['horno', 'oxigeno-60', 'alma', 'tv-satelite', 'globo', 'litografia', 'lhaaso']) {
            location.hash = id; for (let i = 0; i < 40 && (!q('#panel.open') || location.hash !== '#' + id || M.T(q('#p-name').innerText) !== M.T(T.fichas[id].n)); i++) await cuadro(); for (let i = 0; i < 3; i++) await cuadro();
            const r = q('#panel').getBoundingClientRect();
            for (const s of ['#prev', '#next']) { const e = q(s), c = e.getBoundingClientRect(); if (M.seVe(e) !== lado) mal.push(`${id}: ${s} ${lado ? 'no se ve' : 'sigue debajo'}`); else if (lado && (pisa(r, c) || !e.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2)))) mal.push(`${id}: tapa ${s}`); }
            if (lado && r.left <= innerWidth / 2) mal.push(`${id}: tapa la aguja`); if (!rot || rot.left < 4 || rot.right > innerWidth - 4) mal.push(`${id}: el rótulo de la aguja no está o se sale`); else if (lado && pisa(r, rot)) mal.push(`${id}: tapa el rótulo de la aguja`);
            for (const e of [...M.qq('.tools .ib'), q('.bottom')]) if (pisa(r, e.getBoundingClientRect())) mal.push(`${id}: pisa ${M.como(e)}`); if (q('#panel').scrollWidth > q('#panel').clientWidth + 1) mal.push(`${id}: se desplaza de lado`);
            const g = document.createRange(); g.selectNodeContents(q('#p-size')); if (g.getBoundingClientRect().right > q('.p-size').getBoundingClientRect().right - 6) mal.push(`${id}: la cifra se sale de su recuadro`);
          }
          L.roundRect = roundRect; q('#p-close').click(); await cuadro(); await cuadro(); if (!M.seVe(q('#prev')) || !M.seVe(q('#next'))) mal.push('al cerrarla no vuelven las flechas'); return mal;
        }, lados.includes(m)); t.exige(!mal.length, `a ${m.ancho} × ${m.alto}: ${mal.slice(0, 4).join('; ')}`, p);
      })));
    },
    /* En el aire ningún rótulo tapa a otro. El de la aguja va primero; los nombres de los observatorios lo esquivan, y del que está en la aguja se
       lee el nombre; una altitud solo se escribe donde no hay ni dibujo ni nombre. Un nombre puede rozar al de la aguja con el rabo de una letra. */
    'en el aire, ningún rótulo tapa a otro': async t => {
      await Promise.all([t.MESA, t.MOVIL, dedo(360, 560), dedo(740, 360)].map(m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 250); const mal = await p.eval(async entero => {
          const M = window.__mira, L = CanvasRenderingContext2D.prototype, { clearRect, strokeText, fillText, roundRect, translate, arc } = L, cuadros = async n => { while (n--) await new Promise(requestAnimationFrame); }, mal = []; let nombres, altitudes, dibujos, aguja;
          const renglon = (c, dice, x, y) => ({ dice: `«${dice}»`, x0: x, x1: x + c.measureText(dice).width, y0: y - 5, y1: y + 4 }), pisa = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 0;
          L.clearRect = function (...a) { nombres = []; altitudes = []; dibujos = []; aguja = null; return clearRect.apply(this, a); };
          L.strokeText = function (s, x, y) { nombres.push(renglon(this, s, x, y)); return strokeText.call(this, s, x, y); };
          L.fillText = function (s, x, y) { if (this.textAlign === 'left' && this.font.startsWith('500')) altitudes.push(renglon(this, s, x, y)); return fillText.call(this, s, x, y); };
          L.roundRect = function (x, y, w, h, r) { aguja = { dice: 'el rótulo de la aguja', x0: x, x1: x + w, y0: y, y1: y + h }; return roundRect.call(this, x, y, w, h, r); };
          L.translate = function (x, y) { if (x > 1) dibujos.push({ dice: 'un dibujo', x0: x - 15, x1: x + 15, y0: y - 19, y1: y }); return translate.call(this, x, y); };
          L.arc = function (x, y, r, ...a) { const d = dibujos[dibujos.length - 1]; if (d) d.y0 = Math.min(d.y0, d.y1 + y - r); return arc.call(this, x, y, r, ...a); };      // el globo es más alto que los demás
          const mira = (donde, suyo) => {
            if (!aguja || !nombres.length || altitudes.length < 3) { mal.push(`${donde} no se ve el dibujo: ${nombres.length} nombres y ${altitudes.length} altitudes`); return; }
            nombres.forEach((n, i) => { for (const x of [aguja, ...nombres.slice(i + 1), ...dibujos]) if (pisa(n, x)) mal.push(`${donde} se pisan ${n.dice} y ${x.dice}`); });
            for (const a of altitudes) for (const x of [aguja, ...nombres, ...dibujos]) if (pisa(a, x)) mal.push(`${donde} se pisan ${a.dice} y ${x.dice}`);
            if (suyo && entero && !nombres.some(n => M.T(n.dice) === `«${M.T(suyo)}»`)) mal.push(`${donde} no está escrito su nombre`);
          };
          dispatchEvent(new Event('resize')); await cuadros(3); mira('en la partida');
          for (const o of ITEMS.filter(o => o.alt != null || ['wifi', 'horno', 'radar-lluvia', 'oxigeno-60', 'cristalografia'].includes(o.id))) {
            const suyo = o.alt != null && T.fichas[o.id].n; location.hash = o.id; for (let i = 0; i < 40 && M.T(M.q('#p-name').innerText) !== M.T(T.fichas[o.id].n); i++) await cuadros(1);
            await cuadros(3); mira(`con la ficha #${o.id}`, suyo); M.q('#p-close').click(); await cuadros(3); mira(`en #${o.id}, sin la ficha`, suyo);
          }
          return mal;
        }, m === t.MESA || m === t.MOVIL); t.exige(!mal.length, `a ${m.ancho} × ${m.alto}: ${mal.slice(0, 4).join('; ')}${mal.length > 4 ? ` y ${mal.length - 4} más` : ''}`, p);
      })));
    },
    /* Intro abre la ficha más cercana a la aguja, haya o no una justo debajo. */
    'Intro abre la ficha más cercana': async t => {
      if (t.idioma !== 'es') return;
      await Promise.all([0, 400, -700, 1500].map(x => t.usa(t.MESA, { calma: true }, async p => {
        await t.quieto(p, 250); for (let q = x; q; q -= Math.sign(q) * Math.min(Math.abs(q), 500)) { const d = Math.sign(q) * Math.min(Math.abs(q), 500); await p.arrastra([640 + d / 2, 560], [640 - d / 2, 560]); } await t.quieto(p, 900);
        const debe = await p.eval(() => { const c = +localStorage.getItem('es:vista').split(',')[0], lg = o => [o.f].flat().map(Math.log10).reduce((a, b) => (a + b) / 2); return ITEMS.reduce((a, o) => Math.abs((Array.isArray(o.f) ? lg(o) : Math.log10(o.f)) - c) < Math.abs((Array.isArray(a.f) ? lg(a) : Math.log10(a.f)) - c) ? o : a).id; });
        const { cifra } = await ve(p); await p.tecla('Enter'); await t.quieto(p, 250); const r = await ve(p); t.exige(r.hash === debe && r.ficha, `en ${cifra}, Intro abre #${r.hash} y la más cercana es #${debe}`, p);
      })));
    },
  },
};
