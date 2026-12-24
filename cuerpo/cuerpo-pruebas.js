/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El censo de tu cuerpo». El formato, en su FICHA.
   Uso: node base/base-pruebas.js cuerpo */
module.exports = {
  salas: { queda: { dedo: [[.36, .4], [.6, .4]], raton: [[.36, .25], [.6, .25]] } },
  dibujo: { censo: 370, queda: 330 },
  enlaces: {
    'censo&nucleo=1': 'te quedan 3,3 billones de células',
    'queda&hace=10a&modo=pesar&edad=55': 'De cada 100 kilos de tus células, 42',
  },
  vuelve: true,
};
