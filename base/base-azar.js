/* Base compartida del laboratorio: azar con semilla. Funciones puras, sin DOM: se cargan igual en el navegador y en Node.
   Una tirada con semilla se puede enlazar y repetir: el mismo número da siempre la misma serie, en cualquier navegador.
     BASEAZAR.azar(semilla)          una función que da números en [0, 1), siempre los mismos y en el mismo orden
     BASEAZAR.azar(semilla, salto)   la misma serie, empezada más adelante: como si ya se hubieran sacado `salto` números. Así
                                     cada cosa que tira sus propios dados lleva su tramo de la serie, y no cambia si cambia
                                     cuántos números gasta la anterior
   Es el algoritmo «mulberry32»: un contador de 32 bits que avanza siempre lo mismo (PASO) y se baraja al salir. Por eso saltar
   cuesta una multiplicación. La serie se repite a los 4 294 967 296 números.
   Un cambio aquí cambia todas las tiradas de todas las exposiciones que lo usan, también las de los enlaces ya compartidos:
   base-check.js guarda los primeros números de unas semillas para que no pase sin querer. */
const BASEAZAR = (() => {
const PASO = 0x6D2B79F5;
function azar(semilla, salto = 0) {
  let a = (semilla + Math.imul(salto, PASO)) >>> 0;
  return () => {
    a = (a + PASO) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
return { azar };
})();
