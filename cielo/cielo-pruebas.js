/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Por qué el cielo es azul». El formato, en su FICHA.
   Uso: node base/base-pruebas.js cielo */
module.exports = {
  salas: { cielo: { dedo: [[.1, .15], [.1, .45]], raton: [[.1, .2], [.1, .6]] } },      // el Sol sube y baja por la izquierda
  dibujo: { rayo: 280, cielo: 265 },
  enlaces: {
    'rayo&alt=0': 'Con el Sol a 0° sobre el horizonte',
    'cielo&sol=-4': 'Sol 4° bajo el horizonte',
  },
  vuelve: true,
};
