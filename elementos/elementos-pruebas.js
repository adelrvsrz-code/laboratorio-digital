/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Dónde se forjó cada elemento». El formato, en su FICHA.
   Uso: node base/base-pruebas.js elementos */
module.exports = {
  salas: { tabla: { dedo: 'toque', raton: 'arrastre' }, balanza: { dedo: 'toque', raton: 'arrastre' } },
  dibujo: { tabla: { es: 350, en: 330 }, balanza: { es: 330, en: 310 } },
  enlaces: {
    'tabla&e=Au&f=rap': 'Oro (Au, 79): 95 %',
    'balanza&c=anillo&m=atomos': 'Un anillo de oro, por átomos: 66 %',
  },
  vuelve: true,
};
