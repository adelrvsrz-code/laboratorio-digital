/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El mapa que miente». El formato, en su FICHA.
   Uso: node base/base-pruebas.js mapa */
module.exports = {
  salas: {      // Groenlandia, hacia el ecuador
    pieza: { dedo: [[.36, .12], [.36, .5]], raton: [[.37, .2], [.37, .7]] },
    precio: { dedo: [[.36, .12], [.36, .5]], raton: [[.45, .2], [.45, .7]] },
  },
  dibujo: { pieza: { es: 395, en: 405 }, precio: { es: 300, en: 310 }, cascara: { es: 330, en: 340 } },
  enlaces: {
    'precio&m=equalearth&ci=1': 'África mide 14 veces lo que Groenlandia, y en este mapa, ahora, es lo que parece',
    /* una pieza que llega al borde del mapa parece cortada, y no lo está: en su sitio y sobre los polos */
    'precio&m=lambert': 'La silueta de Groenlandia está entera, pegada al borde', 'precio&m=equi&c=-41.81,85': 'Groenlandia cubre el polo norte', 'precio&m=winkel&a=antartida': 'La Antártida cubre el polo sur',
    /* como los que se escribían antes, con capas de otra sala */
    'cascara&ci=1&ru=1': 'Un trozo de la Tierra de 3 000 km de radio alrededor de Madrid',
  },
  vuelve: true,
  propias: {
    /* La imagen fina se pinta cuando todo lleva un momento quieto. Si en ese momento se cambiaba de sala, la nueva aún no había medido
       su dibujo: fallaba al pintarlo y se quedaba parada hasta recargar. Se fuerza con el hilo ocupado hasta que toca afinar. */
    'cambiar de sala justo cuando se afina': async t => { for (const [de, a] of [['precio', 'cascara'], ['cascara', 'pieza'], ['cascara', 'precio']]) await t.usa(t.MESA, { hash: de, calma: true }, async p => {
      await t.quieto(p, 300); await p.eval(async (de, a) => {
        const M = window.__mira, fotograma = () => new Promise(requestAnimationFrame);
        if (de === 'cascara') { const r = M.q('#r-r'); r.value = +r.value + 4; r.dispatchEvent(new Event('input', { bubbles: true })); }
        else document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        await fotograma(); await fotograma(); const t0 = performance.now(); while (performance.now() - t0 < 170);
        M.q('#t-' + a).click();
      }, de, a);
      await t.quieto(p, 300); t.exige(!p.errores.length, `de la sala ${de} a la sala ${a}, el dibujo se para: ${p.errores[0]}`, p);
    }); },
    /* Con un fundido, la pestaña de antes y la de ahora iban las dos pintadas mientras duraba, y con un contorno no se veía cuál de las
       fichas era la elegida. Sin `calma`, que con el movimiento reducido no hay fundidos. */
    'una sola pintada, y es la elegida': t => t.usa(t.MESA, { hash: 'precio' }, async p => {
      await t.quieto(p, 300); const mal = await p.eval(async () => {
        const M = window.__mira, mal = [], alfa = e => { const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); return c[3] === undefined ? 1 : +c[3]; };
        for (const [sel, marca] of [['#mapas button', 'aria-pressed'], ['.salas button', 'aria-selected'], ['#marcas button', 'aria-pressed'], ['#modos button', 'aria-pressed']]) for (const b of M.qq(sel)) {
          b.click(); await new Promise(requestAnimationFrame); const van = M.qq(sel).filter(e => alfa(e) > .5);
          if (van.length !== 1 || van[0] !== b || b.getAttribute(marca) !== 'true') mal.push(`al pulsar «${M.T(b.textContent)}» van pintadas ${van.length}: ${van.map(e => M.T(e.textContent)).join(' y ')}`);
        }
        return mal;
      });
      t.exige(!mal.length, mal.slice(0, 3).join('; '), p);
    }),
    /* lo que oye quien no ve la pantalla no se queda en lo de antes, y el rótulo del dibujo es el de su sala */
    'la voz es la de lo que se ve': t => t.usa(t.MESA, { hash: 'pieza', calma: true }, async p => {
      await t.quieto(p, 900); let primera = true; for (const tecla of ['e', '2', 'ArrowRight', '3', 'm', '1']) {
        const r = await p.eval(async tecla => {
          const M = window.__mira, voz = M.q('#live'), antes = voz.textContent; document.body.dispatchEvent(new KeyboardEvent('keydown', { key: tecla, bubbles: true })); const queda = voz.textContent;
          for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await new Promise(requestAnimationFrame);
          return { antes, queda, voz: M.T(voz.textContent), lee: M.estado().lectura, rotulo: M.q('#stage').getAttribute('aria-label'), debe: T.ui['escena.' + document.body.dataset.vista] };
        }, tecla);
        t.exige(primera ? !r.antes : r.antes, `antes de pulsar «${tecla}» la voz dice «${r.antes.slice(0, 80)}»`, p); primera = false; t.exige(!r.queda, `al pulsar «${tecla}» queda en la voz «${r.queda.slice(0, 80)}»`, p); t.exige(r.voz.startsWith(r.lee), `tras «${tecla}» se lee «${r.lee.slice(0, 80)}» y se oye «${r.voz.slice(0, 80)}»`, p);
        t.exige(r.rotulo === r.debe, `tras «${tecla}», el rótulo del dibujo es «${r.rotulo.slice(0, 80)}»`, p);
      }
    }),
    /* «Arrastra Groenlandia hacia el ecuador» sale donde se puede hacer y falta por hacer; en otra sala o con un enlace, ni desvaneciéndose
       (por eso esas visitas van sin `calma`) */
    'la pista, solo en la escena de partida': async t => {
      const sale = p => p.eval(() => { const h = window.__mira.q('#hint'); return !!h && +getComputedStyle(h).opacity > 0; });
      await Promise.all([
        t.usa(t.MESA, { calma: true }, async p => { await t.quieto(p, 300); t.exige(await sale(p), 'no sale al llegar', p); await t.pulsa(p, '#b-ecuador'); t.exige(!await sale(p), 'la pieza ya está en el ecuador, y sigue', p); }),
        t.usa(t.MESA, {}, async p => { await t.quieto(p, 300); await t.pulsa(p, '#t-precio'); t.exige(!await sale(p), 'sigue en la sala 2', p); }),
        ...['precio', 'cascara', 'pieza&c=-41.81,0'].map(hash => t.usa(t.MESA, { hash }, async p => t.exige(!await sale(p), `sale con #${hash}`, p))),
      ]);
    },
    /* la cartela no se queda contando una sala que ya no se ve; en la suya, se puede tocar todo */
    'cambiar de sala a mano cierra el recorrido': t => t.usa(t.MESA, { calma: true }, async p => {
      const mira = () => p.eval(() => ({ abierta: window.__mira.q('#cartela').classList.contains('open'), vista: document.body.dataset.vista })), clic = sel => () => p.eval(sel => window.__mira.q(sel).click(), sel);
      const casos = [['la pestaña de su sala', clic('#t-pieza'), 'pieza', true], ['«al ecuador»', clic('#b-ecuador'), 'pieza', true], ['la pestaña de la sala 2', clic('#t-precio'), 'precio', false], ['la tecla 3', () => p.tecla('3'), 'cascara', false], ['otro enlace', () => p.eval(() => { location.hash = 'precio&m=winkel'; }), 'precio', false]];
      for (const [que, haz, vista, sigue] of casos) {
        if (!(await mira()).abierta) await p.tecla('r'); await t.quieto(p); await haz(); await t.quieto(p); const e = await mira();
        t.exige(e.vista === vista && e.abierta === sigue, `en la primera parada, con ${que}, la cartela queda ${e.abierta ? 'abierta' : 'cerrada'} y la sala es ${e.vista}`, p);
      }
    }),
    /* El enlace que se copia lleva a lo que se ve, sin capas ni radios de otra sala; uno que los traiga, como los de antes, se lee entero,
       y al recargar no se pierde lo puesto en las otras. */
    'el enlace, solo con lo de su sala': t => t.usa(t.MESA, { hash: 'precio&a=espana&m=lambert&ci=1&ru=1&r=10&modo=estirar', calma: true }, async p => {
      const son = { 1: '#pieza&a=espana', 2: '#precio&a=espana&m=lambert&ci=1&ru=1', 3: '#cascara&r=10&modo=estirar' };
      const va = async (sala, cuando) => { await p.tecla(sala); await t.quieto(p, 650); const { hash } = await t.estado(p); t.exige(hash === son[sala], `${cuando}, en la sala ${sala} el enlace es ${hash} y no ${son[sala]}`, p); };
      await t.quieto(p, 300); for (const s of ['3', '1', '2', '3']) await va(s, 'con todo cambiado'); await p.recarga(); await t.quieto(p, 300); for (const s of ['2', '1', '3']) await va(s, 'después de recargar en la 3');
    }),
    /* el mando no señala nada con un mapa que no es de su familia: ni se mueve ni salta a otro, y vuelve con uno de ella */
    'el mando, solo con los mapas de su familia': t => t.usa(t.MESA, { hash: 'precio&m=equalearth', calma: true }, async p => {
      const mira = async () => ({ ...await p.eval(() => { const r = window.__mira.q('#r-p'); return { apagado: r.disabled, dice: r.getAttribute('aria-valuetext'), mapas: Object.values(T.mapas) }; }), lee: (await t.estado(p)).lectura });
      await t.quieto(p, 300); const a = await mira(); t.exige(a.apagado && !a.mapas.includes(a.dice), `con Equal Earth ${a.apagado ? '' : 'no '}está apagado y dice «${a.dice}»`, p);
      await p.tecla('ArrowUp'); await t.quieto(p); t.exige((await mira()).lee === a.lee, 'con Equal Earth, la flecha hacia arriba cambia el mapa', p);
      await t.pulsa(p, '#mapas [data-v="equi"]'); const b = await mira(); t.exige(!b.apagado && b.mapas.includes(b.dice), `con el equirrectangular ${b.apagado ? 'está apagado' : 'está encendido'} y dice «${b.dice}»`, p);
      await p.tecla('ArrowUp'); await t.quieto(p); t.exige((await mira()).lee !== b.lee, 'con el equirrectangular, la flecha hacia arriba no lo mueve', p);
    }),
    /* Un mapa de fuera de la familia del mando no tiene sitio en él, y la dirección dice el mapa y no el paso: el mando, apagado, queda donde lo encuentra
       quien abre esa dirección, que es donde nace, y no donde lo dejó el mapa anterior */
    'el mando apagado, donde lo encuentra una visita nueva': t => t.usa(t.MESA, { hash: 'precio', calma: true }, async p => {
      const va = () => p.eval(() => { const r = window.__mira.q('#r-p'); return { v: r.value, apagado: r.disabled }; });
      await t.quieto(p, 300); const nace = (await va()).v;
      for (const [de, a] of [['lambert', 'equalearth'], ['equi', 'winkel']]) {
        await t.pulsa(p, `#mapas [data-v="${de}"]`); const d = await va(); await t.pulsa(p, `#mapas [data-v="${a}"]`); const r = await va();
        t.exige(d.v !== nace && !d.apagado && r.apagado && r.v === nace, `de ${de} (mando en ${d.v}) a ${a}: el mando queda en ${r.v}${r.apagado ? '' : ', encendido'}, y nace en ${nace}`, p);
      }
    }),
  },
};
