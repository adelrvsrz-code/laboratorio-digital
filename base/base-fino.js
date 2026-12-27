/* Base compartida del laboratorio: el espacio de los miles, listo desde el primer dibujo.
   La letra que lo lleva, «Fino» (base-fino.css), va dentro de la página, pero el navegador no la abre hasta que algo la usa. Un texto
   se vuelve a componer solo cuando la tiene; un lienzo, no: la primera cifra larga saldría con el espacio estrecho y, con el dibujo
   parado, así se quedaría. Aquí se pide antes que nada, y entra en el document.fonts.ready que cada exposición espera para medir.
   El ensamblado lo pone en todas las exposiciones (base-build.js). */
if (document.fonts) document.fonts.load('16px Fino', '\u202f').catch(() => {});
