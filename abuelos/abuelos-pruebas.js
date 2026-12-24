/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El árbol que no cabe». El formato, en su FICHA.
   Uso: node base/base-pruebas.js abuelos */
module.exports = {
  salas: {
    cuenta: { dedo: 'arrastre', raton: 'arrastre' },
    pueblo: { dedo: 'toque', raton: 'toque' },
    herencia: { dedo: [.5, .3], raton: [.3, .3] },
  },
  dibujo: { cuenta: 260, pueblo: 395, herencia: 395 },
  enlaces: {      // los tres del reel del 26 de diciembre de 2026
    'cuenta&g=29': '536 870 912 puestos',
    'cuenta&g=40': '1 099 511 627 776 puestos',
    'pueblo': '62 puestos para 32 personas',
  },
  vuelve: false,      // la dirección limpia abre siempre el cruce
};
