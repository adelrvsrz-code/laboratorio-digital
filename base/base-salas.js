/* Base compartida del laboratorio: el nombre de una sala también la abre.
   Un enlace pide una sala por su identificador (#ano), que es el mismo en todos los idiomas y no siempre se adivina. Quien escribe la
   dirección a mano pone lo que lee en la pestaña (#comprimido), y la exposición, que no lo conoce, abriría otra cosa. Aquí ese nombre
   se cambia en la dirección por el identificador antes de que la exposición la lea, al abrir la página y cada vez que cambia: ella
   solo ve identificadores, y no tiene que saber nada de esto.
   - Vale el nombre en cualquiera de los idiomas, con tildes o sin ellas, en mayúsculas o en minúsculas, con espacios o con guiones y
     con su artículo o sin él: «La línea», la-linea, the-line, line. Y el identificador, con mayúsculas: #Ano, como lo pone un móvil.
   - Solo se mira lo que va delante del primer «&»; lo demás se queda como está. Un identificador no se toca, ni lo que no es el nombre
     de ninguna sala: los enlaces de siempre abren lo mismo.
   El ensamblado lo pone delante de la lógica en las exposiciones con pestañas (base-build.js) y lo llama con los nombres de cada sala,
   { ano: ['Comprimido', 'Squeezed'] }. Vale igual para lo que no es una sala y también se abre por el nombre que se lee: las bandas de
   «El espectro», que las da con la opción partes de su build. base-check.js comprueba que ningún nombre sirva para dos. */
const BASESALAS = salas => {
  const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const sala = Object.create(null);
  for (const id in salas) for (const nombre of salas[id]) { const n = llano(nombre); sala[n] = sala[n.replace(/^(el|la|los|las|un|una|the|a|an)-/, '')] = id; }
  for (const id in salas) sala[id] = id;
  const mira = () => {
    const [pide, ...resto] = location.hash.slice(1).split('&');
    try { const id = sala[llano(decodeURIComponent(pide))]; if (id && id !== pide) history.replaceState(history.state, '', '#' + [id, ...resto].join('&')); } catch (e) {}
  };
  mira(); addEventListener('hashchange', mira);
};
