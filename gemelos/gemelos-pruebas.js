/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El gemelo que vuelve más joven». El formato, en su FICHA.
   Uso: node base/base-pruebas.js gemelos */
module.exports = {
  salas: { luz: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { luz: { es: 370, en: 355 }, viaje: { es: 270, en: 255 } },
  enlaces: {
    'luz&vel=gps': 'Satélite GPS: su reloj atrasa 7,21 microsegundos al día',
    'luz&w=-3.25': 'atrasa 48,6 segundos al día',
    'viaje&v=0.6&d=8&desde=ida&capa=ahora': 'En casa pasan 26,7 años y a bordo, 21,3 años',
  },
  vuelve: true,
};
