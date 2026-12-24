/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «El mapa que miente». El formato, en su FICHA.
   Uso: node base/base-pruebas.js mapa */
module.exports = {
  salas: {      // Groenlandia, hacia el ecuador
    pieza: { dedo: [[.36, .12], [.36, .5]], raton: [[.37, .2], [.37, .7]] },
    precio: { dedo: [[.36, .12], [.36, .5]], raton: [[.45, .2], [.45, .7]] },
  },
  dibujo: { pieza: { es: 395, en: 405 }, precio: { es: 300, en: 310 }, cascara: { es: 330, en: 340 } },
  enlaces: {
    'precio&m=equalearth&ci=1': 'África mide 14 veces lo que Groenlandia, y en este mapa, ahora, es lo que parece',
  },
  vuelve: true,
  propias: {
    /* La imagen fina se pinta cuando todo lleva un momento quieto. Si en ese momento se cambiaba de sala, la nueva aún no había medido
       su dibujo: fallaba al pintarlo y se quedaba parada hasta recargar. Se fuerza con el hilo ocupado hasta que toca afinar. */
    'cambiar de sala justo cuando se afina': async t => { for (const [de, a] of [['precio', 'cascara'], ['cascara', 'pieza'], ['cascara', 'precio']]) await t.usa(t.MESA, { hash: de, calma: true }, async p => {
      await t.quieto(p, 300); await p.eval(async (de, a) => {
        const M = window.__mira, fotograma = () => new Promise(requestAnimationFrame);
        if (de === 'cascara') { const r = M.q('#r-r'); r.value = +r.value + 4; r.dispatchEvent(new Event('input', { bubbles: true })); }
        else document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        await fotograma(); await fotograma(); const t0 = performance.now(); while (performance.now() - t0 < 170);
        M.q('#t-' + a).click();
      }, de, a);
      await t.quieto(p, 300); t.exige(!p.errores.length, `de la sala ${de} a la sala ${a}, el dibujo se para: ${p.errores[0]}`, p);
    }); },
  },
};
