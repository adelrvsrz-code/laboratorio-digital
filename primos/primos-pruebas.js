/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Todos somos primos». El formato, en su FICHA.
   Uso: node base/base-pruebas.js primos */
module.exports = {
  dibujo: { encuentro: { es: 325, en: 335 }, trio: { es: 260, en: 275 } },
  enlaces: {
    'encuentro&a=humano&b=champinon': 'entre 1 707 y 1 125 millones de años',
    'trio&a=delfin&b=tiburon&c=hipopotamo': 'Delfín, tiburón e hipopótamo',
    'trio&a=humano&b=champinon&c=roble': 'dos de ellos comparten un antepasado que el tercero no tiene',
  },
  abierto: /^#trio/,      // la respuesta no va en el enlace: quien lo recibe, juega
  sinEnlace: '#viaje',
  vuelve: true,
};
