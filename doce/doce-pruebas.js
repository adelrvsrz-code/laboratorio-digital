/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Por qué doce notas». El formato, en su FICHA.
   Uso: node base/base-pruebas.js doce */
module.exports = {
  salas: { cuerda: { dedo: 'arrastre', raton: 'arrastre' }, teclado: { dedo: 'toque', raton: 'toque' } },
  dibujo: { cuerda: 240, quintas: 245, teclado: 215 },
  enlaces: {
    'teclado&d=-5.377&k=8': 'sale 35,7 cents larga',
    'reparto': '1,96 cents cortas cada una',      // otro nombre de #teclado
  },
  sinEnlace: '#b-son',
  vuelve: true,
  dibujado: '.barra, .tecla',
  propias: {
    /* el aviso de volumen se ve donde se pulsa para oír */
    'aviso de volumen': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, {}, async p => {
      await t.quieto(p); const aviso = await p.eval(() => { const M = window.__mira; return M.qq('#son-txt').filter(M.seVe).map(e => M.T(e.innerText)).join(' '); });
      t.exige(aviso.length > 5, `no se ve en ${m.ancho} × ${m.alto}`, p);
    }))),
    /* con el sonido puesto, el renglón que dice lo que se oye cabe entero. En el móvil es uno solo, y con el acorde dice dos ritmos: se mira en el
       más estrecho, con todas las teclas y en todos los pasos del mando */
    'lo que se oye, entero': t => t.usa({ ancho: 320, alto: 568, dedo: true }, { hash: 'teclado', calma: true }, async p => {
      await t.quieto(p); await t.pulsa(p, '#b-son'); await t.quieto(p);
      const { frases, mal } = await p.eval(() => {
        const M = window.__mira, q = M.q('#r-q'), son = M.q('#son-txt'), pasos = Math.round((q.max - q.min) / q.step), frases = new Set(), mal = new Set();
        for (const tecla of M.qq('.tecla')) { tecla.click(); for (let i = 0; i <= pasos; i++) { q.value = +q.min + i * q.step; q.dispatchEvent(new Event('input', { bubbles: true })); frases.add(son.textContent); if (son.scrollHeight > son.clientHeight + 2) mal.add(son.textContent); } }
        return { frases: frases.size, mal: [...mal] };
      });
      t.exige(frases > 500, `solo salen ${frases} frases distintas`, p); t.exige(!mal.length, `se cortan ${mal.length} frases, como «${mal[0]}»`, p);
    }),
  },
};
