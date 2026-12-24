/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Suma de ondas». El formato, en su FICHA.
   Uso: node base/base-pruebas.js ondas */
module.exports = {
  salas: { curva: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { curva: 245, muestras: 240 },
  enlaces: {
    'tono': 'Con 5 muestras por ciclo basta',
    'muestras&f=rizada&m=12&filtro=1': 'se distinguen los armónicos hasta el 5',
  },
  sinEnlace: '#o-a,#o-b,#r-fase',
  vuelve: true,
  dibujado: '.barra',
  propias: {
    /* el aviso de volumen se ve donde se pulsa para oír */
    'aviso de volumen': t => Promise.all([t.MOVIL, t.MESA].map(m => t.usa(m, {}, async p => {
      await t.quieto(p); const aviso = await p.eval(() => { const M = window.__mira; return M.qq('.leyenda .largo, .leyenda .corto').filter(M.seVe).map(e => M.T(e.innerText)).join(' '); });
      t.exige(aviso.length > 5, `no se ve en ${m.ancho} × ${m.alto}`, p);
    }))),
  },
};
