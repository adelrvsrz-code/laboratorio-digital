/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Mientras tanto». El formato, en su FICHA.
   Uso: node base/base-pruebas.js mientras
   Las propias son pocas a propósito (se pasan en cada pull request): lo que ya falló alguna vez y lo común no mira. Los barridos
   largos de la lista de lugares y del dibujo no van aquí; qué se pasó con cada cambio, en las NOTAS. */
const { cargar } = require('./mientras-partes.js');
const filas = p => p.eval(() => ({ n: document.querySelectorAll('#li-dl .qp').length, abierta: document.querySelector('#d-lista').open, foco: (document.activeElement || {}).className || '', partida: (b => !b.hidden && b.disabled)(document.querySelector('#li-partida')) }));
/* un punto de un mando de la lista, a la vista: la casilla de «Quitar» o «Poner» por su rótulo, que va en su primer renglón (la
   casilla que ocupa su sitio puede ser más baja), o el centro de un botón */
const punto = (p, sel, i) => p.eval((sel, i) => {
  const b = document.querySelectorAll(sel)[i]; if (!b) return null; const e = b.matches('.qp') ? b.parentNode : b; e.scrollIntoView({ block: 'center' });
  const r = e.getBoundingClientRect(); return b.matches('.qp') ? [r.left + 17, r.top + 12] : [r.left + r.width / 2, r.top + r.height / 2];
}, sel, i);
module.exports = {
  /* el aviso de entrada tapa la lectura en el móvil hasta que se cierra: lo que se lee al arrastrar se mira sin él */
  salas: { inicio: { dedo: 'arrastre', raton: 'arrastre', antes: '#av-x' } },
  dibujo: { inicio: 445 },
  /* los dos llevan zoom, que no cambia lo que se lee */
  enlaces: {
    '1603&z=200': 'En 1603 coincidían Felipe III en España',
    '476&z=1500&e=cae-roma': 'En el año 476, cuando cayó el último emperador romano de Occidente',
  },
  propias: {
    /* con los sucesos de frase larga, la pregunta ocupaba tres renglones y se salía de su botón (decisión 91): se pone cada uno de
       los sucesos por su enlace (con «siguiente» no se llega a los que comparten año con otro) y se mira que quepa entera */
    'la pregunta cabe en su botón': t => {
      const c = cargar(t.idioma), ids = Object.values(c.D.H).filter(h => h.p).map(h => [h.id, Math.floor(h.y), (c.T.hitos[h.id] || {}).c || '']);
      return Promise.all([t.MOVIL, { ancho: 375, alto: 548, dedo: true }, { ancho: 640, alto: 331, dedo: true }, { ancho: 568, alto: 320, dedo: true }].map(m => t.usa(m, { hash: '1492' }, async p => {
        await t.quieto(p);
        const r = await p.eval(async ids => {
          const B = document.querySelector('#b-buscar'), f = B.querySelector('.frase'), s = document.querySelector('#suceso'), liso = x => x.replace(/\s+/g, ' '), mal = [], otro = [];
          for (const [id, y, c] of ids) {
            location.hash = y + '&e=' + id; await new Promise(z => setTimeout(z, 60));      /* despacio: Chrome deja de atender los cambios de enlace si pasan de 200 en diez segundos */
            for (let k = 0; k < 40 && liso(s.textContent) !== liso(c); k++) await new Promise(z => setTimeout(z, 20));
            if (liso(s.textContent) !== liso(c)) { otro.push(id); continue; }
            const g = document.createRange(); g.selectNodeContents(f); const a = g.getBoundingClientRect(), b = B.getBoundingClientRect();
            if (f.scrollWidth > f.clientWidth + 1 || a.top < b.top - .5 || a.bottom > b.bottom + .5) mal.push(s.textContent);
          }
          return { mal, otro };
        }, ids);
        t.exige(ids.length > 200 && !r.otro.length, `a ${m.ancho} × ${m.alto}, de ${ids.length} sucesos no se han podido poner por su enlace ${r.otro.length}: ${r.otro.slice(0, 4).join(', ')}`, p);
        t.exige(!r.mal.length, `a ${m.ancho} × ${m.alto}, de ${ids.length} sucesos la pregunta no cabe en su botón con ${r.mal.length}: «${r.mal.slice(0, 3).join('», «')}»`, p);
      })));
    },
    /* otra pulsación en el mismo punto hace lo mismo que la anterior o nada (decisión 90): tras «Poner», la segunda quitaba un
       lugar, y tras «Volver a los lugares de partida», también */
    'en la lista de lugares, lo pulsado no cambia de sitio': t => t.usa(t.MOVIL, { hash: '1492' }, async p => {
      await t.quieto(p); await t.pulsa(p, '#av-x');      /* en el móvil, el aviso de entrada tapa los mandos de abajo */
      if (!t.exige(await t.pulsa(p, '#b-lista'), 'no se puede abrir la lista de lugares', p)) return;
      const n0 = (await filas(p)).n, seguido = async (que, sel, i, veces, pide) => {
        const c = await punto(p, sel, i), v = [(await filas(p)).n]; if (!t.exige(c, `no encuentro ${que}`, p)) return v;
        for (let k = 0; k < veces; k++) { await p.pulsa(c); await t.quieto(p); v.push((await filas(p)).n); }
        t.exige(pide(v), `${que}, pulsado ${veces} veces en el mismo punto: los lugares en pantalla van ${v.join(', ')}`, p); return v;
      };
      await seguido('el quinto «Quitar»', '#li-dl .qp', 4, 3, v => v.every((x, k) => !k || x === v[k - 1] - 1));
      await seguido('el primer «Poner»', '#li-dl2 .qp', 0, 2, v => v.every((x, k) => !k || x === v[k - 1] + 1));
      await seguido('«Volver a los lugares de partida»', '#li-partida', 0, 3, v => v.slice(1).every(x => x === n0));
      t.exige((await filas(p)).partida, 'con los lugares de partida, «Volver a los lugares de partida» tiene que seguir al final de la lista, apagado', p);
    }),
    /* y con el teclado: cuando en su parte no queda mando, el foco pasa a cerrar y no a un «Poner», que con otro Intro ponía uno */
    'la lista de lugares, con el teclado': t => t.usa(t.MESA, { hash: '1492' }, async p => {
      await t.quieto(p); if (!t.exige(await t.pulsa(p, '#b-lista'), 'no se puede abrir la lista de lugares', p)) return;
      await p.eval(() => document.querySelector('#li-dl .qp').focus()); let e = await filas(p);
      for (let k = 0; k < 30 && e.n > 2; k++) { const n = e.n; await p.tecla('Enter'); await t.quieto(p, 60); e = await filas(p); if (!t.exige(e.n === n - 1, `Intro sobre «Quitar» con ${n} lugares deja ${e.n}`, p)) return; }
      t.exige(e.abierta && e.foco === 'x', `con dos lugares, el foco tiene que pasar a cerrar, y está en «${e.foco}»`, p);
      await p.tecla('Enter'); await t.quieto(p, 60); e = await filas(p);
      t.exige(!e.abierta && e.n === 2, `otro Intro tiene que cerrar la lista sin tocar los lugares: abierta, ${e.abierta}; lugares, ${e.n}`, p);
    }),
    /* en el sitio de «Arrastra el tiempo» va también el aviso de que no caben todos los lugares pedidos. La pista se esconde donde no hay
       hueco para ella (base/base-pista.js), y el aviso no: aquí, con todos los lugares y en un móvil muy bajo, no lo hay */
    'el aviso de los lugares que no caben sale aunque no haya hueco': t => {
      const c = cargar(t.idioma), ids = c.D.LS.map(l => l.id);
      return t.usa({ ancho: 320, alto: 454, dedo: true }, { hash: '1475&l=' + ids.join(','), fijas: true }, async p => {
        await t.quieto(p, 700); const dice = await p.eval(() => (e => window.__mira.seVe(e) ? window.__mira.T(e.innerText) : '')(document.querySelector('#hint')));
        t.exige(ids.some((_, k) => c.T.f.noCaben(k + 1) === dice), `con los ${ids.length} lugares en el enlace, a 320 × 454, tiene que avisar de que no caben, y dice «${dice}»`, p);
      });
    },
  },
};
