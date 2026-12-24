/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Cuánto margen tiene una encuesta». El formato, en su FICHA.
   Uso: node base/base-pruebas.js encuesta */
module.exports = {
  salas: { encuesta: { dedo: [[.1, .2], [.1, .5]], raton: [[.1, .2], [.1, .5]] }, dos: { dedo: [.64, .15], raton: 'toque' } },
  dibujo: { moneda: 375, encuesta: { es: 335, en: 350 }, dos: { es: 375, en: 330 } },
  enlaces: {
    'moneda&t=010110010110': 'Tu racha más larga es de 2',
    'encuesta&n=4000&p=60&pais=pueblo&s=5&k=100': '93 de las 100 encuestas han caído dentro del margen',
    'dos&a=2023&b=2024': 'De 2023 a 2024',
    'dos&a=2025&b=2026&s=9': 'perdió 3,7 puntos',
    'dos&modo=urnas&desde=2000&r=-2.2': 'se va 18,8 puntos hacia ellos',
  },
  vuelve: true,
  propias: {
    /* al cambiar la verdad o el país se vuelve a preguntar, y la lectura se quedaba en «Otra encuesta al mismo país…» */
    'el resultado, tras cada cambio': t => t.usa(t.MESA, { hash: 'encuesta' }, async p => {
      const dice = async que => { await t.quieto(p, 650); const { lectura } = await t.estado(p); t.exige(/^(Esta encuesta da|This poll says)/.test(lectura), `tras ${que} se lee «${lectura.slice(0, 80)}…»`, p); };
      for (const v of ['pueblo', 'pais']) { await t.pulsa(p, `[data-v="${v}"]`); await dice('elegir ' + v); }
      await p.eval(() => document.getElementById('r-p').focus()); await p.tecla('ArrowRight', 2); await dice('mover la verdad');
    }),
    /* la ayuda nombra las teclas ← y → en ese orden; la inglesa las tuvo al revés */
    'flechas de la moneda': t => t.usa(t.MESA, { hash: 'moneda' }, async p => {
      await t.quieto(p); await p.tecla('ArrowLeft'); await p.tecla('ArrowRight', 2); await t.quieto(p, 650);
      const { hash } = await t.estado(p); t.exige(/t=011$/.test(hash), `← → → tiene que apuntar cara, cruz y cruz, y la dirección dice ${hash}`, p);
      const [ayuda, cara, cruz] = await p.eval(() => { const M = window.__mira, f = M.qq('dialog dt').find(e => /←.*→/.test(e.textContent)); return [M.T(f.nextElementSibling.textContent), M.T(M.q('#b-cara').textContent), M.T(M.q('#b-cruz').textContent)].map(x => x.toLowerCase()); });
      t.exige(ayuda.indexOf(cara) >= 0 && ayuda.indexOf(cara) < ayuda.indexOf(cruz), `la ayuda dice «${ayuda}», y ← es «${cara}»`, p);
    }),
  },
};
