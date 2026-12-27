/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Hace cuánto». El formato, en su FICHA.
   Uso: node base/base-pruebas.js tiempo */
const pulsada = p => p.eval(() => window.__mira.q('#cartela').classList.contains('open'));      // si el recorrido está abierto
module.exports = {
  salas: { linea: { dedo: 'arrastre', raton: 'arrastre', antes: '#b-mas' } },      // con toda la línea a la vista no hay adónde ir
  dibujo: { linea: 360, ano: 355 },
  enlaces: {
    'linea&s=dinosaurios': 'hace 233,23 millones de años',
    'ano&o=vida': 'Primeras huellas de vida',
    /* el nombre de la sala, además de su identificador; y uno con lo de las dos salas, como los que se escribían antes */
    comprimido: 'El año empieza con «Big Bang»', 'ano&s=vida&c=1.969&z=4.189&o=sol&u=dia': 'a las 2:27 y a las 5:42',
    /* el suceso elegido, fuera de lo que se ve, y un hueco sin sucesos */
    'linea&s=vida&c=5.3&z=3.5': '«Primeras huellas de vida», el suceso elegido, queda fuera: fue antes', 'linea&c=5.088&z=0.3': 'Ningún suceso de esta línea',
  },
  vuelve: true,
  propias: {
    /* Con solo un contorno no se veía cuál de las fichas era la elegida. Sin `calma`, que con el movimiento reducido no hay fundidos. Y el
       botón que se pulsa sigue siendo el mismo: si se rehace la fila, quien va con el teclado pierde el sitio. */
    'una sola ficha pintada, y es la elegida': async t => { for (const [hash, sel] of [['linea', '#reinos .chipb'], ['ano', '#origenes .chipb']]) await t.usa(t.MESA, { hash }, async p => {
      await t.quieto(p, 300); const mal = await p.eval(async sel => {
        const M = window.__mira, mal = [], alfa = e => { const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g); return c[3] === undefined ? 1 : +c[3]; };
        for (const b of M.qq(sel)) {
          b.click(); await new Promise(requestAnimationFrame); const van = M.qq(sel).filter(e => alfa(e) > .5);
          if (van.length !== 1 || van[0] !== b || !M.marcada(b)) mal.push(`al pulsar «${M.T(b.textContent)}» van pintadas ${van.length}: ${van.map(e => M.T(e.textContent)).join(' y ')}`);
          if (!b.isConnected) mal.push(`al pulsar «${M.T(b.textContent)}» se rehace su botón`);
        }
        return mal;
      }, sel);
      t.exige(!mal.length, mal.slice(0, 3).join('; '), p);
    }); },
    /* lo que oye quien no ve la pantalla no se queda en lo de antes, y el rótulo del dibujo es el de su sala */
    'la voz es la de lo que se ve': t => t.usa(t.MESA, { hash: 'linea&s=vida', calma: true }, async p => {
      await t.quieto(p, 900); let primera = true; for (const sel of ['#reinos button:nth-child(4)', '#t-ano', '#origenes button:nth-child(2)', '#s-unidad button:nth-child(2)', '#b-quitar', '#t-linea', '#b-mas']) {
        const r = await p.eval(async sel => {
          const M = window.__mira, voz = M.q('#live'), antes = voz.textContent; M.q(sel).click(); const queda = voz.textContent;
          for (const t0 = performance.now(); !voz.textContent && performance.now() - t0 < 4000;) await new Promise(requestAnimationFrame);
          return { boton: M.T(M.q(sel).textContent), antes, queda, voz: M.T(voz.textContent), lee: M.estado().lectura, rotulo: M.q('#stage').getAttribute('aria-label'), debe: T.ui['escena.' + document.body.dataset.vista] };
        }, sel);
        t.exige(primera ? !r.antes : r.antes, `antes de pulsar «${r.boton}» la voz dice «${r.antes.slice(0, 80)}»`, p); primera = false; t.exige(!r.queda, `al pulsar «${r.boton}» queda en la voz «${r.queda.slice(0, 80)}»`, p); t.exige(r.voz.startsWith(r.lee), `tras «${r.boton}» se lee «${r.lee.slice(0, 80)}» y se oye «${r.voz.slice(0, 80)}»`, p);
        t.exige(r.rotulo === r.debe, `tras «${r.boton}», el rótulo del dibujo es «${r.rotulo.slice(0, 80)}»`, p);
      }
    }),
    /* La pista sale con la línea entera, sin enlace y sin nada elegido, y se va con el primer cambio; en otra escena o al volver, ni
       desvaneciéndose (por eso esas visitas van sin `calma`). */
    'la pista, solo en la escena de partida': async t => {
      const sale = p => p.eval(() => { const h = window.__mira.q('#hint'); return !!h && +getComputedStyle(h).opacity > 0; });
      await Promise.all([
        t.usa(t.MESA, { calma: true }, async p => { await t.quieto(p, 300); t.exige(await sale(p), 'no sale al llegar', p); await t.pulsa(p, '#reinos button:nth-child(3)'); t.exige(!await sale(p), 'sigue después de ir a un tramo', p); await t.quieto(p, 650); await p.ir(await p.eval(() => location.href.split('#')[0])); t.exige(!await sale(p), 'sale al volver a donde se dejó', p); }),
        t.usa(t.MESA, {}, async p => { await t.quieto(p, 300); await t.pulsa(p, '#t-ano'); t.exige(!await sale(p), 'sigue en «Comprimido»', p); }),
        ...['ano', 'linea&s=vida', 'linea&c=5.3&z=3.5'].map(hash => t.usa(t.MESA, { hash }, async p => t.exige(!await sale(p), `sale con #${hash}`, p))),
      ]);
    },
    /* la cartela no se queda contando una sala que ya no se ve; en la suya, se puede tocar todo */
    'cambiar de sala a mano cierra el recorrido': t => t.usa(t.MESA, { calma: true }, async p => {
      const clic = sel => () => p.eval(sel => window.__mira.q(sel).click(), sel), casos = [
        [0, 'la pestaña de su sala', clic('#t-linea'), 'linea', true], [0, '«acercar»', clic('#b-mas'), 'linea', true], [0, 'la pestaña de la otra', clic('#t-ano'), 'ano', false], [0, 'otro enlace', () => p.eval(() => { location.hash = 'ano&o=vida'; }), 'ano', false],
        [7, '«una hora»', clic('#s-unidad button:nth-child(3)'), 'ano', true], [7, 'la pestaña de la otra', clic('#t-linea'), 'linea', false], [7, 'la tecla 1', () => p.tecla('1'), 'linea', false],
      ];
      for (const [parada, que, haz, vista, sigue] of casos) {
        if (await pulsada(p)) await p.tecla('r'); await p.tecla('r'); await p.tecla('PageDown', parada); await t.quieto(p); await haz(); await t.quieto(p);
        const abierta = await pulsada(p), ve = await p.eval(() => document.body.dataset.vista); t.exige(ve === vista && abierta === sigue, `en la parada ${parada + 1}, con ${que}, la cartela queda ${abierta ? 'abierta' : 'cerrada'} y la sala es ${ve}`, p);
      }
    }),
    /* El enlace que se copia lleva a lo que se ve, sin el principio ni el tramo de la otra sala; uno que los traiga, como los de antes, se lee
       entero, y al recargar no se pierde lo puesto en la otra. Y el nombre de una sala, el de su pestaña, la abre en cada idioma. */
    'el enlace, solo con lo de su sala': t => t.usa(t.MESA, { hash: 'ano&s=vida&c=1.969&z=4.189&o=sol&u=dia', calma: true }, async p => {
      const son = { 1: '#linea&s=vida&c=1.969&z=4.189', 2: '#ano&s=vida&o=sol&u=dia' };
      const va = async (sala, cuando) => { await p.tecla(sala); await t.quieto(p, 650); const { hash } = await t.estado(p); t.exige(hash === son[sala], `${cuando}, en la sala ${sala} el enlace es ${hash} y no ${son[sala]}`, p); };
      await t.quieto(p, 300); for (const s of ['1', '2', '1']) await va(s, 'con las dos cambiadas'); await p.recarga(); await t.quieto(p, 300); for (const s of ['2', '1']) await va(s, 'después de recargar en la 1');
      for (const v of ['ano', 'linea']) { const r = await p.eval(async v => { const n = window.__mira.T(window.__mira.q(`#t-${v} span:last-child`).textContent); location.hash = encodeURIComponent(n); await new Promise(z => addEventListener('hashchange', () => z(), { once: true })); return { n, ve: document.body.dataset.vista }; }, v); t.exige(r.ve === v, `#${r.n} abre la sala ${r.ve}`, p); }
    }),
    /* La lectura no sigue contando un suceso que ya no se ve: dice que el elegido ha quedado fuera, también donde solo cabe lo más corto. Y
       por mucho que se acerque con el botón, queda algún suceso a la vista. */
    'el elegido que no se ve se dice': async t => {
      const [dice, nada, fecha] = { es: [/queda fuera/, /ningún suceso/i, /4.100 y 3.480 millones de años/], en: [/out of view/, /nothing on this line|no events/i, /4\.10 and 3\.48 billion years/] }[t.idioma];
      const mira = async (p, debe, cuando) => { const { lectura } = await t.estado(p); t.exige(dice.test(lectura) === debe && !nada.test(lectura), `${cuando} se lee «${lectura}»`, p); return lectura; };
      await Promise.all([t.MESA, t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }].map(m => t.usa(m, { hash: 'linea&s=vida', calma: true }, async p => {
        const donde = `a ${m.ancho} × ${m.alto}, `; await t.quieto(p, 300); const lee = await mira(p, false, donde + 'con el elegido a la vista,'); t.exige(fecha.test(lee), `${donde}la fecha se lee «${lee}»`, p);
        for (const i of [5, 4]) { await p.eval(i => window.__mira.qq('#reinos button')[i - 1].click(), i); await t.quieto(p); await mira(p, true, donde + `en el tramo ${i}`); }
        for (let i = 0; i < 9; i++) await p.eval(() => window.__mira.q('#b-mas').click()); await t.quieto(p); await mira(p, true, donde + 'lo más cerca posible');
        await p.eval(() => window.__mira.q('#b-todo').click()); await t.quieto(p); await mira(p, false, donde + 'con toda la línea');
        await p.eval(() => window.__mira.q('#b-quitar').click()); for (let i = 0; i < 9; i++) await p.eval(() => window.__mira.q('#b-mas').click()); await t.quieto(p); await mira(p, false, donde + 'sin nada elegido y lo más cerca posible');
      })));
    },
    /* El rótulo del elegido va en negrita, que ocupa más: junto al borde se salía del dibujo. Se apunta todo lo que se escribe en él. */
    'ningún rótulo se sale del dibujo': async t => { for (const m of [t.MESA, t.MOVIL]) await t.usa(m, { hash: 'ano&s=bigbang', calma: true }, async p => {
      await t.quieto(p, 300); const mal = await p.eval(async () => {
        const M = window.__mira, C = CanvasRenderingContext2D.prototype, escribe = C.fillText, mal = [], c = getComputedStyle(M.q('.arriba')), a = parseFloat(c.paddingLeft), b = innerWidth - parseFloat(c.paddingRight); let van = 0;
        C.fillText = function (s, x, y) { van++; const w = this.measureText(s).width, i = x - w * ({ right: 1, center: .5 }[this.textAlign] || 0); if (i < a - .5 || i + w > b + .5) mal.push(`«${s}», ${Math.max(a - i, i + w - b).toFixed(1)} px`); return escribe.call(this, s, x, y); };
        const paso = () => new Promise(requestAnimationFrame);
        for (const o of M.qq('#origenes button')) { o.click(); for (let i = 0; i < 50; i++) { document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await paso(); } for (let i = 0; i < 50; i++) document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); await paso(); }
        C.fillText = escribe; return { van, mal: [...new Set(mal)] };
      });
      t.exige(mal.van > 2000, `solo se han visto ${mal.van} rótulos`, p); t.exige(!mal.mal.length, `a ${m.ancho} px se salen ${mal.mal.length}: ${mal.mal.slice(0, 4).join('; ')}`, p);
    }); },
    /* lo apagado se distingue, pero se lee: 3 a 1 con el fondo; en la línea entera, con la cartela del recorrido en su primera parada */
    'lo apagado se lee': async t => { for (const [hash, n] of [['linea', 3], ['ano&s=bigbang', 2]]) await t.usa(t.MESA, { hash, calma: true }, async p => {
      await t.quieto(p, 300); if (hash === 'linea') { await p.tecla('r'); await t.quieto(p); } const r = await p.eval(() => {
        const n = c => c.match(/[\d.]+/g).map(Number), luz = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b + .05; }, fondo = n(getComputedStyle(window.__mira.q('.dock')).backgroundColor).slice(0, 3);
        return window.__mira.qq('.btn:disabled,.chipb:disabled').filter(e => e.offsetWidth).map(e => { const c = getComputedStyle(e), o = +c.opacity, t = n(c.color).slice(0, 3).map((x, i) => x * o + fondo[i] * (1 - o)); return [e.id, luz(t) / luz(fondo), o]; });
      });
      t.exige(r.length >= n, `con #${hash} solo hay ${r.length} apagados`, p); for (const [id, k, o] of r) t.exige(k >= 3 && o < .8, `con #${hash}, #${id} tiene un contraste de ${k.toFixed(2)} y una opacidad de ${o}`, p);
    }); },
  },
};
