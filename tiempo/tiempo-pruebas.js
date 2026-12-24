/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Hace cuánto». El formato, en su FICHA.
   Uso: node base/base-pruebas.js tiempo */
module.exports = {
  salas: { linea: { dedo: 'arrastre', raton: 'arrastre', antes: '#b-mas' } },      // con toda la línea a la vista no hay adónde ir
  dibujo: { linea: 360, ano: 355 },
  enlaces: {
    'linea&s=dinosaurios': 'hace 233,23 millones de años',
    'ano&o=vida': 'Primeras huellas de vida',
  },
  vuelve: true,
};
