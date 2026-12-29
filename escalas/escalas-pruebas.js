/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Órdenes de magnitud». El formato, en su FICHA.
   Uso: node base/base-pruebas.js escalas */
const dedo = (ancho, alto) => ({ ancho, alto, dedo: true }), raton = (ancho, alto) => ({ ancho, alto });
const ir = async (t, p, hash) => { await p.eval(h => new Promise(ya => { if (location.hash === '#' + h) return ya(); addEventListener('hashchange', () => ya(), { once: true }); location.hash = h; }), hash); await t.quieto(p, 250, 8000); };
/* lo que se ve: la dirección, el pie, la ficha, la pista, la ventana abierta, si va el recorrido y lo guardado para otra visita */
const ve = p => p.eval(() => {
  const M = window.__mira, di = s => { const e = M.q(s); return e && M.seVe(e) ? M.T(e.innerText) : ''; }, d = M.q('dialog[open]');
  return { hash: location.hash.slice(1), reino: di('#realm-name'), cifra: di('#sc-big'), ficha: di('#p-name'), pista: di('#hint'), dialogo: d ? d.id : '', corre: M.q('#b-tour').getAttribute('aria-pressed') === 'true', guardado: localStorage.getItem('om:logS') };
});
/* lo que se oye tras un cambio: lo que queda en la región en el acto y lo que dice cuando se asienta */
const oye = (p, f, ...x) => p.eval(async (f, x) => {
  const M = window.__mira, voz = M.q('#live'), cuadro = () => new Promise(requestAnimationFrame); (0, eval)('(' + f + ')')(...x); await cuadro(); await cuadro(); const queda = voz.textContent;
  for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 5000;) await cuadro(); return { queda, dice: M.T(voz.textContent) };
}, String(f), x);
const pon = h => { location.hash = h; }, clic = s => window.__mira.q(s).click(), tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const busca = id => { window.__mira.q('#b-search').click(); window.__mira.q(`#res [data-id="${id}"]`).click(); };
/* el reloj de los fotogramas, parado: solo pasa lo que se le diga. Así el recorrido, que se para dos segundos en cada objeto, no avanza entre dos miradas */
const paraReloj = p => p.eval(() => { const rAF = window.requestAnimationFrame; let ahora = performance.now(); window.__pasa = ms => { ahora += ms; }; window.requestAnimationFrame = f => rAF.call(window, () => f(ahora)); });
const pasa = async (t, p, ms = 5000) => { await p.eval(ms => window.__pasa(ms), ms); await t.quieto(p, 200); return ve(p); };

