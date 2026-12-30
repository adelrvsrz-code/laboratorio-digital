/* Base compartida del laboratorio: la interfaz que se aprieta también se afloja.
   Cuando al dibujo le falta alto, la exposición retira por pasos lo menos necesario (las clases ap1, ap2… que pone su `measure`). Al
   alargarse la lectura hay que apretar; al acortarse, nadie lo deshacía: tras pasar por una escena de lectura larga, la misma dirección
   quedaba más apretada que recién abierta, y en un móvil una frase que cabía se iba de la lectura al texto escondido.
   La exposición llama a lo que devuelve BASEAPRIETE al final de cada cambio, y aquí se decide cuándo se mide de cero:
   - Con un cambio de una vez (una opción, un interruptor, un paso con las flechas, un enlace), en el acto: así una escena se ve igual se
     llegue a ella como se llegue.
   - Con algo en la mano (un dedo o el botón del ratón, una tecla que se repite, la rueda) o con algo que anda solo (el tiempo, un viaje),
     al soltarlo o al pararse. Mientras tanto la exposición solo se aprieta, que es lo que ya hacía al ver que el pie crece: si además se
     aflojara, el dibujo cambiaría de tamaño bajo el dedo a cada paso.
   Las filas que se desplazan de lado se quedan donde las dejó quien visita: al medir, muchas exposiciones llevan a la vista la ficha
   elegida, y mover otro mando no puede quitarle de delante las que estaba mirando.
     const medirDeCero = BASEAPRIETE(medir, anda)
       medir  mide de cero: quita las clases y pone las que hagan falta
       anda   opcional: dice si algo se mueve solo en este momento
   La pide el build de la exposición que se aprieta (BASE), y base-check.js comprueba que ninguna se quede sin ella. */
const BASEAPRIETE = (medir, anda = () => false) => {
  const RUEDA = 200;      /* ms: entre dos muescas seguidas pasan menos */
  const dedos = new Set(); let tecla = false, rueda = -RUEDA, espera = 0;
  const cogido = () => dedos.size > 0 || tecla || performance.now() - rueda < RUEDA || anda();
  const deCero = () => {
    cancelAnimationFrame(espera); espera = 0;
    /* se vuelve a mirar en cada fotograma, y no en el «pointerup»: ahí la exposición todavía no sabe que se ha soltado */
    if (cogido()) { espera = requestAnimationFrame(deCero); return; }
    const filas = [...document.querySelectorAll('#dock *')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => [e, e.scrollLeft]);
    medir();
    for (const [e, x] of filas) if (e.scrollLeft !== x) e.scrollLeft = x;
  };
  const oye = (ev, f) => addEventListener(ev, f, true);
  oye('pointerdown', e => { if (e.button) return; if (e.isPrimary) dedos.clear(); dedos.add(e.pointerId); });
  for (const ev of ['pointerup', 'pointercancel']) oye(ev, e => { dedos.delete(e.pointerId); });
  for (const ev of ['input', 'change']) oye(ev, e => { if (e.target.localName === 'select') dedos.clear(); });      /* la lista que abre el navegador se queda con el «pointerup» */
  oye('keydown', e => { tecla = e.repeat; }); oye('keyup', () => { tecla = false; });
  oye('wheel', () => { rueda = performance.now(); });
  addEventListener('blur', () => { dedos.clear(); tecla = false; });      /* el de la ventana, sin captura: con ella llegaría el de cada control, que salta justo después de «pointerdown» */
  return deCero;
};
