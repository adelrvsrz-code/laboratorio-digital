/* Lo que las pruebas en el navegador (base/base-pruebas.js) tienen que saber de «La misma Luna». El formato, en su FICHA.
   Uso: node base/base-pruebas.js luna */
module.exports = {
  dibujo: { inicio: 425 },
  enlaces: {
    'madrid': ['Madrid', 'Luna llena'],
    'sidney-t202611130930': ['Sídney', '15,1 % iluminada'],
    'madrid-vs-elcabo-t202611141456': ['A · Madrid · B · Ciudad del Cabo', '24,1 % iluminada'],
    'madrid-vs-quito-t202701152200': ['A · Madrid · B · Quito', '50,8 % iluminada'],      // el del reel del 15 de enero de 2027
  },
  abierto: /-paso4$|[ns]\d{4}[ew]\d{5}/,      // la parada de la noche entera vuelve a pasarla; y un punto del mapa va en el enlace con sus coordenadas redondeadas
  sinEnlace: '#b-field,#t-play',
  escena: '.cap.sky b',      // la fase es la misma en todas partes: el lugar se lee en el rótulo de cada cielo
  hoy: true,
  recorrido: { siguiente: '#s-next', posa: 1500 },      // dos paradas van a saltos de más de un segundo
  dibujado: '.cap',      // los rótulos de los dos cielos: en el móvil alguno acaba en «…», y está por arreglar
  encima: '#panel',
};
