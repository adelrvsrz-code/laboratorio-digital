/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Cuánto tarda en irse el CO₂». El formato, en su FICHA.
   Uso: node base/base-pruebas.js co2 */
module.exports = {
  salas: { pulso: { dedo: 'arrastre', raton: 'arrastre' }, molecula: { dedo: 'arrastre', raton: [[.75, .6], [.9, .6]] }, mar: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { pulso: 325, molecula: 370, mar: 330 },
  enlaces: {
    'pulso&t=100': 'Al cabo de 100 años',
    'pulso&t=1000&q=mundo': 'de cada 100 siguen en el aire 25',
    'molecula&y=20': 'Al cabo de 20 años quedan 28 granos de más',
    'molecula&y=20&c=1': 'quedan 28 granos de más, pero solo 8 de los tuyos',
    'mar&ppm=560&modo=caliza': 'se quedan 7 de cada 100',
  },
  vuelve: true,
  propias: {
    /* en un móvil más bajo que el de siempre, la frase de la caliza no cabe: se dice la corta, y no nada */
    'la caliza, en un móvil bajo': t => t.usa({ ...t.MOVIL, ancho: 360, alto: 640 }, { hash: 'mar&modo=caliza', calma: true }, async p => {
      await t.quieto(p); const { lectura } = await t.estado(p); t.exige(/\b7\b.*\b100\b/.test(lectura), `a 360 × 640 se lee «${lectura}»`, p);
    }),
  },
};
