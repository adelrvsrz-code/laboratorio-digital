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
  },
  vuelve: true,
};
