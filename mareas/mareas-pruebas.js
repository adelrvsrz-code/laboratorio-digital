/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «Dos mareas al día». El formato, en su FICHA.
   Uso: node base/base-pruebas.js mareas */
module.exports = {
  salas: { 'luna-y-sol': { dedo: 'arrastre', raton: [[.55, .4], [.55, .7]] }, mar: { dedo: 'arrastre', raton: [[.8, .5], [.6, .5]] } },
  dibujo: { caer: { es: 305, en: 290 }, 'luna-y-sol': 395, mar: { es: 380, en: 395 } },
  enlaces: {
    'caer&v=tierra&h=60&d=356400': 'el agua de delante le saca 9,2 m a la Tierra',
    'luna-y-sol&p=cadiz&t=2026-12-24T01:30': 'En Cádiz, ese día, es de 3,16 m',
    'luna-y-sol&p=port-adelaide&t=2027-05-14': 'En Port Adelaide, ese día, es de 1,03 m',
    'mar&p=cadiz&t=2026-12-24T05:00&v=dibujo': 'el mar en Cádiz estaría 0,04 m bajo su nivel medio',
  },
  vuelve: true,
  propias: {
    /* la dirección espera a que la escena se pare, y con el mar en marcha no se para: se quedaba la de la sala anterior */
    'la dirección, con el mar en marcha': t => t.usa(t.MESA, {}, async p => {
      await t.quieto(p); await t.pulsa(p, '#t-mar'); await t.pulsa(p, '#b-anda');
      const { hash } = await t.estado(p); t.exige(hash.startsWith('#mar'), `es la de otra sala: «${hash}»`, p);
    }),
  },
};
