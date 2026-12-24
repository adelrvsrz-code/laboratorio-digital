/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El espectro». El formato, en su FICHA.
   Uso: node base/base-pruebas.js espectro */
module.exports = {
  salas: { inicio: { dedo: 'arrastre', raton: 'arrastre' } },
  dibujo: { inicio: 515 },
  enlaces: {
    'fibra': '193 THz',
    'radio-fm': '97,2 MHz',
    'horno': '2,45 GHz',
    'fondo-cosmico': '160 GHz',
  },
  vuelve: true,
  cifra: '#sc-big',
  recorrido: { siguiente: null },      // avanza solo
  dibujado: '#stage *, #wm',
  encima: '#panel',
};
