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
  },
};
