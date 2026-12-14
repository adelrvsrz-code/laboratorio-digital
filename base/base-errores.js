/* Base compartida del laboratorio: aviso para comunicar un error.
   El build deja en la página <p class="errores"> con un enlace mailto (base-sitio.js, avisoErrores) que funciona sin este
   archivo: abre un correo con el título de la página en el asunto. Aquí solo se le añade, en el momento de usarlo, la
   dirección de la vista que se está mirando, con su hash, para que quien recibe el aviso llegue a lo mismo.
   - Solo en una página servida por http o https: la ruta de un archivo abierto desde el disco es de quien lo abre.
   - Si la dirección es muy larga (un trazo de «Suma de ondas» viaja entero en el hash), va sin el hash: hay programas
     de correo que cortan un enlace mailto largo. */
(function () {
'use strict';
if (!/^https?:$/.test(location.protocol)) return;
for (const a of document.querySelectorAll('.errores a[href^="mailto:"]')) {
  const base = a.getAttribute('href');
  const sync = () => {
    const u = location.href.length <= 600 ? location.href : location.href.split('#')[0];
    a.setAttribute('href', base + '&body=' + encodeURIComponent('\n\n' + u));
  };
  for (const ev of ['pointerdown', 'focus', 'click', 'auxclick', 'contextmenu']) a.addEventListener(ev, sync);
}
})();
