/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Órdenes de magnitud». El formato, en su FICHA.
   Uso: node base/base-pruebas.js escalas */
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
};
