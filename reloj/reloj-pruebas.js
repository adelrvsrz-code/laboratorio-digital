/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El reloj que adelanta». El formato, en su FICHA.
   Uso: node base/base-pruebas.js reloj */
module.exports = {
  salas: { relojes: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { relojes: 355, posicion: { es: 305, en: 285 } },
  enlaces: {
    'relojes&h=400': 'atrasa 24,6 microsegundos al día',
    'posicion&t=3600&rx=real': 'con menos de un centímetro de error',
  },
  vuelve: true,
};