module.exports = {
  salas: { inicio: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { inicio: 415 },
  enlaces: {
    'luna': '3 474 km',
    'tierra': '12 742 km',
    'mitocondria': '1,7 µm',      // con 2 µm empataba con la bacteria E. coli y abría la suya
  },
  vuelve: true,
  cifra: '#sc-big',
  recorrido: { siguiente: null },      // avanza solo
  dibujado: '#stage *, #wm',           // los rótulos van con su objeto, y salen y entran por los lados
  encima: '#panel',                    // la ficha se abre sobre los mandos
  propias: {
    /* Lo que se oye es lo que se ve, de una vez y en su orden: la ficha que se abre, por donde se abra, con su nombre, su cifra, qué mide y su
       texto; y sin ficha, el objeto en el que se está, si se está en uno, el reino y lo del pie. Lo de antes se borra con el cambio, lo dicho se
       vacía a los pocos segundos, y cerrar la ficha no lo repite. El recorrido, que no da tiempo a más, dice cada objeto con lo del pie. */
    'la voz es la de lo que se ve, y en su orden': async t => {
      const lee = p => p.eval(() => {
        const M = window.__mira, di = s => M.T(M.q(s).innerText), en = M.q('.lbl.on.focal'), cifra = di('#sc-big');
        return M.seVe(M.q('#panel')) && di('#p-size') === cifra ? ['#p-name', '#p-size', '#p-sub', '#p-desc', '#p-light'].map(di) : [en && M.T(en.children[1].innerText) === cifra ? M.T(en.children[0].innerText) : '', di('#realm-name'), cifra, di('#sc-light')];
      });
      const enOrden = (dice, trozos) => { let i = 0; return trozos.every(x => { const k = x ? dice.indexOf(x, i) : i; i = k + x.length; return k >= 0; }) && (!trozos[0] || dice.startsWith(trozos[0])); };
      const prueba = async (p, que, f, ...x) => {
        const { queda, dice } = await oye(p, f, ...x); await t.quieto(p, 250); const hay = await lee(p);
        t.exige(!queda, `${que} queda en la voz «${queda.slice(0, 90)}»`, p); t.exige(enOrden(dice, hay), `${que} se ve «${hay.join(' · ').slice(0, 160)}» y se oye «${dice.slice(0, 200)}»`, p);
      };
      await Promise.all([t.usa(t.MESA, { hash: 'luna', calma: true }, async p => {
        await t.quieto(p, 1200); const { alAbrir, viva } = await p.eval(() => ({ alAbrir: window.__mira.q('#live').textContent, viva: !!window.__mira.q('#panel[aria-live], #panel [aria-live]') }));
        t.exige(!alAbrir, `al abrir la página se anuncia «${alAbrir.slice(0, 90)}»`, p); t.exige(!viva, 'la ficha se anuncia también por su cuenta, a trozos', p);
        for (const x of [['con un enlace', pon, 'tierra'], ['con el buscador', busca, 'universo'], ['con la flecha', clic, '#prev'], ['al acercar', tecla, '+'], ['con Inicio', tecla, 'Home'], ['de vuelta en una ficha', busca, 'mitocondria'], ['al azar', clic, '#b-random']]) await prueba(p, ...x);
        await t.espera(2500); const aun = await p.eval(() => window.__mira.q('#live').textContent.length); await t.espera(3100); const queda = await p.eval(() => window.__mira.q('#live').textContent); t.exige(aun > 30 && !queda, `a los dos segundos y medio hay ${aun} letras en la voz, y a los seis, «${queda.slice(0, 90)}»`, p);
        await p.tecla('Escape'); await t.espera(1200); const otra = await p.eval(() => window.__mira.q('#live').textContent); t.exige(!otra, `al cerrar la ficha se repite «${otra.slice(0, 90)}»`, p);
      }), t.usa(t.MESA, { hash: 'proxima' }, async p => {      /* con el zoom todavía en marcha: a mitad de camino no se está en ninguno */
        await t.quieto(p, 1200); await prueba(p, 'con Fin, y el zoom en marcha', tecla, 'End'); await prueba(p, 'con el buscador, muy lejos', busca, 'adn');
      }), t.usa(t.MESA, { hash: 'luna', calma: true }, async p => {
        await t.quieto(p, 1200); await paraReloj(p); const { dice } = await oye(p, clic, '#b-tour'), r = await ve(p), texto = await p.eval(() => window.__mira.T(window.__mira.q('#p-desc').innerText));
        t.exige(r.corre && r.ficha && dice.startsWith(r.ficha + '. ' + r.reino) && dice.includes(r.cifra) && !dice.includes(texto), `en el recorrido se ve «${r.ficha}», ${r.cifra}, y se oye «${dice.slice(0, 200)}»`, p);
      })]);
    },
    /* El globo que sale al pasar el ratón, por la regla o por un objeto que es un punto, dice lo que hay debajo y no se sale de la ventana ni en el
       borde. Si la vista cambia, se va, también del árbol accesible. */
    'el globo se va con lo que decía': async t => t.idioma === 'es' && Promise.all([t.MESA, raton(700, 900)].map(m => t.usa(m, { hash: 'humano', calma: true }, async p => {
      const globo = () => p.eval(() => { const e = window.__mira.q('#tip'), r = e.getBoundingClientRect(), ve = getComputedStyle(e).visibility !== 'hidden'; return { dice: ve ? window.__mira.T(e.innerText) : '', fuera: ve && (r.left < 0 || r.right > innerWidth || r.top < 0) }; });
      for (const [donde, sel] of [['al principio de la regla', '#ruler [data-id=planck]'], ['al final de la regla', '#ruler [data-id=universo]'], ['en un punto del dibujo', '.lbl.on.tiny']]) {
        await ir(t, p, m === t.MESA ? 'humano' : 'universo'); const debe = await p.eval(sel => { const M = window.__mira, e = M.q(sel), [clientX, clientY] = M.centro(e), o = { clientX, clientY, pointerId: 9, pointerType: 'mouse', bubbles: true }; e.dispatchEvent(new PointerEvent('pointerover', o)); e.dispatchEvent(new PointerEvent('pointermove', o)); return M.T(T.obj[e.dataset.id].n); }, sel);
        const { dice, fuera } = await globo(); t.exige(dice.startsWith(debe) && dice.length > debe.length + 2 && !fuera, `${donde} está «${debe}» y el globo dice «${dice}»${fuera ? ', a medio salir' : ''}`, p);
        await p.tecla('+'); await t.quieto(p, 200); const queda = (await globo()).dice; t.exige(!queda, `con otra vista sigue el globo «${queda}»`, p);
      }
    }))),
    /* La regla lleva adonde se pulsa, y lo dibujado va a la escala de lo pulsado. Con el ratón, un punto abre la ficha que dice su globo; con el
       dedo, que no puede elegir entre dos tan juntos, solo se va al más cercano. Al arrastrar no se abre nada. */
    'la regla lleva adonde marca': async t => {
      if (t.idioma !== 'es') return;
      await Promise.all([t.MESA, raton(700, 900), t.MOVIL, dedo(320, 568), dedo(640, 331)].map(m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 250); const donde = `a ${m.ancho} × ${m.alto}`, marca = () => p.eval(() => window.__mira.centro(window.__mira.q('#rmark circle'))[0]), foco = () => p.eval(() => { const e = window.__mira.q('.lbl.on.focal span'); return e ? window.__mira.T(e.innerText) : ''; });
        const { y, numeros, puntos } = await p.eval(() => { const M = window.__mira, x = e => M.centro(e)[0]; return { y: M.centro(M.q('#ruler'))[1], numeros: M.qq('#ruler text').map(x), puntos: M.qq('#ruler .rd').filter((_, i) => i % 6 === 0).map(e => [M.T(T.obj[e.dataset.id].n), x(e)]) }; });
        for (const x of numeros) { await p.pulsa([x, y]); await t.quieto(p, 60); const va = await marca(); t.exige(Math.abs(va - x) < (m.dedo ? 13 : 6), `${donde}, al pulsar en ${x.toFixed(0)} px la regla va a ${va.toFixed(0)}`, p); await p.tecla('Escape'); }
        for (const [n, x] of puntos) {
          const globo = m.dedo ? '' : await p.eval((clientX, clientY) => { const M = window.__mira; M.q('#ruler').dispatchEvent(new PointerEvent('pointermove', { clientX, clientY, pointerId: 9, pointerType: 'mouse', bubbles: true })); return M.T(M.q('#tip b').innerText); }, x, y);
          await p.pulsa([x, y]); await t.quieto(p, 60); const r = await ve(p), va = await marca(); t.exige(Math.abs(va - x) < 2, `${donde}, en el punto de «${n}» la regla se va ${Math.abs(va - x).toFixed(0)} px`, p);
          if (m.dedo) t.exige(!r.ficha && r.cifra === await foco(), `${donde}, al tocar el punto de «${n}» se ve ${r.cifra} y la ficha «${r.ficha}»`, p); else { t.exige(r.ficha && r.ficha === globo, `${donde}, en el punto de «${n}» el globo dice «${globo}» y se abre «${r.ficha}»`, p); await p.tecla('Escape'); }
        }
        await p.arrastra([m.ancho * .3, y], [m.ancho * .6, y]); await t.quieto(p, 100); const va = await marca(), { ficha } = await ve(p); t.exige(Math.abs(va - m.ancho * .6) < 2 && !ficha, `${donde}, al arrastrar hasta ${m.ancho * .6} px la regla queda en ${va.toFixed(0)}, con la ficha «${ficha}»`, p);
      })));
    },
    /* La dirección dice lo que se ve. Lo que no existe no cuenta y se corrige; las mayúsculas y lo que vaya detrás de «&» no estorban; y el nombre
       de un objeto, en cualquier idioma, lo abre. Un enlace nuevo manda sobre la ventana o el recorrido, y sobre una categoría apagada. */
    'la dirección dice lo que se ve': async t => {
      if (t.idioma !== 'es') return;
      const van = { ADN: 'adn', 'luna&x=1': 'luna', Moon: 'luna', 'Ser humano': 'humano', 'ser-humano': 'humano', 'observable universe': 'universo', lun: '', constructor: '', '%E0%A4%A': '', '&luna': '' };
      const pide = async (p, debe, donde) => { const r = await ve(p), n = await p.eval(id => id ? T.obj[id].n : '', debe); t.exige(r.hash === debe && r.ficha === n, `${donde} la dirección es #${r.hash}, con la ficha «${r.ficha}», y tendría que ser #${debe}`, p); return r; };
      await Promise.all(['luna&x=1', 'Moon', 'Ser humano', 'lun', '%E0%A4%A'].map(hash => [hash, van[hash]]).map(([hash, debe]) => t.usa(t.MESA, { hash: hash.replace(' ', '%20'), calma: true }, async p => { await t.quieto(p, 250); const r = await pide(p, debe, `al llegar con #${hash}`); t.exige(debe || r.cifra === '1,7 m', `al llegar con #${hash} se ve ${r.cifra}`, p); })));
      await t.usa(t.MESA, { hash: 'tierra', calma: true }, async p => {
        for (const [hash, debe] of Object.entries(van)) { await ir(t, p, hash); await pide(p, debe || 'tierra', `al pasar de #tierra a #${hash}`); await ir(t, p, 'tierra'); }
        for (const sel of ['#b-help', '#b-search', '#b-tour']) { await ir(t, p, 'tierra'); await t.pulsa(p, sel); await ir(t, p, 'no-existe'); let r = await ve(p); t.exige(r.dialogo || r.corre, `con ${sel} pulsado, una dirección que no existe lo cierra`, p); await ir(t, p, 'gato'); r = await ve(p); t.exige(r.hash === 'gato' && !r.dialogo && !r.corre, `con ${sel} pulsado, al ir a #gato se ve #${r.hash} y sigue abierto «${r.dialogo || r.corre && 'el recorrido'}»`, p); }
        await t.pulsa(p, '#b-filter'); await t.pulsa(p, '[data-cat=ast]'); await p.tecla('Escape'); await ir(t, p, 'luna'); const r = await pide(p, 'luna', 'con su categoría apagada,'), n = await p.eval(() => window.__mira.q('#b-filter').dataset.n || ''); t.exige(r.cifra === '3 474 km' && !n, `con su categoría apagada, #luna lleva a ${r.cifra}, y siguen apagadas «${n}»`, p);
      });
    },
    /* Una ficha es de algo que está en pantalla con su nombre: se queda mientras se mira alrededor, y si la escala se lo lleva de la vista se
       cierra, y con ella su dirección. La flecha pasa a la de al lado. */
    'la ficha se va con lo suyo': async t => {
      if (t.idioma !== 'es') return;
      const casos = [['con Inicio', p => p.tecla('Home'), ''], ['con Fin', p => p.tecla('End'), ''], ['al alejar un paso', p => p.tecla('-'), 'planck', 'planck'], ['al alejar mucho', p => p.tecla('-', 6), ''], ['al acercar mucho', p => p.tecla('+', 4), ''], ['al arrastrar un poco', p => p.arrastra([500, 200], [450, 200]), 'luna'], ['al arrastrar mucho', async p => { for (let i = 0; i < 2; i++) await p.arrastra([780, 200], [80, 200]); }, ''], ['con la flecha', p => p.tecla('ArrowRight'), 'mercurio'], ['al abrir otra, muy lejos', p => ir(t, p, 'planck'), 'planck']];
      await Promise.all([true, false].map(calma => t.usa(t.MESA, { hash: 'luna', calma }, async p => { for (const [como, mueve, sigue, hash = 'luna'] of casos) { await ir(t, p, hash); await mueve(p); await t.quieto(p, 400, 6000); const r = await ve(p); t.exige(r.hash === sigue && !r.ficha === !sigue, `${como} se ve ${r.cifra}, la ficha «${r.ficha}» y la dirección #${r.hash}`, p); } })));
    },
    /* El recorrido devuelve lo que había (el sitio y la ficha), se pare como se pare, y puesto otra vez sigue en la parada que se dejó. En el mayor
       de todos se para como en los demás y acaba; desde él, empieza por el menor. Mientras dura no cambia lo guardado, y con una ventana abierta
       espera. Si lo que lo para es coger la escena, se sigue desde allí. En el móvil de pie va sin fichas, que lo taparían: se sale de la Tierra
       porque en la primera parada, Neptuno, todavía se la ve nombrada, y su ficha solo se va si la quita el recorrido. */
    'el recorrido devuelve lo que había y sigue por donde iba': async t => {
      if (t.idioma !== 'es') return; const fijo = r => [r.hash, r.cifra, r.ficha, r.guardado].join(' | ');
      const para = [['con su botón', p => t.pulsa(p, '#b-tour')], ['con Escape', p => p.tecla('Escape')], ['con el espacio', async p => { await p.eval(() => document.activeElement.blur()); await p.tecla(' '); }], ['con la cruz de la ficha', p => t.pulsa(p, '#p-close')], ['al abrir el buscador', async p => { await t.pulsa(p, '#b-search'); await p.tecla('Escape'); }]];
      await Promise.all([[t.MESA, 'luna', para], [t.MESA, '', para.slice(0, 1)], [t.MOVIL, 'tierra', para.slice(0, 1)], [t.MOVIL, '', para.slice(1, 2)]].map(([m, hash, maneras]) => t.usa(m, { hash, calma: true }, async p => {
        await t.quieto(p, 250); if (hash) await p.arrastra([m.ancho * .5, 130], [m.ancho * .45, 130]); await t.quieto(p, 900); for (const [como, cierra] of maneras) {
        const a = await ve(p);
        await t.pulsa(p, '#b-tour'); await t.quieto(p, 1000); const b = await ve(p); t.exige(b.corre && b.cifra !== a.cifra && !b.ficha === !!m.dedo && b.hash !== a.hash === !(m.dedo && !hash), `en marcha se ve ${b.cifra}, #${b.hash}, con la ficha «${b.ficha}»`, p); t.exige(b.guardado === a.guardado, `en marcha se guarda ${b.guardado}, y había ${a.guardado}`, p);
        await cierra(p); await t.quieto(p, 900); const c = await ve(p); t.exige(!c.corre && fijo(a) === fijo(c), `${como} se vuelve a «${fijo(c)}», y había «${fijo(a)}»`, p);
        }
      })));
      await t.usa(t.MESA, { hash: 'laniakea', calma: true }, async p => {
        await t.quieto(p, 250); await paraReloj(p); const marcha = async () => { await t.pulsa(p, '#b-tour'); await t.quieto(p, 200); return ve(p); };
        let r = await marcha(); t.exige(r.hash === 'muralla', `desde Laniakea, la primera parada es #${r.hash}`, p); r = await pasa(t, p); t.exige(r.hash === 'universo' && r.corre, `la segunda es #${r.hash}`, p);
        r = await marcha(); t.exige(!r.corre && r.hash === 'laniakea', `al pararlo se vuelve a #${r.hash}`, p); r = await marcha(); t.exige(r.hash === 'universo', `parado en #universo, al ponerlo otra vez va por #${r.hash}`, p);
        r = await pasa(t, p, 1000); t.exige(r.corre && r.hash === 'universo', `al segundo de llegar al último ya no se ve: #${r.hash}`, p); r = await pasa(t, p); t.exige(!r.corre && r.hash === 'laniakea' && r.ficha, `acabado, en marcha: ${r.corre}, se ve #${r.hash}`, p); r = await marcha(); t.exige(r.hash === 'muralla', `acabado, al ponerlo otra vez va por #${r.hash}`, p);
        await t.pulsa(p, '#b-help'); await pasa(t, p); await p.tecla('Escape'); r = await ve(p); t.exige(r.corre && r.hash === 'muralla', `con la ayuda abierta el recorrido sigue hasta #${r.hash}`, p); r = await pasa(t, p); t.exige(r.corre && r.hash === 'universo', `cerrada la ayuda, va a #${r.hash}`, p);
        await p.tecla('ArrowLeft'); await t.quieto(p, 200); r = await ve(p); t.exige(!r.corre && r.hash === 'muralla', `con la flecha, del último se va a #${r.hash}, y en marcha: ${r.corre}`, p); await ir(t, p, 'universo'); r = await marcha(); t.exige(r.hash === 'planck' && r.cifra === '1,6 × 10⁻³⁵ m', `desde el mayor, empieza por #${r.hash}, ${r.cifra}`, p);
        await p.arrastra([500, 200], [480, 200]); await t.quieto(p, 200); r = await ve(p); t.exige(!r.corre && r.hash === 'planck' && r.cifra !== '1,6 × 10⁻³⁵ m', `al arrastrar en una parada se ve #${r.hash}, ${r.cifra}, y en marcha: ${r.corre}`, p);
      });
    },
    /* La pista es de la escena de partida: en la primera visita, y hasta el primer cambio. Con un enlace que abre algo no asoma. */
    'la pista, solo en la partida': async t => {
      if (t.idioma !== 'es') return;
      const cambios = [['al arrastrar', p => p.arrastra([p.ancho * .6, 200], [p.ancho * .4, 200])], ['con la flecha', p => t.pulsa(p, '#next')], ['con la regla', p => p.pulsa([p.ancho * .3, p.alto - 40])]];
      await Promise.all([[t.MESA, cambios], [t.MOVIL, cambios.slice(0, 1)]].flatMap(([m, l]) => l.map(([como, cambia], i) => t.usa(m, { calma: true, hash: i ? '' : 'no-existe' }, async p => {
        await t.quieto(p, 200); const a = await ve(p); t.exige(a.pista && !a.hash, `en la primera visita no sale la pista, o la dirección es #${a.hash}`, p); await cambia(p); await t.quieto(p, 900); const b = await ve(p); t.exige(!b.pista && b.cifra !== a.cifra, `${como} se ve ${b.cifra} y sigue «${b.pista}»`, p);
        if (i) return; const sola = await p.eval(() => location.href.split('#')[0]); await p.ir('about:blank'); await p.ir(sola); await t.quieto(p, 200); const c = await ve(p); t.exige(!c.pista, `${como}, a quien vuelve le sale «${c.pista}»`, p);
      }))));
      await t.usa(t.MESA, { hash: 'luna', calma: true }, async p => { const asoma = await p.eval(async () => { let n = 0; for (let i = 0; i < 40; i++) { await new Promise(requestAnimationFrame); const e = window.__mira.q('#hint'); if (e && +getComputedStyle(e).opacity > 0) n++; } return n; }); t.exige(!asoma, 'al llegar con #luna asoma la pista', p); });
    },
    /* En su límite, el botón que ya no hace nada está apagado, se sigue leyendo y dice por qué; al volver, se enciende. Y es de verdad el límite:
       tampoco se pasa con el teclado, ni con la rueda. Con una categoría apagada, el límite es el del menor y el mayor de los que quedan. */
    'el zoom y las flechas se apagan en el límite': async t => {
      const [menor, mayor, balon] = t.idioma === 'es' ? ['1,6 × 10⁻³⁵ m', '93 000 millones de años luz', '106 pm'] : ['1.6 × 10⁻³⁵ m', '93 billion light-years', '106 pm'];
      await t.usa(t.MESA, { calma: true }, async p => {
        const lee = () => p.eval(() => ['#prev', '#zin', '#next', '#zout'].map(s => { const e = window.__mira.q(s), n = e.getAttribute('aria-label'), dice = Object.values(T.ui).includes(e.title) && e.title.length > 12 && n.includes(e.title); return e.disabled ? 'no' + (+getComputedStyle(e).opacity < .5 ? ', y no se lee' : '') + (dice ? '' : ', y no dice por qué') : 'sí' + (e.title === n ? '' : `, y dice «${e.title}» y «${n}»`); }).join());
        const rueda = dy => p.eval(deltaY => { for (let i = 0; i < 9; i++) window.__mira.q('#stage').dispatchEvent(new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true })); }, dy);
        await t.quieto(p, 250); for (const [que, hace, debe, cifra] of [['al abrir', () => {}, 'sí,sí,sí,sí', ''], ['en el menor', () => p.tecla('Home'), 'no,no,sí,sí', menor], ['en el menor, al acercar más', async () => { await p.tecla('+', 3); await rueda(-160); }, 'no,no,sí,sí', menor], ['un paso atrás', () => t.pulsa(p, '#zout'), 'sí,sí,sí,sí', ''], ['en el mayor', () => p.tecla('End'), 'sí,sí,no,no', mayor], ['en el mayor, al alejar más', async () => { await p.tecla('-', 3); await rueda(160); }, 'sí,sí,no,no', mayor], ['de vuelta', () => t.pulsa(p, '#zin'), 'sí,sí,sí,sí', ''], ['sin las partículas, en el menor', async () => { await t.pulsa(p, '#b-filter'); await t.pulsa(p, '[data-cat=fis]'); await p.tecla('Escape'); await p.tecla('Home'); }, 'no,no,sí,sí', balon]]) {
          await hace(); await t.quieto(p, 200); const r = await lee(), v = await ve(p); t.exige(r === debe, `${que}, anterior, acercar, siguiente y alejar: ${r}; tendría que ser ${debe}`, p); t.exige(!cifra || v.cifra === cifra, `${que} se lee ${v.cifra}, y tendría que ser ${cifra}`, p);
        }
      });
    },
    /* Lo que se apaga se nota: el botón de los filtros lleva cuántas categorías hay apagadas, también en su nombre, y la ventana dice cuántos objetos
       quedan y qué ha sido del que se miraba. No se mueve nada si aún hay algo con nombre a la vista; al encenderla otra vez, vuelve lo que había; y
       la última no se puede apagar. */
    'lo que se apaga se dice, y vuelve al encenderlo': async t => {
      if (t.idioma !== 'es') return;
      const lee = p => p.eval(() => { const M = window.__mira, b = M.q('#b-filter'); return { luz: getComputedStyle(b, '::before').content.replace(/\W/g, '').replace('none', ''), nombre: b.getAttribute('aria-label'), dice: M.T(M.q('#f-cuenta').innerText), apagadas: M.qq('#chips [aria-pressed=false]').length }; });
      await Promise.all([['luna', '3 474 km', false], ['sol', '1,39 millones de km', true]].map(([id, cifra, seVa]) => t.usa(t.MESA, { hash: id, calma: true }, async p => {
        await t.quieto(p, 250); const a = await ve(p), n = a.ficha; let r = await lee(p); t.exige(!r.luz && !/\d/.test(r.nombre), `sin apagar nada el botón dice «${r.nombre}», con la luz «${r.luz}»`, p);
        await t.pulsa(p, '#b-filter'); await t.pulsa(p, '[data-cat=ast]'); let b = await ve(p); r = await lee(p); const otro = await p.eval(() => { const e = window.__mira.q('.lbl.on.focal b'); return e ? window.__mira.T(e.innerText) : ''; });
        t.exige(!b.ficha && !b.hash && (b.cifra !== cifra) === seVa, `sin los astros, en #${id} se ve ${b.cifra}, la ficha «${b.ficha}» y #${b.hash}`, p); t.exige(r.luz === '1' && r.nombre.includes('1') && r.dice.includes(n) && r.dice.includes('106') && r.dice.includes(otro) === seVa, `sin los astros, el botón dice «${r.nombre}», con la luz «${r.luz}», y la ventana, «${r.dice}»`, p);
        await t.pulsa(p, '[data-cat=qui]'); r = await lee(p); t.exige(r.apagadas === 2 && r.luz === '2', `al apagar otra quedan apagadas ${r.apagadas}, con la luz «${r.luz}»`, p); await t.pulsa(p, '[data-cat=qui]');
        await t.pulsa(p, '[data-cat=ast]'); b = await ve(p); r = await lee(p); t.exige(b.hash === id && b.ficha === n && b.cifra === cifra && !r.luz && !r.apagadas && !r.dice.includes(n), `encendidos otra vez, se ve #${b.hash}, ${b.cifra}, y se lee «${r.dice}»`, p);
        for (const k of await p.eval(() => window.__mira.qq('#chips [data-cat]').map(e => e.dataset.cat))) await t.pulsa(p, `[data-cat=${k}]`); r = await lee(p); t.exige(r.apagadas === 6 && r.luz === '6', `al apagarlas todas quedan apagadas ${r.apagadas}, con la luz «${r.luz}»`, p); await t.pulsa(p, '#f-all'); r = await lee(p); t.exige(!r.apagadas && !r.luz, `con «todas» quedan apagadas ${r.apagadas}`, p);
      })));
    },
    /* Escape cierra lo de encima y nada más: la ventana, luego el recorrido y luego la ficha. */
    'Escape, de una en una': async t => {
      if (t.idioma !== 'es') return;
      await t.usa(t.MESA, { hash: 'luna', calma: true }, async p => {
        for (const sel of ['#b-help', '#b-search', '#b-filter', '#b-compare']) { await t.quieto(p, 250); await t.pulsa(p, sel); const a = await ve(p); await p.tecla('Escape'); await t.quieto(p, 200); const b = await ve(p); t.exige(a.dialogo && !b.dialogo && b.hash === 'luna' && b.ficha && b.cifra === '3 474 km', `con ${sel} se abre #${a.dialogo}, y al cerrarla con Escape se ve #${b.hash}, la ficha «${b.ficha}» y ${b.cifra}`, p); }
        await p.tecla('Escape'); await t.quieto(p, 200); const c = await ve(p); t.exige(!c.ficha && !c.hash && c.cifra === '3 474 km', `sin ventana, Escape deja la ficha «${c.ficha}» y #${c.hash}`, p);
      });
    },
    /* La cifra del pie y la de la ficha son la misma, con las mismas cifras significativas, y las dos caben. La ficha abierta deja a la vista lo que
       se maneja con ella: a un lado, no tapa las flechas; de lado a lado, en el móvil de pie, las flechas se quitan mientras está. Y no se mete en
       la cabecera ni en el pie. */
    'la ficha dice lo que el pie, y no tapa las flechas': async t => {
      const lados = [t.MESA, raton(1024, 768), dedo(640, 331), ...(t.idioma === 'es' ? [raton(820, 1180), dedo(844, 390), dedo(667, 375), dedo(568, 320)] : [])], abajo = [t.MOVIL, dedo(320, 568), ...(t.idioma === 'es' ? [dedo(375, 548)] : [])];
      await Promise.all([...lados, ...abajo].map(m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 250); const mal = await p.eval(async (lado, paso) => {
          const M = window.__mira, q = M.q, di = s => M.T(q(s).textContent), cuadro = () => new Promise(requestAnimationFrame), mal = [], caja = e => { const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); };
          const pisa = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
          for (const id of OBJECTS.map(o => o.id).filter((id, i) => i % paso === 0 || ['planck', 'saturno', 'tierra-luna', 'arturo', 'dist-andromeda', 'laniakea', 'muralla', 'universo'].includes(id))) {
            location.hash = id; for (let i = 0; i < 40 && (location.hash !== '#' + id || di('#p-name') !== M.T(T.obj[id].n) || di('#p-size') !== di('#sc-big')); i++) await cuadro(); await cuadro(); await cuadro();
            for (const [a, b] of [['#p-size', '#sc-big'], ['#p-sci', '#sc-sci']]) if (di(a) !== di(b)) mal.push(`${id}: la ficha dice ${di(a)} y el pie ${di(b)}`);
            const r = q('#panel').getBoundingClientRect(), pie = [q('#sc-big'), q('#sc-sci'), q('#realm-name')].map(caja), zoom = q('.zoom').getBoundingClientRect(); if (!M.seVe(q('#panel'))) mal.push(`${id}: no se abre la ficha`);
            if (pie.some((c, i) => c.left < 4 || c.right > innerWidth - 4 || pisa(c, zoom) || pie.slice(i + 1).some(d => pisa(c, d)))) mal.push(`${id}: ${di('#sc-big')} no cabe en el pie`); if (caja(q('#p-size')).right > q('.p-size').getBoundingClientRect().right - 6) mal.push(`${id}: ${di('#p-size')} se sale de su recuadro`);
            for (const s of ['#prev', '#next']) { const e = q(s), c = e.getBoundingClientRect(); if (M.seVe(e) !== lado) mal.push(`${id}: ${s} ${lado ? 'no se ve' : 'sigue debajo'}`); else if (lado && pisa(r, c)) mal.push(`${id}: tapa ${s}`); }
            for (const e of [...M.qq('.tools .ib, .brand h1, .brand a'), q('.readout')]) if (pisa(r, e.matches('.ib, .readout') ? e.getBoundingClientRect() : caja(e))) mal.push(`${id}: pisa ${M.como(e)}`); if (r.left < 4 || r.right > innerWidth - 4 || q('#panel').scrollWidth > q('#panel').clientWidth + 1) mal.push(`${id}: se sale por un lado`);
          }
          q('#p-close').click(); await cuadro(); await cuadro(); if (!M.seVe(q('#prev')) || !M.seVe(q('#next'))) mal.push('al cerrarla no vuelven las flechas'); return mal;
        }, lados.includes(m), m === t.MESA ? 1 : 9); t.exige(!mal.length, `a ${m.ancho} × ${m.alto}, ${mal.length} fallos: ${mal.slice(0, 4).join('; ')}`, p);
      })));
    },
    /* Los nombres del dibujo no pisan la cabecera ni el pie, ni se pisan entre sí, tampoco en el móvil tumbado; y el del reino, en grande, se lee
       entero y debajo de la cabecera. En uno de cada cuatro objetos, y a medio camino. La pista, que sale en la escena de partida, tampoco tapa
       ningún nombre, ni una flecha, y no pasa de cuatro renglones. */
    'los nombres del dibujo tienen su sitio': async t => {
      await Promise.all([t.MESA, t.MOVIL, dedo(320, 568), dedo(844, 390), ...(t.idioma === 'es' ? [raton(768, 1024), raton(1366, 657), dedo(640, 331), dedo(568, 320)] : [])].map(m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 250); const { casos, mal } = await p.eval(async () => {
          const M = window.__mira, q = M.q, cuadro = () => new Promise(requestAnimationFrame), mal = [], tecla = key => document.body.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true })); let casos = 0;
          const caja = e => { const g = document.createRange(); g.selectNodeContents(e); const r = e.matches('button') ? e.getBoundingClientRect() : g.getBoundingClientRect(); return { x0: r.left, x1: r.right, y0: r.top + 1.5, y1: r.bottom - 1.5, dice: `«${M.T(e.innerText || e.getAttribute('aria-label'))}»` }; };
          const pisa = (a, b) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 1 && Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) > 1, fijo = s => M.qq(s).filter(M.seVe).map(caja);
          const nombres = () => M.qq('.lbl.on:not(.tiny)').flatMap(e => [...e.children].map(k => ({ ...caja(k), de: e }))), mandos = () => fijo('.brand h1, .brand .sub, .brand a, .tools .ib, #realm-name, #realm-sub, #sc-big, #sc-sci, #sc-light, .zoom button');
          const mira = () => {
            const donde = M.T(q('#sc-big').innerText), l = nombres(), resto = mandos(); casos += l.length;
            l.forEach((a, i) => { for (const b of [...l.slice(i + 1).filter(b => b.de !== a.de), ...resto]) if (pisa(a, b)) mal.push(`en ${donde} se pisan ${a.dice} y ${b.dice}`); });
            const g = caja(q('#wm')), arriba = q('#wm').getBoundingClientRect().top, y = Math.max(...['.brand', '.tools'].map(s => q(s).getBoundingClientRect().bottom)); if (g.dice !== `«${M.T(q('#realm-name').innerText)}»` || g.x0 < 0 || g.x1 > innerWidth || arriba < y) mal.push(`en ${donde}, el reino ${g.dice} va de ${g.x0.toFixed(0)} a ${g.x1.toFixed(0)} px, desde ${arriba.toFixed(0)}, y la cabecera acaba en ${y.toFixed(0)}`);
          };
          const h = q('#hint'), r = h && M.seVe(h) && h.getBoundingClientRect(); if (!r && performance.now() < 9000) mal.push('no sale la pista');      /* a los nueve segundos se va sola */
          if (r) {
            for (const a of [...nombres(), ...mandos(), ...fijo('.arrow')]) if (pisa({ x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }, a)) mal.push(`la pista tapa ${a.dice}`);
            const g = document.createRange(); g.selectNodeContents(h); const n = new Set([...g.getClientRects()].map(c => Math.round(c.top))).size; if (n > 4) mal.push(`la pista ocupa ${n} renglones`);
          }
          tecla('Home'); for (let k = 0; k < OBJECTS.length; k += 4) { for (let i = 0; i < 4 && k; i++) tecla('ArrowRight'); await cuadro(); await cuadro(); mira(); tecla('ArrowDown'); await cuadro(); await cuadro(); mira(); tecla('ArrowUp'); }
          return { casos, mal };
        }); t.exige(casos > 60 && !mal.length, `a ${m.ancho} × ${m.alto}, con ${casos} rótulos, ${mal.length} fallos: ${mal.slice(0, 3).join('; ')}`, p);
      })));
    },
    /* La ficha de un objeto que es un lugar de «Qué verían hoy de nosotros» lleva allí, a ese lugar de su regla: «Desde la Luna: qué verían hoy de
       nosotros». Las demás no llevan nada, y al pasar de una ficha a otra el enlace cambia o se quita. Va en el párrafo de la luz, detrás de ella,
       sin partirse entre dos renglones y sin salirse de la ficha, y responde en 44 px de alto, medidos punto a punto preguntando quién responde: las
       pruebas de la casa no miden un enlace que va en un párrafo. Y allí la página se abre en ese lugar, en el mismo idioma. La tabla de qué objeto
       lleva a qué lugar va tecleada otra vez; en el ordenador se miran todas las fichas, y en los móviles, las que llevan enlace y una de cada nueve. */
    'la ficha lleva a lo que verían desde allí': async t => {
      const MIRAN = { luna: 'luna', 'tierra-luna': 'luna', marte: 'marte', jupiter: 'jupiter', neptuno: 'neptuno', sol: 'sol', ua: 'sol', 'dia-luz': 'voyager', proxima: 'proxima', sirio: 'sirio', betelgeuse: 'betelgeuse', orion: 'orion',
        sgra: 'centro', 'nube-magallanes': 'nube', andromeda: 'andromeda', 'dist-andromeda': 'andromeda', virgo: 'virgo', universo: 'borde' };
      await Promise.all([t.MESA, t.MOVIL, dedo(320, 568), dedo(640, 331)].map(m => t.usa(m, { calma: true }, async p => {
        await t.quieto(p, 250); const { casos, sin, mal } = await p.eval(async (MIRAN, todas) => {
          const M = window.__mira, q = M.q, di = s => M.T(q(s).textContent), cuadro = () => new Promise(requestAnimationFrame), mal = [], a = q('#p-mirada'), panel = q('#panel'); let casos = 0, sin = 0;
          for (const id of OBJECTS.map(o => o.id).filter((id, i) => todas || Object.prototype.hasOwnProperty.call(MIRAN, id) || i % 9 === 0)) {
            location.hash = id; for (let i = 0; i < 40 && (location.hash !== '#' + id || di('#p-name') !== M.T(T.obj[id].n)); i++) await cuadro(); await cuadro(); await cuadro();
            if (!M.seVe(panel) || di('#p-name') !== M.T(T.obj[id].n)) { mal.push(`${id}: no se abre su ficha`); continue; }
            const lugar = Object.prototype.hasOwnProperty.call(MIRAN, id) ? MIRAN[id] : '', sale = M.seVe(a);
            if (!lugar) { sin++; if (sale) mal.push(`${id}: no es un lugar de la otra exposición y lleva el enlace «${M.T(a.innerText)}»`); continue; }
            casos++; if (!sale) { mal.push(`${id}: no lleva el enlace`); continue; }
            const dice = M.T(a.innerText), de = M.T(DESDE_LUGAR[lugar] || '');
            if (!de || !dice.startsWith(de + ':') || dice.length < de.length + 12) mal.push(`${id}: el enlace dice «${dice}» y debería empezar por «${de}:»`);
            if (!a.getAttribute('href').endsWith('#luz&lugar=' + lugar)) mal.push(`${id}: el enlace lleva a ${a.getAttribute('href')}`);
            a.scrollIntoView({ block: 'center' }); await cuadro();
            const r = a.getBoundingClientRect(), luz = q('#p-light').getBoundingClientRect(), pr = panel.getBoundingClientRect(), dentro = q('.p-luz').getBoundingClientRect();
            if (a.getClientRects().length !== 1 || r.height > 40 || r.left < dentro.left - 1 || r.right > dentro.right + 1 || r.top < luz.top - 1 || r.bottom < luz.bottom - 1) mal.push(`${id}: el enlace se parte, se sale de la ficha o no va detrás de lo de la luz (${r.left.toFixed(0)} a ${r.right.toFixed(0)} px, ${r.height.toFixed(1)} de alto)`);
            for (const fx of [.04, .5, .96]) { let cae = null; for (let dy = -21; dy <= 21 && !cae; dy += 3) { const x = r.left + r.width * fx, y = (r.top + r.bottom) / 2 + dy; if (y < pr.top + 1 || y > pr.bottom - 1) continue; const e = document.elementFromPoint(x, y); if (e !== a) cae = `${id}: a ${dy} px del centro del enlace responde ${e ? M.como(e) : 'nadie'}`; } if (cae) { mal.push(cae); break; } }
          }
          return { casos, sin, mal };
        }, MIRAN, m === t.MESA);
        t.exige(casos === Object.keys(MIRAN).length && sin >= 8 && !mal.length, `a ${m.ancho} × ${m.alto}, con ${casos} fichas con enlace y ${sin} sin él, ${mal.length} fallos: ${mal.slice(0, 4).join('; ')}`, p);
      })));
      /* y el enlace lleva adonde dice */
      await Promise.all([[t.MESA, 'proxima', 'proxima'], [t.MOVIL, 'universo', 'borde']].map(([m, id, lugar]) => t.usa(m, { hash: id, calma: true }, async p => {
        await t.quieto(p, 600); const de = await p.eval(() => { const M = window.__mira, a = M.q('#p-mirada'); return { sale: M.seVe(a), va: a.href, dice: M.T(a.innerText) }; });
        t.exige(de.sale, `a ${m.ancho} × ${m.alto}, la ficha de «${id}» no lleva el enlace`, p); if (!de.sale) return;
        await p.ir(de.va); await t.quieto(p, 650, 6000);
        const alli = await p.eval(lugar => ({ hash: location.hash, lang: document.documentElement.lang, sala: !!window.__mira.q('#t-luz'), lee: window.__mira.T(window.__mira.q('#lectura').innerText), n: typeof T === 'object' && T.lugares && T.lugares[lugar] ? window.__mira.T(T.lugares[lugar].n) : '' }), lugar);
        t.exige(alli.sala && alli.lang === t.idioma && alli.hash === '#luz&lugar=' + lugar, `el enlace «${de.dice}» lleva a ${de.va}, que queda en ${alli.hash}, en «${alli.lang}»`, p);
        t.exige(alli.n && alli.lee.toLowerCase().includes(alli.n.toLowerCase()), `allí no se nombra «${alli.n}»: se lee «${alli.lee.slice(0, 200)}»`, p);
      })));
    },
  },
};
