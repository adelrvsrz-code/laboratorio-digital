/* Base compartida del laboratorio: un arrastre rápido no se come el toque siguiente.
   Chromium mira a qué velocidad se levanta el dedo antes de mirar si lo que hay debajo se desplaza. Si iba deprisa, da por hecho que
   la página se queda moviéndose sola, cree que el toque siguiente es para frenarla y se lo calla: el botón que se pulsa no responde.
   Dura lo que habría durado ese impulso, hasta más de un segundo. Pasa justo donde se arrastra, porque ahí la exposición le ha dicho
   al navegador que no desplace nada («touch-action») y el impulso no llega a ningún sitio que lo pare.
   - Lo que se arrastra (el dibujo, las reglas y las barras, con «touch-action: none»): el arrastre es de la exposición y se anula,
     desde el primer movimiento que enseña el navegador; más tarde ya no sirve. Pero un dedo que solo tiembla no arrastra, toca, y al
     toque al que se le anula un movimiento no le sigue ningún «click»: se perdería el que cae al lado de un botón, que el navegador
     le da al botón. Chromium no enseña los temblores, porque el primer movimiento que da está ya a 8 px o más; Safari, sí.
   - Los mandos deslizantes: si se anulara, no se moverían. Basta con escucharlo sin prometer que no se va a anular («passive:
     false»): entonces el navegador espera a que el mando diga que el arrastre es suyo.
   El ensamblado lo pone en todas las exposiciones (base-build.js), y base-check.js mira que no quede ningún sitio sin cubrir. */
(function () {
'use strict';
const ARRASTRA = '#stage, #ruler, .barras', MANDO = 'input[type=range]', TIEMBLA = 6;      /* px */
let x = 0, y = 0, va = false;
const escucha = (sel, ev, passive, f) => { for (const el of document.querySelectorAll(sel)) el.addEventListener(ev, f, { passive }); };
escucha(ARRASTRA, 'touchstart', true, e => { const d = e.changedTouches[0]; x = d.clientX; y = d.clientY; va = false; });
escucha(ARRASTRA, 'touchmove', false, e => {
  const d = e.changedTouches[0];
  if (!va) va = e.touches.length > 1 || Math.hypot(d.clientX - x, d.clientY - y) > TIEMBLA;
  if (va && e.cancelable) e.preventDefault();
});
escucha(MANDO, 'touchmove', false, () => {});
})();
